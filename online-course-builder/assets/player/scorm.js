/*!
 * SCORM 1.2 wrapper v2.0 — part of the standard course player.
 * DO NOT EDIT inside a course. Change it only in the skill, for all courses at once.
 */
window.SCORM = (function () {
  'use strict';
  var api = null, active = false, finished = false, startedAt = Date.now(), counter = -1;

  function findIn(win) {
    var n = 0;
    try {
      while (win && !win.API && win.parent && win.parent !== win && n < 12) { win = win.parent; n++; }
      return (win && win.API) || null;
    } catch (e) { return null; }
  }

  function init() {
    api = findIn(window);
    if (!api) { try { if (window.opener) api = findIn(window.opener); } catch (e) {} }
    if (!api) { try { if (window.top && window.top.opener) api = findIn(window.top.opener); } catch (e) {} }
    if (!api) return false;
    active = String(api.LMSInitialize('')) === 'true';
    if (active) {
      var st = get('cmi.core.lesson_status');
      if (!st || st === 'not attempted') set('cmi.core.lesson_status', 'incomplete');
    }
    return active;
  }

  function get(k) { if (!active) return ''; try { var v = api.LMSGetValue(k); return v == null ? '' : String(v); } catch (e) { return ''; } }
  function set(k, v) { if (!active) return false; try { return String(api.LMSSetValue(k, String(v))) === 'true'; } catch (e) { return false; } }
  function commit() { if (!active) return false; try { return String(api.LMSCommit('')) === 'true'; } catch (e) { return false; } }

  function pad(n, l) { n = String(n); while (n.length < l) n = '0' + n; return n; }
  function sessionTime() {
    var s = Math.floor((Date.now() - startedAt) / 1000);
    return pad(Math.floor(s / 3600), 4) + ':' + pad(Math.floor(s % 3600 / 60), 2) + ':' + pad(s % 60, 2);
  }
  function clock() { var d = new Date(); return pad(d.getHours(), 2) + ':' + pad(d.getMinutes(), 2) + ':' + pad(d.getSeconds(), 2); }
  function safeId(s) { return String(s).replace(/[^A-Za-z0-9_\-.]/g, '_').slice(0, 250) || 'q'; }

  /* o = {id, type:'choice'|'fill-in'|'sequencing'|'matching'|'performance', response, pattern, result:'correct'|'wrong'|'neutral'} */
  function interaction(o) {
    if (!active) return;
    if (counter < 0) counter = parseInt(get('cmi.interactions._count'), 10) || 0;
    var p = 'cmi.interactions.' + counter + '.';
    counter++;
    set(p + 'id', safeId(o.id));
    set(p + 'type', o.type || 'performance');
    set(p + 'time', clock());
    if (o.pattern != null) set(p + 'correct_responses.0.pattern', o.pattern);
    var r = String(o.response == null ? '' : o.response);
    if (!set(p + 'student_response', r) && r.length > 255) set(p + 'student_response', r.slice(0, 255));
    if (o.result) set(p + 'result', o.result);
    commit();
  }

  function finish(exitMode) {
    if (!active || finished) return;
    finished = true;
    set('cmi.core.session_time', sessionTime());
    set('cmi.core.exit', exitMode || '');
    commit();
    try { api.LMSFinish(''); } catch (e) {}
    active = false; // the session is closed: any later get/set would only produce LMS errors
  }

  return {
    init: init, get: get, set: set, commit: commit, finish: finish, interaction: interaction,
    isActive: function () { return active; }
  };
})();
