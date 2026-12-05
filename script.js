/* ============================================================
   إعدادات الدعوة — عدّل من هنا فقط
   ============================================================ */
var BASE = "https://raw.githubusercontent.com/moatazshabara/WEDDING3/main/";
var CONFIG = {
  weddingDate: "2027-01-14T19:00:00+02:00",      // موعد الحفل (توقيت مصر شتاءً)
  rsvpPhone: "201011486211",                      // واتساب استقبال تأكيد الحضور (دولي بدون +)
  footerPhone: "201011486211",                    // واتساب الفوتر
  mapQuery: "نادي القوات المسلحة رأس البر دمياط",
  introVideo: BASE + "10fa4dfc-04c1-4e62-9d24-a045f82b0800.mp4",  // فيديو فتح الظرف
  heroVideo: BASE + "Newbeautifulvideo.mp4",                       // فيديو الغلاف
  music: BASE + "%D8%B2%D9%81%D9%87_%D8%B3%D9%85%D9%88%D8%A7_%D8%A8%D8%A7%D8%B3%D9%85_%D8%A7%D9%84%D9%84%D9%87.mp3",
  scrollSpeed: 60,        // سرعة التمرير التلقائي (بكسل/ثانية)
  scrollDelay: 1.5,       // يبدأ التمرير التلقائي بعد فتح الظرف بكام ثانية
  defaultLang: "ar",      // ar أو en
  defaultTheme: "light"   // light أو dark
};

(function () {
  "use strict";
  var root = document.documentElement;
  var $ = function (id) { return document.getElementById(id); };
  var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- حفظ/قراءة التفضيلات (آمن لو التخزين ممنوع) ---------- */
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }

  var lang = store("inv_lang") || CONFIG.defaultLang;
  var theme = store("inv_theme") || CONFIG.defaultTheme;
  var TITLES = { ar: "حفل زفاف معتز & إسراء", en: "Moataz & Israa — Wedding Invitation" };
  var AR_DIGITS = ["٠","١","٢","٣","٤","٥","٦","٧","٨","٩"];
  function num(n) {
    n = String(n); if (n.length < 2) n = "0" + n;
    return lang === "ar" ? n.replace(/[0-9]/g, function (d) { return AR_DIGITS[+d]; }) : n;
  }

  var tick = function () {};   // يتعرّف لاحقًا

  function applyLang() {
    root.setAttribute("lang", lang);
    root.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");
    root.setAttribute("data-lang", lang);
    document.title = TITLES[lang];
    var lb = $("langBtn");
    if (lb) { lb.textContent = lang === "ar" ? "EN" : "ع"; lb.setAttribute("aria-label", lang === "ar" ? "Switch to English" : "التحويل إلى العربية"); }
    var sb = $("scrollBtn"), mb = $("musicBtn");
    if (sb) sb.title = lang === "ar" ? "التمرير التلقائي" : "Auto scroll";
    if (mb) mb.title = lang === "ar" ? "الموسيقى" : "Music";
    tick();
  }
  function applyTheme() {
    root.setAttribute("data-theme", theme);
    var tb = $("themeBtn");
    if (tb) { tb.textContent = theme === "dark" ? "☀" : "☾"; tb.setAttribute("aria-label", theme === "dark" ? "الوضع الفاتح / Light mode" : "الوضع المظلم / Dark mode"); }
    var m = document.querySelector('meta[name="theme-color"]');
    if (!m) { m = document.createElement("meta"); m.name = "theme-color"; document.head.appendChild(m); }
    m.content = theme === "dark" ? "#17120c" : "#fff1db";
  }
  applyLang(); applyTheme();   // فورًا قبل ظهور أي شيء

  document.addEventListener("DOMContentLoaded", function () {
    var intro = $("intro"), introVideo = $("introVideo"), openBtn = $("openBtn");
    var invite = $("invite"), heroVideo = $("heroVideo"), audio = $("bgMusic");
    var musicBtn = $("musicBtn"), scrollBtn = $("scrollBtn");
    var introFailed = false;

    applyLang(); applyTheme();
    $("langBtn").addEventListener("click", function () { lang = lang === "ar" ? "en" : "ar"; store("inv_lang", lang); applyLang(); });
    $("themeBtn").addEventListener("click", function () { theme = theme === "dark" ? "light" : "dark"; store("inv_theme", theme); applyTheme(); });

    /* ---------- تجهيز الوسائط ---------- */
    introVideo.addEventListener("error", function () { introFailed = true; });
    introVideo.src = CONFIG.introVideo;
    heroVideo.addEventListener("error", function () { heroVideo.style.display = "none"; });
    heroVideo.src = CONFIG.heroVideo;
    if (CONFIG.music) audio.src = CONFIG.music; else musicBtn.remove();

    /* ---------- روابط الخريطة والواتساب ---------- */
    var q = encodeURIComponent(CONFIG.mapQuery);
    $("mapFrame").src = "https://maps.google.com/maps?q=" + q + "&hl=" + lang + "&z=15&output=embed";
    $("mapBtn").href = "https://www.google.com/maps/search/?api=1&query=" + q;
    $("footerWa").href = "https://wa.me/" + CONFIG.footerPhone + "?text=" +
      encodeURIComponent("السلام عليكم، حابب أعرف تفاصيل الدعوات الرقمية");

    /* ---------- الموسيقى ---------- */
    function setMusic(on) {
      if (!CONFIG.music) return;
      if (on) {
        var p = audio.play();
        if (p && p.catch) p.catch(function () { setMusic(false); });
        musicBtn.classList.add("playing");
      } else {
        audio.pause();
        musicBtn.classList.remove("playing");
      }
    }
    if (CONFIG.music) musicBtn.addEventListener("click", function () { setMusic(audio.paused); });

    /* ---------- فتح الظرف ثم عرض الدعوة ---------- */
    var started = false, opened = false, inviteOpen = false;
    openBtn.addEventListener("click", function () {
      if (started) return; started = true;
      openBtn.hidden = true;
      if (CONFIG.music) { audio.load(); setMusic(true); }   // داخل نقرة المستخدم ليسمح المتصفح

      if (introFailed) { openInvite(); return; }
      var pr = introVideo.play();
      if (pr && pr.catch) pr.catch(function () { openInvite(); });
      introVideo.addEventListener("ended", openInvite);
      introVideo.addEventListener("error", openInvite);
      var d = isFinite(introVideo.duration) && introVideo.duration > 0 ? introVideo.duration : 12;
      setTimeout(openInvite, Math.min(d + 1.5, 30) * 1000);   // أمان لو الفيديو علّق
    });

    function openInvite() {
      if (opened) return; opened = true;
      invite.hidden = false;
      window.scrollTo(0, 0);
      scrollBtn.hidden = false;
      if (CONFIG.music) musicBtn.hidden = false;
      intro.classList.add("out");
      setTimeout(function () { intro.remove(); }, 900);
      var vp = heroVideo.play(); if (vp && vp.catch) vp.catch(function () {});
      setupReveal(); setupScratch(); updateRunner();

      // من هنا فقط نعتبر لمس المستخدم إيقافًا للتمرير (ضغطة فتح الظرف لا تُحسب)
      inviteOpen = true; userTouched = false;
      if (CONFIG.scrollDelay >= 0) {
        setTimeout(function () { if (!userTouched && !reduced) setAuto(true); }, CONFIG.scrollDelay * 1000);
      }
    }

    /* ---------- ظهور الأقسام ---------- */
    function setupReveal() {
      var els = document.querySelectorAll(".reveal");
      if (!("IntersectionObserver" in window) || reduced) { els.forEach(function (e) { e.classList.add("in"); }); return; }
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
      }, { threshold: 0.05 });
      els.forEach(function (e) { io.observe(e); });
    }

    /* ---------- كشط التاريخ ---------- */
    function setupScratch() {
      document.querySelectorAll(".scratch").forEach(function (cv) {
        var ctx = cv.getContext("2d", { willReadFrequently: true });
        var card = cv.parentElement, drawing = false, done = false, lx = 0, ly = 0;

        function cover() {
          if (done) return;
          var r = cv.getBoundingClientRect();
          if (r.width < 1) return;
          var dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1), 3);
          cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.globalCompositeOperation = "source-over";
          var g = ctx.createLinearGradient(0, 0, r.width, r.height);
          g.addColorStop(0, "#fff9e8"); g.addColorStop(.3, "#f9eac8"); g.addColorStop(.65, "#efd29b"); g.addColorStop(1, "#d4a765");
          ctx.fillStyle = g; ctx.fillRect(0, 0, r.width, r.height);
          ctx.save(); ctx.globalAlpha = .2; ctx.strokeStyle = "#fff"; ctx.lineWidth = 7;
          for (var x = -r.height; x < r.width + r.height; x += 36) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + r.height, r.height); ctx.stroke(); }
          ctx.restore();
        }
        function pt(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
        function erase(x1, y1, x2, y2) {
          ctx.save(); ctx.globalCompositeOperation = "destination-out";
          ctx.lineWidth = 30; ctx.lineCap = "round"; ctx.lineJoin = "round";
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
        }
        function reveal() {
          if (done) return; done = true;
          cv.style.transition = "opacity .35s ease"; cv.style.opacity = "0"; cv.style.pointerEvents = "none";
          card.classList.add("done");
          setTimeout(function () { cv.style.visibility = "hidden"; }, 400);
        }
        function check() {
          var d; try { d = ctx.getImageData(0, 0, cv.width, cv.height).data; } catch (e) { return; }
          var t = 0, n = 0;
          for (var i = 3; i < d.length; i += 100) { n++; if (d[i] < 50) t++; }
          if (n && t / n > .4) reveal();
        }
        cv.addEventListener("pointerdown", function (e) {
          if (done) return; drawing = true; try { cv.setPointerCapture(e.pointerId); } catch (_) {}
          var p = pt(e); lx = p.x; ly = p.y; erase(p.x, p.y, p.x, p.y);
        });
        cv.addEventListener("pointermove", function (e) {
          if (!drawing || done) return; var p = pt(e); erase(lx, ly, p.x, p.y); lx = p.x; ly = p.y;
        });
        function end() { if (!drawing) return; drawing = false; check(); }
        cv.addEventListener("pointerup", end);
        cv.addEventListener("pointercancel", end);

        [0, 150, 400, 800].forEach(function (t) { setTimeout(cover, t); });
        window.addEventListener("resize", cover);
      });
    }

    /* ---------- الوردة المتحركة في الجدول الزمني ---------- */
    var tl = $("timeline"), runner = $("tlRunner"), raf = 0;
    function updateRunner() {
      raf = 0; if (!tl || !runner) return;
      var r = tl.getBoundingClientRect(), vh = window.innerHeight || 700;
      var start = vh * .68, end = vh * .32;
      var p = Math.max(0, Math.min(1, (start - r.top) / (r.height + start - end)));
      runner.style.transform = "translate3d(0," + (p * r.height) + "px,0)";
    }
    function reqUpdate() { if (!raf) raf = requestAnimationFrame(updateRunner); }
    window.addEventListener("scroll", reqUpdate, { passive: true });
    window.addEventListener("resize", reqUpdate);

    /* ---------- العد التنازلي ---------- */
    var target = new Date(CONFIG.weddingDate).getTime();
    var cd = { d: $("cdDays"), h: $("cdHours"), m: $("cdMinutes"), s: $("cdSeconds") };
    tick = function () {
      var diff = target - Date.now();
      if (!isFinite(target) || diff <= 0) { cd.d.textContent = cd.h.textContent = cd.m.textContent = cd.s.textContent = num(0); return; }
      cd.d.textContent = num(Math.floor(diff / 86400000));
      cd.h.textContent = num(Math.floor(diff % 86400000 / 3600000));
      cd.m.textContent = num(Math.floor(diff % 3600000 / 60000));
      cd.s.textContent = num(Math.floor(diff % 60000 / 1000));
    };
    tick(); setInterval(tick, 1000);

    /* ---------- تأكيد الحضور (واتساب برسالة جاهزة) ---------- */
    $("rsvpForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var f = e.target, name = f.name.value.trim();
      if (!name) { f.name.focus(); return; }
      var yes = f.status.value === "attending", msg = f.message.value.trim(), text;
      if (lang === "ar") {
        text = "تأكيد حضور — زفاف معتز وإسراء\nالاسم: " + name + "\nالرد: " + (yes ? "سأحضر بكل سرور" : "أعتذر عن الحضور");
        if (msg) text += "\nالتهنئة: " + msg;
      } else {
        text = "RSVP — Moataz & Israa's Wedding\nName: " + name + "\nReply: " + (yes ? "Gladly attending" : "Sorry, can't make it");
        if (msg) text += "\nWishes: " + msg;
      }
      $("rsvpMsg").hidden = false;
      window.open("https://wa.me/" + CONFIG.rsvpPhone + "?text=" + encodeURIComponent(text), "_blank", "noopener");
    });

    /* ---------- التمرير التلقائي ---------- */
    var auto = false, last = 0, pos = 0, arf = 0, userTouched = false;
    function scroller() { return document.scrollingElement || document.documentElement; }
    function setAuto(on) {
      auto = on;
      scrollBtn.textContent = on ? "❚❚" : "▶";
      if (arf) { cancelAnimationFrame(arf); arf = 0; }
      if (on) { last = 0; pos = scroller().scrollTop; arf = requestAnimationFrame(step); }
    }
    function step(t) {
      if (!auto) return;
      var el = scroller();
      if (last) {
        pos += CONFIG.scrollSpeed * Math.min(t - last, 100) / 1000;
        el.scrollTop = pos;
        if (Math.abs(el.scrollTop - pos) > 40) window.scrollTo(0, pos);   // احتياطي
      }
      last = t;
      if (el.scrollTop + window.innerHeight >= el.scrollHeight - 2) { setAuto(false); return; }
      arf = requestAnimationFrame(step);
    }
    scrollBtn.addEventListener("click", function () { userTouched = true; setAuto(!auto); });
    function userStop(e) {
      if (!inviteOpen) return;                                   // قبل فتح الظرف لا يُحسب
      var t = e.target;
      if (t && t.closest && t.closest("#scrollBtn, .tg, #musicBtn")) return;   // الأزرار العائمة لا توقف التمرير
      userTouched = true;
      if (auto) setAuto(false);
    }
    ["wheel", "touchstart", "mousedown", "keydown"].forEach(function (ev) {
      window.addEventListener(ev, userStop, { passive: true });
    });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden && audio && !audio.paused) { audio.pause(); musicBtn.classList.remove("playing"); }
    });
  });
})();
