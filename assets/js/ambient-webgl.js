/* ==========================================================================
   THE BEAUTY — AMBIENT CHAMPAGNE SILK WEBGL SHADER
   Soft golden-hour caustic waves floating over deep obsidian espresso.
   Pauses automatically when off-screen or when reduced motion is enabled.
   ========================================================================== */
(function () {
  'use strict';

  var canvas = document.getElementById('hero-webgl');
  if (!canvas) return;
  if (document.documentElement.classList.contains('rm')) return;

  var gl = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false, powerPreference: 'low-power' });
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
    '    p = rot * p * 2.05;',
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
    '  float t = u_time * 0.14;',
    '  vec2 q = vec2(fbm(p * 1.45 + vec2(t, -t * 0.6)), fbm(p * 1.55 + vec2(-t * 0.7, t * 0.9) + 3.1));',
    '  float flow = fbm(p * 1.85 + q * 1.45 + m * 0.22);',
    '  float ribbon = smoothstep(0.42, 0.86, flow);',
    '  float gleam = pow(clamp(ribbon, 0.0, 1.0), 2.6);',
    '',
    '  float pointerHalo = exp(-length(p - m * 0.75) * 2.1) * 0.22;',
    '  float sunBeam = exp(-length(p - vec2(0.32 * aspect, 0.18)) * 1.45) * 0.34;',
    '',
    '  vec3 baseInk = vec3(0.067, 0.055, 0.047);',
    '  vec3 warmEspresso = vec3(0.145, 0.112, 0.086);',
    '  vec3 champagne = vec3(0.773, 0.627, 0.349);',
    '  vec3 highlight = vec3(0.910, 0.824, 0.635);',
    '',
    '  vec3 col = mix(baseInk, warmEspresso, ribbon * 0.85 + sunBeam);',
    '  col += champagne * (gleam * 0.26 + pointerHalo * 0.55);',
    '  col += highlight * (pow(gleam, 2.0) * 0.16 + sunBeam * 0.22);',
    '',
    '  float edgeFade = smoothstep(1.35, 0.18, length(p));',
    '  col = mix(baseInk, col, 0.45 + 0.55 * edgeFade);',
    '  gl_FragColor = vec4(col, 1.0);',
    '}'
  ].join('\n');

  function compile(type, src) {
    var sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return null;
    return sh;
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

  var mouse = { x: 0.65, y: 0.38, tx: 0.65, ty: 0.38 };
  var visible = true;
  var rafId = null;
  var startTime = performance.now();

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var w = Math.max(1, Math.floor(canvas.clientWidth * dpr * 0.65));
    var h = Math.max(1, Math.floor(canvas.clientHeight * dpr * 0.65));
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
    var elapsed = (performance.now() - startTime) * 0.001;
    gl.uniform1f(uTime, elapsed);
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform2f(uMouse, mouse.x, mouse.y);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    rafId = requestAnimationFrame(loop);
  }

  loop();
})();
