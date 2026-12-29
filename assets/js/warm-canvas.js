/* ==========================================================================
   THE BEAUTY — DESKTOP-ONLY WARM DAYLIGHT CANVAS
   Strictly skips initialization on mobile (< 768px) or reduced-motion devices
   to protect battery and mobile Core Web Vitals.
   ========================================================================== */
(function () {
  'use strict';

  var canvas = document.getElementById('hero-ambient');
  if (!canvas) return;
  if (document.documentElement.classList.contains('rm')) return;
  if (window.innerWidth < 768 || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    canvas.style.display = 'none';
    return;
  }

  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  var mouse = { x: 0.72, y: 0.35, tx: 0.72, ty: 0.35 };
  var visible = true;
  var rafId = null;
  var t = 0;

  function resize() {
    if (window.innerWidth < 768) {
      canvas.style.display = 'none';
      visible = false;
      return;
    }
    canvas.style.display = 'block';
    canvas.width = Math.max(1, Math.floor(canvas.clientWidth * 0.5));
    canvas.height = Math.max(1, Math.floor(canvas.clientHeight * 0.5));
  }

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    mouse.tx = e.clientX / Math.max(window.innerWidth, 1);
    mouse.ty = e.clientY / Math.max(window.innerHeight, 1);
  }, { passive: true });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting && window.innerWidth >= 768;
      if (visible && !rafId) loop();
    }, { threshold: 0.01 });
    io.observe(canvas);
  }

  resize();

  function loop() {
    if (!visible) { rafId = null; return; }
    t += 0.008;
    mouse.x += (mouse.tx - mouse.x) * 0.04;
    mouse.y += (mouse.ty - mouse.y) * 0.04;

    var w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Soft warm daylight veil drifting gently over cotton paper
    var cx1 = w * (0.25 + Math.sin(t) * 0.06);
    var cy1 = h * (0.3 + Math.cos(t * 0.8) * 0.08);
    var g1 = ctx.createRadialGradient(cx1, cy1, 0, cx1, cy1, w * 0.52);
    g1.addColorStop(0, 'rgba(232, 226, 216, 0.55)');
    g1.addColorStop(1, 'rgba(250, 249, 246, 0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);

    // Subtle pointer-following limestone warmth
    var cx2 = w * mouse.x;
    var cy2 = h * mouse.y;
    var g2 = ctx.createRadialGradient(cx2, cy2, 0, cx2, cy2, w * 0.36);
    g2.addColorStop(0, 'rgba(220, 213, 202, 0.42)');
    g2.addColorStop(1, 'rgba(250, 249, 246, 0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);

    rafId = requestAnimationFrame(loop);
  }

  loop();
})();
