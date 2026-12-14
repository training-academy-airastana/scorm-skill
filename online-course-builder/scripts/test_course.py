#!/usr/bin/env python
"""Проверить собранный SCORM 1.2 курс в Chromium с локальным эмулятором LMS."""

import argparse
import json
import re
import sys
from contextlib import contextmanager
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from io import BytesIO
from pathlib import Path
from threading import Thread
from urllib.parse import unquote, urlencode, urlsplit


EMULATOR = Path(__file__).resolve().parents[1] / "assets" / "lms-emulator" / "index.html"
TIMEOUT = 10_000
FINAL_STATUSES = {"passed", "completed", "failed"}
INSTALL = "pip install playwright && python -m playwright install chromium"


class CourseTestError(Exception):
    pass


def find_package(course_dir):
    course_dir = course_dir.resolve()
    files = ("index.html", "imsmanifest.xml", "content.js")
    if not all((course_dir / name).is_file() for name in files):
        config = json.loads((course_dir / "course.json").read_text(encoding="utf-8-sig"))
        course_id = config.get("id") if isinstance(config, dict) else None
        if not isinstance(course_id, str) or not re.fullmatch(r"[A-Za-z0-9_-]+", course_id):
            raise CourseTestError("В course.json нужен корректный id курса.")
        course_dir = course_dir / "dist" / course_id
    missing = [name for name in files if not (course_dir / name).is_file()]
    if missing:
        raise CourseTestError(
            f"Сборка не найдена в {course_dir}. Нет файлов {', '.join(missing)}. "
            "Сначала запустите build.py."
        )
    return course_dir


@contextmanager
def serve(package, strict=True):
    """Раздаёт эмулятор и распакованный пакет с одного origin."""
    emulator_html = EMULATOR.read_bytes()
    package = package.resolve()

    class Handler(SimpleHTTPRequestHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=str(package), **kwargs)

        def log_message(self, *_):
            pass

        def send_head(self):
            path = urlsplit(self.path).path
            if path == "/lms-emulator/index.html":
                self.send_response(HTTPStatus.OK)
                self.send_header("Content-Type", "text/html; charset=utf-8")
                self.send_header("Content-Length", str(len(emulator_html)))
                self.end_headers()
                return BytesIO(emulator_html)
            if path == "/favicon.ico":
                self.send_response(HTTPStatus.NO_CONTENT)
                self.end_headers()
                return None
            if not path.startswith("/course/"):
                self.send_error(HTTPStatus.NOT_FOUND)
                return None
            relative = unquote(path.removeprefix("/course/"))
            try:
                candidate = (package / relative).resolve()
                inside = candidate.is_relative_to(package)
                if inside and candidate.is_file():
                    self.path = path.removeprefix("/course")
                    return super().send_head()
            except (OSError, ValueError):
                pass
            self.send_error(HTTPStatus.NOT_FOUND)
            return None

    with ThreadingHTTPServer(("127.0.0.1", 0), Handler) as server:
        worker = Thread(target=server.serve_forever, daemon=True)
        worker.start()
        try:
            query = urlencode({"course": "../course/index.html", "strict": "1" if strict else "0"})
            yield f"http://127.0.0.1:{server.server_port}/lms-emulator/index.html?{query}"
        finally:
            server.shutdown()
            worker.join()


def answer_quiz(frame, slide):
    # The input value keeps the original option index even when display order is shuffled.
    correct = slide["correct"]
    if not slide["multiple"]:
        correct = correct[:1]
    for option in correct:
        frame.locator(f'.cp-slide .cp-option input[value="{option}"]').check()
    frame.locator(".cp-slide .cp-actions button").click()


def walk_course(page, progress):
    page.wait_for_function(
        """() => typeof document.querySelector('#course').contentWindow.CoursePlayer?.go === 'function'"""
    )
    initialized = page.evaluate(
        """() => LMS_EMULATOR.strict && LMS_EMULATOR.session === 'active'"""
    )
    if not initialized:
        raise CourseTestError("Курс не открыл активную сессию SCORM в строгом режиме.")

    frame = page.frame_locator("#course")
    slides = frame.locator("html").evaluate(
        """() => CoursePlayer.slides.map(slide => {
            const correct = (slide.options || []).flatMap((option, index) => option.correct ? [index] : []);
            return {id: slide.id, type: slide.type, correct, multiple: slide.multiple ?? correct.length > 1};
        })"""
    )
    progress["total"] = len(slides)
    if not slides:
        raise CourseTestError("Плеер не вернул ни одного слайда.")

    # A fresh attempt has one start button, even with customized course labels.
    frame.locator(".cp-start button").click()
    stage = frame.locator(".cp-stage")
    for index, slide in enumerate(slides):
        slide_id = slide["id"]
        progress["current"] = f'{index + 1} ({slide_id}, {slide["type"]})'
        state = stage.evaluate(
            """(stage, index) => {
                const player = window.CoursePlayer;
                if (player.state().i !== index) player.go(index);
                const slide = player.slides[index];
                return {
                    index: player.state().i,
                    rendered: stage.querySelector('.cp-slide')?.dataset.slide,
                    done: Boolean(player.state().d[slide.id])
                };
            }""",
            index,
        )
        if state["index"] != index or state["rendered"] != slide_id:
            raise CourseTestError(f"Плеер не открыл слайд {progress['current']}.")

        if slide["type"] == "quiz" and not state["done"]:
            if not slide["correct"]:
                raise CourseTestError(f"На слайде {slide_id} нет правильного варианта.")
            answer_quiz(frame, slide)
        elif not state["done"]:
            completed = stage.evaluate(
                """(_, id) => {
                    if (typeof CoursePlayer.complete !== 'function') return false;
                    CoursePlayer.complete(id);
                    return true;
                }""",
                slide_id,
            )
            if not completed:
                raise CourseTestError(
                    f"Слайду {slide_id} нужен хук CoursePlayer.complete(id). "
                    "Пересоберите пакет с актуальным плеером."
                )
            progress["hook"] += 1
        if not stage.evaluate("(_, id) => Boolean(CoursePlayer.state().d[id])", slide_id):
            raise CourseTestError(f"Плеер не отметил слайд {slide_id} как пройденный.")
        progress["visited"] += 1

    progress["current"] = ""


def end_session(page):
    # Navigate only the SCO so its unload handlers run while the LMS report stays accessible.
    page.locator("#course").evaluate("(frame) => { frame.src = 'about:blank'; }")
    page.wait_for_function(
        """() => document.querySelector('#course').contentWindow.location.href === 'about:blank'"""
    )


def launch(playwright, browser_error):
    """Bundled Chromium first; otherwise fall back to Chrome/Edge already installed on the machine."""
    last = None
    for channel in (None, "chrome", "msedge"):
        try:
            return playwright.chromium.launch(channel=channel) if channel else playwright.chromium.launch()
        except browser_error as exc:
            last = exc
    raise last


def run_browser(playwright, browser_error, url, issues, progress):
    browser = launch(playwright, browser_error)
    try:
        page = browser.new_page(viewport={"width": 1440, "height": 900})
        page.set_default_timeout(TIMEOUT)

        def collect_console(message):
            if message.type == "error":
                source = message.location.get("url", "")
                issues.append(f"Консоль: {message.text}" + (f" ({source})" if source else ""))

        page.on("console", collect_console)
        page.on("pageerror", lambda error: issues.append(f"Ошибка JavaScript: {error}"))
        try:
            page.goto(url, wait_until="domcontentloaded", timeout=TIMEOUT)
            walk_course(page, progress)
        except CourseTestError as exc:
            issues.append(str(exc))
        except browser_error as exc:
            current = f' на слайде {progress["current"]}' if progress["current"] else ""
            issues.append(f"Сбой Playwright{current}: {exc}")
        if not page.evaluate("() => Boolean(window.LMS_EMULATOR)"):
            return None
        try:
            end_session(page)
        except browser_error as exc:
            issues.append(f"Не удалось закрыть страницу курса: {exc}")
        return page.evaluate(
            """() => {
                const lms = window.LMS_EMULATOR;
                if (!lms) return null;
                return {
                    session: lms.session, errors: lms.errors,
                    status: lms.cmi.core.lesson_status, score: lms.cmi.core.score.raw,
                    suspendLength: lms.cmi.suspend_data.length,
                    interactions: lms.cmi.interactions.length
                };
            }"""
        )
    finally:
        browser.close()


def report_results(results, issues, progress):
    print(f'Слайды: {progress["visited"]} из {progress["total"]}, через хук: {progress["hook"]}.')
    if results is not None:
        print(
            f'SCORM: статус «{results["status"]}», балл {results["score"] or "—"}, '
            f'suspend_data {results["suspendLength"]}/4096, взаимодействий {results["interactions"]}.'
        )
        for error in results["errors"]:
            arg = str(error["args"][0]) if error["args"] else ""
            issues.append(f'SCORM {error["code"]} — {error["method"]}({arg}): {error["message"]}')
        if results["status"] not in FINAL_STATUSES:
            issues.append(f'Курс не установил итоговый lesson_status: {results["status"]!r}.')
        if results["suspendLength"] > 4096:
            issues.append("Курс превысил лимит cmi.suspend_data.")
        if results["session"] != "finished":
            issues.append("Курс не завершил сессию вызовом LMSFinish.")
    elif not issues:
        issues.append("Не удалось собрать отчёт эмулятора.")

    if issues:
        print(f"ПРОВЕРКА НЕ ПРОЙДЕНА ({len(issues)}).")
        for issue in issues:
            print(f"  • {issue}")
        return 1
    print("ПРОВЕРКА ПРОЙДЕНА.")
    return 0


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("course_dir", type=Path, help="папка курса с dist/<id> или папка распакованной сборки")
    args = parser.parse_args()
    try:
        from playwright.sync_api import Error, sync_playwright
    except ImportError:
        print(f"Для проверки нужен Playwright и браузер Chromium. Установите их командой:\n{INSTALL}")
        return 2

    progress = {"visited": 0, "total": 0, "current": "", "hook": 0}
    issues = []
    results = None
    try:
        package = find_package(args.course_dir)
        print(f"Проверка курса в строгом режиме SCORM 1.2 — {package}")
        with serve(package) as url, sync_playwright() as instance:
            results = run_browser(instance, Error, url, issues, progress)
    except (CourseTestError, OSError, ValueError) as exc:
        issues.append(str(exc))
    except Error as exc:
        current = f' на слайде {progress["current"]}' if progress["current"] else ""
        issues.append(f"Сбой Playwright{current}: {exc}")
        if "Executable doesn't exist" in str(exc):
            issues.append("Установите Chromium командой python -m playwright install chromium.")
    return report_results(results, issues, progress)


if __name__ == "__main__":
    sys.exit(main())
