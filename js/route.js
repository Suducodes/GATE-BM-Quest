/* GATE BM Quest · the route ("The ascent")
   One trail: General Aptitude → §1 … §10 → the full mock.
   - model:   55 stops (43 missions, 11 camps = section tests, the summit = mock)
   - status:  clear rules, read from the app's saved progress
   - sheet:   a relief-shaded topographic survey sheet (canvas relief + contours, SVG trail, HTML labels)
   - profile: a stage profile strip (navigation + progress), elevation = marks of the paper covered */
(function () {
  "use strict";
  const D = window.GBQ_DATA;
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const pad = n => String(n).padStart(2, "0");
  const ROM = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
  const SHORT = { 0: "General Aptitude", 1: "Engineering Mathematics", 2: "Electrical Circuits", 3: "Signals and Systems", 4: "Analog and Digital Electronics",
    5: "Measurements and Control Systems", 6: "Sensors and Bioinstrumentation", 7: "Cell Biology, Anatomy and Physiology", 8: "Medical Imaging Systems", 9: "Biomechanics", 10: "Biomaterials" };
  // marks in the 100-mark paper: GA 15, maths 13, the 72 core marks spread over nine sections (≈ 8 each)
  const WEIGHT = { 0: 15, 1: 13, 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 8: 8, 9: 8, 10: 8 };
  const INK = "#2b2620", PAPER = "#efe7d6", RED = "#9c2a1f";

  /* ---------------- model ---------------- */
  const byPlate = {}, bySec = {};
  D.questions.forEach(q => { if (q.plate) (byPlate[q.plate] = byPlate[q.plate] || []).push(q); (bySec[q.sec] = bySec[q.sec] || []).push(q); });
  const STOPS = []; let mno = 0, elev = 0;
  for (let s = 0; s <= 10; s++) {
    const row = [];
    if (s === 0) row.push({ kind: "ga", sec: 0, id: "ga", title: "Aptitude drills", sub: D.sections[0].sub, mno: ++mno });
    else D.plates.filter(p => p.sec === s).forEach(p => row.push({ kind: "m", sec: s, id: p.id, title: p.title, sub: p.sub, p, mno: ++mno }));
    row.push({ kind: "cp", sec: s, id: "cp" + s, title: "Section test", sub: SHORT[s] + " · 10 questions under exam rules" });
    row.forEach((st, j) => { st.row = s; st.elev = elev + WEIGHT[s] * (j + 1) / row.length; });
    elev += WEIGHT[s]; STOPS.push(...row);
  }
  STOPS.push({ kind: "exam", sec: 10, row: 11, id: "mock", title: "The full mock: exam day", sub: "65 questions · 100 marks · 3 hours · GATE marking", elev: 100 });
  STOPS.forEach((s, i) => s.i = i);
  const MISSIONS = mno, rowCount = r => STOPS.filter(s => s.row === r).length;

  /* ---------------- status (clear rules) ---------------- */
  // mission: every frame read + 80% of its practice set answered right at least once
  // camp: section test passed with 50%     summit: one full mock submitted
  function status(S) {
    const ok = q => S.q[q.id] && S.q[q.id].c;
    const ST = STOPS.map(st => {
      if (st.kind === "m") {
        const nf = st.p.frames.length, seen = (S.fr[st.id] || []).filter(i => i < nf), qs = byPlate[st.id] || [], c = qs.filter(ok).length;
        const qf = qs.length ? c / qs.length : 1, touched = seen.length > 0 || qs.some(q => S.q[q.id]);
        return { done: seen.length >= nf && qf >= 0.8, f: (seen.length / nf + qf) / 2, touched, seen, ok: c, nq: qs.length, nf };
      }
      if (st.kind === "ga") { const qs = bySec[0] || [], c = qs.filter(ok).length; return { done: c / qs.length >= 0.8, f: c / qs.length, touched: qs.some(q => S.q[q.id]), ok: c, nq: qs.length }; }
      if (st.kind === "cp") { const b = (S.boss || {})[st.sec]; return { done: (b || 0) >= 50, f: (b || 0) / 100, touched: b != null, best: b }; }
      return { done: (S.mocks || []).length > 0, f: 0, touched: !!S.mock || (S.mocks || []).length > 0, n: (S.mocks || []).length };
    });
    let cur = ST.findIndex(s => !s.done); if (cur < 0) cur = STOPS.length - 1;
    return { ST, cur, cleared: ST.filter(s => s.done).length, elev: cur > 0 ? STOPS[cur - 1].elev : 0 };
  }
  // where "go" should land: the first unread frame, else practice
  function href(st, s) {
    if (st.kind === "m") { const nf = st.p.frames.length, seen = (s && s.seen) || []; let k = 0; while (k < nf && seen.includes(k)) k++; return `#/p/${st.id}${k ? "/" + k : ""}`; }
    if (st.kind === "ga") return "#/s/0";
    if (st.kind === "cp") return `#/s/${st.sec}/boss`;
    return "#/mock";
  }
  const stopOfPlate = pid => STOPS.find(s => s.id === pid && s.kind === "m");
  const stopName = st => st.kind === "m" || st.kind === "ga" ? `Mission ${pad(st.mno)} · ${st.title}` : st.kind === "cp" ? `Camp ${st.sec}: ${SHORT[st.sec]} section test` : "The summit: full mock";

  /* ---------------- sheet geometry ---------------- */
  // desktop: serpentine, one row per section, alternating direction; phone: one vertical line
  function layout(W) {
    const mobile = W < 720, pts = [], pos = [], heads = [];
    if (!mobile) {
      const M = Math.round(Math.max(72, Math.min(100, W * .08))), L = W - 2 * M, RH = 182, top = 104;
      let base = 0;
      for (let r = 0; r <= 11; r++) {
        const n = rowCount(r), ltr = r % 2 === 0, y = top + r * RH, uEnd = r === 11 ? L / 2 : L, step = L / n;
        const X = u => ltr ? M + u : W - M - u;
        for (let u = 0; ; u += 5) { const uu = Math.min(u, uEnd); pts.push({ x: X(uu), y, k: base + uu / step - .5, sec: Math.min(r, 10) }); if (uu >= uEnd) break; }
        STOPS.filter(s => s.row === r).forEach((s, j) => pos[s.i] = { x: r === 11 ? W / 2 : X((j + .5) * step), y, w: Math.min(156, step - 14) });
        if (r < 11) {
          heads.push({ s: r, x: ltr ? M - 14 : W - M + 14, y: y - 64, rtl: !ltr });
          const cx = ltr ? W - M : M, cy = y + RH / 2, R = RH / 2;
          for (let a = -90; a <= 90; a += 6) { const t = a * Math.PI / 180; pts.push({ x: cx + (ltr ? 1 : -1) * R * Math.cos(t), y: cy + R * Math.sin(t), k: base + n - .5, sec: Math.min(r + 1, 10) }); }
        }
        base += n;
      }
      return { mobile, W, M, RH, top, H: top + 11 * RH + 130, pts, pos, heads };
    }
    const x0 = 28, top = 70; let y = top;
    for (let r = 0; r <= 11; r++) {
      if (r < 11) { heads.push({ s: r, x: x0 + 24, y: y - 14, rtl: false }); y += 54; } else y += 46;
      STOPS.filter(s => s.row === r).forEach(s => { pos[s.i] = { x: x0, y, w: W - x0 - 46 }; y += 62; });
    }
    for (let i = 0; i < STOPS.length; i++) {
      const y0 = i ? pos[i - 1].y : top - 26, y1 = pos[i].y, sec = STOPS[i].row === 11 ? 10 : STOPS[i].sec;
      for (let yy = y0; yy < y1; yy += 5) pts.push({ x: x0, y: yy, k: (i - 1) + (yy - y0) / (y1 - y0 || 1), sec });
      pts.push({ x: x0, y: y1, k: i, sec });
    }
    return { mobile, W, M: x0, RH: 0, top, H: y + 70, pts, pos, heads };
  }
  // the trail wanders a little, like a path on the ground
  const wander = p => ({ ...p, x: p.x + 4 * Math.sin(p.y / 29 + p.x / 53), y: p.y + 7 * Math.sin(p.x / 41 + p.y / 23) + 3.5 * Math.sin(p.x / 17 - p.y / 31) });

  /* ---------------- terrain: height field → shaded relief + contours ---------------- */
  function heightFn(Lo) {
    const W = Lo.W, H = Lo.H; let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const ex = Lo.pos[STOPS.length - 1], peaks = [{ x: ex.x, y: ex.y - 10, a: 1.05, s: Lo.mobile ? 95 : 175 }];
    const nP = Lo.mobile ? 8 : 18;
    // massifs grow taller and broader the further the trail climbs
    for (let i = 0; i < nP; i++) { const t = (i + rnd()) / nP; peaks.push({ x: rnd() * W, y: (.04 + .86 * t) * H, a: .08 + .34 * t * (.6 + .4 * rnd()), s: 50 + 90 * t + rnd() * 50 }); }
    const TAU = Math.PI * 2;
    return (x, y) => {
      let v = 1.15 * y / H + .045 * Math.sin(x / 113 + y / 171) + .03 * Math.sin(x / 57 - y / 83) + .012 * Math.sin(x / 31 + y / 47 + Math.sin(y / 90));
      if (!Lo.mobile) v += .035 * -Math.cos(TAU * (y - Lo.top) / Lo.RH + .7 * Math.sin(x / 150));   // valleys along each row of the trail
      for (const p of peaks) { const dx = x - p.x, dy = y - p.y; v += p.a * Math.exp(-(dx * dx + dy * dy) / (2 * p.s * p.s)); }
      return v;
    };
  }
  const TINT = [[0, [205, 216, 182]], [.22, [217, 223, 190]], [.45, [233, 224, 192]], [.65, [232, 214, 184]], [.82, [226, 214, 198]], [.93, [240, 236, 228]], [1, [251, 249, 244]]];
  function tint(t) {
    t = Math.max(0, Math.min(1, t));
    for (let i = 1; i < TINT.length; i++) if (t <= TINT[i][0]) { const [a, ca] = TINT[i - 1], [b, cb] = TINT[i], u = (t - a) / (b - a); return [0, 1, 2].map(k => ca[k] + (cb[k] - ca[k]) * u); }
    return TINT[TINT.length - 1][1];
  }
  function terrain(cv, Lo) {
    const W = Lo.W, H = Lo.H, dpr = Math.min(2, devicePixelRatio || 1), h = heightFn(Lo);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + "px"; cv.style.height = H + "px";
    const ctx = cv.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const c = 4, nx = Math.ceil(W / c) + 1, ny = Math.ceil(H / c) + 1, F = new Float32Array(nx * ny);
    let lo = 1e9, hi = -1e9;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const v = h(i * c, j * c); F[j * nx + i] = v; if (v < lo) lo = v; if (v > hi) hi = v; }
    // shaded relief, Imhof style: light from the north-west, blue-violet shadows, warm lit slopes
    const off = document.createElement("canvas"); off.width = nx; off.height = ny;
    const oc = off.getContext("2d"), img = oc.createImageData(nx, ny), px = img.data;
    const Lx = -.55, Ly = -.6, Lz = .58, ln = Math.hypot(Lx, Ly, Lz), Z = 120;
    let gs = 3; const grain = () => { gs = (gs * 16807) % 2147483647; return gs / 2147483647 - .5; };
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const f = (a, b) => F[Math.min(ny - 1, Math.max(0, b)) * nx + Math.min(nx - 1, Math.max(0, a))];
      const gx = (f(i + 1, j) - f(i - 1, j)) / (2 * c) * Z, gy = (f(i, j + 1) - f(i, j - 1)) / (2 * c) * Z;
      const nl = Math.hypot(gx, gy, 1), lam = (-gx * Lx - gy * Ly + Lz) / (nl * ln), d = lam - Lz / ln;
      let col = tint((F[j * nx + i] - lo) / (hi - lo));
      if (d < 0) { const k = Math.min(1, -d * 1.4) * .42; col = col.map((v, q) => v + ([110, 116, 150][q] - v) * k); }
      else { const k = Math.min(1, d * 1.6) * .45; col = col.map((v, q) => v + ([255, 250, 236][q] - v) * k); }
      const g = grain() * 5, o = (j * nx + i) * 4;
      px[o] = col[0] + g; px[o + 1] = col[1] + g; px[o + 2] = col[2] + g; px[o + 3] = 255;
    }
    oc.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
    ctx.drawImage(off, 0, 0, nx, ny, 0, 0, (nx - 1) * c + c, (ny - 1) * c + c);
    // a paper wash so the relief stays a background
    ctx.fillStyle = "rgba(239,231,214,.22)"; ctx.fillRect(0, 0, W, H);
    // contours (marching squares); every fifth is an index contour
    const step = .045, l0 = Math.ceil(lo / step), l1 = Math.floor(hi / step);
    for (let lv = l0; lv <= l1; lv++) {
      const L = lv * step, major = lv % 5 === 0;
      ctx.beginPath();
      for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
        const a = F[j * nx + i], b = F[j * nx + i + 1], d = F[(j + 1) * nx + i], e = F[(j + 1) * nx + i + 1];
        if ((a < L) === (b < L) && (a < L) === (d < L) && (a < L) === (e < L)) continue;
        const P = [];
        if ((a < L) !== (b < L)) P.push((i + (L - a) / (b - a)) * c, j * c);
        if ((b < L) !== (e < L)) P.push((i + 1) * c, (j + (L - b) / (e - b)) * c);
        if ((d < L) !== (e < L)) P.push((i + (L - d) / (e - d)) * c, (j + 1) * c);
        if ((a < L) !== (d < L)) P.push(i * c, (j + (L - a) / (d - a)) * c);
        for (let k = 0; k + 3 < P.length; k += 4) { ctx.moveTo(P[k], P[k + 1]); ctx.lineTo(P[k + 2], P[k + 3]); }
      }
      ctx.strokeStyle = major ? "rgba(120,84,44,.5)" : "rgba(136,100,58,.24)"; ctx.lineWidth = major ? 1.1 : .7; ctx.stroke();
    }
  }

  /* ---------------- sheet ---------------- */
  function stopGlyph(st, x, y, s, cur) {
    if (st.kind === "cp") { const r = 11; return `<path d="M${x} ${y - r}L${x + r * .95} ${y + r * .62}L${x - r * .95} ${y + r * .62}Z" fill="${s.done ? INK : PAPER}" stroke="${cur ? RED : INK}" stroke-width="${cur ? 2.2 : 1.7}" stroke-linejoin="round"/>`; }
    if (st.kind === "exam") return `<path d="M${x} ${y - 21}L${x + 21} ${y + 13}L${x - 21} ${y + 13}Z" fill="${INK}"/><path d="M${x - 7} ${y - 10}L${x} ${y - 21}L${x + 7} ${y - 10}L${x + 3} ${y - 12}L${x} ${y - 8}L${x - 3} ${y - 12}Z" fill="${PAPER}"/>
      <line x1="${x}" y1="${y - 21}" x2="${x}" y2="${y - 46}" stroke="${INK}" stroke-width="1.6"/><path d="M${x} ${y - 46}L${x + 18} ${y - 41}L${x} ${y - 36}Z" fill="${s.done ? RED : "none"}" stroke="${RED}" stroke-width="1.3"/>`;
    if (cur) return `<circle class="pulse" cx="${x}" cy="${y}" r="10" fill="none" stroke="${RED}" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="7.5" fill="${RED}" stroke="${PAPER}" stroke-width="2.2"/>`;
    if (s.done) return `<circle cx="${x}" cy="${y}" r="5.2" fill="${INK}" stroke="${PAPER}" stroke-width="1.5"/>`;
    if (s.touched) return `<circle cx="${x}" cy="${y}" r="5.2" fill="${PAPER}" stroke="${INK}" stroke-width="1.6"/><path d="M${x} ${y - 5.2}A5.2 5.2 0 0 1 ${x} ${y + 5.2}Z" fill="${INK}"/>`;
    return `<circle cx="${x}" cy="${y}" r="5" fill="${PAPER}" stroke="${INK}" stroke-width="1.6"/>`;
  }
  function sheet(host, R, onPick) {
    let lastW = 0;
    function draw() {
      const W = Math.round(host.clientWidth); if (!W || W === lastW) return; lastW = W;
      const Lo = layout(W), wp = Lo.mobile ? (p => ({ ...p, x: p.x + 2.5 * Math.sin(p.y / 37) })) : wander;
      const pts = Lo.pts.map(wp), pos = Lo.pos.map(p => ({ ...p, ...wp(p) }));
      const { ST, cur } = R;
      let svg = "", run = [], key = null;
      const flush = () => {
        if (run.length < 2) return; const done = key.endsWith("1"), d = "M" + run.map(p => p.x.toFixed(1) + " " + p.y.toFixed(1)).join("L");
        svg += done ? `<path d="${d}" fill="none" stroke="${PAPER}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round" opacity=".85"/><path d="${d}" fill="none" stroke="${RED}" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/>`
          : `<path d="${d}" fill="none" stroke="${PAPER}" stroke-width="5" opacity=".55" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${RED}" stroke-width="1.9" stroke-dasharray="7 5" opacity=".7"/>`;
      };
      pts.forEach(p => { const k2 = p.sec + "|" + (p.k <= cur ? 1 : 0); if (k2 !== key) { const last = run[run.length - 1]; flush(); run = last ? [last] : []; key = k2; } run.push(p); });
      flush();
      svg += `<rect x="${pts[0].x - 6}" y="${pts[0].y - 6}" width="12" height="12" fill="${INK}"/>`;
      STOPS.forEach((st, i) => { const p = pos[i]; svg += `<g class="as-stop" data-stop="${i}">${stopGlyph(st, p.x, p.y, ST[i], i === cur)}<circle cx="${p.x}" cy="${p.y}" r="18" fill="transparent"/></g>`; });
      let html = `<canvas class="as-relief" aria-hidden="true"></canvas><svg class="as-trail" width="${W}" height="${Lo.H}" viewBox="0 0 ${W} ${Lo.H}" aria-hidden="true">${svg}</svg>`;
      Lo.heads.forEach(hd => {
        const s = hd.s, first = STOPS.find(x => x.row === s), nm = STOPS.filter(x => x.row === s && x.kind !== "cp").length;
        const style = hd.rtl ? `right:${W - hd.x}px;top:${hd.y}px` : `left:${hd.x}px;top:${hd.y}px`;
        html += `<div class="as-head${hd.rtl ? " rtl" : ""}${first.i > cur ? " ahead" : ""}" style="${style}"><span class="tag">${s === 0 ? "The foothills" : "Region " + ROM[s]}</span><a class="t" href="#/s/${s}">${esc(SHORT[s])}</a><span class="meta">${s === 0 ? "drills" : nm + " missions"} · camp · ${s > 1 ? "≈ " : ""}${WEIGHT[s]} marks</span></div>`;
      });
      STOPS.forEach((st, i) => {
        const p = pos[i], s = ST[i], cls = i === cur ? "cur" : s.done ? "done" : "ahead";
        const top = Lo.mobile ? p.y - 10 : p.y + (st.kind === "exam" ? 22 : 17), left = Lo.mobile ? p.x + 28 : p.x;
        const pre = st.kind === "m" || st.kind === "ga" ? `${pad(st.mno)} · ${st.kind === "ga" ? "GA" : st.id}` : st.kind === "cp" ? `Camp ${st.sec}` : "The summit";
        const t = st.kind === "cp" ? "Section test" : st.kind === "exam" ? "Full mock · exam day" : st.title;
        html += `<button class="as-lbl ${cls}" data-stop="${i}" style="left:${left}px;top:${top}px;width:${Lo.mobile ? p.w : st.kind === "exam" ? 220 : p.w}px" aria-label="${esc(stopName(st))}${s.done ? ", cleared" : i === cur ? ", you are here" : ""}"><b>${pre}</b>${esc(t)}</button>`;
      });
      if (!Lo.mobile) html += `<div class="as-glyph" style="left:${pts[0].x}px;top:${pts[0].y + 16}px">Trailhead</div>${northArrow(W - 46, 26)}`;
      host.innerHTML = html; host.style.height = Lo.H + "px";
      terrain(host.querySelector(".as-relief"), Lo);
    }
    draw();
    host.addEventListener("click", e => { const t = e.target.closest("[data-stop]"); if (t) onPick(+t.dataset.stop); });
    host.addEventListener("keydown", e => {   // ← → walk the trail
      const t = e.target.closest(".as-lbl"); if (!t || (e.key !== "ArrowRight" && e.key !== "ArrowLeft")) return;
      e.preventDefault(); const n = host.querySelector(`.as-lbl[data-stop="${+t.dataset.stop + (e.key === "ArrowRight" ? 1 : -1)}"]`); if (n) n.focus();
    });
    let tm; const ro = new ResizeObserver(() => { if (!host.isConnected) return ro.disconnect(); clearTimeout(tm); tm = setTimeout(draw, 140); });
    ro.observe(host);
    return { focusCur: () => { const el = host.querySelector(`.as-lbl[data-stop="${R.cur}"]`); if (el) { el.scrollIntoView({ behavior: "smooth", block: "center" }); el.focus({ preventScroll: true }); } } };
  }
  function northArrow(x, y) {
    return `<svg class="as-north" style="left:${x - 16}px;top:${y}px" width="32" height="58" viewBox="0 0 32 58" aria-hidden="true">
      <text x="16" y="11" text-anchor="middle" font-family="Palatino Linotype,Palatino,Georgia,serif" font-size="12" fill="${INK}">N</text>
      <path d="M16 16L22 44L16 39L10 44Z" fill="none" stroke="${INK}" stroke-width="1.1"/><path d="M16 16L16 39L10 44Z" fill="${INK}"/>
      <line x1="16" y1="44" x2="16" y2="56" stroke="${INK}" stroke-width="1"/></svg>`;
  }

  /* ---------------- stage profile ---------------- */
  function profile(host, R, onPick) {
    let lastW = 0;
    function draw() {
      const W = Math.round(host.clientWidth); if (!W || W === lastW) return; lastW = W;
      const small = W < 620, Hh = small ? 46 : 64, padL = small ? 8 : 14, padR = small ? 18 : 26, top = 10, base = Hh - (small ? 4 : 16);
      const n = STOPS.length, X = i => padL + i * (W - padL - padR) / (n - 1), Y = e => base - (base - top) * e / 100;
      // silhouette: stops joined by small ridged steps so it reads as terrain, not a chart
      const sil = []; STOPS.forEach((st, i) => {
        sil.push([X(i), Y(st.elev)]);
        if (i < n - 1) { const e2 = STOPS[i + 1].elev, j = Math.sin(i * 12.9898) * 1.6; sil.push([(X(i) + X(i + 1)) / 2, Y((st.elev + e2) / 2 + 2.2 + j)]); }
      });
      const line = pts => "M" + pts.map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L");
      const area = pts => line(pts) + `L${pts[pts.length - 1][0].toFixed(1)} ${base}L${pts[0][0].toFixed(1)} ${base}Z`;
      const xc = X(R.cur), doneSil = sil.filter(p => p[0] <= xc + .1);
      let s = `<path d="${area(sil)}" fill="rgba(43,38,32,.07)"/>`;
      // section bands: faint alternate shading + labels
      for (let r = 0; r <= 10; r++) {
        const ids = STOPS.filter(x => x.row === r), a = X(ids[0].i) - (r ? (X(1) - X(0)) / 2 : padL), b = X(ids[ids.length - 1].i) + (X(1) - X(0)) / 2;
        if (r % 2) s += `<rect x="${a.toFixed(1)}" y="${top - 6}" width="${(b - a).toFixed(1)}" height="${base - top + 6}" fill="rgba(43,38,32,.035)"/>`;
        if (!small) s += `<text x="${((a + b) / 2).toFixed(1)}" y="${Hh - 3}" text-anchor="middle" class="pf-l">${r ? "§" + r : "GA"}</text>`;
      }
      if (doneSil.length > 1) s += `<path d="${area(doneSil)}" fill="rgba(156,42,31,.16)"/><path d="${line(doneSil)}" fill="none" stroke="${RED}" stroke-width="1.8" stroke-linejoin="round"/>`;
      s += `<path d="${line(sil.filter(p => p[0] >= xc - .1))}" fill="none" stroke="${INK}" stroke-width="1" stroke-dasharray="3 3" opacity=".55"/>`;
      STOPS.forEach((st, i) => {
        const x = X(i), y = Y(st.elev), d = R.ST[i].done;
        if (st.kind === "cp") s += `<path d="M${x} ${y - 7}L${x + 5} ${y + 1}L${x - 5} ${y + 1}Z" fill="${d ? INK : PAPER}" stroke="${INK}" stroke-width="1.1"/>`;
        else if (st.kind === "exam") s += `<line x1="${x}" y1="${y}" x2="${x}" y2="${y - 13}" stroke="${INK}"/><path d="M${x} ${y - 13}L${x + 9} ${y - 10.5}L${x} ${y - 8}Z" fill="${RED}"/>`;
        else if (!small) s += `<circle cx="${x}" cy="${y}" r="${d ? 1.9 : 1.6}" fill="${d ? INK : PAPER}" stroke="${INK}" stroke-width=".8"/>`;
      });
      const yc = Y(STOPS[R.cur].elev);
      s += `<line x1="${xc}" y1="${yc}" x2="${xc}" y2="${base}" stroke="${RED}" stroke-width="1" stroke-dasharray="2 2"/><circle cx="${xc}" cy="${yc}" r="4.5" fill="${RED}" stroke="${PAPER}" stroke-width="1.5"/>`;
      const colW = (W - padL - padR) / (n - 1);
      STOPS.forEach((st, i) => { s += `<rect class="pf-hit" data-stop="${i}" x="${(X(i) - colW / 2).toFixed(1)}" y="0" width="${colW.toFixed(1)}" height="${Hh}"><title>${esc(stopName(st))}${R.ST[i].done ? " · cleared" : ""}</title></rect>`; });
      host.innerHTML = `<svg width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Stage profile: ${R.cleared} of ${n} stops cleared">${s}</svg>`;
    }
    draw();
    host.addEventListener("click", e => { const t = e.target.closest("[data-stop]"); if (t) onPick(+t.dataset.stop); });
    let tm; const ro = new ResizeObserver(() => { if (!host.isConnected) return ro.disconnect(); clearTimeout(tm); tm = setTimeout(draw, 120); });
    ro.observe(host);
  }

  window.ROUTE = { STOPS, MISSIONS, SHORT, WEIGHT, byPlate, bySec, status, href, stopOfPlate, stopName, sheet, profile, pad };
})();
