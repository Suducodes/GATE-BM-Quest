/* Figures for §1–§5: mathematics, circuits, signals, electronics, measurement & control. */
(function () {
  const V = window.VIZ, { reg, C, fmt, eng, txt, seg, arrow, circle, rgba, chart } = V;
  const box = (w, h, m = {}) => [m.l ?? 50, m.t ?? 24, w - (m.l ?? 50) - (m.r ?? 16), h - (m.t ?? 24) - (m.b ?? 36)];
  const deg = Math.PI / 180;

  /* ============ §1 Engineering Mathematics ============ */
  reg("eigen", {
    h: 360, hm: 320, anim: true,
    ctrls: [
      { k: "a", l: "a₁₁", min: -3, max: 3, step: 0.1, v: 2, f: v => fmt(v, 1) },
      { k: "b", l: "a₁₂", min: -3, max: 3, step: 0.1, v: 1, f: v => fmt(v, 1) },
      { k: "c", l: "a₂₁", min: -3, max: 3, step: 0.1, v: 1, f: v => fmt(v, 1) },
      { k: "d", l: "a₂₂", min: -3, max: 3, step: 0.1, v: 2, f: v => fmt(v, 1) }],
    reads: [["l1", "λ₁", "k-sig"], ["l2", "λ₂", "k-sig"], ["tr", "trace = λ₁ + λ₂"], ["det", "det = λ₁ · λ₂"]],
    cap: "Slate: the unit circle. Red: its image under A. Blue: a test vector v sweeping round; red arrow: Av. Green: the eigen-directions (v and Av line up).",
    draw(ctx, w, h, s, t) {
      const { a, b, c, d } = s, tr = a + d, det = a * d - b * c, disc = tr * tr - 4 * det;
      // largest singular value sets the scale
      const p = a * a + c * c, q = b * b + d * d, r = a * b + c * d, smax = Math.sqrt((p + q + Math.sqrt((p - q) ** 2 + 4 * r * r)) / 2);
      const cx = w / 2, cy = h / 2, sc = (Math.min(w, h) / 2 - 18) / Math.max(1.4, smax);
      const P = (x, y) => [cx + x * sc, cy - y * sc];
      for (let k = -8; k <= 8; k++) {
        const [gx] = P(k, 0), [, gy] = P(0, k);
        if (gx > 0 && gx < w) seg(ctx, gx, 0, gx, h, C.rule2, 1);
        if (gy > 0 && gy < h) seg(ctx, 0, gy, w, gy, C.rule2, 1);
      }
      seg(ctx, 0, cy, w, cy, C.ink3, 1); seg(ctx, cx, 0, cx, h, C.ink3, 1);
      let l1 = "complex", l2 = "complex";
      if (disc >= -1e-12) {
        const rt = Math.sqrt(Math.max(0, disc)), L = [(tr + rt) / 2, (tr - rt) / 2];
        l1 = fmt(L[0], 3); l2 = fmt(L[1], 3);
        const dirs = [];
        if (Math.abs(b) < 1e-9 && Math.abs(c) < 1e-9) { dirs.push([1, 0, a]); dirs.push([0, 1, d]); }
        else L.forEach(l => { let vx, vy; if (Math.abs(b) > 1e-9) { vx = b; vy = l - a; } else { vx = l - d; vy = c; }
          const n = Math.hypot(vx, vy); if (n > 1e-9) dirs.push([vx / n, vy / n, l]); });
        dirs.forEach(([vx, vy, l]) => {
          const [x0, y0] = P(-vx * 20, -vy * 20), [x1, y1] = P(vx * 20, vy * 20);
          seg(ctx, x0, y0, x1, y1, C.ok, 1.6, [7, 5]);
          const [lx, ly] = P(vx * Math.max(1.2, Math.abs(l)) * 1.05, vy * Math.max(1.2, Math.abs(l)) * 1.05);
          txt(ctx, "λ = " + fmt(l, 2), lx + 6, ly - 6, { c: C.ok, b: true, bg: rgba(C.paper, 0.85) });
        });
      }
      ctx.save(); ctx.beginPath(); for (let k = 0; k <= 120; k++) { const th = k / 120 * 2 * Math.PI, [x, y] = P(Math.cos(th), Math.sin(th)); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.strokeStyle = C.cm; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.3; ctx.stroke(); ctx.restore();
      ctx.save(); ctx.beginPath(); for (let k = 0; k <= 120; k++) { const th = k / 120 * 2 * Math.PI, u = Math.cos(th), v = Math.sin(th), [x, y] = P(a * u + b * v, c * u + d * v); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.fillStyle = rgba(C.sig, 0.06); ctx.fill(); ctx.strokeStyle = C.sig; ctx.lineWidth = 1.7; ctx.stroke(); ctx.restore();
      const th = t * 0.45, u = Math.cos(th), v = Math.sin(th), Au = a * u + b * v, Av = c * u + d * v;
      const aligned = Math.abs(u * Av - v * Au) < 0.06 * Math.hypot(Au, Av) + 1e-6;
      const [ox, oy] = P(0, 0), [vx, vy] = P(u, v), [ax2, ay2] = P(Au, Av);
      arrow(ctx, ox, oy, ax2, ay2, C.sig, aligned ? 3 : 2);
      arrow(ctx, ox, oy, vx, vy, C.ctl, 2);
      txt(ctx, "v", vx + 6, vy - 4, { c: C.ctl, serif: true, i: true, s: 14 });
      txt(ctx, "Av", ax2 + 6, ay2 - 4, { c: C.sig, serif: true, i: true, s: 14 });
      if (aligned) txt(ctx, "Av ∥ v  →  v is an eigenvector", 12, 20, { c: C.ok, b: true });
      return { l1, l2, tr: fmt(tr, 2), det: fmt(det, 2) };
    },
  });

  reg("fourier", {
    h: 360, hm: 330,
    segs: [{ k: "wave", l: "Waveform", o: [["sq", "Square (odd)"], ["saw", "Sawtooth"]], v: "sq" }],
    ctrls: [{ k: "N", l: "Harmonics kept", min: 1, max: 30, step: 1, v: 3, int: true, f: v => String(v) }],
    reads: [["top", "Highest harmonic"], ["gibbs", "Peak overshoot", "k-sig"], ["pw", "Power captured", "k-ok"]],
    cap: "Slate: the target waveform. Red: the partial Fourier sum. Bottom: the coefficients |bₙ| kept so far (ω₀ = 1).",
    draw(ctx, w, h, s) {
      const sq = s.wave === "sq", N = s.N;
      const ns = sq ? Array.from({ length: N }, (_, i) => 2 * i + 1) : Array.from({ length: N }, (_, i) => i + 1);
      const bn = n => sq ? 4 / (n * Math.PI) : 2 * (n % 2 ? 1 : -1) / (n * Math.PI);
      const f = x => ns.reduce((acc, n) => acc + bn(n) * Math.sin(n * x), 0);
      const target = x => { const y = ((x + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; return sq ? (y >= 0 ? 1 : -1) : y / Math.PI; };
      const [x, y, cw] = box(w, h, { l: 44, t: 22 }), h1 = (h - 60) * 0.62;
      const c = chart(ctx, x, y, cw, h1, { x: [-2 * Math.PI, 2 * Math.PI], y: [-1.5, 1.5], xt: [-2 * Math.PI, -Math.PI, 0, Math.PI, 2 * Math.PI], fx: v => ["−2π", "−π", "0", "π", "2π"][Math.round(v / Math.PI) + 2], yt: [-1, 0, 1], zero: true });
      c.fn(target, C.cm, 1.4, { n: 1200 });
      c.fn(f, C.sig, 1.9, { n: 1200 });
      let mx = 0; for (let k = 1; k < 2000; k++) { const xx = (sq ? Math.PI : 2 * Math.PI) * k / 2000 - (sq ? 0 : Math.PI); mx = Math.max(mx, f(xx)); }
      const gibbs = (mx - 1) * 100;
      const y2 = y + h1 + 30, h2 = h - y2 - 14, nmax = sq ? 59 : 30;
      txt(ctx, "|bₙ|", x - 36, y2 + 8, { serif: true, i: true, s: 13 });
      seg(ctx, x, y2 + h2, x + cw, y2 + h2, C.ink3, 1);
      for (let n = 1; n <= nmax; n++) {
        const px = x + (n - 0.5) / nmax * cw, kept = ns.includes(n), mag = sq && n % 2 === 0 ? 0 : Math.abs(sq ? 4 / (n * Math.PI) : 2 / (n * Math.PI));
        const top = y2 + h2 - mag / (sq ? 1.3 : 0.65) * h2;
        if (mag) { seg(ctx, px, y2 + h2, px, top, kept ? C.sig : C.rule, kept ? 2 : 1.2); circle(ctx, px, top, 2.2, null, kept ? C.sig : C.rule); }
        if (n === 1 || n % (sq ? 10 : 5) === 0) txt(ctx, String(n), px, y2 + h2 + 12, { a: "center", s: 10, c: C.ink3 });
      }
      const pw = ns.reduce((acc, n) => acc + bn(n) ** 2 / 2, 0) / (sq ? 1 : 1 / 3) * 100;
      return { top: (sq ? "n = " : "n = ") + ns[ns.length - 1] + (sq ? " (odd only)" : ""), gibbs: fmt(gibbs, 1) + " %", pw: fmt(pw, 2) + " %" };
    },
  });

  function step2resp(z, wn, t) {
    if (t <= 0) return 0;
    if (Math.abs(z - 1) < 1e-6) return 1 - Math.exp(-wn * t) * (1 + wn * t);
    if (z < 1) { const wd = wn * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * wn * t) * (Math.cos(wd * t) + z / Math.sqrt(1 - z * z) * Math.sin(wd * t)); }
    const r = Math.sqrt(z * z - 1), s1 = -wn * (z - r), s2 = -wn * (z + r);
    return 1 + (s2 * Math.exp(s1 * t) - s1 * Math.exp(s2 * t)) / (s1 - s2);
  }
  reg("step2", {
    h: 340, hm: 520,
    ctrls: [{ k: "z", l: "Damping ζ", min: 0.05, max: 2, step: 0.01, v: 0.3, f: v => fmt(v, 2) },
      { k: "wn", l: "ω<sub>n</sub> (rad/s)", min: 0.5, max: 6, step: 0.05, v: 2, f: v => fmt(v, 2) }],
    reads: [["kind", "Type"], ["poles", "Poles", "k-sig"], ["os", "Overshoot"], ["ts", "t<sub>s</sub> (2 %) ≈ 4/ζω<sub>n</sub>"]],
    cap: "Left: the poles of H(s) = ωₙ² / (s² + 2ζωₙs + ωₙ²) in the s-plane. Right: the unit-step response.",
    draw(ctx, w, h, s) {
      const { z, wn } = s, narrow = w < 560;
      const sw = narrow ? w - 20 : Math.min(w * 0.38, h - 20), sh = narrow ? h * 0.42 : h - 40;
      const sx = 10, sy = 16, R = 14;
      const cx = sx + sw * 0.78, cy = sy + sh / 2, sc = Math.min(sw * 0.74, sh / 2) / 7.5;
      ctx.save(); ctx.strokeStyle = C.rule; ctx.strokeRect(sx + 0.5, sy + 0.5, sw, sh); ctx.restore();
      seg(ctx, sx, cy, sx + sw, cy, C.ink3, 1); seg(ctx, cx, sy, cx, sy + sh, C.ink3, 1);
      txt(ctx, "Re s", sx + 6, cy - 6, { s: 10, c: C.ink3 }); txt(ctx, "jω", cx + 5, sy + 12, { s: 11, c: C.ink3, serif: true, i: true });
      ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, sw, sh); ctx.clip();
      circle(ctx, cx, cy, wn * sc, C.rule, null, 1, [3, 4]);
      ctx.fillStyle = rgba(C.ok, 0.07); ctx.fillRect(sx, sy, cx - sx, sh);
      const poles = [];
      if (z < 1) { const wd = wn * Math.sqrt(1 - z * z); poles.push([-z * wn, wd], [-z * wn, -wd]); }
      else { const r = Math.sqrt(z * z - 1); poles.push([-wn * (z - r), 0], [-wn * (z + r), 0]); }
      poles.forEach(([re, im]) => { let px = cx + re * sc, py = cy - im * sc;
        const off = px < sx + 8; px = Math.max(sx + 8, px);
        if (z < 1) seg(ctx, cx, cy, px, py, C.ink3, 1, [2, 3]);
        ctx.strokeStyle = C.sig; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(px - 6, py - 6); ctx.lineTo(px + 6, py + 6); ctx.moveTo(px + 6, py - 6); ctx.lineTo(px - 6, py + 6); ctx.stroke();
        if (off) txt(ctx, "← far left", px + 9, py - 8, { s: 10, c: C.sig }); });
      ctx.restore();
      txt(ctx, "stable half-plane", sx + 6, sy + sh - 6, { s: 10, c: C.ok });
      const rx = narrow ? 50 : sx + sw + 56, ry = narrow ? sy + sh + 34 : 24, rw = narrow ? w - 66 : w - rx - 16, rh = narrow ? h - ry - 36 : h - 60;
      const T = 12;
      const c = chart(ctx, rx, ry, rw, rh, { x: [0, T], y: [0, 2], yt: [0, 0.5, 1, 1.5, 2], xl: "t (s)" });
      c.hl(1, C.cm, [5, 4]); c.hl(1.02, C.ok, [2, 3]); c.hl(0.98, C.ok, [2, 3]);
      c.fn(u => step2resp(z, wn, u), C.sig, 2);
      txt(ctx, "y(t)", rx + 4, ry - 8, { serif: true, i: true, s: 13 });
      const kind = z < 1 ? "under-damped" : Math.abs(z - 1) < 0.005 ? "critically damped" : "over-damped";
      const pstr = z < 1 ? `${fmt(-z * wn, 2)} ± j${fmt(wn * Math.sqrt(1 - z * z), 2)}` : poles.map(p => fmt(p[0], 2)).join(", ");
      const os = z < 1 ? fmt(100 * Math.exp(-Math.PI * z / Math.sqrt(1 - z * z)), 1) + " %" : "none";
      return { kind, poles: pstr, os, ts: fmt(4 / (z * wn), 2) + " s" };
    },
  });

  reg("contour", {
    h: 360, hm: 320, anim: true,
    ctrls: [{ k: "r", l: "Radius r of |z| = r", min: 0.2, max: 3, step: 0.05, v: 1.5, f: v => fmt(v, 2) }],
    reads: [["inside", "Poles inside"], ["res", "Σ residues"], ["I", "∮ f(z) dz", "k-sig"]],
    cap: "f(z) = 1 / [(z − 1)(z + 2)]. Residues: +1/3 at z = 1, −1/3 at z = −2. The dot runs the contour counter-clockwise.",
    draw(ctx, w, h, s, t) {
      const R = 3.4, sc = Math.min(w, h) / 2 / R * 0.92, cx = w / 2, cy = h / 2;
      const P = (x, y) => [cx + x * sc, cy - y * sc];
      for (let k = -3; k <= 3; k++) { const [gx] = P(k, 0), [, gy] = P(0, k); seg(ctx, gx, 0, gx, h, C.rule2, 1); seg(ctx, 0, gy, w, gy, C.rule2, 1);
        if (k) txt(ctx, String(k).replace("-", "−"), gx, cy + 14, { a: "center", s: 10, c: C.ink3 }); }
      seg(ctx, 0, cy, w, cy, C.ink3, 1); seg(ctx, cx, 0, cx, h, C.ink3, 1);
      txt(ctx, "Re z", w - 34, cy - 6, { s: 10, c: C.ink3 }); txt(ctx, "Im z", cx + 6, 14, { s: 10, c: C.ink3 });
      const r = s.r, on = [1, 2].some(p => Math.abs(r - p) < 0.026);
      circle(ctx, cx, cy, r * sc, on ? C.warn : C.ctl, rgba(C.ctl, 0.05), 2);
      const th = (t * 0.9) % (2 * Math.PI), [dx, dy] = P(r * Math.cos(th), r * Math.sin(th));
      arrow(ctx, dx, dy, dx - Math.sin(th) * 14, dy - Math.cos(th) * 14, C.ctl, 1.6, 7); circle(ctx, dx, dy, 3.5, null, C.ctl);
      [[1, "+1/3"], [-2, "−1/3"]].forEach(([p, res]) => { const [px, py] = P(p, 0), inside = Math.abs(p) < r - 0.025;
        ctx.save(); ctx.strokeStyle = inside ? C.sig : C.ink3; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(px - 6, py - 6); ctx.lineTo(px + 6, py + 6); ctx.moveTo(px + 6, py - 6); ctx.lineTo(px - 6, py + 6); ctx.stroke(); ctx.restore();
        txt(ctx, `z = ${p > 0 ? p : "−2"}  Res ${res}`, px, py - 12, { a: "center", c: inside ? C.sig : C.ink3, b: inside, bg: rgba(C.paper, 0.85) }); });
      if (on) return { inside: "a pole lies on the contour", res: "—", I: "undefined (principal value)" };
      const ins = [1, -2].filter(p => Math.abs(p) < r);
      const sum = (ins.includes(1) ? 1 / 3 : 0) + (ins.includes(-2) ? -1 / 3 : 0);
      return { inside: ins.length ? ins.map(p => "z = " + String(p).replace("-", "−")).join(", ") : "none",
        res: Math.abs(sum) < 1e-9 ? "0" : sum > 0 ? "1/3" : "−1/3",
        I: Math.abs(sum) < 1e-9 ? "0" + (ins.length === 2 ? " (residues cancel)" : " (Cauchy)") : `2πi/3 ≈ ${fmt(2 * Math.PI / 3, 3)} i` };
    },
  });

  reg("normal", {
    h: 300, hm: 270,
    ctrls: [{ k: "mu", l: "Mean μ", min: -2, max: 2, step: 0.05, v: 0, f: v => fmt(v, 2) },
      { k: "sd", l: "Std. dev. σ", min: 0.5, max: 2, step: 0.05, v: 1, f: v => fmt(v, 2) },
      { k: "lo", l: "Lower limit a", min: -5, max: 5, step: 0.01, v: -1.96, f: v => fmt(v, 2) },
      { k: "hi", l: "Upper limit b", min: -5, max: 5, step: 0.01, v: 1.96, f: v => fmt(v, 2) }],
    reads: [["za", "z<sub>a</sub> = (a − μ)/σ"], ["zb", "z<sub>b</sub>"], ["p", "P(a < X < b)", "k-ctl"]],
    cap: "Shaded area = probability. ±1σ holds 68.3 %, ±1.96σ holds 95 %, ±3σ holds 99.7 %.",
    draw(ctx, w, h, s) {
      const { mu, sd } = s, lo = Math.min(s.lo, s.hi), hi = Math.max(s.lo, s.hi);
      const pdf = x => Math.exp(-((x - mu) ** 2) / (2 * sd * sd)) / (sd * Math.sqrt(2 * Math.PI));
      const [x, y, cw, ch] = box(w, h);
      const c = chart(ctx, x, y, cw, ch, { x: [-5, 5], y: [0, 0.85], ny: 4, xl: "x" });
      c.area(pdf, Math.max(-5, lo), Math.min(5, hi), rgba(C.ctl, 0.22));
      [-3, -2, -1, 1, 2, 3].forEach(k => c.vl(mu + k * sd, C.rule, [2, 4]));
      c.vl(mu, C.ink3, [3, 3]);
      c.fn(pdf, C.sig, 2);
      c.vl(lo, C.ctl, null, 1.5); c.vl(hi, C.ctl, null, 1.5);
      const P = V.Phi((hi - mu) / sd) - V.Phi((lo - mu) / sd);
      c.label((lo + hi) / 2, pdf((lo + hi) / 2) * 0.4, fmt(P * 100, 2) + " %", C.ctl, { a: "center", b: true, s: 13, bg: rgba(C.paper, 0.8) });
      return { za: fmt((lo - mu) / sd, 3), zb: fmt((hi - mu) / sd, 3), p: fmt(P, 4) };
    },
  });

  reg("newton", {
    h: 330, hm: 300,
    ctrls: [{ k: "x0", l: "Start x₀", min: -3, max: 4, step: 0.05, v: 3, f: v => fmt(v, 2) },
      { k: "n", l: "Iterations shown", min: 0, max: 6, step: 1, v: 3, int: true, f: v => String(v) }],
    reads: [["xn", "x<sub>n</sub>", "k-ctl"], ["fx", "f(x<sub>n</sub>)"], ["err", "|x<sub>n</sub> − root|", "k-sig"]],
    cap: "f(x) = x³ − 2x − 5, root ≈ 2.094551. Each step follows the tangent to the axis. Try starting near x = ±0.82, where f′ = 0.",
    draw(ctx, w, h, s) {
      const f = x => x ** 3 - 2 * x - 5, df = x => 3 * x * x - 2, root = 2.0945514815423265;
      const [x, y, cw, ch] = box(w, h);
      const c = chart(ctx, x, y, cw, ch, { x: [-3, 4], y: [-40, 40], zero: true, xl: "x" });
      c.fn(f, C.ink, 1.8);
      c.dot(root, 0, C.ok, 4);
      let xn = s.x0, broke = false; const seq = [xn];
      for (let i = 0; i < s.n; i++) {
        const fx = f(xn), d = df(xn);
        if (Math.abs(d) < 1e-6) { broke = true; break; }
        const nx = xn - fx / d;
        seg(ctx, c.X(xn), c.Y(0), c.X(xn), c.Y(fx), C.cm, 1, [3, 3]);
        c.path([[xn, fx], [nx, 0]], C.sig, 1.6);
        c.dot(xn, fx, C.sig, 3);
        xn = nx; seq.push(xn);
        if (!isFinite(xn) || Math.abs(xn) > 1e6) { broke = true; break; }
      }
      seq.forEach((v, i) => { if (v >= -3 && v <= 4) { c.dot(v, 0, C.ctl, 3.5, true); if (i < 4) c.label(v, 0, "x" + "₀₁₂₃"[i], C.ctl, { dy: 16, a: "center" }); } });
      return { xn: broke ? "diverged / f′ = 0" : fmt(xn, 6), fx: broke ? "—" : fmt(f(xn), 6), err: broke ? "—" : Math.abs(xn - root).toExponential(2).replace("e-", "e−") };
    },
  });

  /* ============ §2 Electrical Circuits ============ */
  reg("maxpower", {
    h: 300, hm: 270,
    ctrls: [{ k: "V", l: "V<sub>th</sub> (V)", min: 1, max: 20, step: 0.5, v: 10, f: v => fmt(v, 1) + " V" },
      { k: "Rth", l: "R<sub>th</sub> (Ω)", min: 5, max: 100, step: 1, v: 50, f: v => v + " Ω" },
      { k: "RL", l: "R<sub>L</sub> (Ω)", min: 1, max: 300, step: 1, v: 20, f: v => v + " Ω" }],
    reads: [["pl", "P<sub>L</sub>", "k-sig"], ["pm", "P<sub>max</sub> = V²/4R<sub>th</sub>", "k-ok"], ["eta", "Efficiency R<sub>L</sub>/(R<sub>th</sub>+R<sub>L</sub>)"]],
    cap: "Red: load power vs R_L. Slate dashed: efficiency (right scale, 0–100 %). At the peak the efficiency is only 50 %.",
    draw(ctx, w, h, s) {
      const { V: Vt, Rth, RL } = s, P = r => Vt * Vt * r / (Rth + r) ** 2, Pm = Vt * Vt / (4 * Rth);
      const [x, y, cw, ch] = box(w, h, { r: 40 });
      const c = chart(ctx, x, y, cw, ch, { x: [0, 300], y: [0, Pm * 1.25], xl: "R_L (Ω)", fy: v => +v.toPrecision(3) + "" });
      c.fn(r => r / (Rth + r) * Pm * 1.25, C.cm, 1.3, { dash: [5, 4] });
      [0, 50, 100].forEach(p => txt(ctx, p + "%", x + cw + 6, c.Y(p / 100 * Pm * 1.25) + 4, { s: 10, c: C.cm }));
      c.vl(Rth, C.ok, [4, 4]); c.hl(Pm, C.ok, [2, 4]);
      c.fn(P, C.sig, 2.2);
      c.dot(RL, P(RL), C.ctl, 5, true);
      c.label(Rth, Pm, "R_L = R_th", C.ok, { dx: 6, dy: -8 });
      txt(ctx, "P_L (W)", x + 4, y - 8, { serif: true, i: true, s: 13 });
      return { pl: eng(P(RL), "W"), pm: eng(Pm, "W"), eta: fmt(RL / (Rth + RL) * 100, 1) + " %" };
    },
  });

  reg("rc", {
    h: 300, hm: 270, anim: true,
    segs: [{ k: "mode", l: "Switch", o: [["ch", "Charge (0 → V)"], ["dis", "Discharge (V → 0)"]], v: "ch" }],
    ctrls: [{ k: "R", l: "R", min: 1e3, max: 1e5, log: true, v: 1e4, f: v => eng(v, "Ω") },
      { k: "C", l: "C", min: 1e-6, max: 1e-4, log: true, v: 2e-5, f: v => eng(v, "F") },
      { k: "V", l: "Source V", min: 1, max: 12, step: 0.5, v: 5, f: v => fmt(v, 1) + " V" }],
    reads: [["tau", "τ = RC", "k-ctl"], ["v1", "v<sub>C</sub>(τ)"], ["t5", "5τ (≈ done)"], ["E", "Stored ½CV²"]],
    cap: "v_C(t) = v(∞) + [v(0⁺) − v(∞)] e^{−t/τ}. The cursor sweeps time; marks at 1τ … 5τ.",
    draw(ctx, w, h, s, t) {
      const tau = s.R * s.C, V0 = s.V, ch = s.mode === "ch", T = 2;
      const v = u => ch ? V0 * (1 - Math.exp(-u / tau)) : V0 * Math.exp(-u / tau);
      const [x, y, cw, chh] = box(w, h);
      const c = chart(ctx, x, y, cw, chh, { x: [0, T], y: [0, 12.5], xl: "t (s)", yt: [0, 3, 6, 9, 12] });
      c.hl(V0, C.cm, [5, 4]);
      for (let k = 1; k <= 5; k++) { c.vl(k * tau, k === 1 ? C.ctl : C.rule, [3, 4]); if (k * tau < T) c.label(k * tau, 12.3, k + "τ", k === 1 ? C.ctl : C.ink3, { a: "center", s: 10 }); }
      c.fn(v, C.sig, 2.2);
      const tc = (t * 0.6) % (T * 1.15); if (tc <= T) { c.dot(tc, v(tc), C.sig, 4.5, true); c.label(tc, v(tc), fmt(v(tc), 2) + " V", C.sig, { dx: 8, dy: ch ? 14 : -8 }); }
      txt(ctx, "v_C (V)", x + 4, y - 8, { serif: true, i: true, s: 13 });
      return { tau: eng(tau, "s"), v1: fmt(v(tau), 3) + " V (" + (ch ? "63.2" : "36.8") + " %)", t5: eng(5 * tau, "s"), E: eng(0.5 * s.C * V0 * V0, "J") };
    },
  });

  reg("phasor", {
    h: 320, hm: 520, anim: true,
    ctrls: [{ k: "phi", l: "Phase φ (I lags V)", min: -90, max: 90, step: 1, v: 30, f: v => v + "°" }],
    reads: [["P", "P = VI cos φ", "k-ok"], ["Q", "Q = VI sin φ"], ["S", "S = VI"], ["pf", "Power factor"]],
    cap: "V = 230 V rms, I = 10 A rms. Left: rotating phasors. Right: v(t), i(t) and instantaneous power p(t); the green line is its average P.",
    draw(ctx, w, h, s, t) {
      const phi = s.phi * deg, Vr = 230, Ir = 10, narrow = w < 560, om = 2 * Math.PI * 0.25, th = om * t;
      const pr = narrow ? Math.min(w, h * 0.38) / 2 - 16 : Math.min(w * 0.3, h) / 2 - 18, pcx = narrow ? w / 2 : pr + 18, pcy = narrow ? pr + 16 : h / 2;
      circle(ctx, pcx, pcy, pr, C.rule2, null, 1); seg(ctx, pcx - pr, pcy, pcx + pr, pcy, C.rule, 1); seg(ctx, pcx, pcy - pr, pcx, pcy + pr, C.rule, 1);
      const vx = pcx + pr * Math.cos(th), vy = pcy - pr * Math.sin(th), ix = pcx + pr * 0.62 * Math.cos(th - phi), iy = pcy - pr * 0.62 * Math.sin(th - phi);
      ctx.save(); ctx.strokeStyle = C.accent; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(pcx, pcy, pr * 0.3, -th, -th + phi, phi < 0); ctx.stroke(); ctx.restore();
      arrow(ctx, pcx, pcy, vx, vy, C.ink, 2.2); arrow(ctx, pcx, pcy, ix, iy, C.sig, 2.2);
      txt(ctx, "V", vx + 4, vy - 4, { c: C.ink, serif: true, i: true, s: 14 }); txt(ctx, "I", ix + 4, iy - 4, { c: C.sig, serif: true, i: true, s: 14 });
      const rx = narrow ? 48 : pcx + pr + 64, rw = w - rx - 14, ry = narrow ? 2 * pr + 54 : 22, rh = (narrow ? h - ry - 26 : h - 50) / 2 - 12;
      const T = 2 / 0.25 / 4, tt = u => t - (T - u);
      const c1 = chart(ctx, rx, ry, rw, rh, { x: [0, T], y: [-1.2, 1.2], yt: [-1, 0, 1], fy: () => "", xlab: false, zero: true });
      c1.fn(u => Math.sin(om * tt(u)), C.ink, 1.6); c1.fn(u => 0.62 * Math.sin(om * tt(u) - phi), C.sig, 1.6);
      txt(ctx, "v, i", rx - 40, ry + 12, { serif: true, i: true, s: 13 });
      const ry2 = ry + rh + 24, c2 = chart(ctx, rx, ry2, rw, rh, { x: [0, T], y: [-1.2, 2.2], yt: [-1, 0, 1, 2], fy: () => "", xlab: false, zero: true });
      const pAvg = Math.cos(phi);
      c2.area(u => Math.sin(om * tt(u)) * Math.sin(om * tt(u) - phi) * 2, 0, T, rgba(C.accent, 0.12));
      c2.fn(u => Math.sin(om * tt(u)) * Math.sin(om * tt(u) - phi) * 2, C.accent, 1.6);
      c2.hl(pAvg, C.ok, [6, 3], 2);
      txt(ctx, "p(t)", rx - 40, ry2 + 12, { serif: true, i: true, s: 13 });
      const P = Vr * Ir * Math.cos(phi), Q = Vr * Ir * Math.sin(phi);
      return { P: fmt(P, 0) + " W", Q: fmt(Q, 0) + " VAR", S: fmt(Vr * Ir, 0) + " VA", pf: fmt(Math.cos(phi), 3) + (s.phi > 0 ? " lagging" : s.phi < 0 ? " leading" : " (unity)") };
    },
  });

  reg("bode", {
    h: 380, hm: 360,
    segs: [{ k: "type", l: "Filter", o: [["lp", "1st-order low-pass"], ["hp", "1st-order high-pass"], ["lp2", "2nd-order low-pass"]], v: "lp" }],
    ctrls: [{ k: "fc", l: "Corner f<sub>c</sub>", min: 10, max: 1e4, log: true, v: 1000, f: v => eng(v, "Hz") },
      { k: "z", l: "Damping ζ", min: 0.05, max: 1, step: 0.01, v: 0.3, f: v => fmt(v, 2), when: s => s.type === "lp2" }],
    reads: [["mag", "|H| at f<sub>c</sub>", "k-sig"], ["ph", "Phase at f<sub>c</sub>"], ["slope", "Roll-off"], ["pk", "Resonant peak"]],
    cap: "Red: exact response. Slate dashed: straight-line asymptotes. 1 Hz to 100 kHz.",
    draw(ctx, w, h, s) {
      const fc = s.fc, z = s.z, ty = s.type;
      const H = f => { const u = f / fc;
        if (ty === "lp") return [1, -u, 1, 0, 1];
        if (ty === "hp") return [0, u, 1, u, 1];
        return [1, 0, 1 - u * u, 2 * z * u, 1]; };
      const mag = f => { const u = f / fc; if (ty === "lp") return -10 * Math.log10(1 + u * u); if (ty === "hp") return 10 * Math.log10(u * u / (1 + u * u));
        return -10 * Math.log10((1 - u * u) ** 2 + (2 * z * u) ** 2); };
      const pha = f => { const u = f / fc; if (ty === "lp") return -Math.atan(u) / deg; if (ty === "hp") return 90 - Math.atan(u) / deg;
        return -Math.atan2(2 * z * u, 1 - u * u) / deg; };
      const asym = f => { const u = f / fc; if (ty === "lp") return u < 1 ? 0 : -20 * Math.log10(u); if (ty === "hp") return u < 1 ? 20 * Math.log10(u) : 0; return u < 1 ? 0 : -40 * Math.log10(u); };
      const [x, y, cw] = box(w, h, { l: 52 }), h1 = (h - 70) * 0.58, h2 = (h - 70) * 0.42 - 6;
      const c = chart(ctx, x, y, cw, h1, { x: [1, 1e5], y: [-80, 20], logx: true, yt: [-80, -60, -40, -20, 0, 20], xlab: false, fy: v => String(v).replace("-", "−") });
      c.hl(-3, C.ok, [2, 4]); c.vl(fc, C.ctl, [4, 4]);
      c.fn(asym, C.cm, 1.3, { dash: [5, 4] }); c.fn(mag, C.sig, 2.2);
      txt(ctx, "|H| (dB)", x + 4, y - 8, { serif: true, i: true, s: 13 });
      const y2 = y + h1 + 20, c2 = chart(ctx, x, y2, cw, h2, { x: [1, 1e5], y: [-180, 90], logx: true, yt: [-180, -90, 0, 90], fx: v => v >= 1e3 ? v / 1e3 + "k" : String(v), fy: v => String(v).replace("-", "−") + "°", xl: "f (Hz)" });
      c2.vl(fc, C.ctl, [4, 4]); c2.fn(pha, C.sig, 2);
      txt(ctx, "phase", x + 4, y2 + 12, { serif: true, i: true, s: 12 });
      let pk = "none";
      if (ty === "lp2" && z < Math.SQRT1_2) pk = "+" + fmt(-20 * Math.log10(2 * z * Math.sqrt(1 - z * z)), 1) + " dB at " + eng(fc * Math.sqrt(1 - 2 * z * z), "Hz");
      return { mag: fmt(mag(fc), 2) + " dB", ph: fmt(pha(fc), 1) + "°", slope: ty === "lp2" ? "−40 dB/decade" : ty === "hp" ? "+20 dB/decade below f_c" : "−20 dB/decade", pk };
    },
  });

  /* ============ §3 Signals and Systems ============ */
  reg("conv", {
    h: 360, hm: 340,
    segs: [{ k: "hk", l: "Impulse response h", o: [["rect", "Rectangle 0–1"], ["exp", "e^{−t/0.5}"]], v: "rect" }],
    ctrls: [{ k: "t", l: "Shift t", min: -1.5, max: 3.5, step: 0.01, v: 0.5, f: v => fmt(v, 2) }],
    reads: [["yt", "y(t) = area of overlap", "k-sig"], ["ov", "Overlap interval"]],
    cap: "Top: x(τ) (ink) and the flipped, shifted h(t − τ) (blue); their product is shaded. Bottom: y(t) traced as t slides.",
    draw(ctx, w, h, s) {
      const t = s.t, ex = s.hk === "exp", tc = 0.5;
      const xf = u => (u >= 0 && u < 1 ? 1 : 0), hf = u => ex ? (u >= 0 ? Math.exp(-u / tc) : 0) : (u >= 0 && u < 1 ? 1 : 0);
      const yf = u => { if (ex) { if (u < 0) return 0; if (u < 1) return tc * (1 - Math.exp(-u / tc)); return tc * (Math.exp(-(u - 1) / tc) - Math.exp(-u / tc)); }
        if (u < 0 || u > 2) return 0; return u < 1 ? u : 2 - u; };
      const [x, y, cw] = box(w, h), h1 = (h - 80) / 2;
      const c = chart(ctx, x, y, cw, h1, { x: [-2, 4], y: [0, 1.3], yt: [0, 1], xlab: true });
      c.area(u => xf(u) * hf(t - u), -2, 4, rgba(C.accent, 0.25));
      c.fn(xf, C.ink, 2, { n: 1200 }); c.fn(u => hf(t - u), C.ctl, 2, { n: 1200 });
      c.vl(t, C.ctl, [3, 3]); c.label(t, 1.22, "τ = t", C.ctl, { a: "center", s: 10 });
      txt(ctx, "x(τ),  h(t − τ)", x + 4, y - 8, { serif: true, i: true, s: 13 });
      const y2 = y + h1 + 44, c2 = chart(ctx, x, y2, cw, h1, { x: [-2, 4], y: [0, 1.3], yt: [0, 0.5, 1], xl: "t" });
      c2.fn(yf, C.rule, 1.4, { n: 600 }); c2.fn(yf, C.sig, 2.2, { to: t, n: 600 }); c2.dot(t, yf(t), C.sig, 4.5, true);
      txt(ctx, "y(t) = x ∗ h", x + 4, y2 - 8, { serif: true, i: true, s: 13 });
      const a = Math.max(0, ex ? -Infinity : t - 1), b = Math.min(1, t);
      return { yt: fmt(yf(t), 3), ov: b > Math.max(0, a) ? `τ ∈ [${fmt(Math.max(0, a), 2)}, ${fmt(b, 2)}]` : "none" };
    },
  });

  reg("sampling", {
    h: 360, hm: 340,
    ctrls: [{ k: "f", l: "Signal f", min: 0.2, max: 25, step: 0.1, v: 3, f: v => fmt(v, 1) + " Hz" },
      { k: "fs", l: "Sampling f<sub>s</sub>", min: 4, max: 40, step: 0.5, v: 10, f: v => fmt(v, 1) + " Hz" }],
    reads: [["ny", "Nyquist limit f<sub>s</sub>/2"], ["fa", "Apparent frequency", "k-sig"], ["st", "Status"]],
    cap: "Top: the true sine (red), its samples, and the slowest sine through the same samples (blue dashed). Bottom: spectrum: the original and its copies at k·f_s ± f; the band 0 … f_s/2 is shaded.",
    draw(ctx, w, h, s) {
      const { f, fs } = s, k = Math.round(f / fs), fsig = f - k * fs, fa = Math.abs(fsig);
      const [x, y, cw] = box(w, h), h1 = (h - 84) * 0.55, h2 = (h - 84) * 0.45;
      const c = chart(ctx, x, y, cw, h1, { x: [0, 1], y: [-1.3, 1.3], yt: [-1, 0, 1], xl: "t (s)", zero: true });
      c.fn(u => Math.sin(2 * Math.PI * f * u), C.sig, 1.4, { n: 1500, alpha: 0.85 });
      c.fn(u => Math.sin(2 * Math.PI * fsig * u), C.ctl, 1.8, { dash: [6, 4], n: 800 });
      for (let n = 0; n <= fs; n++) { const u = n / fs; seg(ctx, c.X(u), c.Y(0), c.X(u), c.Y(Math.sin(2 * Math.PI * f * u)), C.ink3, 1); c.dot(u, Math.sin(2 * Math.PI * f * u), C.ink, 3.2); }
      const y2 = y + h1 + 48, fmax = 50, c2 = chart(ctx, x, y2, cw, h2, { x: [0, fmax], y: [0, 1.25], yt: [], xl: "f (Hz)" });
      ctx.fillStyle = rgba(C.ok, 0.1); ctx.fillRect(c2.X(0), y2, c2.X(fs / 2) - c2.X(0), h2);
      c2.vl(fs / 2, C.ok, [4, 3]); c2.label(fs / 2, 1.16, "f_s/2", C.ok, { a: "center", s: 10 });
      for (let m = 0; m * fs - f <= fmax; m++) for (const fl of [m * fs - f, m * fs + f]) {
        if (fl < 0 || fl > fmax || (m === 0 && fl < 0)) continue;
        const orig = m === 0 && Math.abs(fl - f) < 1e-9, X = c2.X(fl);
        seg(ctx, X, c2.Y(0), X, c2.Y(orig ? 1 : 0.75), orig ? C.sig : C.cm, orig ? 2.4 : 1.6);
        circle(ctx, X, c2.Y(orig ? 1 : 0.75), 3, null, orig ? C.sig : C.cm);
      }
      for (let m = 1; m * fs <= fmax; m++) c2.label(m * fs, 0.05, m === 1 ? "f_s" : m + "f_s", C.ink3, { a: "center", dy: -4, s: 9.5 });
      const ali = f > fs / 2;
      return { ny: fmt(fs / 2, 2) + " Hz", fa: fmt(fa, 2) + " Hz", st: ali ? `<span class="k-sig">aliased</span>` : `<span class="k-ok">no aliasing</span>` };
    },
  });

  reg("fir", {
    h: 380, hm: 360, anim: true,
    ctrls: [{ k: "M", l: "Taps M (moving average)", min: 1, max: 20, step: 1, v: 10, int: true, f: v => String(v) }],
    reads: [["z1", "First null f<sub>s</sub>/M"], ["g50", "Gain at 50 Hz", "k-sig"], ["gd", "Delay (M−1)/2"]],
    cap: "f_s = 500 Hz. Input: ECG + 50 Hz mains hum. M = 10 puts a null exactly at 50 Hz (and 100, 150 …): the hum vanishes, but the QRS is smoothed too.",
    draw(ctx, w, h, s, t) {
      const fs = 500, M = s.M;
      const Hm = f => { if (f === 0) return 1; const a = Math.PI * f / fs; return Math.abs(Math.sin(M * a) / (M * Math.sin(a))); };
      const [x, y, cw] = box(w, h), h1 = (h - 84) * 0.42, h2 = (h - 84) * 0.58;
      const c = chart(ctx, x, y, cw, h1, { x: [0, 250], y: [0, 1.1], yt: [0, 0.5, 1], xl: "f (Hz)" });
      c.vl(50, C.cm, [4, 3], 1.5); c.label(50, 1.05, "50 Hz", C.cm, { dx: 4, s: 10 });
      for (let k = 1; k * fs / M <= 250 && M > 1; k++) c.vl(k * fs / M, C.ok, [2, 3]);
      c.fn(Hm, C.sig, 2.2, { n: 800 });
      txt(ctx, "|H(f)|", x + 4, y - 8, { serif: true, i: true, s: 13 });
      const y2 = y + h1 + 46, Tw = 2.4, c2 = chart(ctx, x, y2, cw, h2, { x: [0, Tw], y: [-0.8, 1.5], yt: [], xlab: false });
      const xin = tt => V.ecg(tt) + 0.35 * Math.sin(2 * Math.PI * 50 * tt);
      const now = t, n0 = Math.floor((now - Tw) * fs), pin = [], pout = [];
      for (let n = n0; n <= n0 + Tw * fs; n++) { const tt = n / fs; let acc = 0; for (let k = 0; k < M; k++) acc += xin((n - k) / fs); pin.push([tt - (now - Tw), xin(tt)]); pout.push([tt - (now - Tw), acc / M + 0.0]); }
      c2.path(pin, C.cm, 1); c2.path(pout, C.sig, 1.9);
      txt(ctx, "in (slate) · out (red)", x + 4, y2 - 8, { serif: true, i: true, s: 12 });
      const g = Hm(50);
      return { z1: M > 1 ? fmt(fs / M, 1) + " Hz" : "none (M = 1)", g50: g < 1e-6 ? "−∞ dB (null)" : fmt(20 * Math.log10(g), 1) + " dB", gd: fmt((M - 1) / 2, 1) + " samples = " + fmt((M - 1) / 2 / fs * 1000, 1) + " ms" };
    },
  });

  /* ============ §4 Electronics ============ */
  reg("diode", {
    h: 320, hm: 290,
    segs: [{ k: "ax", l: "Current axis", o: [["lin", "Linear (mA)"], ["log", "Logarithmic"]], v: "lin" }],
    ctrls: [{ k: "Is", l: "Saturation I<sub>S</sub>", min: 1e-15, max: 1e-9, log: true, v: 1e-14, f: v => eng(v, "A", 2) },
      { k: "n", l: "Ideality n", min: 1, max: 2, step: 0.05, v: 1, f: v => fmt(v, 2) },
      { k: "T", l: "Temperature", min: 250, max: 400, step: 1, v: 300, f: v => v + " K" }],
    reads: [["vt", "V<sub>T</sub> = kT/q"], ["v1", "V at 1 mA", "k-sig"], ["dec", "ΔV per decade = nV<sub>T</sub> ln 10"]],
    cap: "Shockley: I = I_S (e^{V/nV_T} − 1). On the log axis the forward current is a straight line.",
    draw(ctx, w, h, s) {
      const VT = 8.617333e-5 * s.T, nV = s.n * VT, I = v => s.Is * (Math.exp(v / nV) - 1);
      const [x, y, cw, ch] = box(w, h, { l: 56 }), lg = s.ax === "log";
      const c = lg ? chart(ctx, x, y, cw, ch, { x: [0, 0.9], y: [1e-12, 1], logy: true, xl: "V (V)", fy: v => V.eng(v, "A", 1) })
        : chart(ctx, x, y, cw, ch, { x: [0, 0.9], y: [0, 20e-3], xl: "V (V)", fy: v => +(v * 1e3).toPrecision(3) + "" });
      const v1 = nV * Math.log(1e-3 / s.Is + 1);
      c.hl(1e-3, C.ok, [3, 4]); c.vl(v1, C.ok, [3, 4]);
      c.fn(I, C.sig, 2.2, { n: 600 });
      c.dot(v1, 1e-3, C.ok, 4, true);
      txt(ctx, lg ? "I (A)" : "I (mA)", x + 4, y - 8, { serif: true, i: true, s: 13 });
      return { vt: fmt(VT * 1000, 2) + " mV", v1: fmt(v1, 3) + " V", dec: fmt(nV * Math.LN10 * 1000, 1) + " mV" };
    },
  });

  reg("opamp", {
    h: 320, hm: 300,
    segs: [{ k: "cir", l: "Circuit", o: [["inv", "Inverting"], ["non", "Non-inverting"], ["fol", "Follower"], ["int", "Integrator"]], v: "inv" }],
    ctrls: [{ k: "R1", l: "R₁", min: 1e3, max: 1e5, log: true, v: 1e4, f: v => eng(v, "Ω") },
      { k: "Rf", l: "R<sub>f</sub>", min: 1e3, max: 1e6, log: true, v: 1e5, f: v => eng(v, "Ω"), when: s => s.cir === "inv" || s.cir === "non" },
      { k: "Vi", l: "Input amplitude", min: 0.05, max: 3, step: 0.05, v: 0.5, f: v => fmt(v, 2) + " V" }],
    reads: [["fm", "Formula"], ["g", "Gain", "k-ctl"], ["pk", "Output peak", "k-sig"], ["cl", "Rails ±12 V"]],
    cap: "1 kHz input (blue), output (red), supply rails dashed. Integrator: square-wave input, C = 10 nF.",
    draw(ctx, w, h, s) {
      const cir = s.cir, T = 1e-3, Cc = 10e-9, rail = 12;
      let g = 1, fm = "", vin, vout;
      if (cir === "int") {
        const RC = s.R1 * Cc, pk = s.Vi * (T / 4) / RC;
        vin = u => (u % T) < T / 2 ? s.Vi : -s.Vi;
        vout = u => { const ph = (u % T) / T; return ph < 0.5 ? pk - 4 * pk * ph : -pk + 4 * pk * (ph - 0.5); };
        fm = "v_o = −(1/RC)∫v_i dt"; g = 1 / RC;
      } else {
        g = cir === "inv" ? -s.Rf / s.R1 : cir === "non" ? 1 + s.Rf / s.R1 : 1;
        fm = cir === "inv" ? "−R_f / R₁" : cir === "non" ? "1 + R_f / R₁" : "1";
        vin = u => s.Vi * Math.sin(2 * Math.PI * u / T); vout = u => g * vin(u);
      }
      const clip = v => Math.max(-rail, Math.min(rail, v));
      const [x, y, cw, ch] = box(w, h);
      const c = chart(ctx, x, y, cw, ch, { x: [0, 3e-3], y: [-15, 15], yt: [-12, -6, 0, 6, 12], fx: v => +(v * 1e3).toPrecision(2) + "", xl: "t (ms)", zero: true });
      c.hl(rail, C.warn, [5, 4], 1.2); c.hl(-rail, C.warn, [5, 4], 1.2);
      c.fn(vin, C.ctl, 1.6, { n: 900 }); c.fn(u => clip(vout(u)), C.sig, 2.2, { n: 900 });
      txt(ctx, "v (V)", x + 4, y - 8, { serif: true, i: true, s: 13 });
      let mx = 0; for (let k = 0; k < 400; k++) mx = Math.max(mx, Math.abs(vout(k / 400 * T)));
      const sat = mx > rail;
      return { fm, g: cir === "int" ? eng(g, "s⁻¹") : fmt(g, 2), pk: fmt(Math.min(mx, rail), 2) + " V", cl: sat ? `<span class="k-sig">clipping</span>` : `<span class="k-ok">linear</span>` };
    },
  });

  reg("adc", {
    h: 340, hm: 320,
    ctrls: [{ k: "N", l: "Resolution N (bits)", min: 1, max: 8, step: 1, v: 3, int: true, f: v => v + " bits" }],
    reads: [["lv", "Levels 2<sup>N</sup>"], ["lsb", "1 LSB = V<sub>ref</sub>/2<sup>N</sup>", "k-ctl"], ["sq", "Ideal SQNR", "k-ok"], ["arch", "Flash comparators · SAR cycles"]],
    cap: "V_ref = 5 V. Top: input (slate) and quantised output (red). Bottom: quantisation error, inside ±½ LSB.",
    draw(ctx, w, h, s) {
      const N = s.N, L = 2 ** N, Vr = 5, q = Vr / L;
      const vin = u => 2.5 + 2.3 * Math.sin(2 * Math.PI * u), Q = v => Math.min(L - 1, Math.max(0, Math.floor(v / q + 0.5))) * q;
      const [x, y, cw] = box(w, h), h1 = (h - 80) * 0.64, h2 = (h - 80) * 0.36;
      const c = chart(ctx, x, y, cw, h1, { x: [0, 1], y: [0, 5], yt: [0, 1, 2, 3, 4, 5], xlab: false });
      if (N <= 5) for (let k = 0; k < L; k++) c.hl(k * q, C.rule, [1, 3]);
      c.fn(vin, C.cm, 1.4); c.fn(u => Q(vin(u)), C.sig, 2, { n: 1500 });
      txt(ctx, "v (V)", x + 4, y - 8, { serif: true, i: true, s: 13 });
      const y2 = y + h1 + 28, c2 = chart(ctx, x, y2, cw, h2, { x: [0, 1], y: [-q * 0.75, q * 0.75], yt: [-q / 2, 0, q / 2], fy: v => v === 0 ? "0" : (v > 0 ? "+½" : "−½"), xlab: false, zero: true });
      ctx.fillStyle = rgba(C.ok, 0.1); ctx.fillRect(x, c2.Y(q / 2), cw, c2.Y(-q / 2) - c2.Y(q / 2));
      c2.fn(u => Q(vin(u)) - vin(u), C.sig, 1.3, { n: 1500 });
      txt(ctx, "error (LSB)", x + 4, y2 - 8, { serif: true, i: true, s: 12 });
      return { lv: String(L), lsb: eng(q, "V"), sq: fmt(6.02 * N + 1.76, 2) + " dB", arch: `${L - 1} · ${N}` };
    },
  });

  reg("memmap", {
    h: 260, hm: 300,
    segs: [{ k: "sz", l: "Chip size", o: [[1024, "1 KB"], [2048, "2 KB"], [4096, "4 KB"], [8192, "8 KB"], [16384, "16 KB"]], v: 4096 }],
    ctrls: [{ k: "pos", l: "Base address", min: 0, max: 1, step: 0.001, v: 0.13, f: (v, s) => "0x" + (Math.round(v * (65536 / s.sz - 1)) * s.sz).toString(16).toUpperCase().padStart(4, "0") }],
    reads: [["rg", "Address range", "k-ctl"], ["on", "Lines on the chip"], ["dec", "Lines to the decoder", "k-sig"]],
    cap: "8085: a 16-bit address bus spans 64 KB (0000H–FFFFH). The chip's own pins take the low lines (blue); the decoder watches the high lines (red).",
    draw(ctx, w, h, s) {
      const sz = s.sz, k = Math.round(Math.log2(sz)), blk = Math.round(s.pos * (65536 / sz - 1)), base = blk * sz, end = base + sz - 1;
      const bw = Math.min(40, (w - 40) / 16), bx = (w - bw * 16) / 2, by = 30;
      txt(ctx, "Address bus", bx, by - 10, { c: C.ink3, s: 10.5 });
      for (let i = 15; i >= 0; i--) {
        const px = bx + (15 - i) * bw, chip = i < k, bit = (base >> i) & 1;
        ctx.fillStyle = chip ? rgba(C.ctl, 0.1) : rgba(C.sig, 0.1); ctx.fillRect(px + 1, by, bw - 2, 34);
        ctx.strokeStyle = chip ? C.ctl : C.sig; ctx.lineWidth = 1; ctx.strokeRect(px + 1.5, by + 0.5, bw - 3, 34);
        txt(ctx, "A" + i, px + bw / 2, by + 14, { a: "center", s: bw < 30 ? 8.5 : 10, c: chip ? C.ctl : C.sig });
        txt(ctx, chip ? "x" : String(bit), px + bw / 2, by + 29, { a: "center", s: 12, b: true, c: chip ? C.ctl : C.sig });
      }
      const my = by + 70, mw = w - 60, mx = 30;
      txt(ctx, "Memory map, 64 KB", mx, my - 8, { c: C.ink3, s: 10.5 });
      ctx.strokeStyle = C.ink3; ctx.strokeRect(mx + 0.5, my + 0.5, mw, 30);
      for (let q = 1; q < 16; q++) seg(ctx, mx + q * mw / 16, my, mx + q * mw / 16, my + 30, C.rule2, 1);
      const x0 = mx + base / 65536 * mw, x1 = mx + (end + 1) / 65536 * mw;
      ctx.fillStyle = rgba(C.ctl, 0.35); ctx.fillRect(x0, my + 1, Math.max(2, x1 - x0), 29);
      ctx.strokeStyle = C.ctl; ctx.lineWidth = 2; ctx.strokeRect(x0, my + 1, Math.max(2, x1 - x0), 29);
      const hx = v => "0x" + v.toString(16).toUpperCase().padStart(4, "0");
      txt(ctx, "0000H", mx, my + 46, { s: 10, c: C.ink3 }); txt(ctx, "FFFFH", mx + mw, my + 46, { s: 10, c: C.ink3, a: "right" });
      txt(ctx, hx(base) + " – " + hx(end), Math.min(Math.max(x0, mx + 60), mx + mw - 60), my + 66, { a: "center", s: 12, b: true, c: C.ctl });
      return { rg: hx(base).slice(2) + "H – " + hx(end).slice(2) + "H", on: `A${k - 1}–A0 (${k})`, dec: `A15–A${k} (${16 - k})` };
    },
  });

  /* ============ §5 Measurements and Control ============ */
  reg("target", {
    h: 330, hm: 300,
    ctrls: [{ k: "bias", l: "Systematic error (bias)", min: 0, max: 2, step: 0.05, v: 0.6, f: v => fmt(v, 2) },
      { k: "sd", l: "Random error σ", min: 0.1, max: 1.5, step: 0.05, v: 0.5, f: v => fmt(v, 2) },
      { k: "n", l: "Readings n", min: 1, max: 60, step: 1, v: 10, int: true, f: v => String(v) }],
    reads: [["acc", "Accuracy: mean offset", "k-sig"], ["prec", "Precision: sample σ"], ["se", "σ/√n (std. error)", "k-ctl"]],
    cap: "Tap the target to take a new set of readings. Centre = true value. ✕ = mean of the readings; blue ring = ±σ/√n around it. Averaging shrinks the ring, never the bias.",
    init: () => ({ seed: 7 }),
    pointer(s, x, y, type) { if (type === "down") { s.seed = (s.seed * 48271 + 11) % 2147483647; return true; } },
    cursor: "pointer",
    draw(ctx, w, h, s) {
      const cx = w / 2, cy = h / 2, R = Math.min(w, h) / 2 - 14, sc = R / 4;
      for (let k = 4; k >= 1; k--) circle(ctx, cx, cy, k * sc, C.rule, k % 2 ? rgba(C.accent, 0.04) : null, 1);
      seg(ctx, cx - R, cy, cx + R, cy, C.rule2, 1); seg(ctx, cx, cy - R, cx, cy + R, C.rule2, 1);
      circle(ctx, cx, cy, 4, null, C.ok);
      const r = V.rng(s.seed), pts = [];
      for (let i = 0; i < s.n; i++) pts.push([s.bias + s.sd * V.gauss(r), s.sd * V.gauss(r)]);
      const mx = pts.reduce((a, p) => a + p[0], 0) / s.n, my = pts.reduce((a, p) => a + p[1], 0) / s.n;
      pts.forEach(([px, py]) => circle(ctx, cx + px * sc, cy - py * sc, 3.2, C.paper, C.sig, 0.8));
      const se = s.sd / Math.sqrt(s.n);
      circle(ctx, cx + mx * sc, cy - my * sc, se * sc, C.ctl, rgba(C.ctl, 0.08), 1.6);
      ctx.save(); ctx.strokeStyle = C.ink; ctx.lineWidth = 2.2; const X = cx + mx * sc, Y = cy - my * sc;
      ctx.beginPath(); ctx.moveTo(X - 7, Y - 7); ctx.lineTo(X + 7, Y + 7); ctx.moveTo(X + 7, Y - 7); ctx.lineTo(X - 7, Y + 7); ctx.stroke(); ctx.restore();
      const sx = s.n > 1 ? Math.sqrt(pts.reduce((a, p) => a + (p[0] - mx) ** 2, 0) / (s.n - 1)) : NaN;
      return { acc: fmt(Math.hypot(mx, my), 2), prec: isNaN(sx) ? "needs n ≥ 2" : fmt(sx, 2), se: fmt(se, 3) };
    },
  });

  reg("meters", {
    h: 360, hm: 380,
    segs: [{ k: "wf", l: "Current waveform", o: [["dc", "dc"], ["sin", "Sine"], ["fw", "Full-wave"], ["hw", "Half-wave"], ["sq", "Square ±"]], v: "sin" }],
    ctrls: [{ k: "Ip", l: "Peak current", min: 1, max: 10, step: 0.5, v: 5, f: v => fmt(v, 1) + " A" },
      { k: "phi", l: "Lag of i behind v (wattmeter)", min: 0, max: 90, step: 1, v: 30, f: v => v + "°" }],
    reads: [["pm", "PMMC (average)", "k-ctl"], ["mi", "Moving iron (rms)", "k-sig"], ["wm", "Dynamometer wattmeter"], ["ff", "Form factor rms/avg|i|"]],
    cap: "The wattmeter's voltage coil sees 230 V rms (sine). Each meter is computed by averaging over one cycle: PMMC ∝ ⟨i⟩, MI ∝ ⟨i²⟩, dynamometer ∝ ⟨v·i⟩.",
    draw(ctx, w, h, s) {
      const wf = s.wf, Ip = s.Ip, phi = s.phi * deg;
      const shape = th => { const sn = Math.sin(th); return wf === "dc" ? 1 : wf === "sin" ? sn : wf === "fw" ? Math.abs(sn) : wf === "hw" ? Math.max(0, sn) : (sn >= 0 ? 1 : -1); };
      const N = 2000; let avg = 0, ms = 0, aa = 0, p = 0;
      for (let k = 0; k < N; k++) { const th = 2 * Math.PI * k / N, i = Ip * shape(th - phi), i0 = Ip * shape(th);
        avg += i0; ms += i0 * i0; aa += Math.abs(i0); p += 230 * Math.SQRT2 * Math.sin(th) * i; }
      avg /= N; ms /= N; aa /= N; p /= N; const rms = Math.sqrt(ms);
      const [x, y, cw] = box(w, h, { l: 44 }), h1 = h * 0.36;
      const c = chart(ctx, x, y, cw, h1, { x: [0, 2], y: [-11, 11], yt: [-10, -5, 0, 5, 10], fx: v => v + "T", xlab: true, zero: true });
      c.fn(u => Ip * shape(2 * Math.PI * u), C.sig, 2, { n: 800 });
      c.hl(avg, C.ctl, [5, 3], 1.5); c.hl(rms, C.sig, [2, 3], 1.2);
      txt(ctx, "i (A)", x + 4, y - 8, { serif: true, i: true, s: 13 });
      const dy = y + h1 + 46, dr = Math.min((w - 40) / 6 - 6, h - dy - 30);
      const dial = (cx, val, max, lab, col, centre) => {
        const cy = dy + dr; ctx.save(); ctx.strokeStyle = C.ink3; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(cx, cy, dr, Math.PI, 2 * Math.PI); ctx.stroke(); ctx.restore();
        for (let k = 0; k <= 10; k++) { const a = Math.PI + k / 10 * Math.PI; seg(ctx, cx + Math.cos(a) * dr, cy + Math.sin(a) * dr, cx + Math.cos(a) * (dr - (k % 5 ? 5 : 9)), cy + Math.sin(a) * (dr - (k % 5 ? 5 : 9)), C.ink3, 1); }
        const fr = centre ? 0.5 + 0.5 * Math.max(-1, Math.min(1, val / max)) : Math.max(0, Math.min(1, val / max)), a = Math.PI + fr * Math.PI;
        arrow(ctx, cx, cy, cx + Math.cos(a) * (dr - 6), cy + Math.sin(a) * (dr - 6), col, 2, 7); circle(ctx, cx, cy, 3.5, null, C.ink);
        txt(ctx, lab, cx, cy + 16, { a: "center", s: 10.5, c: C.ink2 });
      };
      const third = w / 3;
      dial(third * 0.5, avg, Ip * 1.05, "PMMC", C.ctl); dial(third * 1.5, rms, Ip * 1.05, "Moving iron", C.sig); dial(third * 2.5, p, 230 * Ip, "Wattmeter (±)", C.ink, true);
      return { pm: fmt(avg, 2) + " A", mi: fmt(rms, 2) + " A", wm: fmt(p, 0) + " W", ff: aa > 1e-9 ? fmt(rms / aa, 3) : "—" };
    },
  });

  reg("bridge", {
    h: 330, hm: 320,
    segs: [{ k: "ratio", l: "Ratio arms P/Q", o: [[0.1, "P/Q = 0.1"], [1, "P/Q = 1"], [10, "P/Q = 10"]], v: 1 }],
    ctrls: [{ k: "S", l: "Standard arm S", min: 10, max: 1e4, log: true, step: 0.0005, v: 220, f: v => eng(v, "Ω") }],
    reads: [["vo", "Detector voltage", "k-sig"], ["est", "S · P/Q"], ["st", "Status"]],
    cap: "Supply 5 V. P and Q are the ratio arms, S the calibrated standard, R the unknown. Balance (no detector current) when R = S·P/Q.",
    draw(ctx, w, h, s) {
      const Rx = 470, Vs = 5, Q = 1000, P = Q * s.ratio, S = s.S;
      const vA = Vs * Rx / (P + Rx), vB = Vs * S / (Q + S), vo = vA - vB, bal = Math.abs(S * P / Q - Rx) / Rx < 0.003;
      const cx = w * 0.42, cy = h / 2, r = Math.min(w * 0.32, h / 2 - 34);
      const T = [cx, cy - r], B = [cx, cy + r], Lp = [cx - r, cy], Rp = [cx + r, cy];
      const resistor = (a, b, lab, col) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, ang = Math.atan2(b[1] - a[1], b[0] - a[0]), L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        ctx.save(); ctx.translate(mx, my); ctx.rotate(ang); ctx.strokeStyle = col; ctx.lineWidth = 1.7; ctx.beginPath(); ctx.moveTo(-L / 2, 0); ctx.lineTo(-20, 0);
        for (let i = 0; i < 6; i++) ctx.lineTo(-20 + (i + 0.5) * 40 / 6, i % 2 ? 6 : -6); ctx.lineTo(20, 0); ctx.lineTo(L / 2, 0); ctx.stroke(); ctx.restore();
        txt(ctx, lab, mx + (mx < cx ? -14 : 14), my + (my < cy ? -10 : 18), { a: mx < cx ? "right" : "left", serif: true, i: true, s: 14, c: col }); };
      resistor(T, Lp, "P", C.ink); resistor(T, Rp, "Q", C.ink); resistor(Lp, B, bal ? "R = 470 Ω" : "R = ?", bal ? C.ok : C.sig); resistor(Rp, B, "S", C.ctl);
      seg(ctx, T[0], T[1], T[0], T[1] - 18, C.ink, 1.5); seg(ctx, B[0], B[1], B[0], B[1] + 18, C.ink, 1.5);
      txt(ctx, "+5 V", T[0] + 8, T[1] - 8, { s: 11 }); txt(ctx, "0 V", B[0] + 8, B[1] + 16, { s: 11 });
      seg(ctx, Lp[0], Lp[1], cx - 26, cy, C.ink, 1.3); seg(ctx, cx + 26, cy, Rp[0], Rp[1], C.ink, 1.3);
      circle(ctx, cx, cy, 24, C.ink, C.paper, 1.5);
      const defl = Math.tanh(vo / 0.05) * 0.95, a = -Math.PI / 2 + defl * Math.PI / 3;
      arrow(ctx, cx, cy + 12, cx + Math.cos(a) * 20, cy + 12 + Math.sin(a) * 20, bal ? C.ok : C.sig, 1.8, 6);
      txt(ctx, "G", cx, cy - 8, { a: "center", s: 10, c: C.ink3 });
      [T, B, Lp, Rp].forEach(([px, py]) => circle(ctx, px, py, 3, null, C.ink));
      const gx = w * 0.8, gh = h - 80, gy = 40, gc = gy + gh / 2;
      seg(ctx, gx, gy, gx, gy + gh, C.ink3, 1); seg(ctx, gx - 8, gc, gx + 8, gc, C.ink3, 1);
      txt(ctx, "V_out", gx, gy - 12, { a: "center", serif: true, i: true, s: 12 });
      const yy = gc - Math.tanh(vo / 0.5) * gh / 2;
      ctx.fillStyle = bal ? C.ok : C.sig; ctx.fillRect(gx - 6, Math.min(gc, yy), 12, Math.abs(yy - gc) || 2);
      return { vo: eng(vo, "V"), est: eng(S * P / Q, "Ω"), st: bal ? `<span class="k-ok">balanced: R = 470 Ω</span>` : vo > 0 ? "raise S" : "lower S" };
    },
  });

  reg("feedback", {
    h: 330, hm: 300,
    ctrls: [{ k: "K", l: "Loop gain K", min: 0.2, max: 50, log: true, v: 2, f: v => fmt(v, 2) }],
    reads: [["ess", "e<sub>ss</sub> = 1/(1 + K)", "k-sig"], ["fin", "Final value K/(1 + K)", "k-ok"], ["os", "Overshoot"], ["tr", "Rise (10–90 %)"]],
    cap: "Unity feedback around G(s) = K / [(s + 1)(0.1s + 1)], unit-step input (slate). More gain: faster and smaller error, but more overshoot.",
    draw(ctx, w, h, s) {
      const K = s.K, dt = 0.002, Tend = 4, pts = [];
      let yv = 0, dy = 0;
      const f = (y, d) => (K * 1 - (1 + K) * y - 1.1 * d) / 0.1;
      for (let t = 0; t <= Tend + 1e-9; t += dt) {
        pts.push([t, yv]);
        const k1y = dy, k1d = f(yv, dy), k2y = dy + dt / 2 * k1d, k2d = f(yv + dt / 2 * k1y, dy + dt / 2 * k1d);
        const k3y = dy + dt / 2 * k2d, k3d = f(yv + dt / 2 * k2y, dy + dt / 2 * k2d), k4y = dy + dt * k3d, k4d = f(yv + dt * k3y, dy + dt * k3d);
        yv += dt / 6 * (k1y + 2 * k2y + 2 * k3y + k4y); dy += dt / 6 * (k1d + 2 * k2d + 2 * k3d + k4d);
      }
      const fin = K / (1 + K), peak = Math.max(...pts.map(p => p[1]));
      const t10 = (pts.find(p => p[1] >= 0.1 * fin) || [NaN])[0], t90 = (pts.find(p => p[1] >= 0.9 * fin) || [NaN])[0];
      const bx = 14, by = 12, bw = Math.min(w - 28, 420);
      const [x, y, cw, ch] = box(w, h, { t: 70 });
      // block diagram
      const yy = by + 22, cxs = bx + 60;
      txt(ctx, "R(s)", bx, yy + 4, { serif: true, i: true, s: 13 }); arrow(ctx, bx + 30, yy, cxs - 10, yy, C.ink, 1.3, 6);
      circle(ctx, cxs, yy, 10, C.ink, C.paper, 1.3); txt(ctx, "Σ", cxs, yy + 4, { a: "center", s: 11 });
      arrow(ctx, cxs + 10, yy, cxs + 60, yy, C.ink, 1.3, 6);
      ctx.strokeStyle = C.ctl; ctx.lineWidth = 1.5; ctx.strokeRect(cxs + 60, yy - 14, 150, 28);
      txt(ctx, "K / (s+1)(0.1s+1)", cxs + 135, yy + 4, { a: "center", s: 11, c: C.ctl });
      arrow(ctx, cxs + 210, yy, Math.min(bx + bw, w - 20), yy, C.ink, 1.3, 6); txt(ctx, "Y(s)", Math.min(bx + bw, w - 20) - 30, yy - 8, { serif: true, i: true, s: 13 });
      ctx.strokeStyle = C.ink3; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(cxs + 240, yy); ctx.lineTo(cxs + 240, yy + 26); ctx.lineTo(cxs, yy + 26); ctx.stroke();
      arrow(ctx, cxs, yy + 26, cxs, yy + 11, C.ink3, 1.2, 6); txt(ctx, "−", cxs - 14, yy + 22, { s: 12 });
      const c = chart(ctx, x, y, cw, ch, { x: [0, Tend], y: [0, 1.6], yt: [0, 0.5, 1, 1.5], xl: "t (s)" });
      c.hl(1, C.cm, [6, 4], 1.4); c.hl(fin, C.ok, [2, 3], 1.2);
      c.path(pts, C.sig, 2.2);
      seg(ctx, c.X(Tend) - 10, c.Y(1), c.X(Tend) - 10, c.Y(fin), C.sig, 1.4); txt(ctx, "e_ss", c.X(Tend) - 14, (c.Y(1) + c.Y(fin)) / 2 + 4, { a: "right", c: C.sig, s: 11 });
      return { ess: fmt(1 / (1 + K), 3), fin: fmt(fin, 3), os: peak > fin * 1.0005 ? fmt((peak / fin - 1) * 100, 1) + " %" : "none", tr: isFinite(t90 - t10) ? fmt(t90 - t10, 3) + " s" : "—" };
    },
  });
})();
