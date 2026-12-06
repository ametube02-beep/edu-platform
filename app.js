/* ===== منصة بيت النحو — تطبيق الصفحة الواحدة ===== */
(function () {
  "use strict";

  var P = window.PLATFORM;
  var app = document.getElementById("app");
  var COURSE = P.courses[0];
  var TOTAL_LESSONS = COURSE.lessons.length;

  /* ---------- التخزين المحلي ---------- */
  var KEY = { user: "bn.user.v1", prog: "bn.progress.v1", theme: "bn.theme.v1" };

  function readJSON(k, fallback) {
    try {
      var raw = localStorage.getItem(k);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function writeJSON(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
  }

  var state = {
    user: readJSON(KEY.user, null),
    prog: readJSON(KEY.prog, { completed: {}, scores: {} }),
    theme: readJSON(KEY.theme, "light")
  };

  function saveProgress() { writeJSON(KEY.prog, state.prog); }
  function completedCount() { return Object.keys(state.prog.completed || {}).length; }
  function overallPercent() { return Math.round((completedCount() / TOTAL_LESSONS) * 100); }
  function avgScore() {
    var s = state.prog.scores || {}, keys = Object.keys(s);
    if (!keys.length) return null;
    var sum = 0;
    keys.forEach(function (k) { sum += (s[k].correct / s[k].total) * 100; });
    return Math.round(sum / keys.length);
  }

  /* ---------- أدوات ---------- */
  function esc(str) {
    return String(str == null ? "" : str).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }
  function lessonById(cid, lid) {
    var c = P.courses.filter(function (x) { return x.id === cid; })[0];
    if (!c) return null;
    var l = c.lessons.filter(function (x) { return x.id === lid; })[0];
    return l ? { course: c, lesson: l } : null;
  }
  function toast(msg) {
    var t = document.getElementById("toast");
    if (!t) { t = document.createElement("div"); t.id = "toast"; t.className = "toast"; document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._timer);
    t._timer = setTimeout(function () { t.classList.remove("show"); }, 2600);
  }
  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
  }

  /* ---------- الواجهات ---------- */
  function viewHome() {
    var totalQuestions = COURSE.lessons.reduce(function (n, l) { return n + l.quiz.length; }, 0);
    var pct = overallPercent();

    var courseCards = P.courses.map(function (c) {
      var isLive = c.status === "متاح";
      var href = isLive ? "#/course/" + c.id : "#/";
      var lessonsTxt = isLive ? c.lessons.length + " دروس" : "قيد الإعداد";
      return (
        '<article class="card course-card ' + c.color + '">' +
          '<div class="course-top">' +
            '<span class="course-icon" aria-hidden="true">' + esc(c.icon) + '</span>' +
            '<div><h3>' + esc(c.title) + '</h3><span class="muted small">' + esc(c.grade) + '</span></div>' +
          '</div>' +
          '<div class="course-body">' +
            '<p>' + esc(c.subtitle) + '</p>' +
            '<div class="course-foot">' +
              '<span class="badge ' + (isLive ? "live" : "soon") + '">' + esc(c.status) + '</span>' +
              (isLive
                ? '<a class="btn btn-ghost btn-sm" href="' + href + '">ابدأ الآن ←</a>'
                : '<span class="muted small">' + lessonsTxt + '</span>') +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join("");

    return (
      '<section class="hero">' +
        '<div class="wrap hero-grid">' +
          '<div>' +
            '<span class="eyebrow">نسخة تجريبية · مجانية بالكامل</span>' +
            '<h1>تعلّم <span class="hl">النحو العربي</span> بطريقة واضحة وممتعة</h1>' +
            '<p class="lead">دروس مرتّبة، اختبار بعد كل درس، ومتابعة تقدّمك خطوة بخطوة — بدون تسجيل معقّد وبدون رسوم.</p>' +
            '<div class="search-wrap">' +
              '<span class="search-icon" aria-hidden="true">⌕</span>' +
              '<input class="search-input" id="searchInput" type="search" placeholder="ابحث عن درس… مثال: الجملة الاسمية" aria-label="ابحث عن درس">' +
              '<div class="search-results" id="searchResults" hidden></div>' +
            '</div>' +
            '<div class="hero-actions">' +
              '<a class="btn btn-primary" href="#/course/nahw3">ابدأ الدورة مجانًا</a>' +
              '<a class="btn btn-ghost" href="#/teacher">لوحة المعلم</a>' +
            '</div>' +
            '<div class="hero-stats">' +
              '<div class="stat"><b>' + TOTAL_LESSONS + '</b><span>دروس متاحة</span></div>' +
              '<div class="stat"><b>' + totalQuestions + '</b><span>سؤال تفاعلي</span></div>' +
              '<div class="stat"><b>' + pct + '%</b><span>تقدّمك الحالي</span></div>' +
            '</div>' +
          '</div>' +
          '<div class="hero-art" aria-hidden="true">' +
            '<div class="hero-card">' +
              '<div class="mini-head"><span class="dot"></span><strong>تقدّم الصف الثالث</strong></div>' +
              '<div class="progress" style="margin-bottom:12px"><i style="width:' + pct + '%"></i></div>' +
              '<div class="mini-row"><span>أساليب الكلام</span><span class="ok">مكتمل ✓</span></div>' +
              '<div class="mini-row"><span>الاسم والفعل والحرف</span><span class="ok">مكتمل ✓</span></div>' +
              '<div class="mini-row"><span>الجملة الاسمية</span><span class="wait">جارٍ الآن</span></div>' +
              '<div class="mini-row"><span>الجملة الفعلية</span><span class="muted small">التالي</span></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="section">' +
        '<div class="wrap">' +
          '<div class="section-head">' +
            '<div><h2>الدورات المتاحة</h2><p class="muted small" style="margin:4px 0 0">ابدأ بدورة النحو للصف الثالث، والباقي قريبًا.</p></div>' +
            '<a class="btn btn-ghost btn-sm" href="#/dashboard">لوحتي</a>' +
          '</div>' +
          '<div class="grid grid-3">' + courseCards + '</div>' +
        '</div>' +
      '</section>' +

      '<section class="section" style="padding-top:0">' +
        '<div class="wrap">' +
          '<div class="section-head"><h2>كيف تعمل المنصة؟</h2></div>' +
          '<div class="grid grid-3">' +
            '<div class="card step"><span class="step-num">1</span><div><h4>شاهد الدرس</h4><p>شرح مبسّط لكل درس مع النقاط الأساسية في صفحة واحدة.</p></div></div>' +
            '<div class="card step"><span class="step-num">2</span><div><h4>اختبر نفسك</h4><p>أسئلة قصيرة بعد كل درس، وتصحيح فوري مع سبب الإجابة.</p></div></div>' +
            '<div class="card step"><span class="step-num">3</span><div><h4>تابع تقدّمك</h4><p>لوحة الطالب تحفظ ما أكملته، ولوحة المعلم تعرض تقدّم الصف.</p></div></div>' +
          '</div>' +
        '</div>' +
      '</section>'
    );
  }

  function viewCourse(cid) {
    var c = P.courses.filter(function (x) { return x.id === cid; })[0];
    if (!c) return notFound();
    if (!c.lessons.length) {
      return '<div class="wrap"><div class="card panel" style="margin-top:26px">' +
        '<h1>' + esc(c.title) + ' — ' + esc(c.grade) + '</h1>' +
        '<p class="muted">هذه الدورة قيد الإعداد في النسخة التجريبية. الدورة الجاهزة الآن هي النحو العربي للصف الثالث.</p>' +
        '<a class="btn btn-primary" href="#/course/nahw3">اذهب إلى دورة النحو</a></div></div>';
    }
    var done = c.lessons.filter(function (l) { return state.prog.completed[l.id]; }).length;
    var pct = Math.round((done / c.lessons.length) * 100);

    var items = c.lessons.map(function (l, i) {
      var isDone = !!state.prog.completed[l.id];
      var sc = state.prog.scores[l.id];
      return (
        '<a class="lesson-item' + (isDone ? " done" : "") + '" href="#/lesson/' + c.id + '/' + l.id + '">' +
          '<span class="lesson-num">' + (isDone ? "✓" : (i + 1)) + '</span>' +
          '<span class="lesson-meta">' +
            '<b>' + esc(l.title) + '</b>' +
            '<small>' + l.minutes + ' دقائق · ' + l.quiz.length + ' أسئلة</small>' +
          '</span>' +
          (sc ? '<span class="lesson-score">' + Math.round((sc.correct / sc.total) * 100) + '%</span>' : '') +
          '<span class="lesson-arrow" aria-hidden="true">←</span>' +
        '</a>'
      );
    }).join("");

    return (
      '<div class="wrap">' +
        '<div class="crumbs"><a href="#/">الرئيسية</a> / ' + esc(c.grade) + ' / ' + esc(c.title) + '</div>' +
        '<div class="card course-hero">' +
          '<div>' +
            '<span class="eyebrow">' + esc(c.grade) + '</span>' +
            '<h1>' + esc(c.title) + '</h1>' +
            '<p class="muted" style="margin:0">' + esc(c.subtitle) + '</p>' +
          '</div>' +
          '<div class="ring" style="--p:' + pct + '"><span>' + pct + '%</span></div>' +
        '</div>' +
        '<div class="section-head" style="margin-top:26px"><h2>الدروس</h2><span class="chip">' + done + ' من ' + c.lessons.length + ' مكتمل</span></div>' +
        '<div class="lesson-list">' + items + '</div>' +
      '</div>'
    );
  }

  function viewLesson(cid, lid) {
    var found = lessonById(cid, lid);
    if (!found) return notFound();
    var c = found.course, l = found.lesson;
    var idx = c.lessons.indexOf(l);
    var prev = c.lessons[idx - 1], next = c.lessons[idx + 1];
    var isDone = !!state.prog.completed[l.id];
    var sc = state.prog.scores[l.id];

    return (
      '<div class="wrap">' +
        '<div class="crumbs"><a href="#/">الرئيسية</a> / <a href="#/course/' + c.id + '">' + esc(c.title) + '</a> / الدرس ' + (idx + 1) + '</div>' +
        '<div class="card lesson-head">' +
          '<span class="eyebrow">الدرس ' + (idx + 1) + ' · ' + l.minutes + ' دقائق</span>' +
          '<h1>' + esc(l.title) + '</h1>' +
          '<p class="muted" style="margin:0">' + esc(l.summary) + '</p>' +
        '</div>' +
        '<div class="video-card">' +
          '<div class="video-inner">' +
            '<a class="play" href="' + esc(l.video) + '" target="_blank" rel="noopener" aria-label="شاهد الدرس على يوتيوب">▶</a>' +
            '<strong>شرح الدرس بالفيديو</strong>' +
            '<p>يفتح على قناة «بيت النحو» في يوتيوب</p>' +
          '</div>' +
        '</div>' +
        '<div class="lesson-grid">' +
          '<div class="card prose">' +
            '<h2>أهم النقاط</h2>' +
            '<ul>' + l.points.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join("") + '</ul>' +
            '<a class="btn btn-primary" href="#/quiz/' + c.id + '/' + l.id + '">اختبر نفسك الآن</a>' +
            '<div class="lesson-nav">' +
              (prev ? '<a class="btn btn-ghost btn-sm" href="#/lesson/' + c.id + '/' + prev.id + '">→ الدرس السابق</a>' : '<span></span>') +
              (next ? '<a class="btn btn-ghost btn-sm" href="#/lesson/' + c.id + '/' + next.id + '">الدرس التالي ←</a>' : '<span></span>') +
            '</div>' +
          '</div>' +
          '<aside class="card aside-card">' +
            '<h3>حالة الدرس</h3>' +
            '<p class="muted small">' + (isDone ? "أكملت هذا الدرس ✓" : "لم تُكمل هذا الدرس بعد") + '</p>' +
            (sc ? '<p class="muted small">نتيجتك في الاختبار: <strong>' + sc.correct + ' من ' + sc.total + '</strong></p>' : '') +
            '<div class="progress" style="margin:10px 0 14px"><i style="width:' + overallPercent() + '%"></i></div>' +
            '<p class="muted small">تقدّمك الكلي: ' + overallPercent() + '%</p>' +
            '<a class="btn btn-ghost btn-sm btn-block" href="#/dashboard">عرض لوحتي</a>' +
          '</aside>' +
        '</div>' +
      '</div>'
    );
  }

  function viewQuiz(cid, lid) {
    var found = lessonById(cid, lid);
    if (!found) return notFound();
    var c = found.course, l = found.lesson;
    return (
      '<div class="wrap quiz-wrap" id="quizRoot" data-cid="' + esc(c.id) + '" data-lid="' + esc(l.id) + '">' +
        '<div class="crumbs"><a href="#/course/' + c.id + '">' + esc(c.title) + '</a> / اختبار: ' + esc(l.title) + '</div>' +
        '<div class="card quiz-card" id="quizCard"></div>' +
      '</div>'
    );
  }

  function viewDashboard() {
    var name = state.user && state.user.name ? state.user.name : null;
    var pct = overallPercent();
    var avg = avgScore();
    var completed = COURSE.lessons.filter(function (l) { return state.prog.completed[l.id]; });

    var rows = COURSE.lessons.map(function (l) {
      var sc = state.prog.scores[l.id];
      var done = !!state.prog.completed[l.id];
      return '<div class="dash-row">' +
        '<span class="lesson-num" style="width:34px;height:34px;border-radius:10px">' + (done ? "✓" : "•") + '</span>' +
        '<span class="grow"><b style="font-size:.95rem">' + esc(l.title) + '</b><br><small class="muted">' +
          (done ? "مكتمل" : "لم يبدأ") + (sc ? " · آخر نتيجة " + sc.correct + "/" + sc.total : "") + '</small></span>' +
        (done ? '<span class="badge-pill">مكتمل</span>' : '<a class="btn btn-ghost btn-sm" href="#/lesson/' + COURSE.id + '/' + l.id + '">ابدأ</a>') +
      '</div>';
    }).join("");

    var badges = [
      { on: completedCount() >= 1, t: "البداية القوية" },
      { on: completedCount() >= 3, t: "نصف الطريق" },
      { on: completedCount() === TOTAL_LESSONS, t: "أكملت الدورة" },
      { on: avg !== null && avg >= 80, t: "متفوق" }
    ].map(function (b) {
      return '<span class="badge-pill" style="' + (b.on ? "" : "opacity:.4") + '">' + (b.on ? "★ " : "☆ ") + b.t + '</span>';
    }).join(" ");

    return (
      '<div class="wrap">' +
        '<div class="section-head" style="margin-top:26px">' +
          '<div><h1 style="margin:0">' + (name ? "أهلًا، " + esc(name) : "لوحتي") + '</h1>' +
          '<p class="muted small" style="margin:4px 0 0">' + (name ? "هذه لوحتك التجريبية، محفوظة على جهازك فقط." : "سجّل اسمك في الدخول التجريبي لتظهر هنا.") + '</p></div>' +
          (name ? '<button class="btn btn-ghost btn-sm" id="resetBtn" type="button">تصفير التقدّم</button>' : '<a class="btn btn-primary btn-sm" href="#/login">دخول تجريبي</a>') +
        '</div>' +
        '<div class="dash-grid">' +
          '<div class="card metric"><b>' + pct + '%</b><span>التقدّم الكلي</span></div>' +
          '<div class="card metric"><b>' + completedCount() + '/' + TOTAL_LESSONS + '</b><span>دروس مكتملة</span></div>' +
          '<div class="card metric"><b>' + (avg === null ? "—" : avg + "%") + '</b><span>متوسط الاختبارات</span></div>' +
          '<div class="card metric"><b>' + Object.keys(state.prog.scores).length + '</b><span>اختبارات أُنجزت</span></div>' +
        '</div>' +
        '<div class="card panel">' +
          '<div class="section-head" style="margin-bottom:8px"><h2 style="font-size:1.1rem">دروس الدورة</h2></div>' +
          '<div class="dash-list">' + rows + '</div>' +
        '</div>' +
        '<div class="card panel"><h2 style="font-size:1.1rem">الأوسمة</h2><div style="display:flex;gap:8px;flex-wrap:wrap">' + badges + '</div></div>' +
      '</div>'
    );
  }

  function viewTeacher() {
    var students = P.demoStudents;
    var avgProg = Math.round(students.reduce(function (n, s) { return n + s.progress; }, 0) / students.length);
    var avgScoreT = Math.round(students.reduce(function (n, s) { return n + s.score; }, 0) / students.length);
    var active = students.filter(function (s) { return s.last === "اليوم"; }).length;

    var rows = students.map(function (s) {
      return '<tr>' +
        '<td><strong>' + esc(s.name) + '</strong></td>' +
        '<td class="col-grade">' + esc(s.grade) + '</td>' +
        '<td><span class="progress"><i style="width:' + s.progress + '%"></i></span><span class="pct">' + s.progress + '%</span></td>' +
        '<td>' + (s.score ? s.score + '%' : '—') + '</td>' +
        '<td class="muted">' + esc(s.last) + '</td>' +
      '</tr>';
    }).join("");

    return (
      '<div class="wrap">' +
        '<div class="section-head" style="margin-top:26px">' +
          '<div><h1 style="margin:0">لوحة المعلم</h1><p class="muted small" style="margin:4px 0 0">عرض تجريبي لتقدّم الصف — الأسماء والبيانات وهمية.</p></div>' +
          '<span class="chip">الصف الثالث · النحو</span>' +
        '</div>' +
        '<div class="dash-grid">' +
          '<div class="card metric"><b>' + students.length + '</b><span>طلاب في الصف</span></div>' +
          '<div class="card metric"><b>' + avgProg + '%</b><span>متوسط التقدّم</span></div>' +
          '<div class="card metric"><b>' + avgScoreT + '%</b><span>متوسط الدرجات</span></div>' +
          '<div class="card metric"><b>' + active + '</b><span>نشِط اليوم</span></div>' +
        '</div>' +
        '<div class="card panel">' +
          '<div class="section-head" style="margin-bottom:6px"><h2 style="font-size:1.1rem">تقدّم الطلاب</h2>' +
          '<span class="muted small">آخر تحديث: اليوم</span></div>' +
          '<div class="table-wrap"><table><thead><tr>' +
            '<th>الطالب</th><th class="col-grade">الصف</th><th>التقدّم</th><th>متوسط الدرجات</th><th>آخر نشاط</th>' +
          '</tr></thead><tbody>' + rows + '</tbody></table></div>' +
        '</div>' +
        '<div class="card panel" style="background:var(--blue-soft);border:0">' +
          '<p style="margin:0" class="small"><strong>ملاحظة:</strong> هذه النسخة تجريبية بدون سيرفر. في النسخة الكاملة تُسجّل بيانات الطلاب الحقيقية بحساب المعلم، وتظهر هنا تلقائيًا.</p>' +
        '</div>' +
      '</div>'
    );
  }

  function viewLogin() {
    var name = state.user && state.user.name ? state.user.name : "";
    return (
      '<div class="wrap login-wrap">' +
        '<div class="card login-card">' +
          '<span class="eyebrow">دخول تجريبي</span>' +
          '<h1 style="font-size:1.5rem">ابدأ باسمك</h1>' +
          '<p class="muted small">لا يوجد تسجيل حقيقي في هذه النسخة: الاسم يُحفظ على جهازك فقط ليعرض تقدّمك.</p>' +
          '<form id="loginForm" novalidate>' +
            '<div class="field"><label for="nameInput">الاسم</label>' +
              '<input class="input" id="nameInput" name="name" type="text" autocomplete="name" placeholder="مثال: أحمد" value="' + esc(name) + '" required maxlength="40"></div>' +
            '<button class="btn btn-primary btn-block" type="submit">دخول</button>' +
          '</form>' +
          '<div class="note">محتوى تجريبي: لا نجمع بيانات حقيقية ولا نرسلها لأي مكان.</div>' +
        '</div>' +
      '</div>'
    );
  }

  function notFound() {
    return '<div class="wrap"><div class="card panel" style="margin-top:26px;text-align:center">' +
      '<h1>الصفحة غير موجودة</h1><p class="muted">تأكد من الرابط أو ابدأ من الرئيسية.</p>' +
      '<a class="btn btn-primary" href="#/">الرئيسية</a></div></div>';
  }

  /* ---------- الاختبار ---------- */
  var quizState = null;

  function renderQuiz() {
    var card = document.getElementById("quizCard");
    var root = document.getElementById("quizRoot");
    if (!card || !root) return;
    var found = lessonById(root.dataset.cid, root.dataset.lid);
    if (!found) return;
    var l = found.lesson;

    if (!quizState || quizState.lid !== l.id) {
      quizState = { lid: l.id, i: 0, correct: 0, answered: false, marks: [], done: false };
    }
    var q = l.quiz[quizState.i];

    if (quizState.done) {
      var total = l.quiz.length;
      var pct = Math.round((quizState.correct / total) * 100);
      var msg = pct >= 80 ? "ممتاز! أتقنت الدرس." : pct >= 50 ? "جيد، راجع النقاط مرة أخرى." : "لا بأس، أعد قراءة الدرس ثم جرّب مرة أخرى.";
      card.innerHTML =
        '<div class="result">' +
          '<span class="eyebrow">نتيجة الاختبار</span>' +
          '<div class="score">' + quizState.correct + ' / ' + total + '</div>' +
          '<p class="muted">' + msg + '</p>' +
          '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:8px">' +
            '<button class="btn btn-ghost" id="retryBtn" type="button">أعد الاختبار</button>' +
            '<a class="btn btn-primary" href="#/course/' + found.course.id + '">رجوع للدورة</a>' +
          '</div>' +
        '</div>';
      var retry = document.getElementById("retryBtn");
      if (retry) retry.addEventListener("click", function () { quizState = null; renderQuiz(); });
      return;
    }

    var dots = l.quiz.map(function (_, i) {
      var cls = "";
      if (quizState.marks[i] === true) cls = "ok";
      else if (quizState.marks[i] === false) cls = "bad";
      else if (i === quizState.i) cls = "on";
      return '<i class="' + cls + '"></i>';
    }).join("");

    var opts = q.options.map(function (o, i) {
      return '<button class="opt" type="button" data-i="' + i + '"><span class="k">' + (i + 1) + '</span><span>' + esc(o) + '</span></button>';
    }).join("");

    card.innerHTML =
      '<div class="quiz-top"><span>سؤال ' + (quizState.i + 1) + ' من ' + l.quiz.length + '</span><span class="dots">' + dots + '</span></div>' +
      '<div class="quiz-q">' + esc(q.q) + '</div>' +
      '<div id="opts">' + opts + '</div>' +
      '<div id="feedback"></div>' +
      '<div style="margin-top:16px;display:flex;justify-content:space-between;gap:10px">' +
        '<a class="btn btn-ghost btn-sm" href="#/lesson/' + found.course.id + '/' + l.id + '">→ عودة للدرس</a>' +
        '<button class="btn btn-primary btn-sm" id="nextBtn" type="button" disabled>السؤال التالي</button>' +
      '</div>';

    card.querySelectorAll(".opt").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (quizState.answered) return;
        quizState.answered = true;
        var pick = Number(btn.dataset.i);
        var ok = pick === q.correct;
        if (ok) quizState.correct++;
        quizState.marks[quizState.i] = ok;
        card.querySelectorAll(".opt").forEach(function (b) {
          var bi = Number(b.dataset.i);
          b.disabled = true;
          if (bi === q.correct) b.classList.add("correct");
          else if (bi === pick) b.classList.add("wrong");
        });
        document.getElementById("feedback").innerHTML =
          '<div class="feedback"><b>' + (ok ? "إجابة صحيحة ✓" : "إجابة غير صحيحة ✗") + '</b>' + esc(q.why) + '</div>';
        var nb = document.getElementById("nextBtn");
        nb.disabled = false;
        nb.textContent = quizState.i === l.quiz.length - 1 ? "إظهار النتيجة" : "السؤال التالي";
      });
    });

    var nextBtn = document.getElementById("nextBtn");
    nextBtn.addEventListener("click", function () {
      if (!quizState.answered) return;
      if (quizState.i < l.quiz.length - 1) {
        quizState.i++;
        quizState.answered = false;
        renderQuiz();
      } else {
        quizState.done = true;
        state.prog.completed[l.id] = true;
        state.prog.scores[l.id] = { correct: quizState.correct, total: l.quiz.length };
        saveProgress();
        renderQuiz();
        toast("تم حفظ نتيجتك ✓");
      }
    });
  }

  /* ---------- البحث ---------- */
  function wireSearch() {
    var input = document.getElementById("searchInput");
    var box = document.getElementById("searchResults");
    if (!input || !box) return;
    input.addEventListener("input", function () {
      var term = input.value.trim();
      if (!term) { box.hidden = true; box.innerHTML = ""; return; }
      var hits = [];
      P.courses.forEach(function (c) {
        c.lessons.forEach(function (l) {
          if ((l.title + " " + l.summary + " " + c.title + " " + c.grade).indexOf(term) !== -1) {
            hits.push({ c: c, l: l });
          }
        });
      });
      box.hidden = false;
      box.innerHTML = hits.length
        ? hits.map(function (h) {
            return '<a href="#/lesson/' + h.c.id + '/' + h.l.id + '">' + esc(h.l.title) + ' <span class="muted small">— ' + esc(h.c.grade) + '</span></a>';
          }).join("")
        : '<div class="empty">لا توجد نتائج مطابقة.</div>';
    });
    document.addEventListener("click", function (e) {
      if (!box.contains(e.target) && e.target !== input) box.hidden = true;
    });
  }

  /* ---------- التوجيه ---------- */
  function parseHash() {
    var h = (location.hash || "#/").replace(/^#/, "");
    var parts = h.split("/").filter(Boolean);
    return parts;
  }

  function render() {
    var parts = parseHash();
    var route = parts[0] || "home";
    var html = "";

    if (!parts.length || route === "home") html = viewHome();
    else if (route === "course") html = viewCourse(parts[1]);
    else if (route === "lesson") html = viewLesson(parts[1], parts[2]);
    else if (route === "quiz") html = viewQuiz(parts[1], parts[2]);
    else if (route === "dashboard") html = viewDashboard();
    else if (route === "teacher") html = viewTeacher();
    else if (route === "login") html = viewLogin();
    else html = notFound();

    app.innerHTML = html;
    document.querySelectorAll("[data-nav]").forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("data-nav") === route || (route === "lesson" && a.getAttribute("data-nav") === "course") || (route === "quiz" && a.getAttribute("data-nav") === "course"));
    });
    document.title = "منصة بيت النحو التعليمية — نسخة تجريبية";

    if (route === "quiz") renderQuiz();
    if (route === "home") wireSearch();

    if (route === "login") {
      var form = document.getElementById("loginForm");
      if (form) form.addEventListener("submit", function (e) {
        e.preventDefault();
        var v = (document.getElementById("nameInput").value || "").trim();
        if (!v) { toast("اكتب اسمك أولًا"); return; }
        state.user = { name: v };
        writeJSON(KEY.user, state.user);
        toast("أهلًا " + v + " 👋");
        location.hash = "#/dashboard";
      });
    }
    if (route === "dashboard") {
      var reset = document.getElementById("resetBtn");
      if (reset) reset.addEventListener("click", function () {
        state.prog = { completed: {}, scores: {} };
        saveProgress();
        render();
        toast("تم تصفير التقدّم");
      });
    }
    var loginBtn = document.getElementById("loginBtn");
    if (loginBtn && state.user && state.user.name) loginBtn.textContent = "حسابي";
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  /* ---------- التشغيل ---------- */
  applyTheme();
  var themeBtn = document.getElementById("themeBtn");
  if (themeBtn) themeBtn.addEventListener("click", function () {
    state.theme = state.theme === "dark" ? "light" : "dark";
    writeJSON(KEY.theme, state.theme);
    applyTheme();
  });
  var y = document.getElementById("year");
  if (y) y.textContent = String(new Date().getFullYear());

  window.addEventListener("hashchange", render);
  render();
})();
