/* GATE BM Quest: figure engine.
   A widget declares controls, readouts and a draw() function; the engine builds the
   figure box, wires the controls, and redraws (every frame if animated, else on change).
   Colour grammar: --sig wanted signal · --cm rejected / reference · --ctl what you set · --ok correct. */
(function () {
  const root = document.documentElement;
  const SERIF = "'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif";
  const MONO = "'Cascadia Mono',Consolas,ui-monospace,monospace";
  const C = {};
  function colors() {
    const cs = getComputedStyle(root);
    ["sig", "cm", "ctl", "ok", "warn", "ink", "ink2", "ink3", "rule", "rule2", "accent", "paper", "paper2", "accent-soft", "grid"]
      .forEach(k => { C[k.replace("-s", "S")] = cs.getPropertyValue("--" + k).trim(); });
    return C;
  }

  /* ---------- formatting ---------- */
  const fmt = (x, d = 2) => {
    if (!isFinite(x)) return x > 0 ? "∞" : x < 0 ? "−∞" : "—";
    const s = Number(x).toLocaleString("en-IN", { maximumFractionDigits: d, minimumFractionDigits: 0 });
    return s.replace("-", "−");
  };
  function eng(v, unit = "", d = 3) {
    const a = Math.abs(v);
    if (!isFinite(v)) return "∞ " + unit;
    if (a === 0) return "0 " + unit;
    const P = [[1e9, "G"], [1e6, "M"], [1e3, "k"], [1, ""], [1e-3, "m"], [1e-6, "µ"], [1e-9, "n"], [1e-12, "p"]];
    for (const [m, p] of P) if (a >= m * 0.9995) return (+(v / m).toPrecision(d)).toString().replace("-", "−") + " " + p + unit;
    return (+(v / 1e-15).toPrecision(d)) + " f" + unit;
  }
  function tickLabel(v) {
    const a = Math.abs(v);
    if (a === 0) return "0";
    if (a >= 1e6) return +(v / 1e6).toPrecision(3) + "M";
    if (a >= 1e4) return +(v / 1e3).toPrecision(3) + "k";
    if (a < 1e-3) return v.toExponential(0).replace("e-", "e−");
    return (+v.toPrecision(4)).toString().replace("-", "−");
  }

  /* ---------- drawing primitives ---------- */
  function fit(cv) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = cv.getBoundingClientRect();
    const w = Math.max(10, Math.round(r.width)), h = Math.max(10, Math.round(r.height));
    if (cv.width !== w * dpr || cv.height !== h * dpr) { cv.width = w * dpr; cv.height = h * dpr; }
    const ctx = cv.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }
  function txt(ctx, s, x, y, o = {}) {
    ctx.save();
    ctx.fillStyle = o.c || C.ink2;
    ctx.font = (o.i ? "italic " : "") + (o.b ? "600 " : "") + (o.s || 11) + "px " + (o.serif ? SERIF : MONO);
    ctx.textAlign = o.a || "left"; ctx.textBaseline = o.bl || "alphabetic";
    if (o.bg) { const m = ctx.measureText(s), pw = m.width + 8, ph = (o.s || 11) + 6;
      const bx = o.a === "center" ? x - pw / 2 : o.a === "right" ? x - pw + 4 : x - 4;
      ctx.fillStyle = o.bg; ctx.fillRect(bx, y - ph + 4, pw, ph); ctx.fillStyle = o.c || C.ink2; }
    ctx.fillText(s, x, y); ctx.restore();
  }
  function seg(ctx, x0, y0, x1, y1, col, lw = 1, dash) {
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; if (dash) ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.restore();
  }
  function arrow(ctx, x0, y0, x1, y1, col, lw = 1.6, hd = 8) {
    const L = Math.hypot(x1 - x0, y1 - y0); if (L < 1) return;
    const a = Math.atan2(y1 - y0, x1 - x0), k = Math.min(hd, L * 0.6);
    ctx.save(); ctx.strokeStyle = ctx.fillStyle = col; ctx.lineWidth = lw; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 - Math.cos(a) * k * 0.7, y1 - Math.sin(a) * k * 0.7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x1, y1);
    ctx.lineTo(x1 - k * Math.cos(a - 0.42), y1 - k * Math.sin(a - 0.42));
    ctx.lineTo(x1 - k * Math.cos(a + 0.42), y1 - k * Math.sin(a + 0.42)); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  function circle(ctx, x, y, r, stroke, fill, lw = 1.2, dash) {
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; if (dash) ctx.setLineDash(dash); ctx.stroke(); }
    ctx.restore();
  }
  function rgba(hex, a) {
    if (!hex) return `rgba(0,0,0,${a})`;
    if (hex.startsWith("rgb")) return hex.replace(/rgba?\(([^)]+)\)/, (m, s) => `rgba(${s.split(",").slice(0, 3).join(",")},${a})`);
    const h = hex.replace("#", ""), n = parseInt(h.length === 3 ? h.split("").map(c => c + c).join("") : h, 16);
    return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`;
  }
  function nice(a, b, n = 5) {
    if (a > b) [a, b] = [b, a];
    const span = b - a || 1, step0 = span / n, mag = 10 ** Math.floor(Math.log10(step0)), r = step0 / mag;
    const step = (r < 1.5 ? 1 : r < 3 ? 2 : r < 7 ? 5 : 10) * mag, out = [];
    for (let v = Math.ceil(a / step - 1e-9) * step; v <= b + step * 1e-6; v += step) out.push(+v.toPrecision(12));
    return out;
  }
  function decades(r) {
    const out = []; let lo = Math.min(r[0], r[1]), hi = Math.max(r[0], r[1]);
    for (let e = Math.ceil(Math.log10(lo) - 1e-9); e <= Math.log10(hi) + 1e-9; e++) out.push(10 ** e);
    return out;
  }

  /* chart(ctx, x, y, w, h, opts) → mapping + drawing helpers clipped to the plot box */
  function chart(ctx, x, y, w, h, o) {
    const L = Math.log10, fx = o.logx ? L : v => v, fy = o.logy ? L : v => v;
    const ax = fx(o.x[0]), bx = fx(o.x[1]), ay = fy(o.y[0]), by = fy(o.y[1]);
    const X = v => x + (fx(v) - ax) / (bx - ax) * w;
    const Y = v => y + h - (fy(v) - ay) / (by - ay) * h;
    const iX = px => { const u = ax + (px - x) / w * (bx - ax); return o.logx ? 10 ** u : u; };
    if (o.axes !== false) {
      ctx.save(); ctx.lineWidth = 1;
      const xt = o.xt || (o.logx ? decades(o.x) : nice(o.x[0], o.x[1], o.nx || 6));
      const yt = o.yt || (o.logy ? decades(o.y) : nice(o.y[0], o.y[1], o.ny || 4));
      ctx.strokeStyle = C.rule2;
      if (o.grid !== false) {
        xt.forEach(v => { const p = Math.round(X(v)) + 0.5; ctx.beginPath(); ctx.moveTo(p, y); ctx.lineTo(p, y + h); ctx.stroke(); });
        yt.forEach(v => { const p = Math.round(Y(v)) + 0.5; ctx.beginPath(); ctx.moveTo(x, p); ctx.lineTo(x + w, p); ctx.stroke(); });
      }
      ctx.strokeStyle = C.ink3;
      ctx.beginPath(); ctx.moveTo(x + 0.5, y); ctx.lineTo(x + 0.5, y + h + 0.5); ctx.lineTo(x + w, y + h + 0.5); ctx.stroke();
      if (o.zero && o.y[0] < 0 && o.y[1] > 0) seg(ctx, x, Math.round(Y(0)) + 0.5, x + w, Math.round(Y(0)) + 0.5, C.ink3, 1);
      ctx.fillStyle = C.ink3; ctx.font = "10.5px " + MONO;
      if (o.xlab !== false) { ctx.textAlign = "center"; ctx.textBaseline = "top";
        xt.forEach(v => ctx.fillText((o.fx || tickLabel)(v), X(v), y + h + 5)); }
      if (o.ylab !== false) { ctx.textAlign = "right"; ctx.textBaseline = "middle";
        yt.forEach(v => ctx.fillText((o.fy || tickLabel)(v), x - 6, Y(v))); }
      ctx.restore();
      if (o.xl) txt(ctx, o.xl, x + w, y + h + 30, { a: "right", serif: true, i: true, s: 13, c: C.ink2 });
      if (o.yl) txt(ctx, o.yl, x + 2, y - 7, { serif: true, i: true, s: 13, c: C.ink2 });
    }
    const clip = f => { ctx.save(); ctx.beginPath(); ctx.rect(x - 1, y - 2, w + 2, h + 4); ctx.clip(); f(); ctx.restore(); };
    const api = {
      X, Y, iX, x, y, w, h,
      fn(f, col, lw = 1.7, op = {}) {
        const a = op.from != null ? op.from : Math.min(o.x[0], o.x[1]), b = op.to != null ? op.to : Math.max(o.x[0], o.x[1]);
        const n = op.n || Math.max(80, Math.round(w * 1.2));
        clip(() => { ctx.strokeStyle = col; ctx.lineWidth = lw; if (op.dash) ctx.setLineDash(op.dash); if (op.alpha) ctx.globalAlpha = op.alpha;
          ctx.beginPath(); let pen = false;
          for (let k = 0; k <= n; k++) {
            const u = o.logx && !op.lin ? 10 ** (L(a) + (L(b) - L(a)) * k / n) : a + (b - a) * k / n, v = f(u);
            if (!isFinite(v) || (o.logy && v <= 0)) { pen = false; continue; }
            const py = Math.max(y - 40, Math.min(y + h + 40, Y(v)));
            pen ? ctx.lineTo(X(u), py) : ctx.moveTo(X(u), py); pen = true;
          }
          ctx.stroke(); });
      },
      path(pts, col, lw = 1.7, op = {}) {
        clip(() => { ctx.strokeStyle = col; ctx.lineWidth = lw; if (op.dash) ctx.setLineDash(op.dash); if (op.alpha) ctx.globalAlpha = op.alpha;
          ctx.beginPath(); pts.forEach(([u, v], i) => i ? ctx.lineTo(X(u), Y(v)) : ctx.moveTo(X(u), Y(v)));
          if (op.close) ctx.closePath();
          if (op.fill) { ctx.fillStyle = op.fill; ctx.fill(); }
          if (col) ctx.stroke(); });
      },
      area(f, a, b, col, base = 0) {
        clip(() => { ctx.fillStyle = col; ctx.beginPath(); const n = 160;
          ctx.moveTo(X(a), Y(base));
          for (let k = 0; k <= n; k++) { const u = a + (b - a) * k / n; ctx.lineTo(X(u), Y(f(u))); }
          ctx.lineTo(X(b), Y(base)); ctx.closePath(); ctx.fill(); });
      },
      dot(u, v, col, r = 3.5, ring) { circle(ctx, X(u), Y(v), r, ring ? col : null, ring ? C.paper : col, 1.5); },
      vl(u, col, dash = [4, 4], lw = 1) { if (u < Math.min(o.x[0], o.x[1]) || u > Math.max(o.x[0], o.x[1])) return; seg(ctx, X(u), y, X(u), y + h, col, lw, dash); },
      hl(v, col, dash = [4, 4], lw = 1) { if (v < Math.min(o.y[0], o.y[1]) || v > Math.max(o.y[0], o.y[1])) return; seg(ctx, x, Y(v), x + w, Y(v), col, lw, dash); },
      label(u, v, s, col, op = {}) { txt(ctx, s, X(u) + (op.dx || 0), Y(v) + (op.dy || 0), Object.assign({ c: col, s: 11 }, op)); },
      clip,
    };
    return api;
  }

  /* ---------- the synthetic ECG used across the site (teaching waveform, not a recording) ---------- */
  const BEAT = 60 / 72;
  const WAVES = [[0.18, 0.12, 0.028], [0.355, -0.10, 0.010], [0.38, 1.05, 0.012], [0.405, -0.24, 0.011], [0.64, 0.30, 0.048]];
  function ecg(t, T = BEAT) {
    const ph = ((t % T) + T) % T / T; let v = 0;
    for (const [c, a, w] of WAVES) for (const d of [ph - c, ph - c - 1, ph - c + 1]) v += a * Math.exp(-(d * d) / (2 * w * w));
    return v;
  }
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function gauss(r) { const u = Math.max(1e-12, r()), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function erf(x) { // Abramowitz & Stegun 7.1.26, |error| < 1.5e-7
    const s = Math.sign(x); x = Math.abs(x);
    const t = 1 / (1 + 0.3275911 * x);
    const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return s * y;
  }
  const Phi = z => 0.5 * (1 + erf(z / Math.SQRT2));

  /* ---------- registry + mounting ---------- */
  const REG = {}, live = new Set();
  function reg(name, def) { REG[name] = def; }

  function ctrlHTML(c, s) {
    const v = s[c.k];
    if (c.opts) return `<div class="ctrl" data-k="${c.k}"><label>${c.l}</label><select data-k="${c.k}">${c.opts.map(([val, lab]) =>
      `<option value="${val}"${String(val) === String(v) ? " selected" : ""}>${lab}</option>`).join("")}</select><output></output></div>`;
    const sv = c.log ? Math.log10(v) : v;
    const mn = c.log ? Math.log10(c.min) : c.min, mx = c.log ? Math.log10(c.max) : c.max;
    const st = c.step || (c.log ? 0.001 : (c.max - c.min) / 200);
    return `<div class="ctrl" data-k="${c.k}"><label for="c-${c.k}">${c.l}</label><input type="range" data-k="${c.k}" min="${mn}" max="${mx}" step="${st}" value="${sv}" aria-label="${c.l.replace(/<[^>]+>/g, "")}"><output></output></div>`;
  }

  function mount(host, viz, opts = {}) {
    const def = REG[viz.w];
    if (!def) { host.innerHTML = ""; return null; }
    colors();
    const s = Object.assign({ viz }, def.init ? def.init(viz) : {});
    (def.ctrls || []).forEach(c => { if (s[c.k] === undefined) s[c.k] = c.v; });
    (def.segs || []).forEach(g => { if (s[g.k] === undefined) s[g.k] = g.v; });
    const small = host.getBoundingClientRect().width < 520;
    const H = typeof def.h === "function" ? def.h(small) : (small && def.hm ? def.hm : def.h || 300);
    const segHTML = (def.segs || []).map(g => `<div class="segbar"><span class="eyebrow">${g.l}</span><div class="seg" data-k="${g.k}">${g.o.map(([v, lab]) =>
      `<button data-v="${v}" aria-pressed="${String(v) === String(s[g.k])}">${lab}</button>`).join("")}</div></div>`).join("");
    const body = def.html ? def.html(s) : `<canvas class="vcv" style="height:${H}px"></canvas>`;
    const ctrls = (def.ctrls || []).length ? `<div class="ctrls">${def.ctrls.map(c => ctrlHTML(c, s)).join("")}</div>` : "";
    const reads = (def.reads || []).length ? `<div class="reads">${def.reads.map(([k, lab, cls]) =>
      `<div class="rd"><div class="k">${lab}</div><div class="v ${cls || ""}" data-r="${k}">—</div></div>`).join("")}</div>` : "";
    host.innerHTML = `<div class="figbox${def.plain ? "" : " gridpaper"}">${segHTML}<div class="lockable${opts.lock ? " locked" : ""}">${body}${ctrls}</div>${reads}${def.cap ? `<div class="figcap"><span>${def.cap}</span></div>` : ""}</div>`;
    const inst = { host, def, s, dirty: true, visible: true, cv: host.querySelector("canvas.vcv"), readEls: {}, t0: performance.now() };
    host.querySelectorAll("[data-r]").forEach(e => { inst.readEls[e.dataset.r] = e; });
    const outs = () => (def.ctrls || []).forEach(c => {
      const box = host.querySelector(`.ctrl[data-k="${c.k}"]`); if (!box) return;
      box.querySelector("output").textContent = c.f ? c.f(s[c.k], s) : fmt(s[c.k], 2);
      box.style.display = c.when && !c.when(s) ? "none" : "";
    });
    host.querySelectorAll(".ctrl input, .ctrl select").forEach(el => {
      const c = def.ctrls.find(x => x.k === el.dataset.k);
      el.addEventListener("input", () => {
        let v = el.tagName === "SELECT" ? el.value : +el.value;
        if (el.tagName === "SELECT") { if (!isNaN(+v) && v !== "") v = +v; }
        else if (c.log) v = +(10 ** v).toPrecision(c.prec || 3);
        else if (c.int) v = Math.round(v);
        s[c.k] = v; if (def.change) def.change(s, c.k); outs(); inst.dirty = true;
      });
    });
    host.querySelectorAll(".seg[data-k]").forEach(sg => sg.querySelectorAll("button").forEach(b => b.addEventListener("click", () => {
      const g = def.segs.find(x => x.k === sg.dataset.k);
      const raw = b.dataset.v; s[g.k] = isNaN(+raw) ? raw : +raw;
      sg.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      if (def.change) def.change(s, g.k); outs(); inst.dirty = true;
    })));
    if (inst.cv && def.pointer) {
      const cv = inst.cv;
      const ev = type => e => { const r = cv.getBoundingClientRect();
        if (def.pointer(s, e.clientX - r.left, e.clientY - r.top, type, r.width, r.height)) inst.dirty = true; };
      cv.addEventListener("pointermove", ev("move")); cv.addEventListener("pointerdown", ev("down")); cv.addEventListener("pointerleave", ev("leave"));
      cv.style.cursor = def.cursor || "crosshair"; cv.style.touchAction = def.touch || "pan-y";
    }
    outs();
    if (def.mount) def.mount(host, s, inst);
    inst.unlock = () => { const l = host.querySelector(".lockable"); if (l) l.classList.remove("locked"); s.unlocked = true; inst.dirty = true; };
    inst.set = (k, v) => { s[k] = v; inst.dirty = true; };
    if ("IntersectionObserver" in window) new IntersectionObserver(es => { inst.visible = es[0].isIntersecting; }).observe(host);
    live.add(inst);
    return inst;
  }

  function frame(now) {
    requestAnimationFrame(frame);
    for (const inst of live) {
      if (!inst.host.isConnected) { live.delete(inst); continue; }
      if (!inst.visible || !(inst.def.anim || inst.dirty)) continue;
      inst.dirty = false;
      const t = Math.max(0, (now - inst.t0) / 1000);
      let r;
      try {
        if (inst.cv) { const { ctx, w, h } = fit(inst.cv); ctx.clearRect(0, 0, w, h); r = inst.def.draw(ctx, w, h, inst.s, t, inst); }
        else if (inst.def.draw) r = inst.def.draw(null, 0, 0, inst.s, t, inst);
      } catch (e) { console.error("viz " + inst.s.viz.w, e); live.delete(inst); continue; }
      if (r) for (const k in r) { const el = inst.readEls[k]; if (el && el.innerHTML !== String(r[k])) el.innerHTML = r[k]; }
    }
  }
  requestAnimationFrame(frame);
  let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => live.forEach(i => { i.dirty = true; }), 80); });

  window.VIZ = { reg, mount, has: n => !!REG[n], C, colors, fmt, eng, txt, seg, arrow, circle, rgba, chart, nice, ecg, BEAT, rng, gauss, erf, Phi, SERIF, MONO, fit };
})();
