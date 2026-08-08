/* i18n.js — bilingual UI strings + RTL handling for the RoadReady app. */
(function () {
  'use strict';

  /* key -> { en, ar } */
  var DICT = {
    lang_switch:      { en: 'عربي',  ar: 'English' },
    page_title:       { en: 'Virginia DMV — Road Ready', ar: 'DMV فيرجينيا — جاهز للطريق' },

    hm_eyebrow:       { en: 'Commonwealth of Virginia · DMV Knowledge Test', ar: 'كومنولث فيرجينيا · اختبار المعرفة لرخصة القيادة' },
    hm_title:         { en: 'Get <em>Road Ready</em> for the Virginia DMV Test.', ar: 'كن <em>جاهزًا للطريق</em> لاختبار DMV فيرجينيا.' },
    hm_lede:          { en: 'Master all 266 official questions in English and Arabic with clear, professional explanations — then pass the real Part One and Part Two exam structure.', ar: 'أتقن جميع الأسئلة الرسمية البالغ عددها ٢٦٦ سؤالًا باللغتين العربية والإنجليزية مع شروحات مهنية واضحة — ثم اجتز بنية الاختبار الرسمية المكوّنة من الجزأين الأول والثاني.' },
    hm_cta_exam:      { en: 'Start Official Exam', ar: 'ابدأ الاختبار الرسمي' },
    hm_cta_practice:  { en: 'Practice First', ar: 'تدرب أولًا' },

    stat_signs:       { en: 'Sign Questions', ar: 'أسئلة الإشارات' },
    stat_safety:      { en: 'Knowledge Questions', ar: 'أسئلة المعرفة' },
    stat_weak:        { en: 'Weak Points', ar: 'نقاط الضعف' },
    stat_best:        { en: 'Best Exam', ar: 'أفضل نتيجة' },

    mode_part1_step:  { en: 'Part 1 · 10 signs', ar: 'الجزء ١ · ١٠ إشارات' },
    mode_part1_title: { en: 'Traffic Signs — all 10 correct required', ar: 'إشارات المرور — اشتراط الإجابة الصحيحة على العشرة' },
    mode_part1_desc:  { en: 'The official exam gates Part 2 behind a perfect 10/10 on road signs. Drill until you never miss one.', ar: 'يُشترط في الاختبار الرسمي الحصول على ١٠/١٠ في إشارات الطريق لفتح الجزء الثاني. تدرب حتى لا تخطئ أبدًا.' },
    mode_part1_cta:   { en: 'Start signs →', ar: 'ابدأ الإشارات ←' },

    mode_practice_step:{ en: 'Free practice', ar: 'تدريب حر' },
    mode_practice_title:{ en: 'Practice Questions', ar: 'أسئلة تدريبية' },
    mode_practice_desc:{ en: 'Pick signs, knowledge, or a mix. Answer and get instant feedback with a full explanation.', ar: 'اختر الإشارات أو المعرفة أو مزيجًا منهما، ثم أجب واحصل على تقييم فوري مع شرح كامل.' },
    mode_practice_cta: { en: 'Open drills →', ar: 'افتح التدريبات ←' },

    mode_flash_step:  { en: 'Study deck', ar: 'بطاقات المراجعة' },
    mode_flash_title: { en: 'Flashcards', ar: 'بطاقات المراجعة' },
    mode_flash_desc:  { en: 'Flip through the bank, one card at a time. Mark what you know; weak ones get tracked.', ar: 'تصفح بنك الأسئلة بطاقةً بطاقة. علّم ما تعرفه؛ وتُحتسب الضعيفة منها تلقائيًا.' },
    mode_flash_cta:   { en: 'Open deck →', ar: 'افتح البطاقات ←' },

    mode_weak_step:   { en: 'Review rounds', ar: 'جولات المراجعة' },
    mode_weak_title:  { en: 'Weak Areas', ar: 'نقاط الضعف' },
    mode_weak_desc:   { en: 'Re-fight every question you have missed. Progress persists on this device.', ar: 'أعد مواجهة جميع الأسئلة التي أخطأت فيها. يُحفظ تقدمك على هذا الجهاز.' },
    mode_weak_cta:    { en: 'Review misses →', ar: 'راجع الأخطاء ←' },

    hm_disclaimer:    { en: 'Unofficial educational tool — not affiliated with nor endorsed by the Virginia DMV. Practice only.', ar: 'أداة تعليمية غير رسمية — غير تابعة لـ DMV فيرجينيا وغير معتمدة منها. لأغراض التدريب فقط.' },

    crumb_exam:       { en: 'Official Exam', ar: 'الاختبار الرسمي' },
    crumb_part1:      { en: 'Part 1 · Signs', ar: 'الجزء ١ · الإشارات' },
    crumb_part2:      { en: 'Part 2 · General Knowledge', ar: 'الجزء ٢ · المعرفة العامة' },
    back:             { en: 'Back', ar: 'رجوع' },
    next:             { en: 'Next', ar: 'التالي' },
    f_prev:           { en: '‹', ar: '›' },
    f_next:           { en: '›', ar: '‹' },
    finish:           { en: 'Submit Exam', ar: 'تقديم الاختبار' },

    gate_eyebrow:     { en: 'Part 1 · Traffic Signs', ar: 'الجزء ١ · إشارات المرور' },
    res_eyebrow:      { en: 'Part Two · Completed', ar: 'الجزء الثاني · مكتمل' },
    res_review:       { en: 'Review Every Answer', ar: 'مراجعة كل الإجابات' },
    res_home:         { en: 'Back to Home', ar: 'العودة إلى الرئيسية' },

    prac_eyebrow:     { en: 'Practice drills', ar: 'تدريبات' },
    prac_title:       { en: 'Choose your drill.', ar: 'اختر تدريبك.' },
    prac_range:       { en: 'Question range', ar: 'نطاق الأسئلة' },
    prac_from:        { en: 'From', ar: 'من' },
    prac_to:          { en: 'To', ar: 'إلى' },
    prac_range_hint:  { en: 'Shuffled. Leave blank to use the count below.', ar: 'يُخلط تلقائيًا. اتركه فارغًا لاستخدام عدد الأسئلة أدناه.' },
    unit_qty:         { en: 'questions', ar: 'سؤال' },
    prac_signs:       { en: 'Signs', ar: 'الإشارات' },
    prac_safety:      { en: 'Knowledge', ar: 'المعرفة' },
    prac_all:         { en: 'Mixed', ar: 'مزيج' },
    prac_count:       { en: 'Questions', ar: 'عدد الأسئلة' },
    prac_max:         { en: 'All questions', ar: 'كل الأسئلة' },
    prac_go:          { en: 'Begin Drill', ar: 'ابدأ التدريب' },

    deck_eyebrow:     { en: 'Study deck', ar: 'بطاقات المراجعة' },
    deck_hint:        { en: 'Tap the card to flip it and reveal the answer.', ar: 'انقر على البطاقة لقلبها وإظهار الإجابة.' },

    weak_eyebrow:     { en: 'Review rounds', ar: 'جولات المراجعة' },
    weak_title:       { en: 'Questions you keep missing.', ar: 'الأسئلة التي تستمر في إخطائها.' },
    stats_eyebrow:    { en: 'Performance', ar: 'الأداء' },
    stats_title:      { en: 'Your progress, at a glance.', ar: 'تقدّمك في لمحة.' },
    stats_reset:      { en: 'Reset all saved progress', ar: 'إعادة ضبط كل التقدم المحفوظ' },

    rev_eyebrow:      { en: 'Answer review', ar: 'مراجعة الإجابات' },
    foot_stats:       { en: 'Statistics', ar: 'الإحصائيات' },
    foot_note:        { en: 'Unofficial practice tool. Virginia DMV knowledge material is used for education only.', ar: 'أداة تدريب غير رسمية. تُستخدم مواد معرفة DMV فيرجينيا للأغراض التعليمية فقط.' },

    /* ---- dynamic strings (used from app.js) ---- */
    cat_signs:        { en: 'Traffic Signs', ar: 'إشارات المرور' },
    cat_safety:       { en: 'General Knowledge', ar: 'المعرفة العامة' },
    part1_quota:      { en: '10 sign questions — all required', ar: '١٠ أسئلة إشارات — كلها مطلوبة' },
    part2_quota:      { en: '80% needed to pass', ar: '٨٠٪ مطلوبة للنجاح' },

    p1_pass_title:    { en: 'Perfect run on signs.', ar: 'أداء مثالي في الإشارات.' },
    p1_pass_sub:      { en: 'All <strong>10/10</strong> traffic signs correct — the road to Part 2 is open.', ar: 'أجبت بشكل صحيح على <strong>١٠/١٠</strong> من إشارات المرور — الطريق إلى الجزء الثاني مفتوح.' },
    p1_fail_title:    { en: 'Not quite there yet.', ar: 'ليس تمامًا بعد.' },
    p1_fail_sub:      { en: 'You must answer <strong>all ten</strong> traffic signs correctly before Part 2 unlocks. Review the missed signs and try again.', ar: 'يجب أن تجيب على <strong>الأسئلة العشر</strong> المتعلقة بالإشارات بشكل صحيح قبل فتح الجزء الثاني. راجع الإشارات المخطئة وحاول مرة أخرى.' },
    p1_retry:         { en: 'Re-review missed signs', ar: 'راجع الإشارات المخطئة' },
    p1_continue:      { en: 'Enter Part 2 →', ar: 'انتقل إلى الجزء ٢ ←' },
    p1_sign_review:   { en: 'Review the signs you missed', ar: 'راجع الإشارات التي أخطأت فيها' },

    res_pass_title:   { en: 'You passed Part Two!', ar: 'اجتزت الجزء الثاني!' },
    res_pass_sub:     { en: 'Strong work. You answered the required 80% of the general-knowledge questions correctly.', ar: 'عمل رائع. لقد أجبت بشكل صحيح على النسبة المطلوبة (٨٠٪) من أسئلة المعرفة العامة.' },
    res_fail_title:   { en: 'Keep practicing.', ar: 'واصل التدريب.' },
    res_fail_sub:     { en: 'Part 2 requires at least <strong>80%</strong> correct. Review the explanations below and try again.', ar: 'يتطلب الجزء الثاني إجابة صحيحة بنسبة على الأقل <strong>٨٠٪</strong>. راجع الشروحات أدناه ثم أعد المحاولة.' },

    prac_done_title:  { en: 'Drill complete.', ar: 'اكتمل التدريب.' },
    prac_done_sub:    { en: 'Keep building those reps — every attempt is logged so you can watch your accuracy climb.', ar: 'واصل بناء التكرارات — يُسجَّل كل تدريب لترى دقتك تتحسن.' },
    weak_done_title:  { en: 'Weak list cleared!', ar: 'قائمة نقاط الضعف فارغة!' },
    weak_done_sub:    { en: 'You answered every flagged question correctly. The weak list is now empty.', ar: 'أجبت بشكل صحيح على جميع الأسئلة المُسجَّلة. قائمة نقاط الضعف فارغة الآن.' },
    weak_none:        { en: 'No weak points yet — every answer so far has been correct. Nice work!', ar: 'لا توجد نقاط ضعف حتى الآن — جميع إجاباتك صحيحة حتى الآن. أحسنت!' },
    weak_cta:         { en: 'Drill this again', ar: 'أعد التدريب على هذا' },
    q_correct:        { en: 'Correct', ar: 'صحيح' },
    q_wrong:          { en: 'Wrong', ar: 'خطأ' },
    answer_label:     { en: 'Answer', ar: 'الإجابة' },
    explanation:      { en: 'Why', ar: 'الشرح' },
    flip_card:        { en: 'Tap to reveal', ar: 'انقر للكشف' },
    missed:           { en: 'missed', ar: 'أخطأت' },
    times:            { en: 'times', ar: 'مرات' },
    you_answered:     { en: 'You answered', ar: 'أجبت' },
    correct_answer:   { en: 'Correct answer', ar: 'الإجابة الصحيحة' },

    no_review:        { en: 'Nothing to review here yet.', ar: 'لا توجد إجابات للمراجعة بعد.' },
    stat_answered:    { en: 'Answers logged', ar: 'الإجابات المسجلة' },
    stat_acc:         { en: 'Overall accuracy', ar: 'الدقة الإجمالية' },
    stat_exams:       { en: 'Exams taken', ar: 'الاختبارات' },
    stats_confirm:    { en: 'Tap again to confirm reset', ar: 'انقر مرة أخرى لتأكيد إعادة الضبط' },
    res_try_again:    { en: 'Try Again', ar: 'أعد المحاولة' }
  };

  var current = 'en';
  try {
    current = (/^rum?\b/i.test(navigator.language) ? 'en' : localStorage.getItem('rr.lang')) || 'en';
    current = current === 'ar' || current === 'en' ? current : 'en';
  } catch (e) { current = 'en'; }

  function t(key) {
    var entry = DICT[key];
    if (!entry) return key;
    return entry[current] || entry.en;
  }

  function setLang(lang) {
    current = lang === 'ar' ? 'ar' : 'en';
    try { localStorage.setItem('rr.lang', current); } catch (e) {}
    document.documentElement.setAttribute('lang', current);
    document.documentElement.setAttribute('dir', current === 'ar' ? 'rtl' : 'ltr');
    document.title = t('page_title');
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      if (key && DICT[key] && DICT[key][current]) el.innerHTML = DICT[key][current];
    });
    updateButtonLabels();
    App && App.onLang && App.onLang();
  }

  function updateButtonLabels() {
    document.querySelectorAll('button[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      if (key && DICT[key] && DICT[key][current]) el.textContent = DICT[key][current];
    });
  }

  function getLang() { return current; }

  window.I18N = { t: t, setLang: setLang, getLang: getLang };
})();