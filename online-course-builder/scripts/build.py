#!/usr/bin/env python3
"""
Validate a course folder and build a SCORM 1.2 package with the standard player.

Usage:
    python3 build.py <course_dir> [--out <dir>] [--check]

<course_dir> must contain course.json and (optionally) media/.
Output: <out>/<course-id>/ (unpacked, open index.html to preview)
        <out>/<course-id>_scorm12_v<version>.zip (upload this to the LMS)
Default <out> is <course_dir>/dist.
"""
import argparse
import json
import os
import re
import shutil
import sys
import zipfile
from xml.sax.saxutils import escape

SKILL_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PLAYER_DIR = os.path.join(SKILL_DIR, "assets", "player")
PLAYER_FILES = ["index.html", "player.css", "player.js", "scorm.js"]

TYPES = {"content", "video", "quiz", "open", "cards", "dragdrop", "sort", "fillblank", "scenario", "results"}
VIDEO_EXT = {".mp4", ".webm"}
AUDIO_EXT = {".mp3", ".m4a", ".ogg", ".wav"}
IMAGE_EXT = {".jpg", ".jpeg", ".png", ".gif", ".svg", ".webp"}


class Report:
    def __init__(self):
        self.errors, self.warnings = [], []

    def err(self, where, msg):
        self.errors.append(f"{where}: {msg}")

    def warn(self, where, msg):
        self.warnings.append(f"{where}: {msg}")


def check_file(rep, course_dir, where, path, kinds):
    if not path:
        return
    if re.match(r"^(https?:)?//", path):
        rep.warn(where, f"внешняя ссылка {path} — в LMS без интернета не откроется, лучше положить файл в media/")
        return
    full = os.path.normpath(os.path.join(course_dir, path))
    if not full.startswith(os.path.abspath(course_dir)):
        rep.err(where, f"путь {path} выходит за папку курса")
        return
    if not os.path.isfile(full):
        rep.err(where, f"файл не найден: {path}")
        return
    ext = os.path.splitext(path)[1].lower()
    if kinds and ext not in kinds:
        rep.warn(where, f"{path}: формат {ext} может не воспроизводиться во всех браузерах (лучше {', '.join(sorted(kinds))})")


def need(rep, where, s, *keys):
    ok = True
    for k in keys:
        if s.get(k) in (None, "", []):
            rep.err(where, f"нет обязательного поля «{k}»")
            ok = False
    return ok


def validate(course, course_dir):
    rep = Report()
    if not isinstance(course, dict):
        rep.err("course.json", "корень должен быть объектом")
        return rep
    for k in ("id", "title", "slides"):
        if not course.get(k):
            rep.err("course.json", f"нет обязательного поля «{k}»")
    if course.get("id") and not re.match(r"^[A-Za-z0-9_\-]+$", course["id"]):
        rep.err("course.json", "id курса — только латиница, цифры, - и _")
    st = course.get("settings", {})
    if st.get("logo"):
        check_file(rep, course_dir, "settings.logo", st["logo"], IMAGE_EXT)
    ps = st.get("quiz", {}).get("passingScore", 80)
    if not (isinstance(ps, (int, float)) and 0 <= ps <= 100):
        rep.err("settings.quiz.passingScore", "должно быть число 0–100")

    ids = set()
    has_quiz = False
    slides = course.get("slides") or []
    for n, s in enumerate(slides, 1):
        t = s.get("type", "content")
        sid = s.get("id") or f"s{n}"
        where = f"слайд {n} ({sid}, {t})"
        if sid in ids:
            rep.err(where, f"повторяющийся id «{sid}»")
        ids.add(sid)
        if not re.match(r"^[A-Za-z0-9_\-]+$", sid):
            rep.err(where, "id — только латиница, цифры, - и _ (он уходит в отчёты LMS)")
        if t not in TYPES:
            rep.err(where, f"неизвестный тип «{t}». Допустимые: {', '.join(sorted(TYPES))}")
            continue
        if s.get("audio"):
            check_file(rep, course_dir, where + " audio", s["audio"], AUDIO_EXT)
        if s.get("image"):
            check_file(rep, course_dir, where + " image", s["image"], IMAGE_EXT)

        if t == "content":
            if not (s.get("body") or s.get("bullets") or s.get("image")):
                rep.err(where, "нужно хотя бы одно из: body, bullets, image")
        elif t == "video":
            if need(rep, where, s, "src"):
                check_file(rep, course_dir, where + " src", s["src"], VIDEO_EXT)
            if s.get("poster"):
                check_file(rep, course_dir, where + " poster", s["poster"], IMAGE_EXT)
            if s.get("captions"):
                check_file(rep, course_dir, where + " captions", s["captions"], {".vtt"})
        elif t == "quiz":
            has_quiz = True
            if need(rep, where, s, "question", "options"):
                if len(s["options"]) < 2:
                    rep.err(where, "нужно минимум 2 варианта ответа")
                if not any(o.get("correct") for o in s["options"]):
                    rep.err(where, "ни один вариант не отмечен correct: true")
                if len(s["options"]) > 26:
                    rep.err(where, "максимум 26 вариантов")
        elif t == "open":
            need(rep, where, s, "question")
            if not s.get("id"):
                rep.err(where, "у открытого вопроса обязательно задайте свой id — по нему собираются ответы")
        elif t == "cards":
            if need(rep, where, s, "cards"):
                for i, c in enumerate(s["cards"], 1):
                    if not c.get("front") or not c.get("back"):
                        rep.err(where, f"карточка {i}: нужны front и back")
                    if c.get("image"):
                        check_file(rep, course_dir, where + f" карточка {i}", c["image"], IMAGE_EXT)
        elif t == "dragdrop":
            if need(rep, where, s, "categories", "items"):
                cats = {c.get("id") for c in s["categories"]}
                for i, it in enumerate(s["items"], 1):
                    if it.get("category") not in cats:
                        rep.err(where, f"элемент {i} «{it.get('text')}»: категория «{it.get('category')}» не найдена")
                if len(s["categories"]) > 4:
                    rep.warn(where, "больше 4 категорий плохо помещается на экран")
        elif t == "sort":
            if need(rep, where, s, "items") and len(s["items"]) < 3:
                rep.err(where, "для сортировки нужно минимум 3 элемента")
        elif t == "fillblank":
            if need(rep, where, s, "text") and not re.search(r"\[\[[^\]]+\]\]", s["text"]):
                rep.err(where, "в text нет пропусков вида [[ответ]] или [[ответ|вариант]]")
        elif t == "scenario":
            if need(rep, where, s, "start", "nodes"):
                nodes = s["nodes"]
                if s["start"] not in nodes:
                    rep.err(where, f"start «{s['start']}» нет среди nodes")
                ends = 0
                for nid, node in nodes.items():
                    if not node.get("text"):
                        rep.err(where, f"узел {nid}: нет text")
                    if node.get("image"):
                        check_file(rep, course_dir, where + f" узел {nid}", node["image"], IMAGE_EXT)
                    if node.get("end"):
                        ends += 1
                        continue
                    if not node.get("choices"):
                        rep.err(where, f"узел {nid}: нет choices и не отмечен end: true")
                    for c in node.get("choices", []):
                        if c.get("next") not in nodes:
                            rep.err(where, f"узел {nid}: переход на несуществующий узел «{c.get('next')}»")
                if not ends:
                    rep.err(where, "нет ни одного финального узла (end: true)")
                # reachability
                seen, stack = set(), [s["start"]]
                while stack:
                    x = stack.pop()
                    if x in seen or x not in nodes:
                        continue
                    seen.add(x)
                    stack += [c.get("next") for c in nodes[x].get("choices", [])]
                for nid in nodes:
                    if nid not in seen:
                        rep.warn(where, f"узел {nid} недостижим")

    if has_quiz and not any(s.get("type") == "results" for s in slides):
        rep.warn("course.json", "есть тест, но нет слайда results — плеер добавит его в конец автоматически")
    if has_quiz and any(s.get("type") == "results" for s in slides) and slides[-1].get("type") != "results":
        rep.warn("course.json", "слайд results обычно ставят последним")
    return rep


def build(course_dir, out_dir, course):
    cid = course["id"]
    target = os.path.join(out_dir, cid)
    if os.path.exists(target):
        shutil.rmtree(target)
    os.makedirs(target)
    for f in PLAYER_FILES:
        shutil.copy2(os.path.join(PLAYER_DIR, f), target)
    # title in index.html
    idx = os.path.join(target, "index.html")
    with open(idx, encoding="utf-8") as fh:
        html = fh.read().replace("<title>Course</title>", f"<title>{escape(course['title'])}</title>")
    lang = course.get("settings", {}).get("lang", "ru")
    html = html.replace('<html lang="ru">', f'<html lang="{escape(lang)}">')
    with open(idx, "w", encoding="utf-8") as fh:
        fh.write(html)
    media_src = os.path.join(course_dir, "media")
    if os.path.isdir(media_src):
        shutil.copytree(media_src, os.path.join(target, "media"))
    with open(os.path.join(target, "content.js"), "w", encoding="utf-8") as fh:
        fh.write("/* Generated by build.py from course.json. Do not edit by hand. */\n")
        fh.write("window.COURSE = " + json.dumps(course, ensure_ascii=False, indent=1) + ";\n")

    files = []
    for root, _, names in os.walk(target):
        for n in sorted(names):
            files.append(os.path.relpath(os.path.join(root, n), target).replace(os.sep, "/"))
    files.sort()
    has_quiz = any(s.get("type") == "quiz" for s in course["slides"])
    mastery = course.get("settings", {}).get("quiz", {}).get("passingScore", 80)
    title = escape(course["title"])
    manifest = f'''<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="MANIFEST-{cid}" version="{escape(str(course.get("version", "1.0")))}"
  xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2"
  xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.imsproject.org/xsd/imscp_rootv1p1p2 imscp_rootv1p1p2.xsd http://www.imsglobal.org/xsd/imsmd_rootv1p2p1 imsmd_rootv1p2p1.xsd http://www.adlnet.org/xsd/adlcp_rootv1p2 adlcp_rootv1p2.xsd">
  <metadata>
    <schema>ADL SCORM</schema>
    <schemaversion>1.2</schemaversion>
  </metadata>
  <organizations default="ORG-{cid}">
    <organization identifier="ORG-{cid}">
      <title>{title}</title>
      <item identifier="ITEM-{cid}" identifierref="RES-{cid}" isvisible="true">
        <title>{title}</title>{f"""
        <adlcp:masteryscore>{int(mastery)}</adlcp:masteryscore>""" if has_quiz else ""}
      </item>
    </organization>
  </organizations>
  <resources>
    <resource identifier="RES-{cid}" type="webcontent" adlcp:scormtype="sco" href="index.html">
''' + "".join(f'      <file href="{escape(f)}"/>\n' for f in files) + '''    </resource>
  </resources>
</manifest>
'''
    with open(os.path.join(target, "imsmanifest.xml"), "w", encoding="utf-8") as fh:
        fh.write(manifest)

    version = re.sub(r"[^0-9A-Za-z.\-]", "_", str(course.get("version", "1.0")))
    zpath = os.path.join(out_dir, f"{cid}_scorm12_v{version}.zip")
    if os.path.exists(zpath):
        os.remove(zpath)
    with zipfile.ZipFile(zpath, "w", zipfile.ZIP_DEFLATED) as z:
        for f in files + ["imsmanifest.xml"]:
            z.write(os.path.join(target, f), f)
    return target, zpath


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("course_dir")
    ap.add_argument("--out", help="папка для результата (по умолчанию <course_dir>/dist)")
    ap.add_argument("--check", action="store_true", help="только проверить, не собирать")
    a = ap.parse_args()
    course_dir = os.path.abspath(a.course_dir)
    cj = os.path.join(course_dir, "course.json")
    if not os.path.isfile(cj):
        sys.exit(f"Не найден {cj}")
    try:
        with open(cj, encoding="utf-8") as fh:
            course = json.load(fh)
    except json.JSONDecodeError as e:
        sys.exit(f"course.json: ошибка JSON — строка {e.lineno}, столбец {e.colno}: {e.msg}")

    rep = validate(course, course_dir)
    for w in rep.warnings:
        print("ПРЕДУПРЕЖДЕНИЕ  " + w)
    for e in rep.errors:
        print("ОШИБКА          " + e)
    if rep.errors:
        sys.exit(f"\nСборка остановлена: ошибок {len(rep.errors)}.")
    n = len(course["slides"])
    print(f"OK: «{course['title']}», слайдов: {n}")
    if a.check:
        return
    out = os.path.abspath(a.out or os.path.join(course_dir, "dist"))
    os.makedirs(out, exist_ok=True)
    target, zpath = build(course_dir, out, course)
    size = os.path.getsize(zpath) / 1024 / 1024
    print(f"Предпросмотр: {os.path.join(target, 'index.html')}")
    print(f"SCORM 1.2:    {zpath} ({size:.1f} МБ)")


if __name__ == "__main__":
    main()
