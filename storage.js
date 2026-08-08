/* storage.js — localStorage persistence for progress, weak points, and history.
   Nothing sensitive: only per-device study state. */
(function () {
  'use strict';

  var PREFIX = 'rr.';
  var MEMO = {};

  function read(key, fallback) {
    if (PREFIX in MEMO && key in MEMO[PREFIX]) return MEMO[PREFIX][key];
    var raw = null;
    try { raw = localStorage.getItem(PREFIX + key); } catch (e) { raw = null; }
    var val = fallback;
    if (raw !== null) {
      try { val = JSON.parse(raw); } catch (e) { val = fallback; }
    }
    if (!MEMO[PREFIX]) MEMO[PREFIX] = {};
    MEMO[PREFIX][key] = val;
    return val;
  }

  function write(key, val) {
    if (!MEMO[PREFIX]) MEMO[PREFIX] = {};
    MEMO[PREFIX][key] = val;
    try { localStorage.setItem(PREFIX + key, JSON.stringify(val)); } catch (e) {}
  }

  function wipe() {
    MEMO = {};
    try {
      Object.keys(localStorage)
        .filter(function (k) { return k.indexOf(PREFIX) === 0; })
        .forEach(function (k) { localStorage.removeItem(k); });
    } catch (e) {}
  }

  /* ---- higher-level records ---- */

  /* answer accuracy per qid: { qid: {n, c} } n=attempts c=correct */
  function recordAnswer(qid, ok) {
    var acc = read('acc', {});
    var r = acc[qid] || { n: 0, c: 0 };
    r.n += 1;
    if (ok) r.c += 1;
    acc[qid] = r;
    write('acc', acc);
  }

  /* weak = questions answered wrong at least once: { qid: count } */
  function recordMiss(qid) {
    var weak = read('weak', {});
    weak[qid] = (weak[qid] || 0) + 1;
    write('weak', weak);
  }

  function clearMiss(qid) {
    var weak = read('weak', {});
    if (weak[qid]) { delete weak[qid]; write('weak', weak); }
  }

  function getWeak() {
    var weak = read('weak', {});
    return Object.keys(weak)
      .map(function (qid) { return { qid: qid, n: weak[qid] }; })
      .sort(function (a, b) { return b.n - a.n; });
  }

  function weakCount() { return Object.keys(read('weak', {})).length; }

  function accuracyFor(qid) {
    var r = read('acc', {})[qid];
    return r ? { n: r.n, c: r.c, pct: r.n ? (r.c / r.n) : 0 } : null;
  }

  /* accuracy grouped by category code (SN / SF) */
  function accuracyByCategory() {
    var acc = read('acc', {});
    var byCat = {};
    DocumentDB && DocumentDB.qidToCat && Object.keys(acc).forEach(function (qid) {
      var code = DocumentDB.qidToCat(qid);
      if (!code) return;
      var b = byCat[code] || { n: 0, c: 0 };
      b.n += acc[qid].n;
      b.c += acc[qid].c;
      byCat[code] = b;
    });
    return byCat;
  }

  /* exam history: [{ d, p1, p2Score, p2Total, passed }] capped */
  function recordExam(entry) {
    var exams = read('exams', []);
    exams.push(entry);
    if (exams.length > 30) exams = exams.slice(exams.length - 30);
    write('exams', exams);
  }
  function getExams() { return read('exams', []); }

  function bestExam() {
    var best = null;
    read('exams', []).forEach(function (e) {
      if (e.p2Total && (!best || e.p2Score / e.p2Total > best.p2Score / best.p2Total)) best = e;
    });
    return best;
  }

  window.Store = {
    recordAnswer: recordAnswer,
    recordMiss: recordMiss,
    clearMiss: clearMiss,
    getWeak: getWeak,
    weakCount: weakCount,
    accuracyFor: accuracyFor,
    accuracyByCategory: accuracyByCategory,
    recordExam: recordExam,
    getExams: getExams,
    bestExam: bestExam,
    resetAll: wipe
  };
})();