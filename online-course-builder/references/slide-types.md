# Slide types — `course.json` reference

Top level:

```json
{
  "id": "sales-basics",            // latin, digits, - _  (SCORM identifier)
  "title": "Основы продаж",
  "description": "Текст на стартовом экране (HTML можно)",
  "version": "1.0",                // bump on every re-upload
  "settings": { ... },             // see SKILL.md
  "slides": [ ... ]
}
```

Fields shared by every slide:

| field | required | notes |
|---|---|---|
| `id` | recommended (required for `open`) | latin id, unique, shown in LMS reports |
| `type` | yes | one of the types below |
| `title` | no | slide heading (HTML allowed); also the slide name in the menu |
| `section` | no | module name, e.g. `"Модуль 1. Основы"` — shown in the header next to the course title, splits the progress rail and groups slides in the menu. Put it on every slide of the module (or at least the first one) |
| `menuTitle` | no | shorter name for the menu if `title` is long |
| `audio` | no | narration `media/x.mp3`; controlled by the player bar. On `content` slides it gates Next until played to the end (unless `"requireMediaEnd": false`) |
| `transcript` | with `audio` | full narration text (HTML) behind a "Текст диктора" button — for learners without sound and for accessibility. The validator warns if audio has no transcript |
| `autoplay` | no | `false` to stop autoplay on this slide |

Text fields (`body`, `text`, `question`, options, card faces…) accept simple HTML: `<p> <strong> <em> <br> <a> <ul><li>`.

---

## `content` — text, picture, bullets, narration
```json
{ "id": "intro", "type": "content", "title": "Зачем это нужно",
  "body": "<p>Абзац текста…</p>",
  "bullets": ["Пункт 1", "Пункт 2"],
  "callout": "Важно: выделенная плашка",
  "image": "media/intro.jpg", "imageAlt": "описание", "caption": "подпись",
  "layout": "image-right",           // image-right | image-left | image-top | text
  "audio": "media/intro.mp3" }
```
Needs at least one of `body`, `bullets`, `image`. Completed immediately, or when narration ends.

## `video`
```json
{ "id": "demo-video", "type": "video", "title": "Демонстрация",
  "src": "media/demo.mp4", "poster": "media/demo.jpg",
  "captions": "media/demo.vtt",       // optional WebVTT subtitles
  "body": "<p>Текст под видео</p>",
  "requireMediaEnd": true }
```
Completed when the video ends. Seeking beyond the watched part is blocked while locked.

## `quiz` — one question per slide, counts toward the score
```json
{ "id": "q1", "type": "quiz", "title": "Вопрос 1",
  "question": "Что сделать первым?",
  "options": [
    { "text": "Поприветствовать клиента", "correct": true },
    { "text": "Назвать цену" },
    { "text": "Предложить скидку" } ],
  "multiple": false,                  // auto: true if >1 correct
  "shuffle": true,
  "explanation": "Почему так",
  "image": "media/q1.png", "imageAlt": "…",   // optional picture for the question
  "feedback": { "correct": "Верно!", "incorrect": "Не совсем." } }
```
Answered once per attempt. With `quiz.attempts > 1` the hint shows "Попытка N из M". Score = correct quiz slides / all quiz slides × 100.

## `results` — score, pass/fail, retake (put last)
```json
{ "id": "results", "type": "results", "title": "Итоги",
  "passText": "Поздравляем!", "failText": "Повторите модуль 2 и попробуйте снова.",
  "heading": "Курс завершён", "body": "…" }   // heading/body used when the course has no quiz
```
Auto-added at the end if the course has quiz slides but no results slide.

## `open` — open question, answers are collected
```json
{ "id": "open-apply", "type": "open", "title": "Рефлексия",
  "question": "Как вы примените это в работе?",
  "hint": "Ответ увидит тренер", "placeholder": "…",
  "minLength": 30, "rows": 6,
  "response": "Спасибо! Сравните с примером: …" }   // shown after submit
```
`id` is mandatory. Answer goes to SCORM interactions (`fill-in`) and to `settings.collect.url` if set. Not scored.

## `cards` — flip cards
```json
{ "id": "terms", "type": "cards", "title": "Термины",
  "instruction": "Откройте все карточки",
  "cards": [ { "front": "Лид", "back": "Потенциальный клиент…", "image": "media/lead.png" } ],
  "requireAll": true }
```
Completed when every card has been flipped (or immediately if `requireAll: false`). 3–8 cards.

## `dragdrop` — sort items into categories
```json
{ "id": "dd-objections", "type": "dragdrop", "title": "Классифицируйте",
  "instruction": "…",
  "categories": [ { "id": "price", "label": "Цена" }, { "id": "trust", "label": "Доверие" } ],
  "items": [ { "text": "Дорого", "category": "price" }, { "text": "Я вас не знаю", "category": "trust" } ],
  "explanation": "…", "feedback": { "correct": "…", "incorrect": "…" } }
```
2–4 categories, 4–10 items. Works with mouse drag and with tap-tap on phones. Wrong items return to the pool.

## `sort` — put in the correct order
```json
{ "id": "steps", "type": "sort", "title": "Этапы продажи",
  "items": ["Установить контакт", "Выявить потребность", "Презентация", "Закрытие"],
  "explanation": "…" }
```
Write `items` in the CORRECT order; the player shuffles them. 3–8 items.

## `fillblank` — fill in the blanks
```json
{ "id": "blank-1", "type": "fillblank", "title": "Заполните пропуски",
  "instruction": "…",
  "text": "Скрипт начинается с [[приветствия]] и заканчивается [[договорённостью|договоренностью]]." }
```
`[[answer|alt1|alt2]]` — any alternative is accepted, case-insensitive, `ё = е`.

## `tabs` — tabs or accordion (explore the content)
```json
{ "id": "rules", "type": "tabs", "title": "Три правила",
  "instruction": "Откройте каждую вкладку",
  "mode": "tabs",                    // tabs (default) | accordion
  "items": [
    { "title": "Правило 1", "body": "<p>…</p>", "image": "media/r1.png", "imageAlt": "…" },
    { "title": "Правило 2", "body": "<p>…</p>" } ],
  "requireAll": true }
```
Completed when every section has been opened (or immediately with `requireAll: false`, e.g. for an FAQ).
2–7 tabs; for more, or for long titles, use `mode: "accordion"`. Great for: parallel ideas, steps, roles, FAQ.

## `hotspot` — points on an image
```json
{ "id": "email-anatomy", "type": "hotspot", "title": "Разберём письмо",
  "instruction": "Нажмите на каждую точку",
  "image": "media/email.svg", "imageAlt": "Макет письма",
  "spots": [
    { "x": 18, "y": 12, "title": "Отправитель", "text": "<p>Домен paypa1.com вместо paypal.com</p>" },
    { "x": 62, "y": 55, "title": "Ссылка", "text": "…" } ],
  "requireAll": true }
```
`x`, `y` — position of the point in % of the image width/height (0–100; 0,0 = top-left). 2–8 points.
The description opens next to the image (below it on phones). Great for: interface tours, document/equipment anatomy, "find the risks" in a photo.

## `scenario` — branching dialog / case
```json
{ "id": "case-angry", "type": "scenario", "title": "Недовольный клиент",
  "intro": "Выберите реакцию",
  "start": "n1",
  "nodes": {
    "n1": { "speaker": "Клиент", "text": "Почему так долго?", "image": "media/client.png",
            "choices": [
              { "text": "Извиниться…", "next": "n2", "feedback": "Хорошо!", "kind": "ok" },
              { "text": "Это не ко мне", "next": "bad", "feedback": "Клиент злится", "kind": "bad" } ] },
    "n2": { "text": "…", "choices": [ { "text": "…", "next": "good" } ] },
    "good": { "end": true, "outcome": "good", "text": "Клиент доволен" },
    "bad":  { "end": true, "outcome": "bad",  "text": "Клиент ушёл. Попробуйте ещё раз." } },
  "requireGoodEnding": false }
```
`feedback` is optional (without it the next node opens immediately); `kind`: ok | bad | info.
Completed on reaching any end node, or only a non-bad one if `requireGoodEnding: true`.

---

## SCORM interactions per type

| type | `cmi.interactions` record |
|---|---|
| `quiz` | `choice`, response = option letters in the original order (`a,c`), pattern = correct letters |
| `dragdrop` | `matching`, response = first try `0.a,1.b,…` (item index . category letter); `performance` if >10 items |
| `sort` | `sequencing`, response = first try order of item indexes; `performance` if >10 items |
| `fillblank` | `fill-in`, response = first try answers joined by commas |
| `open` | `fill-in`, full text (cut to 255 only if the LMS rejects longer); result `neutral` |
| `scenario` | `performance`, response = path of node ids `n1>n2>good` |

`result` is `correct` only when solved on the first try without "Показать ответ".

## Course design defaults

- Full guide: `references/course-design.md`.
- Start with an intro `content` slide: what the learner will be able to do, how long it takes.
- Course length: 10–25 slides per SCORM package; split longer material into modules (separate packages).
- 5–10 quiz questions; distractors must be plausible; one question tests one idea.
- Images: 1600px wide max, JPG ~200–400 KB. Video: 720p/1080p MP4, ≤5 min per clip.
