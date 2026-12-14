#!/usr/bin/env python
"""
Open a built course inside the local LMS emulator (SCORM 1.2) in the browser.

Usage:
    python preview.py <course_dir> [--loose] [--no-open]

<course_dir> is the course folder (with dist/<id>/ after build.py) or the unpacked package itself.
The emulator shows live cmi values, interactions and every API call; progress is kept like in a real LMS,
so you can close the course and resume it. --loose turns off strict SCORM format checks.
Press Ctrl+C to stop.
"""
import argparse
import sys
import time
import webbrowser
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from test_course import CourseTestError, find_package, serve  # noqa: E402


def main():
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8")
        except Exception:
            pass
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("course_dir", type=Path)
    ap.add_argument("--loose", action="store_true", help="выключить строгую проверку форматов SCORM")
    ap.add_argument("--no-open", action="store_true", help="не открывать браузер, только напечатать адрес")
    a = ap.parse_args()
    try:
        package = find_package(a.course_dir)
    except (CourseTestError, OSError, ValueError) as exc:
        sys.exit(str(exc))
    with serve(package, strict=not a.loose) as url:
        print(f"Эмулятор LMS: {url}")
        print("Курс:", package)
        print("Остановить: Ctrl+C")
        if not a.no_open:
            webbrowser.open(url)
        try:
            while True:
                time.sleep(1)
        except KeyboardInterrupt:
            print("\nОстановлено.")


if __name__ == "__main__":
    main()
