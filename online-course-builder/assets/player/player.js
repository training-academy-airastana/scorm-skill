/*!
 * Standard course player v2.1 — SCORM 1.2.
 * DO NOT EDIT inside a course. All course content lives in course.json (built into content.js).
 * Change the player only in the skill itself, so every course stays identical.
 */
(function () {
  'use strict';

  var C = window.COURSE;
  if (!C || !C.slides) { document.body.textContent = 'content.js is missing or broken.'; return; }

  /* ---------- settings ---------- */
  var DEFAULTS = {
    lang: 'ru',
    navigation: { lockForward: true, requireMediaEnd: true, menu: true },
    quiz: { passingScore: 80, attempts: 0, showCorrect: true },
    exercises: { revealAfter: 3 },
    media: { autoplay: true },
    collect: { url: '' },
    theme: {},
    logo: '',
    strings: {}
  };
  function merge(a, b) {
    var o = {}, k;
    for (k in a) o[k] = a[k];
    for (k in (b || {})) o[k] = (a[k] && typeof a[k] === 'object' && !Array.isArray(a[k]) && typeof b[k] === 'object') ? merge(a[k], b[k]) : b[k];
    return o;
  }
  var S = merge(DEFAULTS, C.settings || {});

  var STRINGS = {
    ru: {
      next: 'Далее', back: 'Назад', play: 'Воспроизвести', pause: 'Пауза', mute: 'Выключить звук', unmute: 'Включить звук',
      volume: 'Громкость', speed: 'Скорость', fullscreen: 'Во весь экран',
      start: 'Начать', resume: 'Продолжить', restart: 'Начать сначала',
      resumeQ: 'Вы уже начинали этот курс. Продолжить с места, где остановились?',
      locked: 'Завершите задание на этом слайде, чтобы перейти дальше',
      lockedMedia: 'Дослушайте или досмотрите до конца, чтобы перейти дальше',
      answer: 'Ответить', correct: 'Верно!', incorrect: 'Неверно.',
      chooseOne: 'Выберите один вариант', chooseMany: 'Выберите все верные варианты',
      check: 'Проверить', reveal: 'Показать ответ', tryAgain: 'Есть ошибки — попробуйте ещё раз.',
      allCorrect: 'Отлично, всё верно!', revealed: 'Правильный ответ показан.',
      submit: 'Отправить ответ', saved: 'Ответ сохранён. Его можно изменить и отправить снова.',
      minChars: 'Минимум символов: {n}', typeHere: 'Введите ваш ответ…',
      flipHint: 'Нажмите на карточку, чтобы перевернуть её', flipped: 'Открыто {a} из {b}',
      ddHint: 'Перетащите элементы в нужные категории (или нажмите на элемент, затем на категорию)',
      sortHint: 'Расставьте элементы в правильном порядке', up: 'Выше', down: 'Ниже',
      blankHint: 'Заполните пропуски',
      again: 'Пройти заново', cont: 'Продолжить',
      score: 'Ваш результат', passed: 'Тест пройден', failed: 'Тест не пройден', passing: 'Проходной балл',
      retake: 'Пройти тест заново', noAttempts: 'Попытки закончились', answeredOf: 'Верных ответов: {a} из {b}',
      correctCount: 'Верных ответов', ofN: '{a} из {b}',
      unanswered: 'Ответьте на все вопросы теста, чтобы увидеть результат.',
      courseDone: 'Курс завершён', courseDoneText: 'Вы прошли все материалы курса. Окно можно закрыть.',
      preview: 'Предпросмотр: прогресс сохраняется только в этом браузере',
      slide: 'Слайд', menu: 'Содержание', close: 'Закрыть',
      mediaError: 'Не удалось загрузить аудио/видео. Можно перейти дальше.',
      transcript: 'Текст диктора', hideTranscript: 'Скрыть текст',
      tabsHint: 'Откройте все разделы, чтобы продолжить', opened: 'Открыто {a} из {b}',
      hotspotHint: 'Нажмите на все отмеченные точки на изображении', hotspotEmpty: 'Здесь появится описание выбранной точки',
      attemptOf: 'Попытка {a} из {b}', attemptsUsed: 'Все попытки теста использованы — результат сохранён.'
    },
    en: {
      next: 'Next', back: 'Back', play: 'Play', pause: 'Pause', mute: 'Mute', unmute: 'Unmute',
      volume: 'Volume', speed: 'Speed', fullscreen: 'Full screen',
      start: 'Start', resume: 'Resume', restart: 'Start over',
      resumeQ: 'You have started this course before. Resume where you left off?',
      locked: 'Complete the task on this slide to continue',
      lockedMedia: 'Listen or watch to the end to continue',
      answer: 'Submit', correct: 'Correct!', incorrect: 'Incorrect.',
      chooseOne: 'Choose one answer', chooseMany: 'Choose all correct answers',
      check: 'Check', reveal: 'Show answer', tryAgain: 'Some answers are wrong — try again.',
      allCorrect: 'Well done, all correct!', revealed: 'The correct answer is shown.',
      submit: 'Submit answer', saved: 'Your answer is saved. You can edit and resubmit it.',
      minChars: 'Minimum characters: {n}', typeHere: 'Type your answer…',
      flipHint: 'Click a card to flip it', flipped: 'Opened {a} of {b}',
      ddHint: 'Drag items into categories (or click an item, then a category)',
      sortHint: 'Put the items in the correct order', up: 'Up', down: 'Down',
      blankHint: 'Fill in the blanks',
      again: 'Try again', cont: 'Continue',
      score: 'Your score', passed: 'Passed', failed: 'Not passed', passing: 'Passing score',
      retake: 'Retake the quiz', noAttempts: 'No attempts left', answeredOf: 'Correct answers: {a} of {b}',
      correctCount: 'Correct answers', ofN: '{a} of {b}',
      unanswered: 'Answer all quiz questions to see your result.',
      courseDone: 'Course complete', courseDoneText: 'You have finished the course. You can close this window.',
      preview: 'Preview mode: progress is saved in this browser only',
      slide: 'Slide', menu: 'Contents', close: 'Close',
      mediaError: 'The audio/video could not be loaded. You can continue.',
      transcript: 'Transcript', hideTranscript: 'Hide transcript',
      tabsHint: 'Open every section to continue', opened: 'Opened {a} of {b}',
      hotspotHint: 'Click every marked point on the image', hotspotEmpty: 'The description of the selected point appears here',
      attemptOf: 'Attempt {a} of {b}', attemptsUsed: 'All quiz attempts are used — your result is saved.'
    }
  };
  var T = merge(STRINGS[S.lang] || STRINGS.ru, S.strings);
  function t(k, vars) { var s = T[k] || k; for (var v in (vars || {})) s = s.replace('{' + v + '}', vars[v]); return s; }
  function sentences() { return Array.prototype.filter.call(arguments, Boolean).map(function (x) { return /[.!?…]$/.test(x) ? x : x + '.'; }).join(' '); }

  /* ---------- helpers ---------- */
  function h(tag, attrs) {
    var el = document.createElement(tag), k;
    for (k in (attrs || {})) {
      var v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'text') el.textContent = v;
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c == null || c === false) continue;
      if (Array.isArray(c)) c.forEach(function (x) { if (x) el.appendChild(typeof x === 'string' ? document.createTextNode(x) : x); });
      else el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    }
    return el;
  }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function fmt(s) { if (!isFinite(s)) s = 0; s = Math.floor(s); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function norm(s) { return String(s).trim().toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' '); }
  function plain(html) { var d = document.createElement('div'); d.innerHTML = html || ''; return (d.textContent || '').replace(/\s+/g, ' ').trim(); }
  function pct(v) { v = parseFloat(v); return isFinite(v) ? Math.max(0, Math.min(100, v)) : 50; }

  var ICON = {
    play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>',
    vol: '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>',
    mute: '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm18.6 6.2-1.4 1.4L17 13.4l-3.2 3.2-1.4-1.4L15.6 12l-3.2-3.2 1.4-1.4L17 10.6l3.2-3.2 1.4 1.4L18.4 12z"/></svg>',
    prev: '<svg viewBox="0 0 24 24"><path d="M15.4 7.4 14 6l-6 6 6 6 1.4-1.4L10.8 12z"/></svg>',
    next: '<svg viewBox="0 0 24 24"><path d="M8.6 16.6 10 18l6-6-6-6-1.4 1.4 4.6 4.6z"/></svg>',
    fs: '<svg viewBox="0 0 24 24"><path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/></svg>',
    menu: '<svg viewBox="0 0 24 24"><path d="M3 6h18v2H3zm0 5h18v2H3zm0 5h18v2H3z"/></svg>',
    close: '<svg viewBox="0 0 24 24"><path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><path d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5zm-3 8V7a3 3 0 0 1 6 0v3H9z"/></svg>'
  };

  /* ---------- slides ---------- */
  var slides = C.slides.slice();
  slides.forEach(function (s, i) { if (!s.id) s.id = 's' + (i + 1); });
  var quizSlides = slides.filter(function (s) { return s.type === 'quiz'; });
  if (quizSlides.length && !slides.some(function (s) { return s.type === 'results'; })) {
    slides.push({ id: slides.some(function (s) { return s.id === 'results'; }) ? 'results-auto' : 'results', type: 'results' });
  }

  /* ---------- state & persistence ---------- */
  var state = { i: 0, d: {}, q: {}, o: {}, x: {}, a: 1, st: '' };
  var LS_KEY = 'course:' + (C.id || C.title || 'course');
  var lms = window.SCORM && window.SCORM.init();
  var finalStatus = false;

  function serialize() {
    var data = { v: 1, i: state.i, d: Object.keys(state.d), q: state.q, o: state.o, x: state.x, a: state.a, st: state.st };
    var s = JSON.stringify(data), MAX = 4000; // SCORM 1.2 limit is 4096 chars
    // 1) shorten stored open answers (the full text already went to interactions / collect.url)
    [400, 200, 100, 0].forEach(function (cut) {
      if (s.length <= MAX) return;
      for (var k in data.o) data.o[k] = String(data.o[k]).slice(0, cut);
      s = JSON.stringify(data);
    });
    // 2) drop the cosmetic exercise UI state: completion flags (d) and quiz answers (q) are kept
    if (s.length > MAX) { data.x = {}; s = JSON.stringify(data); }
    if (s.length > MAX && window.console) console.warn('[player] suspend_data is ' + s.length + ' chars (> 4096): the course has too many slides for one SCORM 1.2 package');
    return s;
  }
  function save(doCommit) {
    var s = serialize();
    if (lms) {
      SCORM.set('cmi.core.lesson_location', String(state.i));
      if (!SCORM.set('cmi.suspend_data', s) && window.console) console.warn('[player] LMS rejected suspend_data (' + s.length + ' chars) — resume may lose progress');
      if (doCommit) SCORM.commit();
    } else {
      try { localStorage.setItem(LS_KEY, s); } catch (e) {}
    }
  }
  function load() {
    var raw = '';
    if (lms) raw = SCORM.get('cmi.suspend_data');
    else { try { raw = localStorage.getItem(LS_KEY) || ''; } catch (e) {} }
    if (!raw) return false;
    try {
      var d = JSON.parse(raw);
      state.i = Math.min(Math.max(parseInt(d.i, 10) || 0, 0), slides.length - 1);
      state.d = {}; (d.d || []).forEach(function (id) { state.d[id] = 1; });
      state.q = d.q || {}; state.o = d.o || {}; state.x = d.x || {}; state.a = d.a || 1; state.st = d.st || '';
      return state.i > 0 || Object.keys(state.d).length > 0;
    } catch (e) { return false; }
  }
  function learner() {
    return lms ? { id: SCORM.get('cmi.core.student_id'), name: SCORM.get('cmi.core.student_name') } : { id: 'preview', name: 'preview' };
  }
  function collect(slide, payload) {
    if (!S.collect || !S.collect.url) return;
    var body = merge({ course: C.id || C.title, slide: slide.id, learner: learner(), time: new Date().toISOString() }, payload);
    try { fetch(S.collect.url, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) }); } catch (e) {}
  }

  /* ---------- scoring & status ---------- */
  function quizResult() {
    var total = quizSlides.length, answered = 0, ok = 0;
    quizSlides.forEach(function (s) { var r = state.q[s.id]; if (r) { answered++; if (r.ok) ok++; } });
    return { total: total, answered: answered, ok: ok, score: total ? Math.round(ok / total * 100) : 0 };
  }
  function evaluate() {
    if (quizSlides.length) {
      var r = quizResult();
      if (r.answered === r.total) {
        var pass = r.score >= S.quiz.passingScore;
        if (state.st !== 'passed') state.st = pass ? 'passed' : 'failed';
        if (lms) {
          SCORM.set('cmi.core.score.min', '0'); SCORM.set('cmi.core.score.max', '100');
          SCORM.set('cmi.core.score.raw', String(r.score));
          SCORM.set('cmi.core.lesson_status', state.st);
        }
        finalStatus = state.st === 'passed' || !attemptsLeft();
      }
    } else {
      var all = slides.every(function (s) { return state.d[s.id]; });
      if (all && state.st !== 'completed') {
        state.st = 'completed';
        if (lms) SCORM.set('cmi.core.lesson_status', 'completed');
      }
      finalStatus = state.st === 'completed';
    }
  }
  function attemptsLeft() { return !S.quiz.attempts || state.a < S.quiz.attempts; }

  /* ---------- layout ---------- */
  var root = document.getElementById('app');
  if (S.theme) {
    var map = { primary: '--cp-primary', accent: '--cp-accent', background: '--cp-bg', surface: '--cp-surface', text: '--cp-text', font: '--cp-font', radius: '--cp-radius' };
    for (var tk in map) if (S.theme[tk]) document.documentElement.style.setProperty(map[tk], S.theme[tk]);
  }
  // text on a course colour must stay readable whatever colour the course picks (a pale yellow brand included)
  function lightness(color) {
    var probe = document.createElement('span'); probe.style.color = color; document.body.appendChild(probe);
    var c = getComputedStyle(probe).color; probe.remove();
    var ok = /oklch\(\s*([\d.]+)(%?)/.exec(c);
    if (ok) return ok[2] ? ok[1] / 100 : +ok[1];
    var m = c.match(/[\d.]+/g); if (!m || m.length < 3) return 0;
    var lin = m.slice(0, 3).map(function (v) { v = v / 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return Math.cbrt(0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]); // ≈ perceptual lightness 0..1
  }
  ['primary', 'accent'].forEach(function (k) {
    var v = getComputedStyle(document.documentElement).getPropertyValue('--cp-' + k).trim();
    if (v) document.documentElement.style.setProperty('--cp-on-' + k, lightness(v) > 0.68 ? 'oklch(16% 0 0)' : 'oklch(99.5% 0.003 100)');
  });
  document.documentElement.lang = S.lang;
  document.title = C.title || 'Course';

  var elCounter = h('div', { class: 'cp-counter' });
  var elSection = h('div', { class: 'cp-header-section' });
  var lastSec = null, secOf = [];
  var segs = slides.map(function (s, k) {
    var startsSection = s.section && s.section !== lastSec; lastSec = s.section || lastSec; secOf[k] = lastSec;
    return h('span', { class: 'cp-seg' + (startsSection && k > 0 ? ' cp-seg-section' : '') });
  });
  var btnMenu = S.navigation.menu ? h('button', { class: 'cp-icon cp-menu-btn', type: 'button', 'aria-label': t('menu'), title: t('menu'), 'aria-expanded': 'false', html: ICON.menu, onclick: function () { toggleMenu(); } }) : null;
  var menuPanel = h('aside', { class: 'cp-menu', hidden: true, 'aria-label': t('menu') });
  var menuScrim = h('div', { class: 'cp-menu-scrim', hidden: true, onclick: function () { toggleMenu(false); } });
  var header = h('header', { class: 'cp-header' },
    btnMenu,
    S.logo ? h('img', { class: 'cp-logo', src: S.logo, alt: '' }) : null,
    h('div', { class: 'cp-titles' }, h('div', { class: 'cp-course-title', text: C.title || '' }), elSection),
    elCounter);
  var progress = h('div', { class: 'cp-progress', role: 'progressbar', 'aria-label': 'progress', 'aria-valuemin': '0', 'aria-valuemax': '100' }, segs);
  var stage = h('main', { class: 'cp-stage', id: 'cp-stage', tabindex: '-1' });

  var btnBack = h('button', { class: 'cp-btn cp-nav', type: 'button', html: ICON.prev + '<span>' + t('back') + '</span>', onclick: function () { go(state.i - 1); } });
  var btnNext = h('button', { class: 'cp-btn cp-nav cp-next', type: 'button', html: '<span>' + t('next') + '</span>' + ICON.next, onclick: function () { go(state.i + 1); } });
  var btnPlay = h('button', { class: 'cp-icon', type: 'button', 'aria-label': t('play'), title: t('play'), html: ICON.play, onclick: togglePlay });
  var seek = h('input', { class: 'cp-seek', type: 'range', min: '0', max: '1000', value: '0', 'aria-label': 'seek' });
  var timeEl = h('span', { class: 'cp-time', text: '0:00 / 0:00' });
  var btnMute = h('button', { class: 'cp-icon', type: 'button', 'aria-label': t('mute'), title: t('mute'), html: ICON.vol, onclick: toggleMute });
  var vol = h('input', { class: 'cp-vol', type: 'range', min: '0', max: '1', step: '0.05', value: '1', 'aria-label': t('volume'), title: t('volume') });
  var speedSel = h('select', { class: 'cp-speed', 'aria-label': t('speed'), title: t('speed') },
    [0.75, 1, 1.25, 1.5, 1.75, 2].map(function (r) { return h('option', { value: String(r), text: r + '×' }); }));
  speedSel.value = '1';
  var mediaBox = h('div', { class: 'cp-media' }, btnPlay, seek, timeEl, btnMute, vol, speedSel);
  var lockHint = h('div', { class: 'cp-lockhint', role: 'status', hidden: true });
  var footer = h('footer', { class: 'cp-controls' }, btnBack, mediaBox, btnNext);
  var overlay = h('div', { class: 'cp-overlay', hidden: true });
  var previewBadge = lms ? null : h('div', { class: 'cp-preview', text: t('preview') });

  root.appendChild(header); root.appendChild(progress); root.appendChild(stage); root.appendChild(lockHint);
  root.appendChild(footer); root.appendChild(menuScrim); root.appendChild(menuPanel); root.appendChild(overlay); if (previewBadge) root.appendChild(previewBadge);

  /* ---------- media ---------- */
  var media = null, maxWatched = 0, gated = false;
  var prefs = { vol: 1, muted: false, rate: 1 };
  try { var pp = JSON.parse(localStorage.getItem('course-player-prefs') || 'null'); if (pp) prefs = merge(prefs, pp); } catch (e) {}
  vol.value = prefs.vol; speedSel.value = String(prefs.rate);
  function savePrefs() { try { localStorage.setItem('course-player-prefs', JSON.stringify(prefs)); } catch (e) {} }

  function applyPrefs() {
    if (!media) return;
    media.volume = prefs.vol; media.muted = prefs.muted;
    media.defaultPlaybackRate = prefs.rate; media.playbackRate = prefs.rate;
  }
  function attachMedia(el, gate, onEnd) {
    media = el; gated = gate;
    var already = state.d[currentSlide().id];
    maxWatched = already ? Infinity : 0;
    applyPrefs();
    el.addEventListener('loadedmetadata', function () { applyPrefs(); updateTime(); });
    el.addEventListener('timeupdate', function () {
      if (!el.seeking && el.currentTime > maxWatched && el.currentTime - maxWatched < 3) maxWatched = el.currentTime;
      updateTime();
    });
    el.addEventListener('seeking', function () {
      if (gated && S.navigation.lockForward && el.currentTime > maxWatched + 0.5) el.currentTime = maxWatched;
    });
    el.addEventListener('play', updatePlay);
    el.addEventListener('pause', updatePlay);
    el.addEventListener('ended', function () { maxWatched = Infinity; updatePlay(); if (onEnd) onEnd(); });
    // a missing/unsupported file must never trap the learner on a gated slide
    el.addEventListener('error', function () {
      if (media !== el) return;
      maxWatched = Infinity; gated = false; setMediaEnabled(false);
      var slideEl = stage.querySelector('.cp-slide');
      if (slideEl && !slideEl.querySelector('.cp-media-error')) slideEl.appendChild(h('div', { class: 'cp-feedback cp-fb-bad cp-media-error', role: 'alert', text: t('mediaError') }));
      if (window.console) console.warn('[player] media failed to load:', el.currentSrc || el.src);
      if (onEnd) onEnd();
    });
    mediaBox.classList.remove('cp-disabled');
    setMediaEnabled(true);
    updatePlay(); updateTime();
  }
  function detachMedia() {
    if (media) { try { media.pause(); } catch (e) {} }
    media = null; gated = false;
    setMediaEnabled(false);
    seek.value = 0; timeEl.textContent = '0:00 / 0:00'; updatePlay();
  }
  function setMediaEnabled(on) {
    mediaBox.classList.toggle('cp-disabled', !on);
    [btnPlay, seek].forEach(function (x) { x.disabled = !on; });
  }
  function togglePlay() { if (!media) return; if (media.paused) { var p = media.play(); if (p && p.catch) p.catch(function () {}); } else media.pause(); }
  function toggleMute() { prefs.muted = !prefs.muted; applyPrefs(); updateMute(); savePrefs(); }
  function updatePlay() {
    var playing = media && !media.paused;
    btnPlay.innerHTML = playing ? ICON.pause : ICON.play;
    btnPlay.setAttribute('aria-label', playing ? t('pause') : t('play'));
    btnPlay.title = playing ? t('pause') : t('play');
  }
  function updateMute() {
    var m = prefs.muted || prefs.vol == 0;
    btnMute.innerHTML = m ? ICON.mute : ICON.vol;
    btnMute.title = m ? t('unmute') : t('mute');
    btnMute.setAttribute('aria-label', btnMute.title);
  }
  function updateTime() {
    if (!media) return;
    var d = media.duration || 0;
    timeEl.textContent = fmt(media.currentTime) + ' / ' + fmt(d);
    if (!seeking) seek.value = d ? Math.round(media.currentTime / d * 1000) : 0;
    var lim = (gated && S.navigation.lockForward && isFinite(maxWatched) && d) ? Math.min(maxWatched / d * 100, 100) : 100;
    seek.style.setProperty('--cp-watched', lim + '%');
  }
  var seeking = false;
  seek.addEventListener('input', function () { seeking = true; });
  seek.addEventListener('change', function () {
    seeking = false;
    if (!media || !media.duration) return;
    var target = seek.value / 1000 * media.duration;
    if (gated && S.navigation.lockForward && target > maxWatched) target = maxWatched;
    media.currentTime = target; updateTime();
  });
  vol.addEventListener('input', function () { prefs.vol = parseFloat(vol.value); prefs.muted = false; applyPrefs(); updateMute(); savePrefs(); });
  speedSel.addEventListener('change', function () { prefs.rate = parseFloat(speedSel.value); applyPrefs(); savePrefs(); });
  updateMute();

  /* ---------- navigation ---------- */
  function currentSlide() { return slides[state.i]; }
  function isDone(s) { return !!state.d[s.id]; }
  function canNext() { return !S.navigation.lockForward || isDone(currentSlide()); }

  function complete(slide) {
    if (state.d[slide.id]) return;
    state.d[slide.id] = 1;
    evaluate(); save(true); updateNav();
    if (slide === currentSlide() && state.i < slides.length - 1) {
      btnNext.classList.remove('cp-pulse'); void btnNext.offsetWidth; btnNext.classList.add('cp-pulse');
    }
  }
  function updateNav() {
    var s = currentSlide();
    btnBack.disabled = state.i === 0;
    var last = state.i === slides.length - 1;
    btnNext.disabled = last;
    btnNext.classList.toggle('cp-locked', !last && !canNext());
    btnNext.setAttribute('aria-disabled', (!last && !canNext()) ? 'true' : 'false');
    var doneCount = slides.filter(isDone).length;
    segs.forEach(function (seg, k) {
      seg.classList.toggle('cp-seg-done', isDone(slides[k]));
      seg.classList.toggle('cp-seg-current', k === state.i);
    });
    elSection.textContent = plain(secOf[state.i] || '');
    progress.setAttribute('aria-valuenow', Math.round(doneCount / slides.length * 100));
    elCounter.textContent = (state.i + 1) + ' / ' + slides.length;
    lockHint.textContent = '';
    lockHint.hidden = true;
    if (!last && !canNext()) lockHint.dataset.msg = (s.type === 'video' || s.type === 'content') ? t('lockedMedia') : t('locked');
  }
  var hintTimer;
  function showLockHint() {
    lockHint.innerHTML = ICON.lock + '<span>' + (lockHint.dataset.msg || t('locked')) + '</span>';
    lockHint.hidden = false;
    btnNext.classList.remove('cp-shake'); void btnNext.offsetWidth; btnNext.classList.add('cp-shake');
    clearTimeout(hintTimer); hintTimer = setTimeout(function () { lockHint.hidden = true; }, 3500);
  }
  function go(i) {
    if (i < 0 || i >= slides.length || i === state.i) return;
    if (i > state.i) {
      for (var k = state.i; k < i; k++) if (S.navigation.lockForward && !isDone(slides[k])) { if (k === state.i) showLockHint(); return; }
    }
    state.i = i; render(); save(true);
  }

  /* ---------- table of contents ---------- */
  function reachable(i) {
    if (!S.navigation.lockForward) return true;
    for (var k = 0; k < i; k++) if (!isDone(slides[k])) return false;
    return true;
  }
  function slideLabel(s, i) { return plain(s.menuTitle || s.title) || (t('slide') + ' ' + (i + 1)); }
  function drawMenu() {
    menuPanel.innerHTML = '';
    menuPanel.appendChild(h('div', { class: 'cp-menu-head' }, h('strong', { text: t('menu') }),
      h('button', { class: 'cp-icon', type: 'button', 'aria-label': t('close'), title: t('close'), html: ICON.close, onclick: function () { toggleMenu(false); } })));
    var list = h('ol', { class: 'cp-menu-list' }), lastSec = null;
    slides.forEach(function (s, i) {
      if (s.section && s.section !== lastSec) { lastSec = s.section; list.appendChild(h('li', { class: 'cp-menu-sec', text: plain(s.section) })); }
      var ok = reachable(i), cur = i === state.i, done = isDone(s);
      list.appendChild(h('li', null, h('button', {
        class: 'cp-menu-item' + (cur ? ' cp-current' : '') + (done ? ' cp-done' : ''), type: 'button', disabled: !ok,
        'aria-current': cur ? 'step' : null, onclick: function () { toggleMenu(false); go(i); }
      }, h('span', { class: 'cp-menu-num', html: done ? '✓' : (ok ? String(i + 1) : ICON.lock) }), h('span', { class: 'cp-menu-text', text: slideLabel(s, i) }))));
    });
    menuPanel.appendChild(list);
  }
  function toggleMenu(force) {
    var open = typeof force === 'boolean' ? force : menuPanel.hidden;
    if (open) drawMenu();
    menuPanel.hidden = !open; menuScrim.hidden = !open;
    if (btnMenu) btnMenu.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) { var c = menuPanel.querySelector('.cp-current') || menuPanel.querySelector('button'); if (c) c.focus(); }
    else if (btnMenu) btnMenu.focus();
  }

  /* ---------- rendering ---------- */
  function render() {
    detachMedia();
    var s = currentSlide();
    stage.innerHTML = '';
    var R = RENDER[s.type] || RENDER.content;
    var wrap = h('section', { class: 'cp-slide cp-type-' + s.type, 'data-slide': s.id });
    if (s.title) wrap.appendChild(h('h1', { class: 'cp-slide-title', html: s.title }));
    var out = R(s, wrap) || {};
    if (s.transcript) {
      var tr = h('div', { class: 'cp-transcript', hidden: true, html: s.transcript });
      var tb = h('button', { class: 'cp-btn cp-transcript-btn', type: 'button', 'aria-expanded': 'false', text: t('transcript'), onclick: function () {
        tr.hidden = !tr.hidden; tb.textContent = tr.hidden ? t('transcript') : t('hideTranscript'); tb.setAttribute('aria-expanded', String(!tr.hidden));
      } });
      wrap.appendChild(h('div', { class: 'cp-transcript-box' }, tb, tr));
    }
    // narration audio (any slide type)
    if (!out.media && s.audio) {
      var au = h('audio', { src: s.audio, preload: 'auto' });
      wrap.appendChild(au);
      out.media = au;
      if (s.type === 'content' || s.type === 'results') out.gate = S.navigation.requireMediaEnd && s.requireMediaEnd !== false;
    }
    stage.appendChild(wrap);
    if (out.media) {
      var gate = !!out.gate && !isDone(s);
      attachMedia(out.media, gate, function () { if (out.gate) complete(s); });
      if (S.media.autoplay && started && s.autoplay !== false) { var p = out.media.play(); if (p && p.catch) p.catch(function () {}); }
    }
    if (!out.gate && !out.interactive) complete(s);
    updateNav();
    if (s.type === 'results') { evaluate(); save(true); }
    stage.scrollTop = 0;
    try { stage.focus({ preventScroll: true }); } catch (e) {}
  }

  function pic(src, alt, cls) {
    if (!src) return null;
    return h('img', { class: cls || 'cp-img', src: src, alt: alt || '', loading: 'lazy' });
  }
  function feedbackBox() { return h('div', { class: 'cp-feedback', role: 'status', 'aria-live': 'polite' }); }
  function setFeedback(box, kind, html) { box.className = 'cp-feedback cp-fb-' + kind; box.innerHTML = html; }

  var RENDER = {};

  /* content: text + optional image + optional bullets + optional narration */
  RENDER.content = function (s, wrap) {
    var layout = s.layout || (s.image ? 'image-right' : 'text');
    var text = h('div', { class: 'cp-text' },
      s.body ? h('div', { class: 'cp-body', html: s.body }) : null,
      s.bullets ? h('ul', { class: 'cp-bullets' }, s.bullets.map(function (b) { return h('li', { html: b }); })) : null,
      s.callout ? h('div', { class: 'cp-callout', html: s.callout }) : null);
    var img = s.image ? h('figure', { class: 'cp-figure' }, pic(s.image, s.imageAlt), s.caption ? h('figcaption', { html: s.caption }) : null) : null;
    wrap.appendChild(h('div', { class: 'cp-layout cp-layout-' + layout }, img && (layout === 'image-left' || layout === 'image-top') ? [img, text] : [text, img]));
    return { gate: false };
  };

  /* video */
  RENDER.video = function (s, wrap) {
    var v = h('video', { class: 'cp-video', src: s.src, poster: s.poster, preload: 'metadata', playsinline: true });
    if (s.captions) v.appendChild(h('track', { kind: 'subtitles', src: s.captions, srclang: S.lang, label: 'Subtitles', default: true }));
    v.addEventListener('click', togglePlay);
    var fsBtn = h('button', { class: 'cp-icon cp-fs', type: 'button', title: t('fullscreen'), 'aria-label': t('fullscreen'), html: ICON.fs, onclick: function () {
      var box = v.parentNode; if (document.fullscreenElement) document.exitFullscreen(); else if (box.requestFullscreen) box.requestFullscreen();
    } });
    wrap.appendChild(h('div', { class: 'cp-video-box' }, v, fsBtn));
    if (s.body) wrap.appendChild(h('div', { class: 'cp-body cp-below', html: s.body }));
    return { media: v, gate: S.navigation.requireMediaEnd && s.requireMediaEnd !== false };
  };

  /* quiz: one question per slide */
  RENDER.quiz = function (s, wrap) {
    var correctIdx = [];
    s.options.forEach(function (o, i) { if (o.correct) correctIdx.push(i); });
    var multiple = s.multiple != null ? s.multiple : correctIdx.length > 1;
    var order = s.options.map(function (_, i) { return i; });
    if (s.shuffle !== false) order = shuffle(order);
    var prev = state.q[s.id];
    var name = 'q_' + s.id;
    var fb = feedbackBox();
    var inputs = [];
    var list = h('div', { class: 'cp-options', role: multiple ? 'group' : 'radiogroup' }, order.map(function (i) {
      var inp = h('input', { type: multiple ? 'checkbox' : 'radio', name: name, value: String(i) });
      inputs.push(inp);
      inp.addEventListener('change', function () { btn.disabled = !inputs.some(function (x) { return x.checked; }); });
      return h('label', { class: 'cp-option' }, inp, h('span', { class: 'cp-option-text', html: s.options[i].text }));
    }));
    var btn = h('button', { class: 'cp-btn cp-primary', type: 'button', text: t('answer'), disabled: true, onclick: submit });
    wrap.appendChild(h('div', { class: 'cp-question', html: s.question }));
    if (s.image) wrap.appendChild(h('figure', { class: 'cp-figure cp-q-figure' }, pic(s.image, s.imageAlt)));
    var hint = multiple ? t('chooseMany') : t('chooseOne');
    if (S.quiz.attempts > 1) hint = sentences(hint, t('attemptOf', { a: Math.min(state.a, S.quiz.attempts), b: S.quiz.attempts }));
    wrap.appendChild(h('div', { class: 'cp-hint', text: hint }));
    wrap.appendChild(list); wrap.appendChild(h('div', { class: 'cp-actions' }, btn)); wrap.appendChild(fb);

    function show(sel, ok) {
      inputs.forEach(function (inp) {
        var i = +inp.value, lab = inp.parentNode;
        inp.checked = sel.indexOf(i) >= 0; inp.disabled = true;
        if (S.quiz.showCorrect && s.options[i].correct) lab.classList.add('cp-right');
        if (sel.indexOf(i) >= 0 && !s.options[i].correct) lab.classList.add('cp-wrong');
        if (!S.quiz.showCorrect && sel.indexOf(i) >= 0 && s.options[i].correct) lab.classList.add('cp-right');
      });
      btn.hidden = true;
      var msg = ok ? ((s.feedback && s.feedback.correct) || t('correct')) : ((s.feedback && s.feedback.incorrect) || t('incorrect'));
      setFeedback(fb, ok ? 'ok' : 'bad', '<strong>' + msg + '</strong>' + (s.explanation ? '<div>' + s.explanation + '</div>' : ''));
    }
    function submit() {
      var sel = inputs.filter(function (x) { return x.checked; }).map(function (x) { return +x.value; }).sort(function (a, b) { return a - b; });
      var ok = sel.length === correctIdx.length && sel.every(function (v, k) { return v === correctIdx[k]; });
      state.q[s.id] = { s: sel, ok: ok };
      var letters = function (arr) { return arr.map(function (i) { return String.fromCharCode(97 + i); }).join(','); };
      if (lms) SCORM.interaction({ id: s.id, type: 'choice', response: letters(sel), pattern: correctIdx.length > 1 ? '{' + letters(correctIdx) + '}' : letters(correctIdx), result: ok ? 'correct' : 'wrong' });
      show(sel, ok);
      complete(s);
    }
    if (prev) show(prev.s, prev.ok);
    return { interactive: !prev };
  };

  /* open question — collected */
  RENDER.open = function (s, wrap) {
    var min = s.minLength || 0;
    var ta = h('textarea', { class: 'cp-textarea', rows: s.rows || 6, placeholder: s.placeholder || t('typeHere'), 'aria-label': 'answer' });
    ta.value = state.o[s.id] || '';
    var count = h('div', { class: 'cp-count' });
    var fb = feedbackBox();
    var btn = h('button', { class: 'cp-btn cp-primary', type: 'button', text: t('submit'), onclick: submit });
    function upd() {
      var n = ta.value.trim().length;
      count.textContent = n + (min ? ' / ' + t('minChars', { n: min }) : '');
      btn.disabled = n < Math.max(min, 1);
    }
    ta.addEventListener('input', upd); upd();
    wrap.appendChild(h('div', { class: 'cp-question', html: s.question }));
    if (s.hint) wrap.appendChild(h('div', { class: 'cp-hint', html: s.hint }));
    wrap.appendChild(ta); wrap.appendChild(h('div', { class: 'cp-actions' }, btn, count)); wrap.appendChild(fb);
    if (state.o[s.id] != null && isDone(s)) setFeedback(fb, 'ok', t('saved') + (s.response ? '<div>' + s.response + '</div>' : ''));
    function submit() {
      var val = ta.value.trim();
      state.o[s.id] = val;
      if (lms) SCORM.interaction({ id: s.id, type: 'fill-in', response: val.replace(/[\r\n]+/g, ' '), result: 'neutral' });
      collect(s, { type: 'open', question: s.question.replace(/<[^>]+>/g, ''), answer: val });
      setFeedback(fb, 'ok', t('saved') + (s.response ? '<div>' + s.response + '</div>' : ''));
      complete(s); save(true);
    }
    return { interactive: true };
  };

  /* flip cards */
  RENDER.cards = function (s, wrap) {
    var seen = (state.x[s.id] && state.x[s.id].f) || [];
    var status = h('div', { class: 'cp-hint' });
    function upd() { status.textContent = sentences(t('flipped', { a: seen.length, b: s.cards.length }), t('flipHint')); }
    if (s.instruction) wrap.appendChild(h('div', { class: 'cp-instruction', html: s.instruction }));
    wrap.appendChild(status);
    wrap.appendChild(h('div', { class: 'cp-cards' }, s.cards.map(function (c, i) {
      var card = h('button', { class: 'cp-card' + (seen.indexOf(i) >= 0 ? ' cp-seen' : ''), type: 'button', 'aria-pressed': 'false' },
        h('div', { class: 'cp-card-inner' },
          h('div', { class: 'cp-card-face cp-card-front' }, c.image ? pic(c.image, '', 'cp-card-img') : null, h('div', { html: c.front })),
          h('div', { class: 'cp-card-face cp-card-back', html: c.back })));
      card.addEventListener('click', function () {
        var on = card.classList.toggle('cp-flipped');
        card.setAttribute('aria-pressed', on ? 'true' : 'false');
        if (seen.indexOf(i) < 0) {
          seen.push(i); card.classList.add('cp-seen');
          state.x[s.id] = { f: seen }; upd();
          if (seen.length >= s.cards.length) complete(s); else save(false);
        }
      });
      return card;
    })));
    upd();
    return { interactive: s.requireAll !== false };
  };

  function revealable(s, attempts, actions, doReveal) {
    var n = S.exercises.revealAfter;
    if (!n || attempts < n || actions.querySelector('.cp-reveal')) return;
    actions.appendChild(h('button', { class: 'cp-btn cp-reveal', type: 'button', text: t('reveal'), onclick: doReveal }));
  }

  /* drag & drop into categories */
  RENDER.dragdrop = function (s, wrap) {
    var solved = state.x[s.id] && state.x[s.id].ok;
    var tries = 0, selected = null, firstTry = null;
    var fb = feedbackBox();
    var pool = h('div', { class: 'cp-dd-pool', 'data-zone': '' });
    var zones = s.categories.map(function (c) {
      var body = h('div', { class: 'cp-dd-items', 'data-zone': c.id });
      return h('div', { class: 'cp-dd-zone' }, h('div', { class: 'cp-dd-label', html: c.label }), body);
    });
    var chips = shuffle(s.items.map(function (it, i) { return i; })).map(function (i) {
      var chip = h('div', { class: 'cp-chip', draggable: 'true', tabindex: '0', role: 'button', 'data-i': String(i), html: s.items[i].text });
      chip.addEventListener('dragstart', function (e) { e.dataTransfer.setData('text/plain', String(i)); chip.classList.add('cp-dragging'); });
      chip.addEventListener('dragend', function () { chip.classList.remove('cp-dragging'); });
      chip.addEventListener('click', function (e) {
        e.stopPropagation();
        // with another chip selected, tapping a chip that sits in a different zone means "drop here"
        if (selected && selected !== chip && chip.parentNode !== selected.parentNode) { dropTo(chip.parentNode, selected); return; }
        select(chip);
      });
      chip.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(chip); } });
      return chip;
    });
    chips.forEach(function (c) { pool.appendChild(c); });
    function select(chip) {
      if (chip.classList.contains('cp-locked-item')) return;
      if (selected) selected.classList.remove('cp-selected');
      selected = selected === chip ? null : chip;
      if (selected) selected.classList.add('cp-selected');
      wrap.classList.toggle('cp-has-selection', !!selected);
    }
    function dropTo(target, chip) {
      if (!chip || chip.classList.contains('cp-locked-item')) return;
      chip.classList.remove('cp-selected', 'cp-wrong-item'); selected = null; wrap.classList.remove('cp-has-selection');
      target.appendChild(chip); updBtn();
    }
    [pool].concat(zones.map(function (z) { return z.querySelector('.cp-dd-items'); })).forEach(function (target) {
      var box = target.classList.contains('cp-dd-pool') ? target : target.parentNode;
      box.setAttribute('tabindex', '0'); box.setAttribute('role', 'button');
      box.addEventListener('keydown', function (e) {
        if (e.target !== box || (e.key !== 'Enter' && e.key !== ' ')) return;
        e.preventDefault(); if (selected) { var c = selected; dropTo(target, c); c.focus(); }
      });
      box.addEventListener('dragover', function (e) { e.preventDefault(); box.classList.add('cp-over'); });
      box.addEventListener('dragleave', function () { box.classList.remove('cp-over'); });
      box.addEventListener('drop', function (e) {
        e.preventDefault(); box.classList.remove('cp-over');
        var i = e.dataTransfer.getData('text/plain');
        dropTo(target, wrap.querySelector('.cp-chip[data-i="' + i + '"]'));
      });
      box.addEventListener('click', function () { if (selected) dropTo(target, selected); });
    });
    var btn = h('button', { class: 'cp-btn cp-primary', type: 'button', text: t('check'), onclick: check });
    var actions = h('div', { class: 'cp-actions' }, btn);
    function updBtn() { btn.disabled = pool.children.length > 0; }
    function placeAllCorrect() {
      chips.forEach(function (chip) {
        var cat = s.items[+chip.dataset.i].category;
        wrap.querySelector('.cp-dd-items[data-zone="' + cat + '"]').appendChild(chip);
        chip.classList.remove('cp-wrong-item'); chip.classList.add('cp-right-item', 'cp-locked-item'); chip.draggable = false;
      });
      btn.hidden = true; var r = actions.querySelector('.cp-reveal'); if (r) r.remove();
    }
    function finish(revealed) {
      placeAllCorrect(); state.x[s.id] = { ok: 1 };
      setFeedback(fb, 'ok', '<strong>' + (revealed ? t('revealed') : ((s.feedback && s.feedback.correct) || t('allCorrect'))) + '</strong>' + (s.explanation ? '<div>' + s.explanation + '</div>' : ''));
      if (lms) {
        // SCORM 1.2 matching format: "<item>.<category>,…" with single characters; fall back to 'performance' if it does not fit
        var fits = s.items.length <= 10 && s.categories.length <= 26;
        var catChar = function (cid) { for (var k = 0; k < s.categories.length; k++) if (s.categories[k].id === cid) return String.fromCharCode(97 + k); return 'z'; };
        var pattern = s.items.map(function (it, k) { return k + '.' + catChar(it.category); }).join(',');
        SCORM.interaction(fits
          ? { id: s.id, type: 'matching', response: firstTry || pattern, pattern: '{' + pattern + '}', result: tries === 1 && !revealed ? 'correct' : 'wrong' }
          : { id: s.id, type: 'performance', response: revealed ? 'revealed' : 'solved:' + tries, result: tries === 1 && !revealed ? 'correct' : 'wrong' });
      }
      complete(s);
    }
    function check() {
      tries++;
      if (tries === 1) {
        var cats = {}; s.categories.forEach(function (c, k) { cats[c.id] = String.fromCharCode(97 + k); });
        firstTry = chips.map(function (chip) { return { i: +chip.dataset.i, z: cats[chip.parentNode.dataset.zone] || 'z' }; })
          .sort(function (a, b) { return a.i - b.i; }).map(function (x) { return x.i + '.' + x.z; }).join(',');
      }
      var wrong = 0;
      chips.forEach(function (chip) {
        var zone = chip.parentNode.dataset.zone;
        if (zone === s.items[+chip.dataset.i].category) { chip.classList.add('cp-right-item', 'cp-locked-item'); chip.draggable = false; }
        else { wrong++; chip.classList.add('cp-wrong-item'); }
      });
      if (!wrong) return finish(false);
      setFeedback(fb, 'bad', (s.feedback && s.feedback.incorrect) || t('tryAgain'));
      setTimeout(function () { chips.forEach(function (c) { if (c.classList.contains('cp-wrong-item')) { c.classList.remove('cp-wrong-item'); pool.appendChild(c); } }); updBtn(); }, 1200);
      revealable(s, tries, actions, function () { finish(true); });
    }
    if (s.instruction) wrap.appendChild(h('div', { class: 'cp-instruction', html: s.instruction }));
    wrap.appendChild(h('div', { class: 'cp-hint', text: t('ddHint') }));
    wrap.appendChild(pool);
    wrap.appendChild(h('div', { class: 'cp-dd-zones cp-cols-' + Math.min(s.categories.length, 4) }, zones));
    wrap.appendChild(actions); wrap.appendChild(fb);
    updBtn();
    if (solved) { placeAllCorrect(); setFeedback(fb, 'ok', '<strong>' + t('allCorrect') + '</strong>'); }
    return { interactive: true };
  };

  /* sort into correct order */
  RENDER.sort = function (s, wrap) {
    var solved = state.x[s.id] && state.x[s.id].ok;
    var tries = 0, firstTry = null;
    var order = s.items.map(function (_, i) { return i; });
    if (!solved) { var guard = 0; do { order = shuffle(order); guard++; } while (order.every(function (v, k) { return v === k; }) && guard < 10); }
    var list = h('ol', { class: 'cp-sort' });
    var fb = feedbackBox();
    var btn = h('button', { class: 'cp-btn cp-primary', type: 'button', text: t('check'), onclick: check });
    var actions = h('div', { class: 'cp-actions' }, btn);
    var dragI = null;
    function draw(lock) {
      list.innerHTML = '';
      order.forEach(function (idx, pos) {
        var li = h('li', { class: 'cp-sort-item', draggable: lock ? null : 'true', 'data-i': String(idx) },
          h('span', { class: 'cp-sort-num', text: String(pos + 1) }),
          h('span', { class: 'cp-sort-text', html: s.items[idx] }),
          lock ? null : h('span', { class: 'cp-sort-btns' },
            h('button', { type: 'button', class: 'cp-icon cp-small', title: t('up'), 'aria-label': t('up'), disabled: pos === 0, text: '↑', onclick: function () { move(pos, -1); } }),
            h('button', { type: 'button', class: 'cp-icon cp-small', title: t('down'), 'aria-label': t('down'), disabled: pos === order.length - 1, text: '↓', onclick: function () { move(pos, 1); } })));
        if (lock) li.classList.add('cp-right-item');
        if (!lock) {
          li.addEventListener('dragstart', function (e) { dragI = pos; e.dataTransfer.setData('text/plain', String(pos)); li.classList.add('cp-dragging'); });
          li.addEventListener('dragend', function () { li.classList.remove('cp-dragging'); });
          li.addEventListener('dragover', function (e) { e.preventDefault(); });
          li.addEventListener('drop', function (e) { e.preventDefault(); if (dragI == null || dragI === pos) return; var v = order.splice(dragI, 1)[0]; order.splice(pos, 0, v); dragI = null; draw(false); });
        }
        list.appendChild(li);
      });
    }
    function move(pos, d) { var v = order[pos]; order[pos] = order[pos + d]; order[pos + d] = v; draw(false); }
    function finish(revealed, restoring) {
      order = s.items.map(function (_, i) { return i; }); draw(true);
      btn.hidden = true; var r = actions.querySelector('.cp-reveal'); if (r) r.remove();
      state.x[s.id] = { ok: 1 };
      setFeedback(fb, 'ok', '<strong>' + (revealed ? t('revealed') : ((s.feedback && s.feedback.correct) || t('allCorrect'))) + '</strong>' + (s.explanation ? '<div>' + s.explanation + '</div>' : ''));
      if (lms && !restoring) {
        var fits = s.items.length <= 10, pattern = s.items.map(function (_, k) { return String(k); }).join(',');
        SCORM.interaction(fits
          ? { id: s.id, type: 'sequencing', response: firstTry || pattern, pattern: pattern, result: tries === 1 && !revealed ? 'correct' : 'wrong' }
          : { id: s.id, type: 'performance', response: revealed ? 'revealed' : 'solved:' + tries, result: tries === 1 && !revealed ? 'correct' : 'wrong' });
      }
      complete(s);
    }
    function check() {
      tries++;
      if (tries === 1) firstTry = order.join(',');
      if (order.every(function (v, k) { return v === k; })) return finish(false);
      Array.prototype.forEach.call(list.children, function (li, pos) { li.classList.toggle('cp-right-item', order[pos] === pos); li.classList.toggle('cp-wrong-item', order[pos] !== pos); });
      setFeedback(fb, 'bad', (s.feedback && s.feedback.incorrect) || t('tryAgain'));
      revealable(s, tries, actions, function () { finish(true); });
    }
    if (s.instruction) wrap.appendChild(h('div', { class: 'cp-instruction', html: s.instruction }));
    wrap.appendChild(h('div', { class: 'cp-hint', text: t('sortHint') }));
    wrap.appendChild(list); wrap.appendChild(actions); wrap.appendChild(fb);
    if (solved) { finish(true, true); setFeedback(fb, 'ok', '<strong>' + t('allCorrect') + '</strong>'); } else draw(false);
    return { interactive: true };
  };

  /* fill in the blanks: "Text [[answer|alt]] text" */
  RENDER.fillblank = function (s, wrap) {
    var solved = state.x[s.id] && state.x[s.id].ok;
    var tries = 0, inputs = [], firstTry = null;
    var parts = String(s.text).split(/(\[\[[^\]]+\]\])/);
    var para = h('div', { class: 'cp-blank-text' }, parts.map(function (p) {
      var m = p.match(/^\[\[([^\]]+)\]\]$/);
      if (!m) return h('span', { html: p });
      var answers = m[1].split('|');
      var inp = h('input', { class: 'cp-blank', type: 'text', autocomplete: 'off', 'aria-label': 'blank', size: Math.max(6, answers[0].length + 2) });
      inp._answers = answers; inputs.push(inp);
      inp.addEventListener('input', function () { inp.classList.remove('cp-wrong-item'); });
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') check(); });
      return inp;
    }));
    var fb = feedbackBox();
    var btn = h('button', { class: 'cp-btn cp-primary', type: 'button', text: t('check'), onclick: check });
    var actions = h('div', { class: 'cp-actions' }, btn);
    function lockAll() { inputs.forEach(function (i) { i.value = i.value || i._answers[0]; i.disabled = true; i.classList.add('cp-right-item'); }); btn.hidden = true; var r = actions.querySelector('.cp-reveal'); if (r) r.remove(); }
    function finish(revealed) {
      if (revealed) inputs.forEach(function (i) { if (!i.disabled) i.value = i._answers[0]; });
      lockAll(); state.x[s.id] = { ok: 1, v: inputs.map(function (i) { return i.value; }) };
      setFeedback(fb, 'ok', '<strong>' + (revealed ? t('revealed') : ((s.feedback && s.feedback.correct) || t('allCorrect'))) + '</strong>' + (s.explanation ? '<div>' + s.explanation + '</div>' : ''));
      if (lms) SCORM.interaction({ id: s.id, type: 'fill-in', response: (firstTry || inputs.map(function (i) { return i.value; }).join(',')).slice(0, 255), result: tries === 1 && !revealed ? 'correct' : 'wrong' });
      complete(s);
    }
    function check() {
      if (btn.hidden) return;
      tries++;
      if (tries === 1) firstTry = inputs.map(function (i) { return i.value.trim(); }).join(',');
      var bad = 0;
      inputs.forEach(function (i) {
        if (i.disabled) return;
        var ok = i._answers.some(function (a) { return norm(a) === norm(i.value); });
        if (ok) { i.disabled = true; i.classList.add('cp-right-item'); } else { bad++; i.classList.add('cp-wrong-item'); }
      });
      if (!bad) return finish(false);
      setFeedback(fb, 'bad', (s.feedback && s.feedback.incorrect) || t('tryAgain'));
      revealable(s, tries, actions, function () { finish(true); });
    }
    if (s.instruction) wrap.appendChild(h('div', { class: 'cp-instruction', html: s.instruction }));
    wrap.appendChild(h('div', { class: 'cp-hint', text: t('blankHint') }));
    wrap.appendChild(para); wrap.appendChild(actions); wrap.appendChild(fb);
    if (solved) { (state.x[s.id].v || []).forEach(function (v, k) { if (inputs[k]) inputs[k].value = v; }); lockAll(); setFeedback(fb, 'ok', '<strong>' + t('allCorrect') + '</strong>'); }
    return { interactive: true };
  };

  /* branching scenario */
  RENDER.scenario = function (s, wrap) {
    var box = h('div', { class: 'cp-scenario' });
    if (s.intro) wrap.appendChild(h('div', { class: 'cp-instruction', html: s.intro }));
    wrap.appendChild(box);
    var path = [];
    function show(id) {
      var n = s.nodes[id];
      if (!n) { box.textContent = 'Scenario node "' + id + '" not found'; return; }
      path.push(id);
      box.innerHTML = '';
      var card = h('div', { class: 'cp-scene' + (n.end ? ' cp-scene-end cp-outcome-' + (n.outcome || 'neutral') : '') },
        n.image ? pic(n.image, '', 'cp-scene-img') : null,
        h('div', { class: 'cp-scene-body' },
          n.speaker ? h('div', { class: 'cp-speaker', html: n.speaker }) : null,
          h('div', { class: 'cp-scene-text', html: n.text })));
      box.appendChild(card);
      if (n.end) {
        if (lms) SCORM.interaction({ id: s.id, type: 'performance', response: path.join('>').slice(0, 255), result: n.outcome === 'bad' ? 'wrong' : (n.outcome === 'good' ? 'correct' : 'neutral') });
        state.x[s.id] = { end: id };
        box.appendChild(h('div', { class: 'cp-actions' }, h('button', { class: 'cp-btn', type: 'button', text: t('again'), onclick: function () { path = []; show(s.start); } })));
        if (n.outcome !== 'bad' || s.requireGoodEnding !== true) complete(s);
        return;
      }
      var fb = feedbackBox();
      var choices = h('div', { class: 'cp-choices' }, n.choices.map(function (c) {
        return h('button', { class: 'cp-choice', type: 'button', html: c.text, onclick: function () {
          if (!c.feedback) return show(c.next);
          Array.prototype.forEach.call(choices.children, function (b) { b.disabled = true; });
          this.classList.add('cp-chosen');
          setFeedback(fb, c.kind || 'info', c.feedback);
          fb.appendChild(h('div', { class: 'cp-actions' }, h('button', { class: 'cp-btn cp-primary', type: 'button', text: t('cont'), onclick: function () { show(c.next); } })));
        } });
      }));
      box.appendChild(choices); box.appendChild(fb);
    }
    show(s.start);
    return { interactive: true };
  };

  /* tabs / accordion: explore every section */
  RENDER.tabs = function (s, wrap) {
    var seen = (state.x[s.id] && state.x[s.id].f) || [];
    var need = s.requireAll !== false;
    var status = h('div', { class: 'cp-hint' });
    function upd() { status.textContent = sentences(t('opened', { a: seen.length, b: s.items.length }), need ? t('tabsHint') : ''); }
    function mark(i) {
      if (seen.indexOf(i) >= 0) return;
      seen.push(i); state.x[s.id] = { f: seen }; upd();
      if (seen.length >= s.items.length) complete(s); else save(false);
    }
    function body(it) { return [it.image ? pic(it.image, it.imageAlt, 'cp-img cp-tab-img') : null, h('div', { class: 'cp-body', html: it.body || '' })]; }
    if (s.instruction) wrap.appendChild(h('div', { class: 'cp-instruction', html: s.instruction }));
    wrap.appendChild(status);
    if (s.mode === 'accordion') {
      wrap.appendChild(h('div', { class: 'cp-accordion' }, s.items.map(function (it, i) {
        var panel = h('div', { class: 'cp-acc-body', hidden: true }, body(it));
        var head = h('button', { class: 'cp-acc-head' + (seen.indexOf(i) >= 0 ? ' cp-seen' : ''), type: 'button', 'aria-expanded': 'false', onclick: function () {
          var open = panel.hidden; panel.hidden = !open;
          head.setAttribute('aria-expanded', String(open)); head.classList.add('cp-seen');
          if (open) mark(i);
        } }, h('span', { html: it.title }), h('span', { class: 'cp-acc-icon', 'aria-hidden': 'true' }));
        return h('div', { class: 'cp-acc-item' }, head, panel);
      })));
    } else {
      var panel = h('div', { class: 'cp-tab-panel', role: 'tabpanel' });
      var tabs = s.items.map(function (it, i) {
        return h('button', { class: 'cp-tab' + (seen.indexOf(i) >= 0 ? ' cp-seen' : ''), type: 'button', role: 'tab', 'aria-selected': 'false', html: it.title, onclick: function () { select(i); } });
      });
      var select = function (i) {
        tabs.forEach(function (b, k) { b.setAttribute('aria-selected', String(k === i)); b.classList.toggle('cp-active', k === i); });
        tabs[i].classList.add('cp-seen');
        panel.innerHTML = ''; body(s.items[i]).forEach(function (x) { if (x) panel.appendChild(x); });
        mark(i);
      };
      wrap.appendChild(h('div', { class: 'cp-tabs', role: 'tablist' }, tabs));
      wrap.appendChild(panel);
      select(0);
    }
    upd();
    return { interactive: need && seen.length < s.items.length };
  };

  /* hotspots on an image: click every point */
  RENDER.hotspot = function (s, wrap) {
    var seen = (state.x[s.id] && state.x[s.id].f) || [];
    var need = s.requireAll !== false;
    var status = h('div', { class: 'cp-hint' });
    var detail = h('div', { class: 'cp-hs-detail', 'aria-live': 'polite' }, h('div', { class: 'cp-hs-empty', text: t('hotspotEmpty') }));
    function upd() { status.textContent = sentences(t('opened', { a: seen.length, b: s.spots.length }), t('hotspotHint')); }
    var dots = s.spots.map(function (sp, i) {
      return h('button', { class: 'cp-hs-dot' + (seen.indexOf(i) >= 0 ? ' cp-seen' : ''), type: 'button',
        style: 'left:' + pct(sp.x) + '%;top:' + pct(sp.y) + '%', 'aria-label': plain(sp.title) || String(i + 1), text: String(i + 1),
        onclick: function () { showSpot(i); } });
    });
    function showSpot(i) {
      dots.forEach(function (d, k) { d.classList.toggle('cp-active', k === i); });
      dots[i].classList.add('cp-seen');
      var sp = s.spots[i];
      detail.innerHTML = '';
      detail.appendChild(h('div', { class: 'cp-hs-card' }, sp.title ? h('h3', { html: sp.title }) : null, h('div', { class: 'cp-body', html: sp.text || '' })));
      if (seen.indexOf(i) < 0) {
        seen.push(i); state.x[s.id] = { f: seen }; upd();
        if (seen.length >= s.spots.length) complete(s); else save(false);
      }
    }
    if (s.instruction) wrap.appendChild(h('div', { class: 'cp-instruction', html: s.instruction }));
    wrap.appendChild(status);
    wrap.appendChild(h('div', { class: 'cp-hs' }, h('div', { class: 'cp-hs-stage' }, pic(s.image, s.imageAlt, 'cp-hs-img'), dots), detail));
    upd();
    return { interactive: need && seen.length < s.spots.length };
  };

  /* results */
  RENDER.results = function (s, wrap) {
    if (!quizSlides.length) {
      wrap.appendChild(h('div', { class: 'cp-result cp-result-ok' },
        h('div', { class: 'cp-result-big', text: '✓' }),
        h('h2', { html: s.heading || t('courseDone') }),
        h('div', { class: 'cp-body', html: s.body || t('courseDoneText') })));
      return {};
    }
    evaluate();
    var r = quizResult();
    if (r.answered < r.total) {
      wrap.appendChild(h('div', { class: 'cp-result' }, h('div', { class: 'cp-body', text: t('unanswered') })));
      return {};
    }
    var pass = r.score >= S.quiz.passingScore;
    var box = h('div', { class: 'cp-result ' + (pass ? 'cp-result-ok' : 'cp-result-bad') },
      h('div', { class: 'cp-result-label', text: t('score') }),
      h('div', { class: 'cp-result-big', text: r.score + '%' }),
      h('dl', { class: 'cp-result-facts' },
        h('div', null, h('dt', { text: t('correctCount') }), h('dd', { text: t('ofN', { a: r.ok, b: r.total }) })),
        h('div', null, h('dt', { text: t('passing') }), h('dd', { text: S.quiz.passingScore + '%' }))),
      h('h2', { text: pass ? t('passed') : t('failed') }),
      h('div', { class: 'cp-body', html: pass ? (s.passText || t('courseDoneText')) : (s.failText || '') }));
    if (!pass) {
      if (attemptsLeft()) box.appendChild(h('div', { class: 'cp-actions' }, h('button', { class: 'cp-btn cp-primary', type: 'button', text: t('retake'), onclick: retake })));
      else box.appendChild(h('div', { class: 'cp-hint', text: S.quiz.attempts ? t('attemptsUsed') : t('noAttempts') }));
    }
    wrap.appendChild(box);
    return {};
  };

  function retake() {
    state.a++;
    quizSlides.forEach(function (q) { delete state.q[q.id]; delete state.d[q.id]; });
    delete state.d[currentSlide().id];
    state.st = '';
    var first = slides.indexOf(quizSlides[0]);
    if (S.quiz.retakeFrom) { var rf = slides.findIndex(function (x) { return x.id === S.quiz.retakeFrom; }); if (rf >= 0 && rf < first) first = rf; }
    for (var k = first; k < slides.length; k++) if (slides[k].type === 'quiz' || slides[k].type === 'results') delete state.d[slides[k].id];
    if (lms) SCORM.set('cmi.core.lesson_status', 'incomplete');
    state.i = first; render(); save(true);
  }

  /* ---------- start screen ---------- */
  var started = false;
  function begin(resume) {
    started = true; overlay.hidden = true; overlay.innerHTML = ''; root.classList.remove('cp-starting');
    if (!resume) {
      // "Start over" resets the learning path, but never gives a free quiz attempt:
      // - quiz passed, or attempts exhausted -> quiz answers and status stay frozen;
      // - quiz already started              -> discarding the answers uses up an attempt.
      var a = state.a || 1, touched = Object.keys(state.q).length > 0;
      var frozen = quizSlides.length && (state.st === 'passed' || (touched && !attemptsLeft()));
      var keepSt = state.st === 'passed' || state.st === 'completed' || (frozen && state.st === 'failed');
      var wasSt = state.st;
      state = { i: 0, d: {}, q: frozen ? state.q : {}, o: {}, x: {}, a: (touched && !frozen) ? a + 1 : a, st: keepSt ? state.st : '' };
      if (lms && wasSt && !state.st) SCORM.set('cmi.core.lesson_status', 'incomplete');
    }
    render(); save(true);
  }
  var hasProgress = load();
  evaluate();
  overlay.hidden = false; root.classList.add('cp-starting');
  overlay.appendChild(h('div', { class: 'cp-start' },
    S.logo ? h('img', { class: 'cp-start-logo', src: S.logo, alt: '' }) : null,
    h('h1', { text: C.title || '' }),
    C.description ? h('p', { html: C.description }) : null,
    hasProgress ? h('p', { class: 'cp-hint', text: t('resumeQ') }) : null,
    h('div', { class: 'cp-actions cp-center' },
      hasProgress ? h('button', { class: 'cp-btn cp-primary', type: 'button', text: t('resume'), onclick: function () { begin(true); } }) : null,
      h('button', { class: 'cp-btn' + (hasProgress ? '' : ' cp-primary'), type: 'button', text: hasProgress ? t('restart') : t('start'), onclick: function () { begin(false); } }))));
  stage.innerHTML = ''; setMediaEnabled(false); updateNav();

  /* ---------- keyboard ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !menuPanel.hidden) { toggleMenu(false); return; }
    if (!started) return;
    var tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable) return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight' && tag !== 'button') { go(state.i + 1); }
    else if (e.key === 'ArrowLeft' && tag !== 'button') { go(state.i - 1); }
    else if ((e.key === ' ' || e.key === 'k') && tag !== 'button' && media) { e.preventDefault(); togglePlay(); }
  });

  /* ---------- exit ---------- */
  var exited = false;
  function exit() {
    if (exited) return;
    exited = true;
    save(true);
    if (lms) SCORM.finish(finalStatus ? '' : 'suspend');
  }
  window.addEventListener('pagehide', exit);
  window.addEventListener('beforeunload', exit);

  /* test hook */
  function byId(id) { for (var k = 0; k < slides.length; k++) if (slides[k].id === id) return slides[k]; return null; }
  window.CoursePlayer = {
    version: '2.1', go: go, state: function () { return state; }, slides: slides,
    // test helpers (used by scripts/test_course.py): mark a slide done / answer a quiz question
    complete: function (id) { var s = byId(id); if (s) complete(s); return !!s; },
    answerQuiz: function (id, correct) {
      var s = byId(id); if (!s || s.type !== 'quiz') return false;
      var right = [], wrong = [];
      s.options.forEach(function (o, k) { (o.correct ? right : wrong).push(k); });
      var sel = correct === false ? (wrong.length ? [wrong[0]] : []) : right;
      var ok = correct !== false;
      state.q[s.id] = { s: sel, ok: ok };
      if (lms) SCORM.interaction({ id: s.id, type: 'choice', response: sel.map(function (k) { return String.fromCharCode(97 + k); }).join(','), pattern: right.map(function (k) { return String.fromCharCode(97 + k); }).join(','), result: ok ? 'correct' : 'wrong' });
      complete(s); if (s === currentSlide()) render();
      return true;
    },
    menu: toggleMenu
  };
})();
