/* ==========================================================================
   THE BEAUTY — SUMI-E INK & PAPER LIGHT WEBGL SHADER
   Soft silver-stone light caustics flowing over crisp gallery paper (#FAF9F7).
   Reacts gently to pointer movement and pauses automatically off-screen.
   ========================================================================== */
(function () {
  'use strict';

  var canvas = document.getElementById('hero-webgl');
  if (!canvas || document.documentElement.classList.contains('rm')) return;

  var gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' });
  if (!gl) return;

  var vertSrc = [
    'attribute vec2 a_pos;',
    'varying vec2 v_uv;',
    'void main() {',
    '  v_uv = a_pos * 0.5 + 0.5;',
    '  gl_Position = vec4(a_pos, 0.0, 1.0);',
    '}'
  ].join('\n');

  var fragSrc = [
    'precision mediump float;',
    'varying vec2 v_uv;',
    'uniform float u_time;',
    'uniform vec2 u_res;',
    'uniform vec2 u_mouse;',
    '',
    'float hash(vec2 p) {',
    '  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);',
    '}',
    'float noise(vec2 p) {',
    '  vec2 i = floor(p);',
    '  vec2 f = fract(p);',
    '  vec2 u = f * f * (3.0 - 2.0 * f);',
    '  return mix(mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),',
    '             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);',
    '}',
    'float fbm(vec2 p) {',
    '  float v = 0.0;',
    '  float a = 0.5;',
    '  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);',
    '  for (int i = 0; i < 4; i++) {',
    '    v += a * noise(p);',
    '    p = rot * p * 2.02;',
    '    a *= 0.5;',
    '  }',
    '  return v;',
    '}',
    '',
    'void main() {',
    '  vec2 uv = v_uv;',
    '  float aspect = u_res.x / max(u_res.y, 1.0);',
    '  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);',
    '  vec2 m = vec2((u_mouse.x - 0.5) * aspect, (1.0 - u_mouse.y) - 0.5);',
    '',
    '  float t = u_time * 0.12;',
    '  vec2 q = vec2(fbm(p * 1.35 + vec2(t, -t * 0.5)), fbm(p * 1.45 + vec2(-t * 0.6, t * 0.8) + 2.4));',
    '  float wash = fbm(p * 1.65 + q * 1.3 + m * 0.18);',
    '  float veil = smoothstep(0.32, 0.88, wash);',
    '  float cursorShade = exp(-length(p - m * 0.8) * 2.6) * 0.065;',
    '',
    '  vec3 paper = vec3(0.980, 0.976, 0.969);',     /* #FAF9F7 */
    '  vec3 stone = vec3(0.905, 0.898, 0.886);',     /* soft limestone veil */
    '  vec3 bright = vec3(1.000, 1.000, 1.000);',
    '',
    '  vec3 col = mix(paper, stone, veil * 0.58 + cursorShade);',
    '  col = mix(col, bright, smoothstep(0.65, 0.95, 1.0 - wash) * 0.35);',
    '  gl_FragColor = vec4(col, 1.0);',
    '}'
  ].join('\n');

  function compile(type, src) {
    var sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
  }

  var vs = compile(gl.VERTEX_SHADER, vertSrc);
  var fs = compile(gl.FRAGMENT_SHADER, fragSrc);
  if (!vs || !fs) return;

  var prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

  gl.useProgram(prog);
  var buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  var aPos = gl.getAttribLocation(prog, 'a_pos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  var uTime = gl.getUniformLocation(prog, 'u_time');
  var uRes = gl.getUniformLocation(prog, 'u_res');
  var uMouse = gl.getUniformLocation(prog, 'u_mouse');

  var mouse = { x: 0.6, y: 0.4, tx: 0.6, ty: 0.4 };
  var visible = true;
  var rafId = null;
  var startTime = performance.now();

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var w = Math.max(1, Math.floor(canvas.clientWidth * dpr * 0.6));
    var h = Math.max(1, Math.floor(canvas.clientHeight * dpr * 0.6));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  }

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    mouse.tx = e.clientX / Math.max(window.innerWidth, 1);
    mouse.ty = e.clientY / Math.max(window.innerHeight, 1);
  }, { passive: true });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible && !rafId) loop();
    }, { threshold: 0.01 });
    io.observe(canvas);
  }

  resize();

  function loop() {
    if (!visible) { rafId = null; return; }
    mouse.x += (mouse.tx - mouse.x) * 0.045;
    mouse.y += (mouse.ty - mouse.y) * 0.045;
    gl.uniform1f(uTime, (performance.now() - startTime) * 0.001);
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform2f(uMouse, mouse.x, mouse.y);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    rafId = requestAnimationFrame(loop);
  }
  loop();
})();
