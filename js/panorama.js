/* GATE BM Quest · The ascent in 3D (WebGL2, no dependencies)
   A painted relief model of one massif: the syllabus trail switchbacks up its face, a section per
   traverse, to the summit (the full mock). It opens on the whole model, then flies to where you are.
   Drag to orbit, wheel / pinch to zoom, right-drag or shift-drag to pan. Click a marker to open it.
   Shading follows Imhof (warm lit slopes, blue-violet shadow, hypsometric tint, aerial haze);
   the cut edges show strata, like a museum relief model. */
(function () {
  "use strict";
  const RT = window.ROUTE;

  /* ================= world ================= */
  // x across the face (world −x is screen right: SX), z away from the viewer and uphill, y up
  const SX = -1, XW = 1.30, Z0 = .16, DZ = .205, ZPEAK = 2.62, WATER = 0, BASE = -.32, HS = .66;
  const DOM = { x0: -2.15, x1: 2.15, z0: -.42, z1: 3.3 };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const lerp = (a, b, t) => a + (b - a) * t;
  function hash(i, j) { let h = (i * 374761393 + j * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function vnoise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const fbm = (x, y, o = 5) => { let s = 0, a = .5, f = 1; for (let k = 0; k < o; k++) { s += a * (vnoise(x * f, y * f) * 2 - 1); a *= .5; f *= 2.03; } return s; };
  const ridged = (x, y, o = 5) => { let s = 0, a = .5, f = 1; for (let k = 0; k < o; k++) { s += a * (1 - Math.abs(vnoise(x * f, y * f) * 2 - 1)); a *= .5; f *= 2.07; } return s; };

  function height(x, z) {
    const ax = Math.abs(x), t = clamp(z / ZPEAK, 0, 1), zc = Math.min(z, ZPEAK);
    const zs = .02 + .09 * Math.sin(x * 1.6 + .6) + .05 * Math.sin(x * 4.1) + .03 * fbm(x * 3, 7.7, 3);   // lake shore
    // the face: rises from the shore toward the crest, then falls away behind it
    let h = .05 + .80 * Math.pow(Math.max(zc, 0) / ZPEAK, 1.5);
    if (z > ZPEAK) h -= .85 * (z - ZPEAK);
    // the summit pyramid
    h += .58 * Math.exp(-((x / .44) ** 2 + ((z - ZPEAK) / .38) ** 2));
    // the massif narrows toward its flanks (no rival peaks)
    h -= smooth(1.45, 2.1, ax) * (.05 + .40 * t);
    // spurs and ribs, couloirs down the face, rock higher up
    h += fbm(x * 3.2 + 9, z * 2.2, 4) * .06 * smooth(.1, .7, t);
    h += (ridged(x * 8.5 + 4, z * 1.8, 4) - .55) * .085 * smooth(.12, .85, t) * (1 - smooth(1.4, 2, ax));
    h += fbm(x * 5, z * 5, 5) * (.022 + .07 * t) + (ridged(x * 6.5, z * 6.5, 4) - .5) * .11 * smooth(.45, 1, t);
    h += fbm(x * 16, z * 16, 3) * .012;
    // the lake fills the valley floor in front
    if (z < zs) h = Math.min(h, .05 + (z - zs) * .25) - .16 * smooth(zs, zs - .5, z);
    return h;
  }

  /* ================= the trail in the world ================= */
  const rowCount = r => RT.STOPS.filter(s => s.row === r).length;
  function trailWorld() {
    const pts = [], pos = [];
    let base = 0;
    for (let r = 0; r <= 11; r++) {
      const n = rowCount(r), ltr = r % 2 === 0, z = Z0 + r * DZ, step = 2 * XW / n;
      if (r === 11) {   // the last leg climbs to the summit
        const sz = Z0 + 11 * DZ, sx = SX * XW;
        for (let k = 0; k <= 80; k++) { const u = k / 80, x = sx * (1 - u) * (1 - .25 * Math.sin(Math.PI * u)), zz = sz + (ZPEAK - sz) * u; pts.push({ x, z: zz, k: base - .5 + u * .5, sec: 10 }); }
        pos[RT.STOPS.length - 1] = { x: 0, z: ZPEAK };
        break;
      }
      const X = u => SX * (ltr ? -XW + u : XW - u), Zw = u => z + .028 * Math.sin(Math.PI * u / (2 * XW)) * Math.sin(2.3 * u + r * 1.9);
      for (let u = 0; u <= 2 * XW + 1e-9; u += .008) pts.push({ x: X(u), z: Zw(u), k: base + u / step - .5, sec: r });
      RT.STOPS.filter(s => s.row === r).forEach((s, j) => pos[s.i] = { x: X((j + .5) * step), z: Zw((j + .5) * step) });
      const cx = SX * (ltr ? XW : -XW), cz = z + DZ / 2, R = DZ / 2;
      for (let a = -90; a <= 90; a += 5) { const t = a * Math.PI / 180; pts.push({ x: cx + SX * (ltr ? 1 : -1) * R * Math.cos(t), z: cz + R * Math.sin(t), k: base + n - .5, sec: Math.min(r + 1, 10) }); }
      base += n;
    }
    pts.forEach(p => p.y = height(p.x, p.z));
    pos.forEach(p => p.y = height(p.x, p.z));
    return { pts, pos };
  }

  /* ================= matrices ================= */
  function persp(fov, asp, n, f) { const t = 1 / Math.tan(fov / 2); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]; }
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], nrm = a => { const l = Math.hypot(...a); return a.map(v => v / l); };
  const cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  function lookAt(e, c, u) { const zA = nrm(sub(e, c)), xA = nrm(cr(u, zA)), yA = cr(zA, xA); return [xA[0], yA[0], zA[0], 0, xA[1], yA[1], zA[1], 0, xA[2], yA[2], zA[2], 0, -dt(xA, e), -dt(yA, e), -dt(zA, e), 1]; }
  function mul(a, b) { const o = new Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; }
  // camera state → eye: orbit around a target
  const eyeOf = c => [c.t[0] + c.d * Math.sin(c.yaw) * Math.cos(c.pitch), c.t[1] + c.d * Math.sin(c.pitch), c.t[2] - c.d * Math.cos(c.yaw) * Math.cos(c.pitch)];

  /* ================= shaders ================= */
  const NOISE = `
  float hs(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
  float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }
  float fb(vec2 p){ float s=0.,a=.5; for(int k=0;k<4;k++){ s+=a*vn(p); p*=2.03; a*=.5; } return s; }`;
  const FOG = `vec3 haze(vec3 c,float d,float k){ float f=1.-exp(-max(d-uFog0,0.)*k); return mix(c,vec3(.86,.85,.82),clamp(f,0.,.85)); }`;
  const VS_T = `#version 300 es
  in vec3 aP; in vec3 aN; uniform mat4 uVP; uniform vec3 uEye; out vec3 vP; out vec3 vN; out float vD;
  void main(){ vP=aP; vN=aN; vD=distance(aP,uEye); gl_Position=uVP*vec4(aP,1.); }`;
  const FS_T = `#version 300 es
  precision highp float;
  in vec3 vP; in vec3 vN; in float vD; uniform vec3 uSun; uniform float uFog; uniform float uFog0; out vec4 o;
  ${NOISE} ${FOG}
  void main(){
    vec3 n=normalize(vN); float h=vP.y*${HS}, sl=1.-n.y;
    float j=(fb(vP.xz*34.)-.5)*.07, jb=(fb(vP.xz*6.)-.5);
    vec3 c=mix(vec3(.50,.60,.40),vec3(.63,.66,.45),smoothstep(.04,.22,h+j));
    c=mix(c,vec3(.74,.68,.50),smoothstep(.22,.42,h+j+jb*.05));
    float rock=smoothstep(.20,.42,sl+(h-.40)*.55+j*2.);
    c=mix(c,mix(vec3(.60,.56,.53),vec3(.50,.47,.48),fb(vP.xz*vec2(9.,40.))),rock);
    float snow=smoothstep(.60,.70,h+j*1.6-sl*.42+jb*.03);
    c=mix(c,vec3(.97,.96,.94),snow);
    float zone=(1.-smoothstep(.20,.34,h+jb*.08))*(1.-rock)*smoothstep(.006,.03,vP.y)*smoothstep(.42,.58,fb(vP.xz*5.+3.));
    c=mix(c,vec3(.33,.42,.29),zone*.5);
    vec2 fd=normalize(n.xz+1e-4), fp=vec2(-fd.y,fd.x);
    float br=fb(vec2(dot(vP.xz,fp)*120.,dot(vP.xz,fd)*16.));
    c*=.93+.13*br*smoothstep(.04,.25,sl+.05);
    c*=.95+.10*fb(vP.xz*3.+11.);
    c*=.95+.10*fb(vP.xz*90.);
    float lam=dot(n,normalize(uSun));
    c=mix(c*vec3(.50,.53,.74),c*vec3(1.08,1.03,.93),smoothstep(-.15,.65,lam));
    float hc=vP.y/.045, w=fwidth(hc), ln=1.-smoothstep(0.,1.,abs(fract(hc-.5)-.5)/max(w,1e-4));
    c=mix(c,c*.72,ln*.28*(1.-snow*.7)*smoothstep(.0,.02,vP.y));
    c=mix(c,vec3(.86,.84,.74),(1.-smoothstep(.0,.008,vP.y))*.6);
    o=vec4(haze(c,vD,uFog),1.);
  }`;
  // the cut edges of the model: strata, water where the lake meets the edge
  const VS_K = `#version 300 es
  in vec3 aP; in vec3 aN; in float aTop; uniform mat4 uVP; uniform vec3 uEye; out vec3 vP; out vec3 vN; out float vTop; out float vD;
  void main(){ vP=aP; vN=aN; vTop=aTop; vD=distance(aP,uEye); gl_Position=uVP*vec4(aP,1.); }`;
  const FS_K = `#version 300 es
  precision highp float; in vec3 vP; in vec3 vN; in float vTop; in float vD; uniform vec3 uSun; uniform float uFog; uniform float uFog0; out vec4 o;
  ${NOISE} ${FOG}
  void main(){ float y=vP.y; vec3 c;
    if (y>vTop) c=mix(vec3(.30,.45,.53),vec3(.47,.62,.68),smoothstep(-.2,0.,y));
    else { float b=y*9.+fb(vec2(vP.x+vP.z,y)*vec2(6.,30.))*1.4; c=mix(vec3(.55,.46,.36),vec3(.68,.59,.47),.5+.5*sin(b*3.1));
      c=mix(c,vec3(.42,.34,.27),smoothstep(-.12,-.3,y)*.6); c=mix(c,vec3(.46,.52,.34),smoothstep(-.02,0.,y-vTop)*.0+smoothstep(vTop-.012,vTop,y)*.7); }
    float lam=dot(normalize(vN),normalize(uSun)); c*=.72+.34*smoothstep(-.6,.8,lam);
    o=vec4(haze(c,vD,uFog),1.); }`;
  const VS_W = `#version 300 es
  in vec3 aP; uniform mat4 uVP; uniform vec3 uEye; out vec3 vP; out float vD; void main(){ vP=aP; vD=distance(aP,uEye); gl_Position=uVP*vec4(aP,1.); }`;
  const FS_W = `#version 300 es
  precision highp float; in vec3 vP; in float vD; uniform float uFog; uniform float uFog0; out vec4 o; ${NOISE} ${FOG}
  void main(){ vec3 c=mix(vec3(.36,.52,.60),vec3(.58,.70,.76),smoothstep(-.85,.1,vP.z));
    float st=smoothstep(.62,.9,vn(vec2(vP.x*3.,vP.z*90.)))*.18; c=mix(c,vec3(.86,.90,.92),st);
    o=vec4(haze(c,vD,uFog),1.); }`;
  const VS_Q = `#version 300 es
  in vec2 aQ; out vec2 vQ; void main(){ vQ=aQ; gl_Position=vec4(aQ,.9999,1.); }`;
  const FS_BG = `#version 300 es
  precision highp float; in vec2 vQ; out vec4 o; ${NOISE}
  void main(){ float t=vQ.y*.5+.5; vec3 c=mix(vec3(.93,.90,.84),vec3(.96,.95,.92),t);
    c*=1.-.10*smoothstep(.55,1.45,length(vQ*vec2(.8,1.))); c+=(hs(gl_FragCoord.xy)-.5)*.018; o=vec4(c,1.); }`;
  const VS_SH = `#version 300 es
  in vec3 aP; in vec2 aU; uniform mat4 uVP; out vec2 vU; void main(){ vU=aU; gl_Position=uVP*vec4(aP,1.); }`;
  const FS_SH = `#version 300 es
  precision highp float; in vec2 vU; out vec4 o;
  void main(){ vec2 q=abs(vU)-vec2(.86,.86); float d=length(max(q,0.))+min(max(q.x,q.y),0.); o=vec4(.25,.18,.10,.30*(1.-smoothstep(-.06,.16,d))); }`;
  const VS_R = `#version 300 es
  in vec3 aP; in vec2 aS; uniform mat4 uVP; out vec2 vS; void main(){ vS=aS; vec4 p=uVP*vec4(aP,1.); p.z-=.0025*p.w; gl_Position=p; }`;
  const FS_R = `#version 300 es
  precision highp float; in vec2 vS; uniform vec3 uCol; uniform float uDash; uniform float uA; out vec4 o;
  void main(){ if(uDash>0. && fract(vS.x/uDash)>.56) discard; o=vec4(uCol,uA*(1.-smoothstep(.6,1.,abs(vS.y)))); }`;
  const VS_TR = `#version 300 es
  in vec3 aP; in float aS; in float aK; uniform mat4 uVP; uniform float uPx; uniform float uH; uniform vec3 uEye; out float vD; out float vK;
  void main(){ vec4 p=uVP*vec4(aP,1.); vD=distance(aP,uEye); vK=aK; float sz=clamp(uPx*aS/p.w,0.,72.); gl_PointSize=sz;
    p.y+=sz*.42*2./uH*p.w; p.z-=.001*p.w; gl_Position=p; }`;
  const FS_TR = `#version 300 es
  precision highp float; in float vD; in float vK; uniform float uFog; uniform float uFog0; out vec4 o; ${FOG}
  void main(){ vec2 q=gl_PointCoord; float x=q.x-.5, y=q.y, inside, lit;
    if (vK<.5) { float hw=.34*smoothstep(.02,.86,y); inside=step(abs(x),hw)*step(y,.86); lit=step(0.,x); }
    else { inside=step(length(vec2(x,(y-.48)*1.15)),.34); lit=step(0.,x-(y-.5)*.4); }
    float trunk=step(abs(x),.04)*step(.84,y)*step(y,.98);
    if (inside<.5 && trunk<.5) discard;
    vec3 c = trunk>.5 && inside<.5 ? vec3(.30,.24,.18) : mix(vec3(.17,.25,.18),vec3(.36,.46,.28),lit*.85);
    if (vK>.5 && inside>.5) c=mix(vec3(.24,.33,.20),vec3(.48,.56,.32),lit*.8);
    o=vec4(haze(c,vD,uFog),1.); }`;

  function prog(gl, vs, fs) {
    const mk = (t, s) => { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh)); return sh; };
    const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    p.u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); p.u[a.name] = gl.getUniformLocation(p, a.name); }
    return p;
  }
  function buf(gl, p, data, attrs, idx) {
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const stride = attrs.reduce((s, a) => s + a[1], 0) * 4; let off = 0;
    attrs.forEach(([name, n]) => { const l = gl.getAttribLocation(p, name); if (l >= 0) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, stride, off); } off += n * 4; });
    if (idx) { const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW); }
    gl.bindVertexArray(null); return vao;
  }

  /* ================= geometry ================= */
  function grid(N) {
    const nx = N, nz = Math.round(N * (DOM.z1 - DOM.z0) / (DOM.x1 - DOM.x0)), H = new Float32Array(nx * nz);
    const dx = (DOM.x1 - DOM.x0) / (nx - 1), dz = (DOM.z1 - DOM.z0) / (nz - 1);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) H[j * nx + i] = height(DOM.x0 + i * dx, DOM.z0 + j * dz);
    const at = (x, z) => {   // bilinear lookup, for occlusion tests
      const fx = clamp((x - DOM.x0) / dx, 0, nx - 1.001), fz = clamp((z - DOM.z0) / dz, 0, nz - 1.001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j;
      return lerp(lerp(H[j * nx + i], H[j * nx + i + 1], u), lerp(H[(j + 1) * nx + i], H[(j + 1) * nx + i + 1], u), v);
    };
    return { nx, nz, dx, dz, H, at };
  }
  function terrainMesh(G) {
    const { nx, nz, dx, dz, H } = G, V = new Float32Array(nx * nz * 6);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const g = (a, b) => H[clamp(b, 0, nz - 1) * nx + clamp(a, 0, nx - 1)];
      const sx = (g(i + 1, j) - g(i - 1, j)) / (2 * dx), sz = (g(i, j + 1) - g(i, j - 1)) / (2 * dz), l = Math.hypot(sx, 1, sz), o = (j * nx + i) * 6;
      V[o] = DOM.x0 + i * dx; V[o + 1] = H[j * nx + i]; V[o + 2] = DOM.z0 + j * dz; V[o + 3] = -sx / l; V[o + 4] = 1 / l; V[o + 5] = -sz / l;
    }
    const I = new Uint32Array((nx - 1) * (nz - 1) * 6); let k = 0;
    for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; I[k++] = a; I[k++] = c; I[k++] = b; I[k++] = b; I[k++] = c; I[k++] = d; }
    return { V, I };
  }
  function skirts(G) {   // four cut walls from the surface (or the lake) down to the base
    const { nx, nz, dx, dz, H } = G, out = [];
    const wall = (pts, nrmv) => { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]];
      const ta = Math.max(a[1], WATER), tb = Math.max(b[1], WATER);
      const q = [[a[0], ta, a[2], a[1]], [b[0], tb, b[2], b[1]], [a[0], BASE, a[2], a[1]], [b[0], BASE, b[2], b[1]]];
      [0, 2, 1, 1, 2, 3].forEach(k => out.push(q[k][0], q[k][1], q[k][2], ...nrmv, q[k][3])); } };
    const X = i => DOM.x0 + i * dx, Z = j => DOM.z0 + j * dz;
    wall([...Array(nx)].map((_, i) => [X(i), H[i], DOM.z0]), [0, 0, -1]);
    wall([...Array(nx)].map((_, i) => [X(nx - 1 - i), H[(nz - 1) * nx + nx - 1 - i], DOM.z1]), [0, 0, 1]);
    wall([...Array(nz)].map((_, j) => [DOM.x0, H[(nz - 1 - j) * nx], Z(nz - 1 - j)]), [-1, 0, 0]);
    wall([...Array(nz)].map((_, j) => [DOM.x1, H[j * nx + nx - 1], Z(j)]), [1, 0, 0]);
    return new Float32Array(out);
  }
  function forestAt(x, z, h, sl) {
    if (h < WATER + .012 || sl > .55) return 0;
    const hh = h * HS, belt = 1 - smooth(.17, .30, hh + .05 * fbm(x * 6, z * 6, 2)), patch = smooth(.44, .54, (fbm(x * 5 + 3, z * 5 + 3, 4) + 1) / 2 + .02);
    return belt * patch;
  }
  function trees(TW, G) {
    const occ = new Set(), key = (x, z) => Math.round(x / .03) + "," + Math.round(z / .03);
    TW.pts.forEach(p => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) occ.add(key(p.x + a * .03, p.z + b * .03)); });
    const out = []; let seed = 5; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let n = 0; n < 260000 && out.length < 60000 * 5; n++) {
      const x = DOM.x0 + .03 + rnd() * (DOM.x1 - DOM.x0 - .06), z = DOM.z0 + .03 + rnd() * (2.4 - DOM.z0);
      if (occ.has(key(x, z))) continue;
      const h = G.at(x, z), e = .01, sl = Math.hypot(G.at(x + e, z) - h, G.at(x, z + e) - h) / e / 2.2;
      if (rnd() > forestAt(x, z, h, sl)) continue;
      out.push(x, h, z, .55 + rnd() * .6, h * HS < .09 && rnd() < .45 ? 1 : 0);
    }
    return new Float32Array(out);
  }
  function ribbon(pts, w) {
    const out = []; let s = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], tx = b.x - a.x, tz = b.z - a.z, l = Math.hypot(tx, tz) || 1, nx = -tz / l * w / 2, nz = tx / l * w / 2;
      if (i) s += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
      const y = pts[i].y + .014;
      out.push(pts[i].x + nx, y, pts[i].z + nz, s, -1, pts[i].x - nx, y, pts[i].z - nz, s, 1);
    }
    return new Float32Array(out);
  }

  /* ================= mount ================= */
  let live = null;
  function mount(host, R, opts = {}) {
    if (live) live.destroy();
    host.classList.add("pano");
    const cv = document.createElement("canvas"); cv.className = "pano-cv"; host.appendChild(cv);
    const ov = document.createElementNS("http://www.w3.org/2000/svg", "svg"); ov.setAttribute("class", "pano-ov"); host.appendChild(ov);
    const gl = cv.getContext("webgl2", { antialias: true, preserveDrawingBuffer: !!opts.still });
    if (!gl) { cv.remove(); ov.remove(); return null; }
    const P = { bg: prog(gl, VS_Q, FS_BG), sh: prog(gl, VS_SH, FS_SH), t: prog(gl, VS_T, FS_T), k: prog(gl, VS_K, FS_K), w: prog(gl, VS_W, FS_W), r: prog(gl, VS_R, FS_R), tr: prog(gl, VS_TR, FS_TR) };
    const G = grid(opts.res || 520), M = terrainMesh(G), SK = skirts(G);
    const vaoT = buf(gl, P.t, M.V, [["aP", 3], ["aN", 3]], M.I), vaoK = buf(gl, P.k, SK, [["aP", 3], ["aN", 3], ["aTop", 1]]), nK = SK.length / 7;
    const vaoQ = buf(gl, P.bg, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), [["aQ", 2]]);
    const vaoW = buf(gl, P.w, new Float32Array([DOM.x0, WATER, DOM.z0, DOM.x1, WATER, DOM.z0, DOM.x0, WATER, .6, DOM.x1, WATER, .6]), [["aP", 3]]);
    const e = .35, vaoS = buf(gl, P.sh, new Float32Array([DOM.x0 - e, BASE - .01, DOM.z0 - e, -1, -1, DOM.x1 + e, BASE - .01, DOM.z0 - e, 1, -1, DOM.x0 - e, BASE - .01, DOM.z1 + e, -1, 1, DOM.x1 + e, BASE - .01, DOM.z1 + e, 1, 1]), [["aP", 3], ["aU", 2]]);
    const TW = trailWorld(), cur = R.cur, TR = trees(TW, G), vaoTr = buf(gl, P.tr, TR, [["aP", 3], ["aS", 1], ["aK", 1]]), nTr = TR.length / 5;
    const walked = TW.pts.filter(p => p.k <= cur + 1e-6), ahead = TW.pts.filter(p => p.k >= cur - 1e-6), vR = {};
    const rb = { cas: ribbon(TW.pts, .022), walk: walked.length > 1 ? ribbon(walked, .015) : null, ahead: ahead.length > 1 ? ribbon(ahead, .0085) : null };
    Object.keys(rb).forEach(k => { if (rb[k]) vR[k] = { vao: buf(gl, P.r, rb[k], [["aP", 3], ["aS", 2]]), n: rb[k].length / 5 }; });

    /* ---------- camera ---------- */
    let W = 1, Hh = 1, VP = null, eye = [0, 0, 0];
    const cam = { t: [0, .5, 1.25], yaw: 0, pitch: .52, d: 6 };
    const FOV = (opts.fov || 34) * Math.PI / 180;
    const vpOf = c => { const e2 = eyeOf(c); return { e: e2, m: mul(persp(FOV, W / Hh, .03, 40), lookAt(e2, c.t, [0, 1, 0])) }; };
    function fit(points, yaw, pitch, margin) {   // centre on the points, then the closest distance that keeps them all in frame
      const c = [0, 0, 0]; points.forEach(p => { c[0] += p[0]; c[1] += p[1]; c[2] += p[2]; }); c.forEach((v, i) => c[i] = v / points.length);
      let lo = .25, hi = 40;
      for (let it = 0; it < 32; it++) {
        const d = (lo + hi) / 2, m = vpOf({ t: c, yaw, pitch, d }).m;
        const ok = points.every(p => { const w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; if (w <= .05) return false;
          const x = (m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w, y = (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w;
          return Math.abs(x) < 1 - margin[0] && Math.abs(y) < 1 - margin[1]; });
        if (ok) hi = d; else lo = d;
      }
      return { t: c, yaw, pitch, d: hi };
    }
    const corners = () => { const o = []; [DOM.x0, DOM.x1].forEach(x => [DOM.z0, DOM.z1].forEach(z => [BASE, G.at(x, z), 1.35].forEach(y => o.push([x, y, z])))); o.push([0, height(0, ZPEAK) + .1, ZPEAK]); return o; };
    const overviewCam = () => fit(corners(), 0, .60, [.04, .07]);
    function focusCam(i) {   // close on your mission, seen obliquely along the trail so the mountain rises behind it
      const P0 = TW.pos[i], side = P0.x * SX >= 0 ? 1 : -1, narrow = W < 720;
      return { t: [P0.x, P0.y + .02, P0.z + .10], yaw: side * .42, pitch: .44, d: narrow ? 1.9 : 1.45 };
    }

    /* ---------- drawing ---------- */
    let pending = false, anim = null, dead = false;
    function frame(now) {
      pending = false; if (dead) return;
      if (anim) {
        const u = clamp((now - anim.t0) / anim.dur, 0, 1), k = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, A = anim.a, B = anim.b;
        cam.t = A.t.map((v, i) => lerp(v, B.t[i], k)); cam.yaw = lerp(A.yaw, B.yaw, k); cam.pitch = lerp(A.pitch, B.pitch, k);
        cam.d = Math.exp(lerp(Math.log(A.d), Math.log(B.d), k)) * (1 + anim.arc * Math.sin(Math.PI * k));
        if (u < 1) request(); else { const done = anim.done; anim = null; if (done) done(); }
      }
      draw();
    }
    function request() { if (!pending) { pending = true; requestAnimationFrame(frame); } }
    function flyTo(c, dur = 2400, done) { anim = { a: { t: cam.t.slice(), yaw: cam.yaw, pitch: cam.pitch, d: cam.d }, b: c, t0: performance.now(), dur: matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : dur, arc: Math.abs(Math.log(c.d / cam.d)) > .5 ? .12 : .04, done }; request(); }
    function size() {
      const dpr = Math.min(opts.dpr || 1.75, devicePixelRatio || 1); W = host.clientWidth; Hh = host.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr); cv.style.width = W + "px"; cv.style.height = Hh + "px";
    }
    function draw() {
      const v = vpOf(cam); VP = v.m; eye = v.e;
      gl.viewport(0, 0, cv.width, cv.height);
      gl.disable(gl.DEPTH_TEST); gl.useProgram(P.bg); gl.bindVertexArray(vaoQ); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(P.sh); gl.uniformMatrix4fv(P.sh.u.uVP, false, VP); gl.bindVertexArray(vaoS); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);
      const sun = [-.62, .58, .22], fog = .14, fog0 = Math.max(2.2, cam.d * .55);
      const common = p => { gl.useProgram(p); gl.uniformMatrix4fv(p.u.uVP, false, VP); if (p.u.uEye) gl.uniform3fv(p.u.uEye, eye); if (p.u.uFog) gl.uniform1f(p.u.uFog, fog); if (p.u.uFog0) gl.uniform1f(p.u.uFog0, fog0); if (p.u.uSun) gl.uniform3fv(p.u.uSun, sun); };
      gl.disable(gl.CULL_FACE);
      common(P.t); gl.bindVertexArray(vaoT); gl.drawElements(gl.TRIANGLES, M.I.length, gl.UNSIGNED_INT, 0);
      common(P.k); gl.bindVertexArray(vaoK); gl.drawArrays(gl.TRIANGLES, 0, nK);
      common(P.w); gl.bindVertexArray(vaoW); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      common(P.tr); gl.uniform1f(P.tr.u.uPx, cv.height * .030 * (6 / Math.max(cam.d, 1.2)) ** .25); gl.uniform1f(P.tr.u.uH, cv.height);
      gl.bindVertexArray(vaoTr); gl.drawArrays(gl.POINTS, 0, nTr);
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
      common(P.r);
      const rib = (k, col, dash, a) => { if (!vR[k]) return; gl.uniform3fv(P.r.u.uCol, col); gl.uniform1f(P.r.u.uDash, dash); gl.uniform1f(P.r.u.uA, a); gl.bindVertexArray(vR[k].vao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, vR[k].n); };
      rib("cas", [.97, .94, .87], 0, .6); rib("ahead", [.61, .16, .12], .03, 1); rib("walk", [.58, .13, .10], 0, 1);
      gl.disable(gl.BLEND); gl.depthMask(true);
      overlay();
    }

    /* ---------- markers and labels ---------- */
    function proj(x, y, z) { const m = VP, w = m[3] * x + m[7] * y + m[11] * z + m[15];
      return { x: ((m[0] * x + m[4] * y + m[8] * z + m[12]) / w * .5 + .5) * W, y: (1 - ((m[1] * x + m[5] * y + m[9] * z + m[13]) / w * .5 + .5)) * Hh, w }; }
    function seen(x, y, z) {   // is the point hidden behind terrain? march the ray from the eye
      const n = 40; for (let s = 1; s < n - 2; s++) { const u = s / n, px = lerp(eye[0], x, u), py = lerp(eye[1], y, u), pz = lerp(eye[2], z, u);
        if (px > DOM.x0 && px < DOM.x1 && pz > DOM.z0 && pz < DOM.z1 && G.at(px, pz) > py + .004) return false; }
      return true;
    }
    const INK = "#2b2620", PAPER = "#f4efe3", RED = "#9c2a1f";
    function overlay() {
      ov.setAttribute("width", W); ov.setAttribute("height", Hh); ov.setAttribute("viewBox", `0 0 ${W} ${Hh}`);
      const ppu = Hh / (2 * Math.tan(FOV / 2));   // pixels per world unit at distance 1
      let s = "", lab = "";
      RT.STOPS.forEach((st, i) => {
        const P0 = TW.pos[i], q = proj(P0.x, P0.y + .016, P0.z); if (q.w <= 0 || q.x < -40 || q.x > W + 40 || q.y < -40 || q.y > Hh + 40) return;
        const vis = seen(P0.x, P0.y + .02, P0.z), sc = clamp(ppu * .0034 / q.w, .6, 1.7), S = R.ST[i], cu = i === cur, op = vis ? 1 : .0;
        if (!vis && !cu) return;
        if (st.kind === "cp") { const r = 8.5 * sc; s += `<path class="mk" data-stop="${i}" d="M${q.x} ${q.y - r * 1.25}L${q.x + r} ${q.y + r * .5}L${q.x - r} ${q.y + r * .5}Z" fill="${S.done ? INK : PAPER}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`; }
        else if (st.kind === "exam") s += `<g class="mk" data-stop="${i}"><line x1="${q.x}" y1="${q.y}" x2="${q.x}" y2="${q.y - 30 * sc}" stroke="${INK}" stroke-width="1.6"/><path d="M${q.x} ${q.y - 30 * sc}L${q.x + 15 * sc} ${q.y - 25 * sc}L${q.x} ${q.y - 20 * sc}Z" fill="${S.done ? RED : PAPER}" stroke="${RED}" stroke-width="1.2"/><circle cx="${q.x}" cy="${q.y - 14 * sc}" r="${16 * sc}" fill="transparent"/></g>`;
        else if (cu) s += `<circle class="pulse" cx="${q.x}" cy="${q.y}" r="${10 * sc}" fill="none" stroke="${RED}" stroke-width="1.6" opacity="${op || .5}"/><circle class="mk" data-stop="${i}" cx="${q.x}" cy="${q.y}" r="${6.5 * sc}" fill="${RED}" stroke="${PAPER}" stroke-width="2"/>`;
        else s += `<circle class="mk" data-stop="${i}" cx="${q.x}" cy="${q.y}" r="${4.4 * sc}" fill="${S.done ? INK : PAPER}" stroke="${INK}" stroke-width="1.4"/>`;
        // mission names appear once you are close enough to read them
        if ((sc > 1.12 || (cu && sc > .8)) && st.kind !== "exam") {
          const pre = st.kind === "cp" ? `CAMP ${st.sec}` : `${RT.pad(st.mno)} · ${st.kind === "ga" ? "GA" : st.id.toUpperCase()}`, t = st.kind === "cp" ? "Section test" : st.title;
          lab += `<g class="pano-lbl${cu ? " cur" : ""}" data-stop="${i}" transform="translate(${q.x.toFixed(1)} ${(q.y + 10 * sc + 10).toFixed(1)})"><text class="n" text-anchor="middle">${pre}</text>${wrap(t, 24).map((l, k) => `<text class="t" text-anchor="middle" y="${13 + k * 14}">${esc(l)}</text>`).join("")}</g>`;
        }
      });
      for (let r = 0; r <= 10; r++) {
        const ltr = r % 2 === 0, z = Z0 + r * DZ, x = SX * (ltr ? -XW - .05 : XW + .05), y = G.at(x, z) + .05, q = proj(x, y, z);
        if (q.w <= 0 || !seen(x, y, z)) continue;
        const sc = clamp(ppu * .0042 / q.w, .75, 1.35), anchor = ltr ? "end" : "start", dx = ltr ? -6 : 6;
        lab += `<g class="pano-reg" style="font-size:${(15 * sc).toFixed(1)}px"><a href="#/s/${r}"><text x="${q.x + dx}" y="${q.y}" text-anchor="${anchor}" class="t">${RT.SHORT[r]}</text></a>
          <text x="${q.x + dx}" y="${q.y - 15 * sc}" text-anchor="${anchor}" class="g">${r === 0 ? "THE FOOTHILLS" : "REGION " + ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"][r]}</text></g>`;
      }
      const SP = TW.pos[RT.STOPS.length - 1], qs = proj(SP.x, SP.y, SP.z), ss = clamp(ppu * .0034 / qs.w, .6, 1.7);
      if (qs.w > 0) lab += `<g class="pano-reg" style="font-size:16px"><text x="${qs.x}" y="${qs.y - 38 * ss}" text-anchor="middle" class="g">THE SUMMIT</text><text x="${qs.x}" y="${qs.y - 38 * ss - 15}" text-anchor="middle" class="t">Exam day</text></g>`;
      ov.innerHTML = s + lab;
    }
    const esc = t => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;");
    function wrap(t, n) { const w = t.split(" "), out = []; let l = ""; w.forEach(x => { if ((l + " " + x).trim().length > n && l) { out.push(l); l = x; } else l = (l + " " + x).trim(); }); if (l) out.push(l); return out.slice(0, 3); }

    /* ---------- input: orbit, pan, zoom, pick ---------- */
    const ptrs = new Map(); let mode = null, last = null, moved = 0, pinch0 = 0;
    const limit = () => { cam.pitch = clamp(cam.pitch, .12, 1.35); cam.d = clamp(cam.d, .35, 14); cam.t[0] = clamp(cam.t[0], DOM.x0, DOM.x1); cam.t[2] = clamp(cam.t[2], DOM.z0, DOM.z1); cam.t[1] = clamp(cam.t[1], 0, 1.4); };
    function pan(dx, dy) {   // drag the ground under the pointer: right = screen right on the ground, F = away from you
      const k = cam.d * 2 * Math.tan(FOV / 2) / Hh, R = [-Math.cos(cam.yaw), -Math.sin(cam.yaw)], F = [-Math.sin(cam.yaw), Math.cos(cam.yaw)];
      cam.t[0] += -R[0] * dx * k + F[0] * dy * k * 1.5; cam.t[2] += -R[1] * dx * k + F[1] * dy * k * 1.5;
      cam.t[1] = lerp(cam.t[1], G.at(clamp(cam.t[0], DOM.x0, DOM.x1), clamp(cam.t[2], DOM.z0, DOM.z1)), .3); }
    cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); anim = null; moved = 0;
      mode = ptrs.size === 2 ? "pinch" : (e.button === 2 || e.shiftKey) ? "pan" : "orbit"; last = [e.clientX, e.clientY];
      if (mode === "pinch") { const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
    cv.addEventListener("pointermove", e => { if (!ptrs.has(e.pointerId)) return; ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      if (mode === "pinch" && ptrs.size === 2) { const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); cam.d *= pinch0 / d; pinch0 = d; limit(); request(); return; }
      const dx = e.clientX - last[0], dy = e.clientY - last[1]; last = [e.clientX, e.clientY]; moved += Math.abs(dx) + Math.abs(dy);
      if (mode === "orbit") { cam.yaw -= dx * .005; cam.pitch += dy * .004; } else pan(dx, dy);
      limit(); request(); });
    const up = e => { ptrs.delete(e.pointerId); if (!ptrs.size) mode = null; };
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    cv.addEventListener("contextmenu", e => e.preventDefault());
    let engaged = !!opts.freeWheel, hintT;
    const hint = document.createElement("div"); hint.className = "pano-hint"; hint.textContent = "Click the map, or hold Ctrl, to zoom with the wheel"; host.appendChild(hint);
    cv.addEventListener("pointerdown", () => { engaged = true; hint.classList.remove("on"); });
    host.addEventListener("pointerleave", () => { engaged = !!opts.freeWheel; });
    cv.addEventListener("wheel", e => {
      if (!engaged && !e.ctrlKey && !e.metaKey) { hint.classList.add("on"); clearTimeout(hintT); hintT = setTimeout(() => hint.classList.remove("on"), 1400); return; }
      e.preventDefault(); anim = null; cam.d *= Math.exp(clamp(e.deltaY, -120, 120) * .0016); limit(); request(); }, { passive: false });
    ov.addEventListener("click", e => { const t = e.target.closest("[data-stop]"); if (t && opts.onPick) opts.onPick(+t.dataset.stop); });

    /* ---------- start: the whole model, then fly to where you are ---------- */
    size(); Object.assign(cam, overviewCam()); draw();
    let tm; const ro = new ResizeObserver(() => { if (!host.isConnected) return api.destroy(); clearTimeout(tm); tm = setTimeout(() => { size(); request(); }, 100); });
    ro.observe(host);
    const api = {
      overview: (dur = 2000) => flyTo(overviewCam(), dur),
      focus: (i = cur, dur = 2600) => flyTo(focusCam(i), dur),
      set: c => { Object.assign(cam, c); size(); draw(); },
      focusCam, overviewCam, cam, request,
      destroy() { if (dead) return; dead = true; ro.disconnect(); const x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); if (live === api) live = null; },
    };
    live = api;
    if (opts.intro !== false && !opts.still) setTimeout(() => { if (host.isConnected && !dead) api.focus(cur); }, opts.hold || 1100);
    return api;
  }

  window.PANORAMA = { mount, height };
})();
