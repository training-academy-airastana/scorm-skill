---
name: online-course-builder
description: Build e-learning / online courses as SCORM 1.2 packages (for Docebo or any LMS) on one fixed standard player. Use whenever the user asks to create, edit, translate, or rebuild an online course, module, лекцию, электронный курс, SCORM-пакет, обучающий модуль, quiz/test, интерактивный урок, or to turn raw text, a script, a presentation or a regulation into a course — even if they only send source material and say "сделай курс".
---

# Online course builder (стандартный плеер v2, SCORM 1.2)

Every course is made the same way: **content goes in `course.json`, the player is never changed.**
The player (`assets/player/`) gives every course the same look, controls and LMS behaviour:
table of contents with sections, play/pause, volume, speed (0.75–2×), transcript, Back/Next,
forward lock until the slide is done, resume, scoring, attempts, pass/fail reporting to the LMS.

## Golden rules

1. **Never edit player files** (`index.html`, `player.js`, `player.css`, `scorm.js`) inside a course, and never write custom HTML/JS/CSS for a course. If a course needs something the player can't do, tell the user and propose changing the player *in the skill* (so all courses get it) — don't fork it per course.
2. The only per-course files are `course.json` and the `media/` folder.
3. Use only the slide types in `references/slide-types.md`. **Read it before writing `course.json`.** For course design (goals, structure, quiz writing) read `references/course-design.md`.
4. Always build with `scripts/build.py` — it validates the course and generates the SCORM manifest. Never hand-write `imsmanifest.xml` or `content.js`.
5. Branding (colors, font, logo) only through `settings.theme` and `settings.logo`.
6. Never invent facts for a course on regulations, safety, law, medicine or company procedures: take them from the user's source material, and ask when it is missing.

## Commands

`<skill>` is this skill's folder. Use `python` on Windows, `python3` on macOS/Linux.

| step | command |
|---|---|
| new course from template | `python <skill>/scripts/new_course.py <course_dir> --id <latin-id> --title "Название"` |
| validate only | `python <skill>/scripts/build.py <course_dir> --check` |
| build | `python <skill>/scripts/build.py <course_dir>` |
| automatic test in LMS emulator | `python <skill>/scripts/test_course.py <course_dir>` |
| open in LMS emulator (for the user) | `python <skill>/scripts/preview.py <course_dir>` |

`test_course.py` needs Playwright (`pip install playwright`); it uses the bundled Chromium, or Chrome/Edge already installed. Without Playwright it exits with code 2 and prints the install command — then just tell the user and continue.

## Workflow

1. **Collect the material**: topic, audience, learning goals, source text/script/slides, media files, passing score, attempts, whether open answers need collecting, language (`ru`/`en`). If the user gives raw text, structure it yourself.
2. **Design** (see `references/course-design.md`): 2–4 measurable goals → modules (`section`) → slides. For anything longer than ~10 slides, **show the user a short outline** (section → slide titles with types) and wait for approval before writing everything.
3. **Create the course folder** with `new_course.py`. The template has one example of every slide type — replace them, don't keep placeholders or `media/sample.svg`.
4. **Write `course.json`** following `references/slide-types.md`:
   - meaningful latin slide `id`s (`intro`, `q-safety-1`, `open-reflection`) — they appear in LMS reports and in saved progress;
   - `section` on slides to group them into modules (shown in the header next to the course title, as a gap in the progress rail, and in the menu);
   - an interactive slide every 3–5 content slides; choose the type by learning goal (table in `course-design.md`);
   - quiz at the end (one question per `quiz` slide), then a `results` slide;
   - every slide with `audio` gets a `transcript`.
5. **Media** go into `media/`, referenced as `media/file.ext`. Video: MP4 (H.264/AAC). Narration: MP3. Images: JPG/PNG/SVG/WebP, ≤1600 px wide. Captions: WebVTT. No YouTube/external links (LMS may be offline or blocked). If the user has no pictures, draw simple clean SVG illustrations/diagrams yourself (no placeholder text).
6. **Build** and fix every ОШИБКА; read every ПРЕДУПРЕЖДЕНИЕ and fix it unless there is a reason not to.
7. **Test**: run `test_course.py`. It walks every slide inside a strict SCORM 1.2 LMS emulator and fails on JS errors, API errors, missing final status or suspend_data overflow. If you have a browser tool, also click through the preview (`dist/<id>/index.html`) yourself and look at each slide on a narrow (phone) width.
8. **Hand over**: the zip `dist/<id>_scorm12_v<version>.zip`, how to upload it (`references/lms-docebo.md`), and the `preview.py` command so the user can check it. When content changes later: bump `version`, rebuild, re-test.

**Never change slide `id`s of a course that is already live in the LMS** — saved progress of learners refers to them. Add new ids instead.

## Settings cheat-sheet (`course.json → settings`)

| key | default | meaning |
|---|---|---|
| `lang` | `ru` | UI language: `ru` or `en`; any label can be overridden in `strings` |
| `navigation.lockForward` | `true` | Next is locked until the current slide is completed |
| `navigation.requireMediaEnd` | `true` | narration/video must be played to the end (seeking ahead is blocked); a file that fails to load unlocks the slide |
| `navigation.menu` | `true` | "Содержание" button: slide list grouped by `section`, jump to any reachable slide |
| `quiz.passingScore` | `80` | integer % to pass; also written as SCORM `masteryscore` |
| `quiz.attempts` | `0` | quiz attempts (0 = unlimited); retake button on the results slide; "Начать сначала" can't be used to get a free attempt. For a hard limit across LMS sessions also set attempts in the LMS |
| `quiz.showCorrect` | `true` | highlight the correct option after answering |
| `quiz.retakeFrom` | first quiz | slide id to return to on retake (e.g. the start of the module) |
| `exercises.revealAfter` | `3` | after N failed checks show "Показать ответ" (0 = never) |
| `media.autoplay` | `true` | start narration/video automatically on slide open |
| `collect.url` | `""` | optional endpoint that receives every open answer as JSON POST (e.g. Google Apps Script) |
| `theme` | — | `primary`, `accent`, `background`, `surface`, `text`, `font`, `radius` — see "Theme" below |
| `logo` | — | `media/logo.png` |
| `strings` | — | override any UI label, e.g. `{ "next": "Вперёд" }` |

## Theme

The player is a neutral ink-on-paper layout; the course's colours are its only accent, so any palette works.

- Usually `primary` is enough: it colours buttons, the progress rail, links and selections. Use `accent` for callouts and highlights.
- Text on `primary`/`accent` buttons is picked automatically (dark on light colours, white on dark ones). Don't add a text colour for buttons.
- Hover, borders, muted text and soft fills are all derived from these colours. Don't try to set them.
- Dark theme: set `background`, `surface` and `text` together (e.g. `#111418`, `#1a1e24`, `#e8eaed`).
- Font: the player bundles **Onest** (Cyrillic incl. Kazakh, Latin; works offline). Set `font` only if the client has its own font, and list a fallback: `"Inter, Onest, sans-serif"`.
- `radius` affects cards and images; controls keep their own rounding.

## Slide types at a glance

`content` (text/image/bullets/narration) · `video` · `tabs` (tabs or accordion) · `hotspot` (points on an image) · `cards` (flip cards) · `dragdrop` (sort into categories) · `sort` (put in order) · `fillblank` · `scenario` (branching dialog) · `open` (free answer, collected) · `quiz` (scored question) · `results`. Fields: `references/slide-types.md`.

## What the LMS receives

- `lesson_status`: `passed`/`failed` (courses with quiz) or `completed` (no quiz, when every slide is done).
- `score.raw` 0–100, `lesson_location`, `suspend_data` (resume), `session_time`.
- `cmi.interactions` in valid SCORM 1.2 formats: quiz answers (`choice`), drag&drop (`matching`), order (`sequencing`), blanks and open answers (`fill-in`), scenario path (`performance`). Exercises record the learner's **first** try.
Details and limits: `references/lms-docebo.md`.

## Changing the player itself

Only when the user explicitly wants to change the standard for all courses. Edit files in `assets/player/` of the skill, keep the `course.json` format backward-compatible, bump the version in the player header comments, run `test_course.py` on the template course, then rebuild the courses that should get the update.
