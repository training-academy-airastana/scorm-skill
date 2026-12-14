#!/usr/bin/env python3
"""
Create a new course folder from the standard template.

Usage:
    python new_course.py <target_dir> --id <course-id> --title "Название курса" [--lang ru|en]   (python3 on macOS/Linux)

Creates <target_dir>/course.json and <target_dir>/media/ with a sample image.
Then edit course.json and run build.py.
"""
import argparse
import json
import os
import re
import shutil
import sys

for _stream in (sys.stdout, sys.stderr):
    try:
        _stream.reconfigure(encoding="utf-8")
    except Exception:
        pass

SKILL_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TEMPLATE = os.path.join(SKILL_DIR, "assets", "template")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("target_dir")
    ap.add_argument("--id", required=True, help="латиница, цифры, - и _ (например, sales-basics)")
    ap.add_argument("--title", required=True)
    ap.add_argument("--lang", default="ru", choices=["ru", "en"])
    a = ap.parse_args()
    if not re.match(r"^[A-Za-z0-9_\-]+$", a.id):
        sys.exit("--id: только латиница, цифры, - и _")
    target = os.path.abspath(a.target_dir)
    if os.path.exists(os.path.join(target, "course.json")):
        sys.exit(f"{target}/course.json уже существует — не перезаписываю")
    os.makedirs(target, exist_ok=True)
    shutil.copytree(os.path.join(TEMPLATE, "media"), os.path.join(target, "media"), dirs_exist_ok=True)
    with open(os.path.join(TEMPLATE, "course.json"), encoding="utf-8") as fh:
        course = json.load(fh)
    course["id"] = a.id
    course["title"] = a.title
    course.setdefault("settings", {})["lang"] = a.lang
    with open(os.path.join(target, "course.json"), "w", encoding="utf-8") as fh:
        json.dump(course, fh, ensure_ascii=False, indent=2)
    print(f"Курс создан: {target}/course.json")
    print("Шаблон содержит пример каждого типа слайда — замените их своим содержанием.")


if __name__ == "__main__":
    main()
