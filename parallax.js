/* scroll-engine: depth parallax + scroll reveals for vanilla sites.
   Transform-only via one requestAnimationFrame loop. Never background-attachment: fixed.

   Usage:
     <section class="scene">            <!-- position:relative; overflow:hidden -->
       <img data-plx src="bg.jpg">      <!-- ~128% section height, top:-14% overscan -->
       <div class="cap">caption</div>   <!-- gets .in when it enters the viewport -->
     </section>
     <script src="parallax.js"></script>

   Behavior:
   - Layers marked [data-plx] drift inside their parent section as it crosses
     the viewport. Travel is 11% of section height, always inside the overscan.
   - Off-screen sections cost zero work (IntersectionObserver gate).
   - Mobile (<768px) and prefers-reduced-motion: effect off, transforms cleared,
     page reads fully at rest. Both react live to media query changes.
   - .cap / .rvgrp elements get class "in" once, for CSS reveal transitions. */
(function () {
  "use strict";

  var mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var mqWide = window.matchMedia("(min-width: 768px)");

  /* ---------- parallax ---------- */
  var layers = [];
  var active = false, ticking = false;

  document.querySelectorAll("[data-plx]").forEach(function (el) {
    layers.push({ el: el, sec: el.parentElement, on: false });
  });

  if (layers.length) {
    /* only move layers whose section is near the viewport */
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        for (var i = 0; i < layers.length; i++) {
          if (layers[i].sec === e.target) { layers[i].on = e.isIntersecting; }
        }
      });
    }, { rootMargin: "20% 0px 20% 0px" });
    layers.forEach(function (l) { io.observe(l.sec); });
  }

  function frame() {
    ticking = false;
    if (!active) return;
    var vh = window.innerHeight;
    for (var i = 0; i < layers.length; i++) {
      var l = layers[i];
      if (!l.on) continue;
      var r = l.sec.getBoundingClientRect();
      /* progress: -1 when section enters from below, +1 when it leaves above */
      var p = (r.top + r.height / 2 - vh / 2) / (vh + r.height) * 2;
      var travel = r.height * 0.11; /* stays inside the 128% overscan */
      l.el.style.transform = "translate3d(0," + (p * travel).toFixed(1) + "px,0)";
    }
  }
  function requestFrame() {
    if (!ticking) { ticking = true; requestAnimationFrame(frame); }
  }
  function setMode() {
    var want = layers.length > 0 && mqWide.matches && !mqMotion.matches;
    if (want === active) return;
    active = want;
    document.body.classList.toggle("plx-on", active);
    if (!active) {
      layers.forEach(function (l) { l.el.style.transform = ""; });
    } else {
      requestFrame();
    }
  }
  window.addEventListener("scroll", requestFrame, { passive: true });
  window.addEventListener("resize", function () { setMode(); requestFrame(); });
  if (mqMotion.addEventListener) {
    mqMotion.addEventListener("change", setMode);
    mqWide.addEventListener("change", setMode);
  }
  setMode();
  requestFrame();

  /* ---------- scroll reveals ---------- */
  var caps = document.querySelectorAll(".cap, .rvgrp");
  if (caps.length) {
    if (mqMotion.matches) {
      caps.forEach(function (c) { c.classList.add("in"); });
    } else {
      var rio = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add("in"); rio.unobserve(e.target); }
        });
      }, { threshold: 0.25 });
      caps.forEach(function (c) { rio.observe(c); });
    }
  }
})();
