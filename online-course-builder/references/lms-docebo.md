# SCORM 1.2 & Docebo notes

## Upload to Docebo
1. Course → Training Material → Add → **SCORM package** (Upload).
2. Choose the `<id>_scorm12_v<version>.zip` file built by `build.py`.
3. For an update: replace the package in the same training material (Docebo keeps learner history only if you *replace*, not delete + add). Always bump `version` before rebuilding.
4. Completion: the package reports `passed`/`failed` (with quiz) or `completed` (no quiz). Set the course completion rule in Docebo to use this training material.

## What is stored
| SCORM field | value |
|---|---|
| `cmi.core.lesson_status` | `incomplete` → `passed` / `failed` / `completed` |
| `cmi.core.score.raw/min/max` | 0–100 |
| `cmi.core.lesson_location` | current slide index |
| `cmi.suspend_data` | JSON with progress (resume) |
| `cmi.core.exit` | `suspend` until finished |
| `cmi.interactions.n.*` | one record per quiz answer, exercise, open answer and scenario ending — formats in `slide-types.md` → "SCORM interactions per type" |

## Quiz attempts
- `settings.quiz.attempts` limits retakes inside the course; "Начать сначала" never gives a free attempt (it uses one up if the quiz was started; after a pass or when attempts are used up the quiz result stays frozen).
- After the last failed attempt the course closes the session as finished (`exit=""`). Many LMS then start a **new LMS attempt** with empty progress on the next launch — so for a strict limit across launches, also configure attempts / "reset on failure" in the LMS itself.

## Limits to remember
- **suspend_data is 4096 characters** in SCORM 1.2. When it gets close, the player shortens stored open answers (full text still goes to interactions / collect endpoint), then drops cosmetic exercise state; completion and quiz answers are always kept. Keep courses ≤ ~40 slides per package (the validator warns above that).
- **student_response** for interactions is officially 255 chars in SCORM 1.2. The player sends the full text and falls back to 255 chars if the LMS rejects it.
- To read open answers in Docebo, use the SCORM interactions/training material reports (availability depends on the Docebo plan/report types). If reliable full-text collection matters, set `settings.collect.url` to an endpoint (e.g. a Google Apps Script web app that appends rows to a sheet). Payload: `{course, slide, learner:{id,name}, time, type, question, answer}`.
- Media must be inside the package (no external URLs): LMS often blocks or proxies them.
- Autoplay with sound needs a user click — the start screen ("Начать"/"Продолжить") provides it.

## Testing without an LMS
- **Quick look**: open `dist/<id>/index.html` directly — preview mode ("Предпросмотр" badge), progress in localStorage.
- **LMS emulator**: `python scripts/preview.py <course_dir>` opens the course inside a local SCORM 1.2 LMS (`assets/lms-emulator/`): live cmi values, interactions table, log of every API call with errors in red, strict format checks, "Перезапустить сессию" to test resume, JSON report download.
- **Automatic test**: `python scripts/test_course.py <course_dir>` walks every slide in the emulator (strict mode) and fails on JS errors, SCORM API errors, a missing final status or suspend_data overflow. Exit codes: 0 ok, 1 problems, 2 Playwright missing.
- SCORM Cloud (free account) is a good neutral check before uploading to Docebo.
