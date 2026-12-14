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
| `cmi.interactions.n.*` | one record per quiz answer (`choice`, response letters a,b,c), open answer (`fill-in`), exercise, scenario end (`performance`, path of nodes) |

## Limits to remember
- **suspend_data is 4096 characters** in SCORM 1.2. Open answers are shortened inside suspend_data if needed (full text still goes to interactions / collect endpoint). Keep courses ≤ ~40 slides per package.
- **student_response** for interactions is officially 255 chars in SCORM 1.2. The player sends the full text and falls back to 255 chars if the LMS rejects it.
- To read open answers in Docebo, use the SCORM interactions/training material reports (availability depends on the Docebo plan/report types). If reliable full-text collection matters, set `settings.collect.url` to an endpoint (e.g. a Google Apps Script web app that appends rows to a sheet). Payload: `{course, slide, learner:{id,name}, time, type, question, answer}`.
- Media must be inside the package (no external URLs): LMS often blocks or proxies them.
- Autoplay with sound needs a user click — the start screen ("Начать"/"Продолжить") provides it.

## Testing without an LMS
- Open `dist/<id>/index.html` directly: preview mode, progress in localStorage.
- SCORM Cloud (free account) is a good neutral check before uploading to Docebo.
