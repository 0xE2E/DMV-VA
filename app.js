/* app.js — RoadReady engine: official exam (Part 1 signs → Part 2 knowledge),
   practice drills, flashcards, weak-area review, answer review, statistics.
   Vanilla JS, zero dependencies, localStorage persistence via storage.js. */
(function () {
  'use strict';

  /* ================= helpers ================= */
  function $id(id) { return document.getElementById(id); }

  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  }

  function setText(el, s) { if (el) el.textContent = s; }

  function setBtn(el, label, fn) {
    el.textContent = label;
    el.removeAttribute('hidden');
    el.disabled = false;
    el.onclick = fn || null;
  }

  function hideBtn(el) {
    el.setAttribute('hidden', '');
    el.disabled = true;
    el.onclick = null;
  }

  function showProgress(answered, total) {
    var pct = total ? Math.round((answered / total) * 100) : 0;
    $id('exam-prog').style.width = pct + '%';
  }

  function answerText(q, value) {
    var ans = q.answers || [];
    for (var i = 0; i < ans.length; i++) {
      if (String(ans[i].value) === String(value)) return ans[i].text;
    }
    return '';
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }

  var LETTERS = ['A', 'B', 'C', 'D'];

  /* ================= data ================= */
  var enByQid = {}, arByQid = {};
  var DocumentDB = { qidToCat: null };

  function bank() { return lang === 'ar' ? arByQid : enByQid; }
  function getQ(qid) { return bank()[qid] || enByQid[qid]; }
  function catOf(qid) { var q = enByQid[qid]; return q ? q.category.code : null; }
  function qidsOfCode(code) {
    var out = [];
    for (var k in enByQid) if (enByQid[k].category.code === code) out.push(k);
    return out;
  }
  function countOfCode(code) { return qidsOfCode(code).length; }
  function catLabel(code) { return code === 'SN' ? I18N.t('cat_signs') : I18N.t('cat_safety'); }

  /* ================= state ================= */
  var lang = 'en';
  var view = null;
  var active = null;        // { kind, qs:[qid], idx, answers:{qid:value} }
  var reviewCtx = null;     // { items:[{q,picked,correct}] }
  var game = null;          // gate / result payload
  var p1Result = null;      // {score,total,passed} once Part 1 cleared
  var flash = { cat: 'all', list: [], idx: 0, flipped: false };
  var prac = { cat: 'signs', count: 10 };

  window.App = {};

  /* dev/testing handle */
  window.__RR = {
    get active() { return active; },
    get currentQ() { return (active && getQ(active.qs[active.idx])) || null; }
  };
  function showView(v) {
    view = v;
    var screens = document.querySelectorAll('.screen');
    for (var i = 0; i < screens.length; i++) {
      var shown = screens[i].id === 'screen-' + v;
      if (shown) screens[i].removeAttribute('hidden'); else screens[i].setAttribute('hidden', '');
    }
    window.scrollTo(0, 0);
  }

  function backHome() {
    showView('home');
    renderHome();
  }

  /* ================= i18n hook (set before boot calls setLang) ================= */
  window.App.onLang = function () {
    lang = I18N.getLang();
    setText($id('lang-btn'), I18N.t('lang_switch'));
    if (view === 'home') renderHome();
    else if (view === 'practice') { updateCountMax(); updatePracBounds(); }
    else if (view === 'exam' && active) drawExam();
    else if (view === 'flash') drawFlash();
    else if (view === 'weak') renderWeak();
    else if (view === 'stats') renderStats();
    else if (view === 'review' && reviewCtx) renderReview();
    else if (view === 'result' && game) drawResult();
    else if (view === 'gate1' && game) drawGate();
  };

  function toggleLang() {
    I18N.setLang(lang === 'ar' ? 'en' : 'ar');
  }

  /* ================= home ================= */
  function renderHome() {
    setText($id('stat-sn'), String(countOfCode('SN')));
    setText($id('stat-sf'), String(countOfCode('SF')));
    setText($id('stat-weak'), String(Store.weakCount()));
    var best = Store.bestExam();
    setText($id('stat-best'), best ? Math.round((best.p2Score / best.p2Total) * 100) + '%' : '—');
  }

  function pracMaxCount() {
    var codeByCat = { signs: 'SN', safety: 'SF', all: 'all' };
    var code = codeByCat[prac.cat] || 'all';
    return code === 'all' ? Object.keys(enByQid).length : countOfCode(code);
  }

  /* Label the "All" practice option with the max question count for the active category. */
  function updateCountMax() {
    var opt = $id('p-max-count');
    if (!opt) return;
    opt.textContent = I18N.t('prac_max') + ' (' + pracMaxCount() + ')';
  }

  /* Keep the From/To range inputs bounded to the active category (1..max). */
  function updatePracBounds() {
    var from = $id('prac-from'), to = $id('prac-to');
    if (!from || !to) return;
    var max = pracMaxCount();
    from.max = String(max);
    to.max = String(max);
    from.placeholder = '1';
    to.placeholder = String(max);
    from.setAttribute('aria-label', I18N.t('prac_from'));
    to.setAttribute('aria-label', I18N.t('prac_to'));
  }

  /* Dim the count dropdown while a range is filled (the range wins). */
  function syncRangeState() {
    var from = $id('prac-from'), to = $id('prac-to');
    if (!from || !to) return;
    var label = $id('prac-count') ? $id('prac-count').closest('.field') : null;
    var hasRange = from.value.trim() !== '' || to.value.trim() !== '';
    if (label) label.classList.toggle('is-dim', hasRange);
  }

  /* ================= exam entry ================= */
  function setStatusChip(kind) {
    var st = $id('exam-status');
    if (kind === 'part1') { st.removeAttribute('hidden'); st.textContent = I18N.t('crumb_part1'); }
    else if (kind === 'part2') { st.removeAttribute('hidden'); st.textContent = I18N.t('crumb_part2'); }
    else { st.setAttribute('hidden', ''); }
  }

  function startExam() {
    p1Result = null;
    active = { kind: 'part1', qs: shuffle(qidsOfCode('SN')).slice(0, 10), idx: 0, answers: {} };
    setStatusChip('part1');
    showView('exam');
    drawExam();
  }

  function startPart2() {
    p1Result = p1Result || { score: 10, total: 10, passed: true };
    active = { kind: 'part2', qs: shuffle(qidsOfCode('SF')).slice(0, 35), idx: 0, answers: {} };
    setStatusChip('part2');
    showView('exam');
    drawExam();
  }

  function startPractice() {
    var codeByCat = { signs: 'SN', safety: 'SF', all: 'all' };
    var code = codeByCat[prac.cat] || 'all';
    var pool = code === 'all' ? Object.keys(enByQid) : qidsOfCode(code);
    /* from/to range overrides the count dropdown when either side is filled */
    var rangeUsed = false;
    var from = parseInt($id('prac-from').value, 10);
    var to = parseInt($id('prac-to').value, 10);
    if (!isNaN(from) || !isNaN(to)) {
      rangeUsed = true;
      var max = pool.length;
      if (isNaN(from)) from = 1;           /* blank side = its placeholder (1 / max) */
      if (isNaN(to)) to = max;
      from = Math.min(Math.max(from, 1), max);
      to = Math.min(Math.max(to, 1), max);
      if (from > to) { var t = from; from = to; to = t; }
      pool = pool.slice(from - 1, to);
    }
    pool = shuffle(pool);
    if (!rangeUsed && prac.count) pool = pool.slice(0, prac.count);
    active = { kind: 'practice', qs: pool, idx: 0, answers: {} };
    setStatusChip('');
    showView('exam');
    drawExam();
  }

  function startWeakDrill() {
    var weak = Store.getWeak();
    if (!weak.length) { renderWeak(); return; }
    var pool = shuffle(weak.map(function (w) { return w.qid; })).slice(0, 20);
    active = { kind: 'weak', qs: pool, idx: 0, answers: {} };
    setStatusChip('');
    showView('exam');
    drawExam();
  }

  /* ================= exam rendering ================= */
  function drawExam() {
    var sess = active;
    if (!sess) return;
    var q = getQ(sess.qs[sess.idx]);
    if (!q) { finishExam(); return; }

    var qid = q.questionID;
    var picked = sess.answers[qid];
    var locked = picked !== undefined;
    var total = sess.qs.length;
    var answeredCount = Object.keys(sess.answers).length;
    var isLast = sess.idx === total - 1;

    /* crumbs / chip / progress */
    if (sess.kind === 'part1') {
      setText($id('crumb-now'), I18N.t('crumb_part1'));
      setText($id('exam-chip'), I18N.t('part1_quota'));
    } else if (sess.kind === 'part2') {
      setText($id('crumb-now'), I18N.t('crumb_part2'));
      setText($id('exam-chip'), answeredCount + ' / ' + total + ' — ' + I18N.t('part2_quota'));
    } else if (sess.kind === 'practice') {
      setText($id('crumb-now'), I18N.t('prac_eyebrow'));
      setText($id('exam-chip'), total + ' ' + I18N.t('unit_qty'));
    } else {
      setText($id('crumb-now'), I18N.t('weak_eyebrow'));
      setText($id('exam-chip'), total + ' ' + I18N.t('unit_qty'));
    }
    showProgress(answeredCount, total);

    /* card */
    setText($id('exam-cat'), catLabel(catOf(qid)));
    setText($id('exam-q'), q.question);
    var img = (q.images && q.images.length) ? 'images/' + q.images[0] : null;
    if (img) {
      $id('exam-img').removeAttribute('hidden');
      $id('exam-img').innerHTML = '<img alt="" src="' + img + '">';
    } else {
      $id('exam-img').setAttribute('hidden', '');
    }

    /* foot buttons */
    var backBtn = $id('btn-back');
    var nextBtn = $id('btn-next');
    if (sess.kind === 'part1') {
      setBtn(backBtn, I18N.t('res_home'), backHome);
      if (locked && sess.answers[qid] === q.correctAnswer) {
        setBtn(nextBtn, isLast ? I18N.t('finish') : I18N.t('next'), function () {
          if (isLast) finishExam(); else { sess.idx++; drawExam(); }
        });
      } else {
        hideBtn(nextBtn);
      }
    } else if (sess.kind === 'part2') {
      if (sess.idx > 0) setBtn(backBtn, I18N.t('back'), function () { sess.idx--; drawExam(); });
      else hideBtn(backBtn);
      setBtn(nextBtn, isLast ? I18N.t('finish') : I18N.t('next'), function () {
        if (isLast) finishExam(); else { sess.idx++; drawExam(); }
      });
    } else {
      setBtn(backBtn, I18N.t('res_home'), backHome);
      setBtn(nextBtn, isLast ? I18N.t('finish') : I18N.t('next'), function () {
        if (isLast) finishExam(); else { sess.idx++; drawExam(); }
      });
    }

    renderOptions(q, locked);
  }

  function renderOptions(q, locked) {
    var wrap = $id('exam-opts');
    wrap.innerHTML = '';
    var sess = active;
    var picked = sess.answers[q.questionID];
    var correct = q.correctAnswer;

    q.answers.forEach(function (a) {
      if (!a.value || !a.text) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'qopt';
      if (locked) {
        if (a.value === correct) b.classList.add('is-right');
        else if (a.value === picked) b.classList.add('is-wrong');
        else b.classList.add('is-dim');
      }
      var keyEl = document.createElement('span');
      keyEl.className = 'qopt-key';
      keyEl.textContent = LETTERS[Number(a.value) - 1] || '·';
      var txtEl = document.createElement('span');
      txtEl.textContent = a.text;
      b.appendChild(keyEl);
      b.appendChild(txtEl);
      if (!locked) b.addEventListener('click', function () { pickAnswer(q, a.value); });
      wrap.appendChild(b);
    });

    if (locked) {
      var fb = document.createElement('div');
      fb.className = 'qfb';
      var label = document.createElement('span');
      label.className = 'qfb-label';
      label.textContent = I18N.t('explanation');
      var p = document.createElement('p');
      p.textContent = q.feedback;
      fb.appendChild(label);
      fb.appendChild(p);
      wrap.appendChild(fb);
    }
  }

  function pickAnswer(q, value) {
    var sess = active;
    var qid = q.questionID;
    sess.answers[qid] = value;
    var ok = value === q.correctAnswer;
    Store.recordAnswer(qid, ok);
    if (ok) {
      if (sess.kind === 'weak') Store.clearMiss(qid);
    } else {
      Store.recordMiss(qid);
    }
    if (sess.kind === 'part1' && !ok) { failPart1(); return; }
    drawExam();
  }

  /* ================= finishing ================= */
  function buildItems(sess) {
    return sess.qs.map(function (qid) {
      var q = getQ(qid);
      return { q: q, picked: sess.answers[q.questionID], correct: q.correctAnswer };
    });
  }

  /* Part 1 is all-or-nothing: the first missed sign ends the attempt. */
  function failPart1() {
    var sess = active;
    if (!sess) return;
    var total = sess.qs.length;
    var correct = 0;
    sess.qs.forEach(function (qid) {
      var q = getQ(qid);
      if (sess.answers[q.questionID] === q.correctAnswer) correct++;
    });
    p1Result = { score: correct, total: total, passed: false };
    reviewCtx = { items: buildItems(sess) };
    game = {
      kind: 'gate',
      passed: false,
      title: I18N.t('p1_fail_title'),
      sub: I18N.t('p1_fail_sub'),
      pct: Math.round((correct / total) * 100)
    };
    setStatusChip('part1');
    showView('gate1');
    drawGate();
  }

  function finishExam() {
    var sess = active;
    if (!sess) return;
    var total = sess.qs.length;
    var correct = 0;
    sess.qs.forEach(function (qid) {
      var q = getQ(qid);
      if (sess.answers[q.questionID] === q.correctAnswer) correct++;
    });
    reviewCtx = { items: buildItems(sess) };

    if (sess.kind === 'part1') {
      var allClear = correct === total;
      p1Result = { score: correct, total: total, passed: allClear };
      /* Always stop at the Part 1 gate so a signs-only run can end here;
         the pass gate offers "Enter Part 2" or "Back to Home". */
      game = {
        kind: 'gate',
        passed: allClear,
        title: I18N.t(allClear ? 'p1_pass_title' : 'p1_fail_title'),
        sub: I18N.t(allClear ? 'p1_pass_sub' : 'p1_fail_sub'),
        pct: Math.round((correct / total) * 100)
      };
      setStatusChip('part1');
      showView('gate1');
      drawGate();
      return;
    }

    if (sess.kind === 'part2') {
      var passed = correct / total >= 0.8;
      game = {
        kind: 'result',
        passed: passed,
        title: passed ? I18N.t('res_pass_title') : I18N.t('res_fail_title'),
        sub: passed ? I18N.t('res_pass_sub') : I18N.t('res_fail_sub'),
        pct: Math.round((correct / total) * 100),
        scoreText: correct + ' / ' + total
      };
      setStatusChip('');
      showView('result');
      drawResult();
      Store.recordExam({ d: Date.now(), p1: p1Result, p2Score: correct, p2Total: total, passed: passed });
      return;
    }

    /* practice / weak drill completed */
    var strong = correct / total >= 0.8;
    game = {
      kind: 'result',
      passed: strong,
      title: sess.kind === 'weak' ? I18N.t('weak_done_title') : I18N.t('prac_done_title'),
      sub: sess.kind === 'weak' ? I18N.t('weak_done_sub') : I18N.t('prac_done_sub'),
      pct: Math.round((correct / total) * 100),
      scoreText: correct + ' / ' + total
    };
    setStatusChip('');
    showView('result');
    drawResult();
  }

  /* ================= gate (Part 1 result) ================= */
  function drawGate() {
    var g = game;
    if (!g) return;
    var badge = $id('gate1-badge');
    badge.textContent = g.passed ? '✓' : '✕';
    badge.classList.toggle('fail', !g.passed);
    setText($id('gate1-title'), g.title);
    $id('gate1-score').innerHTML = g.sub;
    setText($id('gate1-pct'), g.passed ? '10 / 10' : g.pct + '%');

    var actions = $id('gate1-actions');
    actions.innerHTML = '';

    if (g.passed) {
      var cont = document.createElement('button');
      cont.type = 'button';
      cont.className = 'btn btn-primary';
      cont.textContent = I18N.t('p1_continue');
      cont.addEventListener('click', function () { startPart2(); });
      actions.appendChild(cont);

      var homeBtn = document.createElement('button');
      homeBtn.type = 'button';
      homeBtn.className = 'btn btn-ghost';
      homeBtn.textContent = I18N.t('res_home');
      homeBtn.addEventListener('click', function () { backHome(); });
      actions.appendChild(homeBtn);
    } else {
      var missedOnly = reviewCtx.items.filter(function (i) { return i.picked !== i.correct; });
      var rev = document.createElement('button');
      rev.type = 'button';
      rev.className = 'btn btn-ghost';
      rev.textContent = missedOnly.length ? I18N.t('p1_sign_review') : I18N.t('res_review');
      rev.addEventListener('click', function () {
        reviewCtx = { items: missedOnly };
        renderReview();
      });
      var retry = document.createElement('button');
      retry.type = 'button';
      retry.className = 'btn btn-primary';
      retry.textContent = I18N.t('p1_retry');
      retry.addEventListener('click', function () { startExam(); });
      actions.appendChild(rev);
      actions.appendChild(retry);
    }
  }

  /* ================= result ================= */
  function drawResult() {
    var g = game;
    if (!g) return;
    var badge = $id('result-badge');
    badge.textContent = g.passed ? '✓' : '✕';
    badge.classList.toggle('fail', !g.passed);
    setText($id('result-title'), g.title);
    $id('result-score').innerHTML = esc(g.scoreText || '') + ' <em>' + (g.pct || 0) + '%</em>';
    $id('result-fill').style.width = (g.pct || 0) + '%';
    $id('result-target').innerHTML = g.sub || '';
  }

  /* ================= review ================= */
  function renderReview() {
    var ctx = reviewCtx;
    if (!ctx) return;
    showView('review');
    var list = $id('review-list');
    list.innerHTML = '';
    var items = ctx.items || [];

    items.forEach(function (it, i) {
      var q = it.q;
      var card = document.createElement('article');
      card.className = 'review-item';

      var h3 = document.createElement('h3');
      h3.className = 'rev-q';
      h3.textContent = (i + 1) + '. ' + q.question;
      card.appendChild(h3);

      if (q.images && q.images.length) {
        var im = document.createElement('div');
        im.className = 'qimg';
        im.innerHTML = '<img alt="" src="images/' + q.images[0] + '">';
        card.appendChild(im);
      }

      var rows = document.createElement('div');
      rows.className = 'rev-ans';
      q.answers.forEach(function (a) {
        if (!a.value || !a.text) return;
        var row = document.createElement('div');
        row.className = 'rev-opt';
        var k = document.createElement('span');
        k.className = 'k';
        k.textContent = LETTERS[Number(a.value) - 1] || '·';
        var label = document.createElement('span');
        label.textContent = a.text;
        if (a.value === it.correct) {
          row.classList.add('is-correct');
          label.appendChild(mark(true));
        } else if (a.value === it.picked) {
          row.classList.add('is-picked-wrong');
          label.appendChild(mark(false));
        }
        row.appendChild(k);
        row.appendChild(label);
        rows.appendChild(row);
      });
      card.appendChild(rows);

      var fb = document.createElement('div');
      fb.className = 'rev-fb';
      var b = document.createElement('b');
      b.textContent = I18N.t('explanation') + ': ';
      var t = document.createTextNode(q.feedback);
      fb.appendChild(b);
      fb.appendChild(t);
      card.appendChild(fb);

      list.appendChild(card);
    });

    if (!items.length) {
      var empty = document.createElement('div');
      empty.className = 'empty';
      empty.textContent = I18N.t('no_review');
      list.appendChild(empty);
    }
  }

  function mark(isGood) {
    var m = document.createElement('span');
    m.className = 'rev-mark ' + (isGood ? 'good' : 'bad');
    m.textContent = isGood ? I18N.t('correct_answer') : I18N.t('q_wrong');
    return m;
  }

  /* ================= flashcards ================= */
  function showFlash() {
    if (!flash.list.length) {
      flash.list = Object.keys(enByQid);
      shuffle(flash.list);
    }
    flash.flipped = false;
    var btns = $id('screen-flash').querySelectorAll('.deck-order .seg-btn');
    Array.prototype.forEach.call(btns, function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-val') === flash.cat);
    });
    showView('flash');
    drawFlash();
  }

  function setFlashCat(cat) {
    flash.cat = cat;
    flash.list = cat === 'all' ? Object.keys(enByQid) : qidsOfCode(cat);
    shuffle(flash.list);
    flash.idx = 0;
    flash.flipped = false;
    if (view === 'flash') drawFlash();
  }

  function flashMove(d) {
    if (!flash.list.length) return;
    flash.idx = (flash.idx + d + flash.list.length) % flash.list.length;
    flash.flipped = false;
    drawFlash();
  }

  function flipFlash() {
    if (!flash.list.length) return;
    flash.flipped = !flash.flipped;
    drawFlash();
  }

  function drawFlash() {
    var q = getQ(flash.list[flash.idx]);
    if (!q) return;
    $id('fcard').classList.toggle('is-flipped', flash.flipped);
    setText($id('fcat'), catLabel(catOf(q.questionID)));
    setText($id('fq-text'), q.question);

    var img = (q.images && q.images.length) ? 'images/' + q.images[0] : null;
    if (img) {
      $id('fq-img').removeAttribute('hidden');
      $id('fq-img').innerHTML = '<img alt="" src="' + img + '">';
    } else {
      $id('fq-img').setAttribute('hidden', '');
    }

    var ansHost = $id('fq-ans');
    if (flash.flipped) {
      ansHost.innerHTML =
        '<div class="fcard-ans fcard-answer">' +
        '<strong>' + I18N.t('answer_label') + '</strong>' +
        '<p>' + esc(answerText(q, q.correctAnswer)) + '</p>' +
        '</div>';
    } else {
      ansHost.innerHTML = '<div class="fcard-ans fcard-hint"><strong>' + I18N.t('flip_card') + '</strong></div>';
    }
    setText($id('f-pos'), (flash.idx + 1) + ' / ' + flash.list.length);
  }

  /* ================= weak screen ================= */
  function renderWeak() {
    showView('weak');
    var list = Store.getWeak();
    var wrap = $id('weak-list');
    wrap.innerHTML = '';

    if (!list.length) {
      var empty = document.createElement('div');
      empty.className = 'empty';
      empty.textContent = I18N.t('weak_none');
      wrap.appendChild(empty);
      return;
    }

    var shown = list.length > 40 ? list.slice(0, 40) : list;
    shown.forEach(function (w) {
      var q = getQ(w.qid);
      var card = document.createElement('button');
      card.type = 'button';
      card.className = 'weak-card';

      var cntEl = document.createElement('span');
      cntEl.className = 'weak-count';
      cntEl.textContent = w.n;

      var body = document.createElement('span');
      body.className = 'weak-body';
      var cat = document.createElement('span');
      cat.className = 'weak-cat';
      cat.textContent = catLabel(q.questionID) + ' · ' + I18N.t('missed') + ' ' + w.n + ' ' + I18N.t('times');
      var txt = document.createElement('span');
      txt.className = 'weak-text';
      txt.textContent = q.question;
      body.appendChild(cat);
      body.appendChild(txt);

      card.appendChild(cntEl);
      card.appendChild(body);
      card.addEventListener('click', function () { startWeakDrill(); });
      wrap.appendChild(card);
    });
  }

  /* ================= stats ================= */
  function statCard(title, value, pct) {
    var c = document.createElement('div');
    c.className = 'stat-card';
    var h = document.createElement('h4');
    h.textContent = title;
    var n = document.createElement('div');
    n.className = 'num';
    n.textContent = value;
    c.appendChild(h);
    c.appendChild(n);
    if (pct !== undefined && pct !== null) {
      var track = document.createElement('div');
      track.className = 'bar-track';
      var fill = document.createElement('span');
      fill.className = 'bar-fill';
      fill.style.width = Math.max(0, Math.min(100, pct)) + '%';
      track.appendChild(fill);
      c.appendChild(track);
    }
    return c;
  }

  function renderStats() {
    showView('stats');
    var acc = Store.accuracyByCategory();
    var sn = acc.SN || { n: 0, c: 0 };
    var sf = acc.SF || { n: 0, c: 0 };
    var allN = sn.n + sf.n;
    var allC = sn.c + sf.c;
    var overall = allN ? Math.round((allC / allN) * 100) : 0;
    var snPct = sn.n ? Math.round((sn.c / sn.n) * 100) : 0;
    var sfPct = sf.n ? Math.round((sf.c / sf.n) * 100) : 0;
    var exams = Store.getExams();
    var best = Store.bestExam();
    var bestPct = best ? Math.round((best.p2Score / best.p2Total) * 100) + '%' : '—';

    var body = $id('stats-body');
    body.innerHTML = '';

    var grid = document.createElement('div');
    grid.className = 'stats-grid';
    grid.appendChild(statCard(I18N.t('stat_answered'), String(allN), null));
    grid.appendChild(statCard(I18N.t('stat_acc'), overall + '%', overall));
    grid.appendChild(statCard(I18N.t('stat_exams'), String(exams.length), null));
    grid.appendChild(statCard(I18N.t('stat_best'), bestPct, null));
    body.appendChild(grid);

    var bars = document.createElement('div');
    bars.className = 'stats-grid';
    bars.appendChild(statCard(I18N.t('cat_signs'), snPct + '%', snPct));
    bars.appendChild(statCard(I18N.t('cat_safety'), sfPct + '%', sfPct));
    body.appendChild(bars);

    if (exams.length) {
      var hist = document.createElement('div');
      hist.className = 'stat-card';
      var h = document.createElement('h4');
      h.textContent = I18N.t('stat_exams');
      var ul = document.createElement('ul');
      ul.style.cssText = 'margin:8px 0 0;padding:0;list-style:none;';
      var last = exams.slice(-6).reverse();
      last.forEach(function (e) {
        var li = document.createElement('li');
        li.style.cssText = 'padding:4px 0;color:var(--ink-dim);font-size:14.5px;border-bottom:1px solid var(--line);';
        li.textContent = Math.round((e.p2Score / e.p2Total) * 100) + '% · ' + e.p2Score + '/' + e.p2Total + (e.passed ? ' ✓' : ' ✕');
        ul.appendChild(li);
      });
      hist.appendChild(h);
      hist.appendChild(ul);
      body.appendChild(hist);
    }
  }

  /* ================= reset ================= */
  function armReset() {
    var btn = $id('stats-reset');
    if (btn.dataset.armed === '1') {
      Store.resetAll();
      btn.dataset.armed = '';
      btn.textContent = I18N.t('stats_reset');
      renderHome();
      if (view === 'stats') renderStats();
    } else {
      btn.dataset.armed = '1';
      btn.textContent = I18N.t('stats_confirm');
      setTimeout(function () {
        if (btn.dataset.armed === '1') {
          btn.dataset.armed = '';
          btn.textContent = I18N.t('stats_reset');
        }
      }, 2600);
    }
  }

  /* ================= navigation & global listeners ================= */
  function onNav(e) {
    var b = e.target.closest('[data-nav]');
    if (!b) return;
    var nav = b.getAttribute('data-nav');
    if (nav === 'home') backHome();
    else if (nav === 'exam') startExam();
    else if (nav === 'practice') { showView('practice'); updateCountMax(); updatePracBounds(); syncRangeState(); }
    else if (nav === 'flash') showFlash();
    else if (nav === 'weak') renderWeak();
    else if (nav === 'stats') renderStats();
  }

  function bindGlobals() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-nav]'), function (b) {
      b.addEventListener('click', onNav);
    });

    $id('start-exam').addEventListener('click', function () { startExam(); });
    $id('prac-go').addEventListener('click', function () { startPractice(); });
    $id('lang-btn').addEventListener('click', toggleLang);

    $id('prac-count').addEventListener('change', function (e) {
      prac.count = parseInt(e.target.value, 10) || 0;   /* 0 = "All" */
    });

    $id('prac-from').addEventListener('input', syncRangeState);
    $id('prac-to').addEventListener('input', syncRangeState);

    var pm = $id('prac-mode');
    pm.addEventListener('click', function (e) {
      var b = e.target.closest('.seg-btn');
      if (!b) return;
      prac.cat = b.getAttribute('data-val');
      Array.prototype.forEach.call(pm.querySelectorAll('.seg-btn'), function (x) {
        x.classList.remove('is-on');
      });
      b.classList.add('is-on');
      updateCountMax();
      updatePracBounds();
    });

    var deckOrder = $id('screen-flash').querySelector('.deck-order');
    deckOrder.addEventListener('click', function (e) {
      var b = e.target.closest('.seg-btn');
      if (!b) return;
      setFlashCat(b.getAttribute('data-val'));
    });

    $id('f-prev').addEventListener('click', function () { flashMove(-1); });
    $id('f-next').addEventListener('click', function () { flashMove(1); });
    $id('fcard').addEventListener('click', flipFlash);

    $id('res-home').addEventListener('click', function () { backHome(); });
    $id('review-correct').addEventListener('click', function () {
      if (reviewCtx) { reviewCtx = { items: reviewCtx.items }; renderReview(); }
    });
    $id('rev-back').addEventListener('click', function () {
      if (game && game.kind === 'gate') { showView('gate1'); drawGate(); }
      else if (game && game.kind === 'result') { showView('result'); drawResult(); }
      else backHome();
    });
    $id('stats-reset').addEventListener('click', armReset);
  }

  /* ================= boot ================= */
  DATA_READY.then(function (banks) {
    banks.en.forEach(function (q) { enByQid[q.questionID] = q; });
    banks.ar.forEach(function (q) { arByQid[q.questionID] = q; });
    if (!Object.keys(enByQid).length) throw new Error('Empty English bank.');
    DocumentDB.qidToCat = catOf;
    bindGlobals();
    I18N.setLang(I18N.getLang());
    updateCountMax();
    updatePracBounds();
    syncRangeState();
    renderHome();
    showView('home');
  }).catch(function (err) {
    console.error(err);
    $id('screen-home').setAttribute('hidden', '');
    var node = document.createElement('div');
    node.className = 'splash';
    node.innerHTML = '<div class="splash-mark">!</div>' +
      '<p class="display">Questions failed to load.</p>' +
      '<p>Serve this folder over HTTP (e.g. <code>python -m http.server</code>) and reload.</p>';
    document.querySelector('.page').appendChild(node);
  });
})();