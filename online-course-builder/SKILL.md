---
name: online-course-builder
description: Build e-learning / online courses as SCORM 1.2 packages (for Docebo or any LMS) on one fixed standard player. Use whenever the user asks to create, edit, or rebuild an online course, module, лекцию, электронный курс, SCORM-пакет, quiz/test, or interactive lesson — even if they only send raw text or a script for the course.
---

# Online course builder (стандартный плеер, SCORM 1.2)

Every course is made the same way: **content goes in `course.json`, the player is never changed.**
The player (`assets/player/`) gives every course the same look, controls and LMS behaviour:
play/pause, volume, playback speed (0.75–2×), Back/Next, forward lock until the slide is done,
resume from the last place, scoring and pass/fail reporting to the LMS.

## Golden rules

1. **Never edit player files** (`index.html`, `player.js`, `player.css`, `scorm.js`) inside a course, and never write custom HTML/JS/CSS for a course. If a course needs something the player can't do, tell the user and propose changing the player *in the skill* (so all courses get it) — don't fork it per course.
2. The only per-course files are `course.json` and the `media/` folder.
3. Use only the slide types listed in `references/slide-types.md`. Read that file before writing `course.json`.
4. Always build with `scripts/build.py` — it validates the course and generates the SCORM manifest. Never hand-write `imsmanifest.xml` or `content.js`.
5. Branding (colors, logo) only through `settings.theme` and `settings.logo`.

## Workflow

1. **Collect the material**: topic, audience, learning goals, source text/script, media files, passing score, whether open answers need collecting. If the user gives raw text, structure it yourself into slides.
2. **Create the course folder**:
   ```bash
   python3 <skill>/scripts/new_course.py <course_dir> --id <latin-id> --title "Название"
   ```
   The template contains one example of every slide type — replace them, don't keep placeholders.
3. **Plan the structure** (show the user a short slide outline for long courses before writing everything):
   - 1 idea per `content` slide; 3–6 bullets or ~80–120 words max.
   - An interactive slide (cards / dragdrop / sort / fillblank / scenario / open) every 3–5 content slides.
   - Quiz questions at the end (one question per `quiz` slide), then a `results` slide.
4. **Write `course.json`** following `references/slide-types.md`. Give every slide a meaningful latin `id` (`intro`, `q-safety-1`, `open-reflection`) — ids show up in LMS reports.
5. **Put media into `media/`** and reference as `media/file.ext`. Video: MP4 (H.264/AAC). Audio narration: MP3. Images: JPG/PNG/SVG/WebP. No YouTube/external links (LMS may be offline / blocked).
6. **Build**:
   ```bash
   python3 <skill>/scripts/build.py <course_dir>
   ```
   Fix every ОШИБКА; read the ПРЕДУПРЕЖДЕНИЕ lines. Output:
   - `<course_dir>/dist/<id>/index.html` — open in a browser to preview (progress is kept in localStorage, a "Предпросмотр" badge is shown);
   - `<course_dir>/dist/<id>_scorm12_v<version>.zip` — upload this to the LMS.
7. **Check** (if a browser/Playwright is available): open the preview, click through every slide, confirm no console errors.
8. **Hand over** the zip and say how to upload it (see `references/lms-docebo.md`). When content changes, bump `version` in `course.json` and rebuild.

## Settings cheat-sheet (`course.json → settings`)

| key | default | meaning |
|---|---|---|
| `lang` | `ru` | UI language: `ru` or `en`; individual labels can be overridden in `strings` |
| `navigation.lockForward` | `true` | Next is locked until the current slide is completed |
| `navigation.requireMediaEnd` | `true` | narration/video must be played to the end (seeking ahead is blocked) |
| `quiz.passingScore` | `80` | % to pass; also written as SCORM masteryscore |
| `quiz.attempts` | `0` | quiz attempts (0 = unlimited); retake button appears on the results slide |
| `quiz.showCorrect` | `true` | highlight the correct option after answering |
| `quiz.retakeFrom` | first quiz | slide id to return to on retake (e.g. the start of the module) |
| `exercises.revealAfter` | `3` | after N failed checks show "Показать ответ" (0 = never) |
| `media.autoplay` | `true` | start narration/video automatically on slide open |
| `collect.url` | `""` | optional endpoint that receives every open answer as JSON POST (e.g. Google Apps Script) |
| `theme` | — | `primary`, `accent`, `background`, `surface`, `text`, `font`, `radius` |
| `logo` | — | `media/logo.png` |

## What the LMS receives

- `lesson_status`: `passed`/`failed` (courses with quiz) or `completed` (no quiz, when every slide is done).
- `score.raw` 0–100, `lesson_location`, `suspend_data` (resume), `session_time`.
- `cmi.interactions` for every quiz answer, open answer, exercise and scenario ending (ids = slide ids).
Details and limits: `references/lms-docebo.md`.

## Changing the player itself

Only when the user explicitly wants to change the standard for all courses. Edit files in `assets/player/` of the skill, keep the same `course.json` format backward-compatible, bump the version in the player header comments, then rebuild the courses that should get the update.
