/* ============================================================
   إعدادات الدعوة — عدّل من هنا فقط
   ============================================================ */
var CONFIG = {
  // موعد الحفل (مصر شتاءً UTC+2)
  weddingDate: "2027-01-14T19:00:00+02:00",
  // رقم واتساب لاستقبال تأكيد الحضور (بصيغة دولية بدون +)
  rsvpPhone: "201011486211",
  // رقم واتساب الفوتر (دعوات رقمية مشابهة)
  footerPhone: "201011486211",
  // مكان الحفل للخريطة
  mapQuery: "نادي القوات المسلحة رأس البر دمياط",
  // فيديو الغلاف والموسيقى (اتركهم "" لو مش عايزهم)
  heroVideo: "https://raw.githubusercontent.com/moatazshabara/WEDDING3/main/Newbeautifulvideo.mp4",
  music: "https://raw.githubusercontent.com/moatazshabara/WEDDING3/main/%D8%B2%D9%81%D9%87_%D8%B3%D9%85%D9%88%D8%A7_%D8%A8%D8%A7%D8%B3%D9%85_%D8%A7%D9%84%D9%84%D9%87.mp3",
  // سرعة التمرير التلقائي (بكسل/ثانية)
  scrollSpeed: 45
};

document.addEventListener("DOMContentLoaded", function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var AR = ["٠","١","٢","٣","٤","٥","٦","٧","٨","٩"];
  function ar(n) { n = String(n); if (n.length < 2) n = "0" + n; return n.replace(/[0-9]/g, function (d) { return AR[+d]; }); }

  var intro = $("intro"), invite = $("invite"), video = $("heroVideo"), audio = $("bgMusic");
  var musicBtn = $("musicBtn"), scrollBtn = $("scrollBtn");

  /* ---------- الوسائط ---------- */
  if (CONFIG.heroVideo) { video.src = CONFIG.heroVideo; video.addEventListener("error", function () { video.remove(); }); }
  else { video.remove(); }
  if (CONFIG.music) audio.src = CONFIG.music; else musicBtn.remove();

  /* ---------- روابط الخريطة والواتساب ---------- */
  var q = encodeURIComponent(CONFIG.mapQuery);
  $("mapFrame").src = "https://maps.google.com/maps?q=" + q + "&hl=ar&z=15&output=embed";
  $("mapBtn").href = "https://www.google.com/maps/search/?api=1&query=" + q;
  $("footerWa").href = "https://wa.me/" + CONFIG.footerPhone + "?text=" +
    encodeURIComponent("السلام عليكم، حابب أعرف تفاصيل الدعوات الرقمية");

  /* ---------- فتح الدعوة ---------- */
  var opened = false;
  function setMusic(on) {
    if (!musicBtn || !audio.src) return;
    if (on) {
      var p = audio.play();
      if (p && p.catch) p.catch(function () { setMusic(false); });
      musicBtn.classList.add("playing");
      musicBtn.setAttribute("aria-label", "إيقاف الموسيقى");
    } else {
      audio.pause();
      musicBtn.classList.remove("playing");
      musicBtn.setAttribute("aria-label", "تشغيل الموسيقى");
    }
  }
  $("openBtn").addEventListener("click", function () {
    if (opened) return; opened = true;
    invite.hidden = false;
    musicBtn.hidden = !CONFIG.music; scrollBtn.hidden = false;
    intro.classList.add("out");
    setTimeout(function () { intro.remove(); }, 700);
    if (video && video.play) { var vp = video.play(); if (vp && vp.catch) vp.catch(function () {}); }
    if (CONFIG.music) { audio.load(); setMusic(true); }
    setupReveal(); setupScratch(); updateRunner();
  });
  if (musicBtn) musicBtn.addEventListener("click", function () { setMusic(audio.paused); });

  /* ---------- ظهور الأقسام ---------- */
  function setupReveal() {
    var els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window) || reduced) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.08 });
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
  function tick() {
    var diff = target - Date.now();
    if (!isFinite(target) || diff <= 0) { cd.d.textContent = cd.h.textContent = cd.m.textContent = cd.s.textContent = ar(0); return; }
    cd.d.textContent = ar(Math.floor(diff / 86400000));
    cd.h.textContent = ar(Math.floor(diff % 86400000 / 3600000));
    cd.m.textContent = ar(Math.floor(diff % 3600000 / 60000));
    cd.s.textContent = ar(Math.floor(diff % 60000 / 1000));
  }
  tick(); setInterval(tick, 1000);

  /* ---------- تأكيد الحضور (يفتح واتساب برسالة جاهزة) ---------- */
  $("rsvpForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = e.target, name = f.name.value.trim();
    if (!name) { f.name.focus(); return; }
    var attending = f.status.value === "attending";
    var text = "تأكيد حضور — زفاف معتز وإسراء\nالاسم: " + name + "\nالرد: " + (attending ? "سأحضر بكل سرور" : "أعتذر عن الحضور");
    var msg = f.message.value.trim();
    if (msg) text += "\nالتهنئة: " + msg;
    $("rsvpMsg").hidden = false;
    window.open("https://wa.me/" + CONFIG.rsvpPhone + "?text=" + encodeURIComponent(text), "_blank", "noopener");
  });

  /* ---------- التمرير التلقائي ---------- */
  var auto = false, last = 0, acc = 0, arf = 0;
  function setAuto(on) {
    auto = on; scrollBtn.textContent = on ? "❚❚" : "▶";
    scrollBtn.setAttribute("aria-label", on ? "إيقاف التمرير التلقائي" : "تشغيل التمرير التلقائي");
    if (on) { last = 0; acc = 0; arf = requestAnimationFrame(step); } else if (arf) { cancelAnimationFrame(arf); arf = 0; }
  }
  function step(t) {
    if (!auto) return;
    if (last) {
      acc += CONFIG.scrollSpeed * Math.min(t - last, 100) / 1000;
      if (acc >= 1) { var px = Math.floor(acc); acc -= px; window.scrollBy(0, px); }
    }
    last = t;
    var el = document.scrollingElement || document.documentElement;
    if (el.scrollTop + window.innerHeight >= el.scrollHeight - 2) { setAuto(false); return; }
    arf = requestAnimationFrame(step);
  }
  scrollBtn.addEventListener("click", function () { setAuto(!auto); });
  ["wheel", "touchstart", "keydown"].forEach(function (ev) {
    window.addEventListener(ev, function () { if (auto) setAuto(false); }, { passive: true });
  });

  /* توقف الموسيقى عند إخفاء الصفحة */
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && audio && !audio.paused) { audio.pause(); musicBtn.classList.remove("playing"); }
  });
});
