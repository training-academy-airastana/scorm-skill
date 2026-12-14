# Course design guide

How to turn source material into a course people actually finish and remember.
Read before planning the outline. Defaults below; follow the user's wishes when they differ.

## 1. Start from goals, not from the text

Write 2–4 goals as **observable actions**: "после курса сотрудник сможет …".

| weak (unmeasurable) | strong |
|---|---|
| знать правила ИБ | распознать фишинговое письмо по 5 признакам |
| понимать процесс возврата | оформить возврат за 4 шага без ошибок |
| ознакомиться с регламентом | выбрать правильное действие в 3 типовых ситуациях |

Every goal must be practised by at least one interactive slide **and** checked by at least one quiz question.
Material that serves no goal goes into an optional `tabs` (accordion) slide or is cut.

## 2. Structure

```
intro (content)          what you'll be able to do · how long · how it works (quiz, passing score)
module 1 (section)       3–6 slides: explain → show example → practise
module 2 (section)       …
practice (scenario)      apply everything in a realistic situation
reflection (open)        optional: "как вы примените…"
quiz (quiz × 5–10)       section "Итоговый тест"
results
```

- **Length**: 10–25 slides, 10–20 minutes per package. Longer → split into modules = separate SCORM packages.
- **Rhythm**: never more than 3–5 passive slides in a row. Explain → practise → feedback.
- **Sections**: name them by what the learner gets: "Модуль 2. Как распознать фишинг", not "Модуль 2".
- **Time estimate** for the intro: ~1 min per content slide, 1–2 min per interaction, 30–45 s per quiz question, narration ≈ 130 words/min.

## 3. Writing for the screen

- One idea per `content` slide. 3–6 bullets **or** ~80–120 words, not both at full length.
- Title = the takeaway: "Срочность — главный инструмент мошенника", not "Срочность".
- Short sentences, active voice, "вы". Bold 1–2 key words per slide, not whole sentences.
- Concrete beats abstract: a real example, number, name of a field, screenshot.
- `callout` for the single most important rule or a common mistake — at most one per slide.
- Don't put on the slide what the narration says word for word; slide = key points, narration = explanation. Put the narration text into `transcript`.

## 4. Choosing the interaction

| learning goal | slide type |
|---|---|
| learn terms / definitions | `cards` |
| explore parallel topics, steps, roles, FAQ | `tabs` (`accordion` for FAQ / long titles, `requireAll: false` for optional info) |
| find things on a screen, document, photo, piece of equipment | `hotspot` |
| tell categories apart (safe/unsafe, ours/not ours) | `dragdrop` |
| remember a procedure / order of steps | `sort` |
| recall exact wording, numbers, names | `fillblank` |
| make decisions, practise conversations, handle conflict | `scenario` |
| reflect, connect to own work, collect feedback | `open` |
| check understanding (scored) | `quiz` |

Every exercise has `explanation` — the learner should learn *why*, not just see "верно".

## 5. Quiz questions

- One question = one idea. Test application, not memorising slide wording: prefer "Вам пришло письмо … Что сделать первым?" to "Какой второй признак фишинга?".
- 3–4 options. Distractors must be **plausible**: typical mistakes and misconceptions, similar length and style as the correct answer.
- Avoid "все перечисленное", "ничего из перечисленного", double negatives, tricks, and options that give themselves away by length or by repeating words from the stem.
- Multiple-correct questions: say so in the question ("выберите все верные") — the player also shows a hint.
- `explanation` on every question: why the answer is right and why the popular wrong one is wrong.
- 5–10 questions; passing score 80% is the default. With fewer than 5 questions each one is ≥20% — tell the user.
- Shuffle is on by default — never write options like "оба варианта выше".

## 6. Scenarios

- Start with a realistic situation and a named character; 2–4 decision points; 3 choices each.
- Wrong choices should be **tempting** (what people actually do) and lead to believable consequences, not to instant "Game over".
- `feedback` on each choice explains the consequence; `kind`: `ok` / `bad` / `info`.
- At least one good ending; with `requireGoodEnding: true` the learner must reach it (the validator checks it is reachable).
- Keep node texts short (1–3 sentences) — it's a dialog, not an article.

## 7. Media

- Images must carry meaning (diagram, screenshot, example) — no decorative stock photos just to fill space.
- Every meaningful image gets `imageAlt`.
- No media at hand → draw simple SVGs: diagrams, interface mockups, document layouts, icons. Clean flat style, theme colors, real Cyrillic text instead of lorem ipsum, `font-family="Segoe UI, Arial, sans-serif"`.
- Video ≤ 5 min per clip; give `captions` (WebVTT) for speech.

## 8. Accessibility checklist

- `imageAlt` on meaningful images, `transcript` on every narrated slide, `captions` on videos with speech.
- Color is never the only signal (the player adds ✓/✗ and text).
- Don't write "нажмите на зелёную кнопку" — name the button.
- Every interaction works by keyboard and on a phone (the player handles this; don't work around it).

## 9. Before handing over

- [ ] Every goal is practised and checked by the quiz.
- [ ] No placeholder text, no `media/sample.svg`, no unused media (validator warns).
- [ ] Every quiz option is plausible; every question and exercise has an explanation.
- [ ] Slide ids are meaningful and stable.
- [ ] `build.py` has no errors, warnings are understood; `test_course.py` passes.
- [ ] `version` bumped if the course was uploaded before.
