#!/usr/bin/env python
"""Pack ./online-course-builder into online-course-builder.skill (a zip with the skill folder at the root).

Usage: python tools/package_skill.py [--out <dir>]
"""
import argparse
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SKILL = ROOT / "online-course-builder"
SKIP_DIRS = {"dist", "__pycache__", ".git", "node_modules"}


def main():
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--out", type=Path, default=ROOT / "build")
    a = ap.parse_args()
    a.out.mkdir(parents=True, exist_ok=True)
    target = a.out / f"{SKILL.name}.skill"
    files = sorted(p for p in SKILL.rglob("*") if p.is_file() and not SKIP_DIRS & set(p.relative_to(SKILL).parts))
    with zipfile.ZipFile(target, "w", zipfile.ZIP_DEFLATED) as z:
        for p in files:
            z.write(p, (Path(SKILL.name) / p.relative_to(SKILL)).as_posix())
    print(f"{target} — файлов: {len(files)}, {target.stat().st_size / 1024:.0f} КБ")


if __name__ == "__main__":
    main()
