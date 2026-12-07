/* Figures for §6–§10: bioinstrumentation, physiology, imaging, biomechanics, biomaterials. */
(function () {
  const V = window.VIZ, { reg, C, fmt, eng, txt, seg, arrow, circle, rgba, chart } = V;
  const box = (w, h, m = {}) => [m.l ?? 50, m.t ?? 24, w - (m.l ?? 50) - (m.r ?? 16), h - (m.t ?? 24) - (m.b ?? 36)];
  const deg = Math.PI / 180;
  const pick = (s, key, list) => list.find(o => o.id === s[key]) || list[0];

  /* ============ §6 Sensors and Bioinstrumentation ============ */
  const LEADS = [["I", 0, 1], ["II", 60, 1], ["III", 120, 1], ["aVR", -150, 0.866], ["aVL", -30, 0.866], ["aVF", 90, 0.866]];
  reg("einthoven", {
    h: 380, hm: 560, anim: true,
    ctrls: [{ k: "ax", l: "Mean QRS axis", min: -180, max: 180, step: 1, v: 60, f: v => (v > 0 ? "+" : "") + v + "°" }],
    reads: [["I", "Lead I"], ["II", "Lead II"], ["III", "Lead III"], ["sum", "I + III", "k-ok"], ["cls", "Axis"]],
    cap: "The heart vector (red, 1 mV) projects onto each lead's axis. Limb leads: I 0°, II +60°, III +120°; augmented: aVR −150°, aVL −30°, aVF +90° (each ×√3/2). Einthoven: II = I + III.",
    draw(ctx, w, h, s, t) {
      const narrow = w < 600, a = s.ax * deg;
      const R = narrow ? Math.min(w / 2 - 30, 150) : Math.min(h / 2 - 40, w * 0.22), cx = narrow ? w / 2 : R + 40, cy = narrow ? R + 36 : h / 2 + 8;
      const RA = [cx - R, cy - R * 0.58], LA = [cx + R, cy - R * 0.58], LL = [cx, cy + R * 0.95];
      ctx.save(); ctx.strokeStyle = C.sig; ctx.globalAlpha = 0.35; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(...RA); ctx.lineTo(...LA); ctx.lineTo(...LL); ctx.closePath(); ctx.stroke(); ctx.restore();
      [[RA, "RA"], [LA, "LA"], [LL, "LL"]].forEach(([p, l]) => { circle(ctx, p[0], p[1], 5, C.sig, C.paper, 1.6); txt(ctx, l, p[0], p[1] + (l === "LL" ? 20 : -10), { a: "center", s: 11, c: C.ink2 }); });
      LEADS.forEach(([n, ang]) => { const c = Math.cos(ang * deg), sn = Math.sin(ang * deg), L = R * 0.9;
        seg(ctx, cx - c * L, cy - sn * L, cx + c * L, cy + sn * L, C.rule, 1);
        txt(ctx, n, cx + c * (L + 14), cy + sn * (L + 14) + 4, { a: "center", s: 10.5, c: C.ink3, b: true }); });
      const vx = Math.cos(a), vy = Math.sin(a);
      ctx.save(); ctx.fillStyle = rgba(C.ok, 0.08); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R * 0.55, -30 * deg, 90 * deg); ctx.closePath(); ctx.fill(); ctx.restore();
      arrow(ctx, cx, cy, cx + vx * R * 0.72, cy + vy * R * 0.72, C.sig, 3, 11);
      const proj = LEADS.map(([n, ang, k]) => [n, k * Math.cos(a - ang * deg)]);
      const gx = narrow ? 16 : cx + R + 70, gy = narrow ? cy + R + 46 : 20, gw = w - gx - 14, cols = narrow ? 2 : 2, rows = 3;
      const cwid = gw / cols, rh = (h - gy - 12) / rows;
      proj.forEach(([n, m], i) => {
        const col = i < 3 ? 0 : 1, row = i % 3, x0 = gx + col * cwid, y0 = gy + row * rh, mid = y0 + rh * 0.58;
        seg(ctx, x0 + 30, mid, x0 + cwid - 10, mid, C.rule2, 1);
        txt(ctx, n, x0, mid + 4, { s: 11.5, b: true, c: C.ink });
        const T = V.BEAT, tw = 2 * T, pw = cwid - 44;
        ctx.save(); ctx.strokeStyle = m >= 0 ? C.sig : C.cm; ctx.lineWidth = 1.6; ctx.beginPath();
        for (let k = 0; k <= 160; k++) { const u = k / 160, tt = t - (1 - u) * tw, v = V.ecg(tt) * m, px = x0 + 34 + u * pw, py = mid - v * rh * 0.42; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
        ctx.stroke(); ctx.restore();
      });
      const I = proj[0][1], III = proj[2][1], ax = s.ax;
      const cls = ax >= -30 && ax <= 90 ? `<span class="k-ok">normal</span>` : ax < -30 && ax >= -90 ? "left deviation" : ax > 90 ? "right deviation" : "extreme (north-west)";
      return { I: fmt(I, 2) + " mV", II: fmt(proj[1][1], 2) + " mV", III: fmt(III, 2) + " mV", sum: fmt(I + III, 2) + " mV", cls };
    },
  });

  const BIO = [
    { id: "ECG", a: [0.5e-3, 4e-3], f: [0.01, 250], src: "Heart: summed myocardial action potentials" },
    { id: "EEG", a: [5e-6, 300e-6], f: [0.01, 150], src: "Cortex: summed post-synaptic potentials" },
    { id: "EMG", a: [0.1e-3, 5e-3], f: [0.01, 1e4], src: "Muscle: motor-unit action potentials (needle: up to 10 kHz)" },
    { id: "EOG", a: [50e-6, 3500e-6], f: [0.01, 50], src: "Eye: the corneo-retinal standing potential" },
    { id: "ERG", a: [1e-6, 900e-6], f: [0.01, 50], src: "Retina: response to a light flash" },
  ];
  reg("biomap", {
    h: 360, hm: 330,
    segs: [{ k: "sel", l: "Signal", o: BIO.map(b => [b.id, b.id]), v: "ECG" }],
    reads: [["amp", "Amplitude", "k-sig"], ["bw", "Bandwidth"], ["fs", "Sample at least"], ["src", "Source"]],
    cap: "Each biosignal's box of amplitude and frequency (typical textbook ranges; 'dc' plotted at 0.01 Hz). Tap or hover a box. Dashed band (EEG): δ θ α β γ rhythms.",
    pointer(s, px, py, type, w, h) {
      if (!s._c) return; const f = s._c.iX(px), A = 10 ** (Math.log10(1e-6) + (s._c.y + s._c.h - py) / s._c.h * 4);
      const hit = BIO.slice().reverse().find(b => f >= b.f[0] && f <= b.f[1] && A >= b.a[0] && A <= b.a[1]);
      if (hit && (type === "down" || type === "move") && s.sel !== hit.id) { s.sel = hit.id; const sg = document.querySelectorAll(`.seg[data-k="sel"] button`); sg.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.v === hit.id))); return true; }
    },
    draw(ctx, w, h, s) {
      const [x, y, cw, ch] = box(w, h, { l: 58, b: 50 });
      const c = chart(ctx, x, y, cw, ch, { x: [0.01, 1e4], y: [1e-6, 1e-2], logx: true, logy: true, xl: "frequency (Hz)", fy: v => eng(v, "V", 1), fx: v => v >= 1e3 ? v / 1e3 + "k" : String(v) });
      s._c = c;
      BIO.forEach(b => { const on = b.id === s.sel, x0 = c.X(b.f[0]), x1 = c.X(b.f[1]), y0 = c.Y(b.a[1]), y1 = c.Y(b.a[0]);
        ctx.save(); ctx.fillStyle = on ? rgba(C.sig, 0.16) : rgba(C.cm, 0.05); ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
        ctx.strokeStyle = on ? C.sig : C.cm; ctx.lineWidth = on ? 2 : 1; if (!on) ctx.setLineDash([3, 3]); ctx.strokeRect(x0, y0, x1 - x0, y1 - y0); ctx.restore();
        txt(ctx, b.id, x1 - 4, y0 + 13, { a: "right", s: on ? 12 : 10.5, b: on, c: on ? C.sig : C.ink3 }); });
      if (s.sel === "EEG") [["δ", 0.5, 4], ["θ", 4, 8], ["α", 8, 13], ["β", 13, 30], ["γ", 30, 100]].forEach(([n, a, b], i) => {
        const yy = y + ch - 14; ctx.fillStyle = rgba(C.ctl, i % 2 ? 0.18 : 0.3); ctx.fillRect(c.X(a), yy, c.X(b) - c.X(a), 10);
        txt(ctx, n, (c.X(a) + c.X(b)) / 2, yy - 3, { a: "center", s: 11, c: C.ctl, serif: true }); });
      txt(ctx, "amplitude", x + 4, y - 8, { serif: true, i: true, s: 13 });
      const b = pick(s, "sel", BIO);
      return { amp: eng(b.a[0], "V", 2) + " – " + eng(b.a[1], "V", 2), bw: (b.f[0] <= 0.01 ? "dc" : eng(b.f[0], "Hz")) + " – " + eng(b.f[1], "Hz"), fs: eng(2 * b.f[1], "Hz") + " (Nyquist)", src: b.src };
    },
  });

  reg("oscillo", {
    h: 380, hm: 360, anim: true,
    ctrls: [{ k: "sbp", l: "Systolic", min: 90, max: 200, step: 1, v: 120, f: v => v + " mmHg" },
      { k: "dbp", l: "Diastolic", min: 50, max: 120, step: 1, v: 80, f: v => v + " mmHg" }],
    reads: [["p", "Cuff pressure", "k-ctl"], ["map", "MAP ≈ DBP + (SBP − DBP)/3", "k-ok"], ["k", "Korotkoff sounds"]],
    cap: "The cuff deflates from above systolic. Bottom: the small oscillations the monitor sees; their envelope peaks at the mean arterial pressure. Korotkoff sounds (stethoscope) are heard between SBP and DBP.",
    draw(ctx, w, h, s, tt) {
      const sbp = Math.max(s.sbp, s.dbp + 10), dbp = Math.min(s.dbp, sbp - 10), map = dbp + (sbp - dbp) / 3;
      const p0 = sbp + 30, p1 = Math.max(20, dbp - 30), rate = 4, T = (p0 - p1) / rate;
      const t = (tt * 2) % (T + 3), P = u => Math.max(p1, p0 - rate * u);
      const ws = (sbp - map) / Math.sqrt(-2 * Math.log(0.55)), wd = (map - dbp) / Math.sqrt(-2 * Math.log(0.75));
      const env = p => Math.exp(-((p - map) ** 2) / (2 * (p > map ? ws : wd) ** 2));
      const hr = 1.25, osc = u => env(P(u)) * Math.sin(2 * Math.PI * hr * u) * Math.max(0, Math.sin(2 * Math.PI * hr * u)) ** 0.2;
      const [x, y, cw] = box(w, h, { l: 52 }), h1 = (h - 84) * 0.55, h2 = (h - 84) * 0.45;
      const c = chart(ctx, x, y, cw, h1, { x: [0, T], y: [0, 230], yt: [0, 50, 100, 150, 200], xlab: false });
      [[sbp, "SBP"], [map, "MAP"], [dbp, "DBP"]].forEach(([v, n]) => { c.hl(v, n === "MAP" ? C.ok : C.sig, [4, 4]); c.label(0, v, n + " " + Math.round(v), n === "MAP" ? C.ok : C.sig, { dx: 4, dy: -4, s: 10 }); });
      ctx.fillStyle = rgba(C.sig, 0.07); ctx.fillRect(x, c.Y(sbp), cw, c.Y(dbp) - c.Y(sbp));
      c.fn(P, C.ctl, 1.2, { alpha: 0.35 }); c.fn(P, C.ctl, 2.2, { to: Math.min(t, T) });
      txt(ctx, "cuff (mmHg)", x + 4, y - 8, { serif: true, i: true, s: 12 });
      const y2 = y + h1 + 40, c2 = chart(ctx, x, y2, cw, h2, { x: [0, T], y: [-1.2, 1.2], yt: [], xl: "t (s)", zero: true });
      c2.fn(u => env(P(u)), C.ok, 1.2, { dash: [4, 4] }); c2.fn(u => -env(P(u)), C.ok, 1.2, { dash: [4, 4] });
      c2.fn(osc, C.sig, 1.4, { to: Math.min(t, T), n: 1600 });
      txt(ctx, "oscillations", x + 4, y2 - 8, { serif: true, i: true, s: 12 });
      const pn = P(Math.min(t, T)), kor = pn <= sbp && pn >= dbp && t <= T;
      return { p: Math.round(pn) + " mmHg", map: fmt(map, 1) + " mmHg", k: kor ? `<span class="k-sig">audible</span>` : "silent" };
    },
  });

  reg("spo2", {
    h: 340, hm: 320, anim: true,
    ctrls: [{ k: "sat", l: "Arterial saturation", min: 70, max: 100, step: 0.5, v: 97, f: v => fmt(v, 1) + " %" },
      { k: "pi", l: "Perfusion (IR AC/DC)", min: 0.5, max: 5, step: 0.1, v: 2, f: v => fmt(v, 1) + " %" },
      { k: "hr", l: "Heart rate", min: 40, max: 150, step: 1, v: 72, f: v => v + " bpm" }],
    reads: [["red", "AC/DC red (660 nm)", "k-sig"], ["ir", "AC/DC infrared (940 nm)"], ["R", "R = red ratio / IR ratio", "k-ctl"], ["sp", "SpO₂ ≈ 110 − 25R", "k-ok"]],
    cap: "Each trace is the pulsatile (AC) part of transmitted light divided by its steady (DC) part, on the same scale. Lower saturation → relatively more red absorbed → larger R. Calibration is empirical; this line is the textbook approximation.",
    draw(ctx, w, h, s, t) {
      const R = (110 - s.sat) / 25, ir = s.pi / 100, red = R * ir, T = 60 / s.hr;
      const pulse = u => { const ph = ((u % T) + T) % T / T; return Math.exp(-((ph - 0.15) ** 2) / 0.004) + 0.35 * Math.exp(-((ph - 0.42) ** 2) / 0.01); };
      const [x, y, cw] = box(w, h, { l: 56 }), hh = (h - 80) / 2 - 6, sc = 0.06;
      const draw1 = (y0, ratio, col, lab) => {
        const c = chart(ctx, x, y0, cw, hh, { x: [0, 4], y: [-sc, sc * 0.4], yt: [-0.04, -0.02, 0], fy: v => fmt(v * 100, 0) + "%", xlab: false });
        c.fn(u => -ratio * pulse(t - 4 + u), col, 2, { n: 600 });
        txt(ctx, lab, x + 6, y0 + 14, { s: 11, b: true, c: col });
      };
      draw1(y, red, C.sig, "RED 660 nm");
      draw1(y + hh + 30, ir, C.ink, "INFRARED 940 nm");
      txt(ctx, "ΔI / I_DC", x - 52, y - 8, { serif: true, i: true, s: 12 });
      return { red: fmt(red * 100, 2) + " %", ir: fmt(ir * 100, 2) + " %", R: fmt(R, 3), sp: fmt(110 - 25 * R, 1) + " %" };
    },
  });

  reg("shock", {
    h: 300, hm: 320,
    segs: [{ k: "path", l: "Current path", o: [["macro", "Macroshock (skin, hand to hand)"], ["micro", "Microshock (direct to heart)"]], v: "macro" }],
    ctrls: [{ k: "I", l: "Current (50 Hz, 1–3 s)", min: 1e-6, max: 10, log: true, v: 0.01, f: v => eng(v, "A", 2) }],
    reads: [["eff", "Likely effect", "k-sig"], ["lim", "Relevant limit"]],
    cap: "Approximate thresholds (typical adult; they vary with person, frequency and duration). A current that is harmless through the skin can fibrillate the heart when a catheter or pacing lead delivers it directly.",
    draw(ctx, w, h, s) {
      const macro = s.path === "macro";
      const Z = macro ? [[5e-4, 6e-3, "perception ≈ 0.5 mA", C.ok], [6e-3, 16e-3, "let-go 6–16 mA", C.warn], [16e-3, 75e-3, "pain, can't let go", C.warn], [75e-3, 0.4, "VF 75–400 mA", C.sig], [1, 6, "sustained contraction 1–6 A", C.accent]]
        : [[1e-6, 10e-6, "within CF leakage limit (≤ 10 µA)", C.ok], [10e-6, 20e-6, "above the CF limit", C.warn], [20e-6, 1e-3, "VF possible (tens of µA up)", C.sig], [1e-3, 10, "VF likely", C.sig]];
      const [x, y, cw] = box(w, h, { t: 40, b: 60 }), ch = 70, by = y + 40;
      const c = chart(ctx, x, by, cw, ch, { x: [1e-6, 10], y: [0, 1], logx: true, yt: [], fx: v => eng(v, "A", 1), grid: true });
      Z.forEach(([a, b, lab, col], i) => { ctx.fillStyle = rgba(col, 0.16); ctx.fillRect(c.X(a), by + 4, c.X(b) - c.X(a), ch - 8);
        seg(ctx, c.X(a), by + 2, c.X(a), by + ch, col, 1.4);
        txt(ctx, lab, c.X(a) + 4, by - 8 - (i % 2) * 14, { s: 10, c: col, b: true }); });
      if (!macro) { seg(ctx, c.X(10e-6), by - 4, c.X(10e-6), by + ch + 4, C.ok, 2); }
      const px = c.X(s.I); arrow(ctx, px, by + ch + 40, px, by + ch + 4, C.ctl, 2.2, 9);
      txt(ctx, eng(s.I, "A", 2), px, by + ch + 54, { a: "center", s: 11.5, b: true, c: C.ctl });
      const z = Z.find(([a, b]) => s.I >= a && s.I < b);
      const eff = z ? z[2] : macro ? (s.I < 5e-4 ? "below perception" : "deep burns, sustained contraction") : "VF likely";
      return { eff, lim: macro ? "Let-go ≈ 6–16 mA; VF from ≈ 75 mA" : "Type CF patient leakage ≤ 10 µA (normal condition)" };
    },
  });

  /* ============ §7 Physiology ============ */
  reg("nernst", {
    h: 360, hm: 340,
    ctrls: [{ k: "ko", l: "[K⁺] outside", min: 1, max: 20, step: 0.5, v: 4, f: v => fmt(v, 1) + " mM" },
      { k: "ki", l: "[K⁺] inside", min: 100, max: 160, step: 1, v: 140, f: v => v + " mM" },
      { k: "nai", l: "[Na⁺] inside", min: 5, max: 50, step: 1, v: 15, f: v => v + " mM" },
      { k: "pna", l: "P<sub>Na</sub> / P<sub>K</sub>", min: 0.01, max: 2, log: true, v: 0.04, f: v => fmt(v, 3) }],
    reads: [["ek", "E<sub>K</sub>", "k-warn"], ["ena", "E<sub>Na</sub>", "k-sig"], ["ecl", "E<sub>Cl</sub>", "k-cm"], ["vm", "V<sub>m</sub> (GHK)", "k-ctl"]],
    cap: "37 °C, RT/F = 26.7 mV. Fixed: [Na⁺]o 145, [Cl⁻]o 110, [Cl⁻]i 10 mM, P_Cl/P_K = 0.45. Raising P_Na (as in a spike) drags V_m towards E_Na.",
    draw(ctx, w, h, s) {
      const k = 26.73, nao = 145, clo = 110, cli = 10, pcl = 0.45;
      const ek = k * Math.log(s.ko / s.ki), ena = k * Math.log(nao / s.nai), ecl = -k * Math.log(clo / cli);
      const vm = k * Math.log((s.ko + s.pna * nao + pcl * cli) / (s.ki + s.pna * s.nai + pcl * clo));
      const ax = 70, top = 24, bot = h - 24, Y = v => top + (80 - v) / 200 * (bot - top);
      seg(ctx, ax, top, ax, bot, C.ink3, 1);
      for (let v = -120; v <= 80; v += 20) { seg(ctx, ax - 4, Y(v), ax, Y(v), C.ink3, 1); txt(ctx, String(v).replace("-", "−"), ax - 8, Y(v) + 4, { a: "right", s: 10, c: C.ink3 }); }
      txt(ctx, "mV", ax - 30, top - 8, { s: 10, c: C.ink3 });
      seg(ctx, ax, Y(0), ax + 160, Y(0), C.rule, 1, [2, 3]);
      [[ek, "E_K", C.warn], [ena, "E_Na", C.sig], [ecl, "E_Cl", C.cm]].forEach(([v, n, col]) => { seg(ctx, ax, Y(v), ax + 120, Y(v), col, 1.6, [5, 3]); txt(ctx, n + " " + fmt(v, 1), ax + 124, Y(v) + 4, { c: col, s: 11, b: true }); });
      seg(ctx, ax - 10, Y(vm), ax + 120, Y(vm), C.ctl, 3); txt(ctx, "V_m " + fmt(vm, 1), ax + 124, Y(vm) + 4, { c: C.ctl, s: 12, b: true });
      // membrane cartoon
      const mx = Math.max(ax + 250, w * 0.52), mw = w - mx - 16; if (mw > 120) {
        const my = top + 10, mh = bot - top - 20, memY = my + mh / 2;
        ctx.fillStyle = rgba(C.accent, 0.08); ctx.fillRect(mx, memY - 8, mw, 16);
        ctx.strokeStyle = C.accent; ctx.lineWidth = 1; ctx.strokeRect(mx + 0.5, memY - 8, mw, 16);
        txt(ctx, "outside", mx, my + 10, { s: 10.5, c: C.ink3 }); txt(ctx, "inside", mx, my + mh - 2, { s: 10.5, c: C.ink3 });
        const r = V.rng(3), dots = (n, y0, y1, col) => { for (let i = 0; i < n; i++) circle(ctx, mx + 8 + r() * (mw - 16), y0 + r() * (y1 - y0), 2.4, null, col); };
        dots(Math.round(s.ko * 1.2), my + 16, memY - 14, C.warn); dots(Math.round(nao / 6), my + 16, memY - 14, C.sig);
        dots(Math.round(s.ki / 6), memY + 14, my + mh - 14, C.warn); dots(Math.round(s.nai / 6), memY + 14, my + mh - 14, C.sig);
        txt(ctx, "● K⁺", mx + mw - 90, my + 10, { s: 10.5, c: C.warn, b: true }); txt(ctx, "● Na⁺", mx + mw - 44, my + 10, { s: 10.5, c: C.sig, b: true });
        const sign = vm < 0 ? ["+", "−"] : ["−", "+"];
        txt(ctx, sign[0].repeat(6), mx + mw / 2, memY - 12, { a: "center", s: 12, c: C.ink2 }); txt(ctx, sign[1].repeat(6), mx + mw / 2, memY + 22, { a: "center", s: 12, c: C.ink2 });
      }
      return { ek: fmt(ek, 1) + " mV", ena: fmt(ena, 1) + " mV", ecl: fmt(ecl, 1) + " mV", vm: fmt(vm, 1) + " mV" };
    },
  });

  reg("pvloop", {
    h: 360, hm: 330, anim: true,
    ctrls: [{ k: "edv", l: "End-diastolic volume", min: 80, max: 220, step: 1, v: 120, f: v => v + " mL" },
      { k: "esv", l: "End-systolic volume", min: 20, max: 120, step: 1, v: 50, f: v => v + " mL" },
      { k: "hr", l: "Heart rate", min: 40, max: 180, step: 1, v: 72, f: v => v + " bpm" }],
    reads: [["sv", "SV = EDV − ESV", "k-sig"], ["ef", "EF = SV/EDV"], ["co", "CO = HR × SV", "k-ok"], ["sw", "Stroke work (loop area)"]],
    cap: "Left ventricle (schematic, textbook-typical pressures). A: mitral closes · B: aortic opens · C: aortic closes · D: mitral opens.",
    draw(ctx, w, h, s, t) {
      const edv = s.edv, esv = Math.min(s.esv, edv - 10), pf = v => 3 + 0.0004 * (v - 10) ** 2;
      const loop = [], N = 50;
      for (let i = 0; i <= N; i++) { const v = esv + (edv - esv) * i / N; loop.push([v, pf(v)]); }          // filling D→A
      for (let i = 1; i <= 12; i++) loop.push([edv, pf(edv) + (80 - pf(edv)) * i / 12]);                      // IVC A→B
      for (let i = 1; i <= N; i++) { const u = i / N; loop.push([edv - (edv - esv) * u, 80 + 45 * Math.sin(Math.PI * u * 0.85)]); } // ejection B→C
      const pc = 80 + 45 * Math.sin(Math.PI * 0.85);
      for (let i = 1; i <= 12; i++) loop.push([esv, pc + (pf(esv) - pc) * i / 12]);                            // IVR C→D
      let area = 0; for (let i = 0; i < loop.length; i++) { const [x1, y1] = loop[i], [x2, y2] = loop[(i + 1) % loop.length]; area += x1 * y2 - x2 * y1; }
      area = Math.abs(area) / 2;
      const [x, y, cw, ch] = box(w, h, { l: 52 });
      const c = chart(ctx, x, y, cw, ch, { x: [0, 240], y: [0, 140], xl: "volume (mL)", yt: [0, 40, 80, 120] });
      c.path(loop, C.sig, 2.2, { close: true, fill: rgba(C.sig, 0.08) });
      c.vl(edv, C.ctl, [3, 4]); c.vl(esv, C.ctl, [3, 4]);
      const sv = edv - esv;
      seg(ctx, c.X(esv), c.Y(132), c.X(edv), c.Y(132), C.sig, 1.5); txt(ctx, "SV " + sv + " mL", c.X((esv + edv) / 2), c.Y(132) - 5, { a: "center", s: 11, c: C.sig, b: true });
      [["A", edv, pf(edv), 10, 12], ["B", edv, 80, 10, 0], ["C", esv, pc, -16, -2], ["D", esv, pf(esv), -16, 12]].forEach(([n, vx, vy, dx, dy]) => { c.dot(vx, vy, C.ink, 3); c.label(vx, vy, n, C.ink, { dx, dy, b: true, s: 12 }); });
      const T = 60 / s.hr, ph = ((t % T) + T) % T / T, fr = [0.55, 0.05, 0.30, 0.10];
      let idx; if (ph < fr[0]) idx = Math.round(ph / fr[0] * N); else if (ph < fr[0] + fr[1]) idx = N + 1 + Math.floor((ph - fr[0]) / fr[1] * 11);
      else if (ph < fr[0] + fr[1] + fr[2]) idx = N + 13 + Math.floor((ph - fr[0] - fr[1]) / fr[2] * (N - 1)); else idx = 2 * N + 13 + Math.floor((ph - 0.9) / 0.1 * 11);
      const pnt = loop[Math.max(0, Math.min(loop.length - 1, idx | 0))]; c.dot(pnt[0], pnt[1], C.sig, 5.5, true);
      txt(ctx, "LV pressure (mmHg)", x + 4, y - 8, { serif: true, i: true, s: 12 });
      return { sv: sv + " mL", ef: fmt(sv / edv * 100, 1) + " %", co: fmt(s.hr * sv / 1000, 2) + " L/min", sw: fmt(area * 1.333e-4, 2) + " J" };
    },
  });

  reg("spiro", {
    h: 340, hm: 360, anim: true,
    segs: [{ k: "cap", l: "Capacity", o: [["VC", "VC"], ["IC", "IC"], ["FRC", "FRC"], ["TLC", "TLC"]], v: "VC" }],
    ctrls: [{ k: "tv", l: "Tidal volume", min: 300, max: 800, step: 10, v: 500, f: v => v + " mL" },
      { k: "rr", l: "Breaths per minute", min: 6, max: 30, step: 1, v: 12, f: v => String(v) },
      { k: "vd", l: "Dead space", min: 100, max: 200, step: 5, v: 150, f: v => v + " mL" }],
    reads: [["capv", "Selected capacity", "k-ctl"], ["comp", "Made of"], ["ve", "Minute ventilation"], ["va", "Alveolar ventilation", "k-ok"]],
    cap: "Typical adult: IRV 3000, ERV 1100, RV 1200 mL. The spirometer sees only volume that moves: RV (hatched) never leaves, so FRC and TLC need gas dilution or plethysmography.",
    draw(ctx, w, h, s, t) {
      const RV = 1200, ERV = 1100, IRV = 3000, TV = s.tv, frc = RV + ERV, tlc = RV + ERV + TV + IRV;
      const caps = { VC: [["ERV", ERV], ["TV", TV], ["IRV", IRV]], IC: [["TV", TV], ["IRV", IRV]], FRC: [["RV", RV], ["ERV", ERV]], TLC: [["RV", RV], ["ERV", ERV], ["TV", TV], ["IRV", IRV]] };
      const sel = caps[s.cap], val = sel.reduce((a, b) => a + b[1], 0);
      const bw = Math.min(150, w * 0.26), [x, y, cw, ch] = box(w, h, { r: bw + 34, l: 54 });
      const c = chart(ctx, x, y, cw, ch, { x: [0, 30], y: [0, 6500], yt: [0, 1000, 2000, 3000, 4000, 5000, 6000], fy: v => v / 1000 + " L", xl: "t (s)" });
      ctx.save(); ctx.fillStyle = rgba(C.cm, 0.12); ctx.fillRect(x, c.Y(RV), cw, c.Y(0) - c.Y(RV)); ctx.restore();
      txt(ctx, "residual volume: never exhaled", x + 6, c.Y(RV / 2) + 4, { s: 10, c: C.cm });
      const per = 60 / s.rr * 0.5;
      const vol = u => { if (u < 10 || u > 20) return frc + TV / 2 * (1 - Math.cos(2 * Math.PI * u / per));
        if (u < 13) return frc + TV / 2 * (1 - Math.cos(2 * Math.PI * 10 / per)) + (tlc - frc - TV / 2 * (1 - Math.cos(2 * Math.PI * 10 / per))) * Math.sin((u - 10) / 3 * Math.PI / 2);
        if (u < 17) return tlc - (tlc - RV) * (0.5 - 0.5 * Math.cos((u - 13) / 4 * Math.PI));
        return RV + (frc - RV) * Math.sin((u - 17) / 3 * Math.PI / 2); };
      const tc = (t * 2.5) % 30;
      c.fn(vol, C.rule, 1.2, { n: 900 }); c.fn(vol, C.sig, 1.9, { to: tc, n: 900 });
      const bx = w - bw - 14; let acc = 0;
      [["RV", RV], ["ERV", ERV], ["TV", TV], ["IRV", IRV]].forEach(([n, v]) => {
        const y0 = c.Y(acc + v), y1 = c.Y(acc), on = sel.some(p => p[0] === n);
        ctx.fillStyle = on ? rgba(C.ctl, 0.22) : rgba(C.ink3, 0.06); ctx.fillRect(bx, y0, bw * 0.55, y1 - y0);
        ctx.strokeStyle = on ? C.ctl : C.rule; ctx.lineWidth = 1; ctx.strokeRect(bx + 0.5, y0 + 0.5, bw * 0.55, y1 - y0);
        txt(ctx, n + " " + v, bx + 6, (y0 + y1) / 2 + 4, { s: 10.5, b: on, c: on ? C.ctl : C.ink3 });
        acc += v; });
      const lo = sel[0][0] === "RV" ? 0 : sel[0][0] === "ERV" ? RV : frc, hi = lo + val, bx2 = bx + bw * 0.55 + 10;
      seg(ctx, bx2, c.Y(lo), bx2, c.Y(hi), C.ctl, 2); seg(ctx, bx2 - 4, c.Y(lo), bx2 + 4, c.Y(lo), C.ctl, 2); seg(ctx, bx2 - 4, c.Y(hi), bx2 + 4, c.Y(hi), C.ctl, 2);
      txt(ctx, s.cap, bx2 + 6, (c.Y(lo) + c.Y(hi)) / 2 + 4, { s: 12, b: true, c: C.ctl });
      txt(ctx, "lung volume", x + 4, y - 8, { serif: true, i: true, s: 12 });
      return { capv: s.cap + " = " + val + " mL", comp: sel.map(p => p[0]).join(" + "), ve: fmt(TV * s.rr / 1000, 2) + " L/min", va: fmt((TV - s.vd) * s.rr / 1000, 2) + " L/min" };
    },
  });

  function hhRun(I1, gap) {
    const dt = 0.01, Tend = 50, out = [];
    let v = -65, m = 0.0529, hh = 0.5961, n = 0.3177;
    const am = v => Math.abs(v + 40) < 1e-6 ? 1 : 0.1 * (v + 40) / (1 - Math.exp(-(v + 40) / 10)), bm = v => 4 * Math.exp(-(v + 65) / 18);
    const ah = v => 0.07 * Math.exp(-(v + 65) / 20), bh = v => 1 / (1 + Math.exp(-(v + 35) / 10));
    const an = v => Math.abs(v + 55) < 1e-6 ? 0.1 : 0.01 * (v + 55) / (1 - Math.exp(-(v + 55) / 10)), bn = v => 0.125 * Math.exp(-(v + 65) / 80);
    const stim = t => (t >= 5 && t < 6 ? I1 : 0) + (gap > 0 && t >= 5 + gap && t < 6 + gap ? I1 : 0);
    for (let k = 0; k <= Tend / dt; k++) {
      const t = k * dt, gna = 120 * m ** 3 * hh, gk = 36 * n ** 4;
      if (k % 5 === 0) out.push([t, v, gna, gk, stim(t)]);
      const I = stim(t) - gna * (v - 50) - gk * (v + 77) - 0.3 * (v + 54.387);
      m += dt * (am(v) * (1 - m) - bm(v) * m); hh += dt * (ah(v) * (1 - hh) - bh(v) * hh); n += dt * (an(v) * (1 - n) - bn(v) * n);
      v += dt * I;
    }
    return out;
  }
  reg("hh", {
    h: 380, hm: 360, anim: true,
    ctrls: [{ k: "I", l: "Stimulus (1 ms pulse)", min: 0, max: 30, step: 0.5, v: 10, f: v => fmt(v, 1) + " µA/cm²" },
      { k: "gap", l: "Second pulse after", min: 0, max: 30, step: 0.5, v: 0, f: v => v ? fmt(v, 1) + " ms" : "off" }],
    reads: [["pk", "Peak V<sub>m</sub>", "k-sig"], ["n", "Spikes"], ["note", "What happened"]],
    cap: "Hodgkin–Huxley squid-axon model (6.3 °C, rest −65 mV), integrated live. Top: membrane potential. Middle: g_Na (red) and g_K (amber) in mS/cm². Bottom: the stimulus you set.",
    init: () => ({ _key: "", _run: null }),
    draw(ctx, w, h, s, t) {
      const key = s.I + "|" + s.gap; if (key !== s._key) { s._key = key; s._run = hhRun(s.I, s.gap); s._t0 = t; }
      const run = s._run, sweep = Math.min(1, (t - s._t0) / 1.8), shown = run.filter(p => p[0] <= 50 * sweep + 0.01);
      const [x, y, cw] = box(w, h, { l: 52 }), h1 = (h - 96) * 0.55, h2 = (h - 96) * 0.28, h3 = (h - 96) * 0.17;
      const c = chart(ctx, x, y, cw, h1, { x: [0, 50], y: [-90, 60], yt: [-80, -40, 0, 40], xlab: false });
      c.hl(-55, C.ok, [3, 4]); c.label(50, -55, "threshold ≈ −55", C.ok, { a: "right", dy: -4, s: 10 });
      c.path(shown.map(p => [p[0], p[1]]), C.ink, 2);
      txt(ctx, "V_m (mV)", x + 4, y - 8, { serif: true, i: true, s: 12 });
      const y2 = y + h1 + 16, c2 = chart(ctx, x, y2, cw, h2, { x: [0, 50], y: [0, 40], yt: [0, 20, 40], xlab: false });
      c2.path(shown.map(p => [p[0], p[2]]), C.sig, 1.7); c2.path(shown.map(p => [p[0], p[3]]), C.warn, 1.7);
      const y3 = y2 + h2 + 14, c3 = chart(ctx, x, y3, cw, h3, { x: [0, 50], y: [0, 32], yt: [0, 30], xl: "t (ms)" });
      c3.path(run.map(p => [p[0], p[4]]), C.ctl, 1.8);
      let pk = -999, spikes = 0, up = false; run.forEach(p => { pk = Math.max(pk, p[1]); if (!up && p[1] > 0) { spikes++; up = true; } if (up && p[1] < -30) up = false; });
      let note = spikes === 0 ? "sub-threshold: the bump decays" : "all-or-none spike";
      if (s.gap > 0 && spikes === 1 && s.I > 0) note = "2nd pulse fell in the refractory period";
      if (s.gap > 0 && spikes === 2) note = "two spikes: the 2nd came after recovery";
      return { pk: fmt(pk, 1) + " mV", n: String(spikes), note };
    },
  });

  /* ============ §8 Imaging ============ */
  reg("xray", {
    h: 320, hm: 400, anim: true,
    ctrls: [{ k: "mu", l: "Attenuation μ", min: 0.05, max: 2, log: true, v: 0.2, f: v => fmt(v, 3) + " cm⁻¹" },
      { k: "x", l: "Thickness x", min: 0, max: 20, step: 0.1, v: 5, f: v => fmt(v, 1) + " cm" }],
    reads: [["tr", "I/I₀ = e<sup>−μx</sup>", "k-sig"], ["hvl", "HVL = 0.693/μ", "k-ctl"], ["n", "x in HVLs"]],
    cap: "Narrow monoenergetic beam. Each dot is a photon: absorbed or scattered ones stop in the slab. (μ for soft tissue at diagnostic energies is about 0.2 cm⁻¹.)",
    draw(ctx, w, h, s, t) {
      const { mu, x: th } = s, T = Math.exp(-mu * th), hvl = Math.LN2 / mu, narrow = w < 560;
      const gw = narrow ? w - 20 : w * 0.44, gh = narrow ? h * 0.42 : h - 30, gx = 10, gy = 14;
      const slabX = gx + gw * 0.38, slabW = Math.max(3, th / 20 * gw * 0.45);
      ctx.fillStyle = rgba(C.accent, 0.12); ctx.fillRect(slabX, gy + 10, slabW, gh - 20); ctx.strokeStyle = C.accent; ctx.strokeRect(slabX + 0.5, gy + 10.5, slabW, gh - 20);
      txt(ctx, "x = " + fmt(th, 1) + " cm", slabX + slabW / 2, gy + gh + 2, { a: "center", s: 10.5, c: C.accent });
      txt(ctx, "source", gx, gy + 6, { s: 10, c: C.ink3 }); txt(ctx, "detector", gx + gw - 46, gy + 6, { s: 10, c: C.ink3 });
      seg(ctx, gx + gw - 4, gy + 10, gx + gw - 4, gy + gh - 10, C.ink, 3);
      const r = V.rng(11), lanes = 14, speed = gw * 0.5;
      for (let i = 0; i < 70; i++) {
        const lane = Math.floor(r() * lanes), phase = r(), u = r(), ly = gy + 18 + lane / (lanes - 1) * (gh - 36);
        const stopAt = th > 0 ? slabX + Math.min(1, -Math.log(Math.max(1e-9, u)) / (mu * th)) * slabW : Infinity;
        const passes = u < T || th === 0;
        let px = gx + 4 + ((t * speed / gw + phase) % 1) * (gw - 10);
        if (!passes && px > stopAt) continue;
        circle(ctx, px, ly, 2.4, null, px < slabX ? C.ink2 : C.sig);
      }
      const cx = narrow ? 50 : gx + gw + 60, cy = narrow ? gy + gh + 40 : 22, cw2 = w - cx - 16, ch2 = narrow ? h - cy - 36 : h - 60;
      const c = chart(ctx, cx, cy, cw2, ch2, { x: [0, 20], y: [0, 1.05], yt: [0, 0.25, 0.5, 0.75, 1], xl: "x (cm)" });
      for (let k = 1; k * hvl <= 20 && k < 8; k++) { c.vl(k * hvl, C.ctl, [3, 4]); c.label(k * hvl, 1.02, k + "", C.ctl, { a: "center", s: 9.5 }); }
      c.hl(0.5, C.rule, [2, 3]);
      c.fn(u => Math.exp(-mu * u), C.sig, 2.2); c.dot(th, T, C.sig, 5, true);
      txt(ctx, "I/I₀", cx + 4, cy - 8, { serif: true, i: true, s: 12 });
      return { tr: fmt(T * 100, 2) + " %", hvl: fmt(hvl, 2) + " cm", n: fmt(th / hvl, 2) };
    },
  });

  /* CT: projections → (optionally ramp-filtered) back-projection on a small grid */
  const CTN = 72;
  function ctPhantom() {
    const img = new Float32Array(CTN * CTN), E = [[0, 0, 0.72, 0.92, 0, 1.0], [0, -0.02, 0.66, 0.86, 0, -0.75], [0.2, 0.05, 0.11, 0.3, -18, -0.15], [-0.2, 0.05, 0.15, 0.36, 18, -0.15], [0, 0.42, 0.18, 0.2, 0, 0.12], [0.1, -0.45, 0.06, 0.06, 0, 0.2], [-0.22, -0.5, 0.05, 0.08, 0, 0.15]];
    for (let j = 0; j < CTN; j++) for (let i = 0; i < CTN; i++) {
      const X = (i + 0.5) / CTN * 2 - 1, Y = 1 - (j + 0.5) / CTN * 2; let v = 0;
      for (const [x0, y0, a, b, ang, d] of E) { const c = Math.cos(ang * deg), s = Math.sin(ang * deg), u = (X - x0) * c + (Y - y0) * s, w = -(X - x0) * s + (Y - y0) * c; if ((u / a) ** 2 + (w / b) ** 2 <= 1) v += d; }
      img[j * CTN + i] = v;
    }
    return img;
  }
  function ctRecon(img, nA, filt) {
    const N = CTN, sino = [], rec = new Float32Array(N * N), angs = Array.from({ length: nA }, (_, k) => k * Math.PI / nA);
    const ker = []; for (let n = -N + 1; n < N; n++) ker.push(n === 0 ? 0.25 : n % 2 ? -1 / (Math.PI * Math.PI * n * n) : 0);
    for (const a of angs) {
      const c = Math.cos(a), s = Math.sin(a), p = new Float32Array(N);
      for (let d = 0; d < N; d++) { const sd = (d + 0.5) / N * 2 - 1; let acc = 0;
        for (let q = 0; q < N; q++) { const tq = (q + 0.5) / N * 2 - 1, X = sd * c - tq * s, Y = sd * s + tq * c;
          const i = Math.floor((X + 1) / 2 * N), j = Math.floor((1 - Y) / 2 * N); if (i >= 0 && i < N && j >= 0 && j < N) acc += img[j * N + i]; }
        p[d] = acc * 2 / N; }
      let f = p;
      if (filt) { f = new Float32Array(N); for (let d = 0; d < N; d++) { let acc = 0; for (let e = 0; e < N; e++) acc += p[e] * ker[d - e + N - 1]; f[d] = acc; } }
      sino.push(p);
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const X = (i + 0.5) / N * 2 - 1, Y = 1 - (j + 0.5) / N * 2, sd = X * c + Y * s, d = Math.floor((sd + 1) / 2 * N); if (d >= 0 && d < N) rec[j * N + i] += f[d]; }
    }
    return { sino, rec };
  }
  function grayImage(ctx, data, nx, ny, x, y, w, h, lo, hi) {
    const im = ctx.createImageData(nx, ny);
    for (let k = 0; k < nx * ny; k++) { const g = Math.max(0, Math.min(255, (data[k] - lo) / (hi - lo) * 255)); im.data[4 * k] = im.data[4 * k + 1] = im.data[4 * k + 2] = g; im.data[4 * k + 3] = 255; }
    const off = document.createElement("canvas"); off.width = nx; off.height = ny; off.getContext("2d").putImageData(im, 0, 0);
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.drawImage(off, x, y, w, h); ctx.restore();
    ctx.strokeStyle = C.ink3; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w, h);
  }
  reg("ct", {
    h: 300, hm: 600,
    segs: [{ k: "filt", l: "Reconstruction", o: [["bp", "Plain back-projection"], ["fbp", "Filtered (ramp)"]], v: "bp" }],
    ctrls: [{ k: "nA", l: "Projection angles", min: 1, max: 120, step: 1, v: 6, int: true, f: v => String(v) }],
    reads: [["ang", "Angular step"], ["note", "What you see"]],
    cap: "Left: phantom (skull ring, ventricles, small lesions). Middle: sinogram (one row per angle). Right: reconstruction from the projections only.",
    init: () => ({ _ph: null, _key: "" }),
    draw(ctx, w, h, s) {
      if (!s._ph) s._ph = ctPhantom();
      const key = s.nA + s.filt; if (key !== s._key) { s._key = key; s._r = ctRecon(s._ph, s.nA, s.filt === "fbp"); }
      const narrow = w < 560, side = narrow ? Math.min(w - 40, (h - 70) / 3) : Math.min((w - 60) / 3, h - 44);
      const pos = narrow ? [[20, 18], [20, 18 + side + 24], [20, 18 + 2 * (side + 24)]] : [[14, 22], [14 + side + 18, 22], [14 + 2 * (side + 18), 22]];
      grayImage(ctx, s._ph, CTN, CTN, pos[0][0], pos[0][1], side, side, -0.2, 1.2);
      const sn = s._r.sino, rows = sn.length, flat = new Float32Array(rows * CTN); let smax = 0;
      sn.forEach((p, r) => p.forEach((v, d) => { flat[r * CTN + d] = v; smax = Math.max(smax, v); }));
      grayImage(ctx, flat, CTN, rows, pos[1][0], pos[1][1], side, side, 0, smax || 1);
      const rec = s._r.rec; let lo = Infinity, hi = -Infinity; rec.forEach(v => { lo = Math.min(lo, v); hi = Math.max(hi, v); });
      if (s.filt === "fbp") { const sorted = Array.from(rec).sort((a, b) => a - b); lo = sorted[Math.floor(rec.length * 0.02)]; hi = sorted[Math.floor(rec.length * 0.995)]; }
      grayImage(ctx, rec, CTN, CTN, pos[2][0], pos[2][1], side, side, lo, hi);
      [["phantom", 0], ["sinogram (θ ↓, detector →)", 1], ["reconstruction", 2]].forEach(([l, i]) => txt(ctx, l, pos[i][0], pos[i][1] - 6, { s: 10.5, c: C.ink2 }));
      const note = s.nA < 8 ? "streaks: too few views" : s.filt === "bp" ? "1/r blur: back-projection alone" : "sharp: ramp filter removed the blur";
      return { ang: fmt(180 / s.nA, 1) + "°", note };
    },
  });

  const ISO = [
    { id: "tc", n: "Tc-99m", T: 6.01, u: "h", use: "SPECT · 140 keV γ" },
    { id: "f", n: "F-18", T: 109.8 / 60, u: "h", use: "PET · β⁺ → 2 × 511 keV" },
    { id: "ga", n: "Ga-68", T: 67.7 / 60, u: "h", use: "PET · β⁺" },
    { id: "i123", n: "I-123", T: 13.2, u: "h", use: "SPECT · 159 keV γ" },
    { id: "i131", n: "I-131", T: 8.02 * 24, u: "h", use: "Therapy · β⁻ (+364 keV γ)" }];
  reg("decay", {
    h: 330, hm: 420, anim: true,
    segs: [{ k: "iso", l: "Isotope", o: ISO.map(i => [i.id, i.n]), v: "tc" }],
    ctrls: [{ k: "tb", l: "Biological half-life", min: 0.5, max: 1000, log: true, v: 1000, f: v => v >= 999 ? "none (∞)" : v >= 1 ? fmt(v, 1) + " h" : fmt(v * 60, 0) + " min" }],
    reads: [["tp", "Physical T½"], ["lam", "λ = 0.693/T½"], ["te", "Effective T½", "k-sig"], ["use", "Used for"]],
    cap: "Slate dashed: physical decay. Red: effective (physical + biological clearance), 1/T_eff = 1/T_phys + 1/T_bio. Each dot is a nucleus still in the patient.",
    draw(ctx, w, h, s, t) {
      const iso = pick(s, "iso", ISO), Tp = iso.T, Tb = s.tb >= 999 ? Infinity : s.tb, Te = 1 / (1 / Tp + 1 / Tb), span = 5 * Tp;
      const tc = ((t / 8) % 1.15) * span, narrow = w < 560;
      const gx = 14, gy = 16, gw = narrow ? w - 28 : w * 0.34, gh = narrow ? 120 : h - 40, cols = 20, rows = 10, dx = gw / cols, dy = gh / rows;
      const r = V.rng(5);
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const u = r(), alive = Math.exp(-Math.LN2 * Math.min(tc, span) / Te) > u;
        circle(ctx, gx + (i + 0.5) * dx, gy + (j + 0.5) * dy, Math.min(dx, dy) * 0.3, alive ? null : C.rule, alive ? C.sig : null, 1); }
      const cx = narrow ? 50 : gx + gw + 60, cy = narrow ? gy + gh + 30 : 22, cw = w - cx - 16, ch = narrow ? h - cy - 40 : h - 60;
      const c = chart(ctx, cx, cy, cw, ch, { x: [0, span], y: [0, 1.05], yt: [0, 0.25, 0.5, 0.75, 1], xl: "t (h)", fx: v => +v.toPrecision(3) + "" });
      for (let k = 1; k <= 5; k++) c.vl(k * Tp, C.rule, [2, 3]);
      c.hl(0.5, C.rule, [2, 3]);
      c.fn(u => Math.exp(-Math.LN2 * u / Tp), C.cm, 1.5, { dash: [5, 4] }); c.fn(u => Math.exp(-Math.LN2 * u / Te), C.sig, 2.2);
      if (tc <= span) { c.vl(tc, C.ctl, null, 1.3); c.dot(tc, Math.exp(-Math.LN2 * tc / Te), C.sig, 4.5, true); }
      txt(ctx, "A / A₀", cx + 4, cy - 8, { serif: true, i: true, s: 12 });
      const tstr = v => v < 2 ? fmt(v * 60, 1) + " min" : v > 72 ? fmt(v / 24, 2) + " d" : fmt(v, 2) + " h";
      return { tp: tstr(Tp), lam: fmt(Math.LN2 / Tp, 4) + " h⁻¹", te: tstr(Te), use: iso.use };
    },
  });

  const TIS = [{ n: "Fat", T1: 260, T2: 80, pd: 0.9 }, { n: "White matter", T1: 790, T2: 90, pd: 0.7 }, { n: "Grey matter", T1: 920, T2: 100, pd: 0.8 }, { n: "CSF", T1: 4000, T2: 2000, pd: 1.0 }];
  const TCOL = () => [C.warn, C.ctl, C.accent, C.sig];
  reg("mri", {
    h: 380, hm: 560,
    ctrls: [{ k: "TR", l: "TR (repetition)", min: 100, max: 5000, step: 50, v: 500, f: v => v + " ms" },
      { k: "TE", l: "TE (echo)", min: 5, max: 250, step: 1, v: 15, f: v => v + " ms" },
      { k: "B0", l: "Field B₀", min: 0.5, max: 3, step: 0.1, v: 1.5, f: v => fmt(v, 1) + " T" }],
    reads: [["wt", "Weighting", "k-ctl"], ["br", "Brightest tissue", "k-sig"], ["f", "Larmor f = γ̄B₀"]],
    cap: "Spin-echo signal S = ρ(1 − e^{−TR/T1}) e^{−TE/T2}, with approximate 1.5 T relaxation times (fat 260/80, WM 790/90, GM 920/100, CSF 4000/2000 ms).",
    draw(ctx, w, h, s) {
      const { TR, TE } = s, col = TCOL(), S = T => T.pd * (1 - Math.exp(-TR / T.T1)) * Math.exp(-TE / T.T2);
      const narrow = w < 600, pw = narrow ? w - 66 : w * 0.52 - 60, ph = narrow ? (h * 0.55 - 70) / 2 : (h - 90) / 2;
      const c1 = chart(ctx, 52, 22, pw, ph, { x: [0, 5000], y: [0, 1.05], yt: [0, 0.5, 1], xl: "", fx: v => v / 1000 + "s" });
      TIS.forEach((T, i) => c1.fn(u => T.pd * (1 - Math.exp(-u / T.T1)), col[i], 1.7)); c1.vl(TR, C.ink, [4, 3], 1.5); c1.label(TR, 1.0, "TR", C.ink, { dx: 4, b: true, s: 10.5 });
      txt(ctx, "T1 recovery  M_z", 56, 16, { serif: true, i: true, s: 12 });
      const y2 = 22 + ph + 40, c2 = chart(ctx, 52, y2, pw, ph, { x: [0, 300], y: [0, 1.05], yt: [0, 0.5, 1], xl: "t (ms)" });
      TIS.forEach((T, i) => c2.fn(u => Math.exp(-u / T.T2), col[i], 1.7)); c2.vl(TE, C.ink, [4, 3], 1.5); c2.label(TE, 1.0, "TE", C.ink, { dx: 4, b: true, s: 10.5 });
      txt(ctx, "T2 decay  M_xy", 56, y2 - 6, { serif: true, i: true, s: 12 });
      const sig = TIS.map(S), mx = Math.max(...sig);
      const R = narrow ? Math.min(w / 2 - 50, h * 0.45 / 2 - 10) : Math.min(w * 0.46 / 2 - 14, h / 2 - 34), cx = narrow ? w / 2 - 30 : w * 0.52 + 20 + R, cy = narrow ? y2 + ph + 46 + R : 20 + R;
      const g = v => { const q = Math.round(v / mx * 235 + 10); return `rgb(${q},${q},${q})`; };
      ctx.save(); ctx.fillStyle = "#0b0b0b"; ctx.fillRect(cx - R - 6, cy - R - 6, 2 * R + 12, 2 * R + 12);
      const ell = (rx, ry, f) => { ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, 2 * Math.PI); ctx.fillStyle = f; ctx.fill(); };
      ell(R * 0.86, R, g(sig[0])); ell(R * 0.8, R * 0.93, "#111"); ell(R * 0.74, R * 0.87, g(sig[2])); ell(R * 0.62, R * 0.75, g(sig[1]));
      ctx.fillStyle = g(sig[3]);
      [[-1, 1], [1, 1]].forEach(([sx]) => { ctx.beginPath(); ctx.ellipse(cx + sx * R * 0.14, cy - R * 0.05, R * 0.08, R * 0.26, sx * 0.25, 0, 2 * Math.PI); ctx.fill(); });
      ctx.restore();
      const lx = narrow ? cx + R + 14 : cx - R, ly = narrow ? cy - R + 10 : cy + R + 20;
      TIS.forEach((T, i) => { const yy = narrow ? ly + i * 18 : ly, xx = narrow ? lx : lx + i * (2 * R / 4);
        ctx.fillStyle = col[i]; ctx.fillRect(xx, yy - 8, 8, 8); txt(ctx, T.n.split(" ")[0] + " " + fmt(sig[i] / mx, 2), xx + 11, yy, { s: 10, c: C.ink2 }); });
      const wt = TR <= 800 && TE <= 30 ? "T1-weighted" : TR >= 2000 && TE >= 80 ? "T2-weighted" : TR >= 2000 && TE <= 30 ? "Proton-density" : "mixed";
      return { wt, br: TIS[sig.indexOf(mx)].n, f: fmt(42.577 * s.B0, 2) + " MHz" };
    },
  });

  const MED = [["tissue", "Soft tissue", 1.63], ["fat", "Fat", 1.38], ["muscle", "Muscle", 1.70], ["blood", "Blood", 1.61], ["bone", "Bone", 7.80], ["water", "Water / gel", 1.48], ["air", "Air", 0.0004]];
  reg("us", {
    h: 320, hm: 380, anim: true,
    ctrls: [{ k: "m1", l: "Medium 1 (near)", opts: MED.map(m => [m[0], `${m[1]} (${m[2]} MRayl)`]), v: "tissue" },
      { k: "m2", l: "Medium 2 (far)", opts: MED.map(m => [m[0], `${m[1]} (${m[2]} MRayl)`]), v: "bone" },
      { k: "f", l: "Frequency", min: 1, max: 15, step: 0.5, v: 5, f: v => fmt(v, 1) + " MHz" },
      { k: "d", l: "Depth of boundary", min: 1, max: 15, step: 0.5, v: 6, f: v => fmt(v, 1) + " cm" }],
    reads: [["R", "Reflected R = [(Z₂−Z₁)/(Z₂+Z₁)]²", "k-sig"], ["t", "Echo time 2d/c"], ["lam", "λ = c/f", "k-ctl"], ["att", "Round-trip loss (0.5 dB/cm/MHz)"]],
    cap: "c = 1540 m/s assumed for the timing. Left: the pulse travels down and an echo returns. Right: A-mode trace (amplitude ∝ √R, before attenuation).",
    draw(ctx, w, h, s, t) {
      const z1 = MED.find(m => m[0] === s.m1)[2], z2 = MED.find(m => m[0] === s.m2)[2], R = ((z2 - z1) / (z2 + z1)) ** 2;
      const c = 1540, d = s.d / 100, te = 2 * d / c, lam = c / (s.f * 1e6), att = 0.5 * s.f * 2 * s.d;
      const narrow = w < 560, gx = 20, gy = 14, gw = narrow ? w - 40 : w * 0.3, gh = narrow ? h * 0.4 : h - 30;
      const by = gy + 20 + s.d / 15 * (gh - 40);
      ctx.fillStyle = rgba(C.cm, 0.08); ctx.fillRect(gx, gy + 14, gw, by - gy - 14); ctx.fillStyle = rgba(C.accent, 0.15); ctx.fillRect(gx, by, gw, gy + gh - by);
      seg(ctx, gx, by, gx + gw, by, C.accent, 2);
      ctx.fillStyle = C.ink; ctx.fillRect(gx + gw / 2 - 22, gy, 44, 12); txt(ctx, "probe", gx + gw / 2 + 28, gy + 10, { s: 10, c: C.ink3 });
      txt(ctx, MED.find(m => m[0] === s.m1)[1], gx + 4, gy + 30, { s: 10.5, c: C.ink2 }); txt(ctx, MED.find(m => m[0] === s.m2)[1], gx + 4, by + 16, { s: 10.5, c: C.accent });
      const ph = (t * 0.6) % 1, down = ph < 0.5, yy = down ? gy + 14 + (by - gy - 14) * ph * 2 : by - (by - gy - 14) * (ph - 0.5) * 2;
      const amp = down ? 1 : Math.sqrt(R);
      if (!down || ph < 0.5) for (let k = -3; k <= 3; k++) { const a = amp * Math.cos(k * 0.6) ** 2; seg(ctx, gx + gw / 2 - 18 * a, yy + k * 3, gx + gw / 2 + 18 * a, yy + k * 3, down ? C.ctl : C.sig, 1.6); }
      if (!down && R < 0.999) for (let k = -3; k <= 3; k++) { const ty = by + (by - gy - 14) * (ph - 0.5) * 2 + k * 3; if (ty < gy + gh) seg(ctx, gx + gw / 2 - 18 * Math.sqrt(1 - R), ty, gx + gw / 2 + 18 * Math.sqrt(1 - R), ty, C.ctl, 1.2); }
      const cx = narrow ? 50 : gx + gw + 60, cy = narrow ? gy + gh + 34 : 22, cw = w - cx - 16, ch = narrow ? h - cy - 40 : h - 60;
      const tmax = 2 * 0.16 / c, cc = chart(ctx, cx, cy, cw, ch, { x: [0, tmax * 1e6], y: [0, 1.1], yt: [0, 0.5, 1], xl: "time (µs)" });
      const pulse = (u, t0, a) => a * Math.exp(-((u - t0) ** 2) / (2 * 1.2 ** 2)) * Math.abs(Math.cos((u - t0) * 2 * Math.PI * s.f / 2));
      cc.fn(u => pulse(u, 2, 1) + pulse(u, te * 1e6, Math.sqrt(R)), C.sig, 1.7, { n: 1600 });
      cc.vl(te * 1e6, C.ok, [3, 3]); cc.label(te * 1e6, 1.03, fmt(te * 1e6, 1) + " µs", C.ok, { a: "center", s: 10 });
      txt(ctx, "echo amplitude", cx + 4, cy - 8, { serif: true, i: true, s: 12 });
      return { R: fmt(R * 100, R < 0.01 ? 3 : 1) + " %", t: fmt(te * 1e6, 1) + " µs", lam: fmt(lam * 1e3, 3) + " mm", att: fmt(att, 0) + " dB" };
    },
  });

  /* ============ §9 Biomechanics ============ */
  reg("lever", {
    h: 340, hm: 330,
    ctrls: [{ k: "m", l: "Mass in hand", min: 0, max: 20, step: 0.5, v: 5, f: v => fmt(v, 1) + " kg" },
      { k: "a", l: "Biceps insertion a", min: 2, max: 8, step: 0.1, v: 4, f: v => fmt(v, 1) + " cm" },
      { k: "d", l: "Load distance d", min: 20, max: 40, step: 0.5, v: 35, f: v => fmt(v, 1) + " cm" },
      { k: "wf", l: "Forearm weight (at 15 cm)", min: 0, max: 30, step: 0.5, v: 15, f: v => fmt(v, 1) + " N" }],
    reads: [["F", "Biceps force F<sub>m</sub>", "k-sig"], ["R", "Joint reaction", "k-ctl"], ["ma", "Mechanical advantage a/d"], ["x", "F<sub>m</sub> / load"]],
    cap: "Forearm horizontal, biceps vertical, g = 9.81 m/s². ΣM about the elbow: F_m·a = W·d + w_f·15 cm. ΣF: joint reaction R = F_m − W − w_f (humerus pushes down).",
    draw(ctx, w, h, s) {
      const W = s.m * 9.81, Fm = (W * s.d + s.wf * 15) / s.a, Rj = Fm - W - s.wf;
      const ex = w * 0.16, ey = h * 0.55, sc = Math.min((w * 0.78) / 42, 12);
      const X = cm => ex + cm * sc;
      ctx.save(); ctx.lineCap = "round";
      ctx.strokeStyle = C.ink2; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex - 4, ey - h * 0.45); ctx.stroke();
      ctx.strokeStyle = C.organ || "#e9e1d2"; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(X(s.d + 2), ey); ctx.stroke();
      ctx.strokeStyle = C.ink2; ctx.lineWidth = 1.2; ctx.strokeRect(ex, ey - 6, (s.d + 2) * sc, 12);
      ctx.restore();
      circle(ctx, ex, ey, 7, C.ink, C.paper, 2); txt(ctx, "elbow", ex - 10, ey + 26, { a: "right", s: 10.5, c: C.ink3 });
      ctx.save(); ctx.strokeStyle = C.sig; ctx.lineWidth = 5; ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.moveTo(X(s.a), ey - 6); ctx.quadraticCurveTo(X(s.a) + 10, ey - h * 0.25, ex + 4, ey - h * 0.42); ctx.stroke(); ctx.restore();
      const fmax = Math.max(Fm, 50), L = f => 20 + f / fmax * (h * 0.36);
      arrow(ctx, X(s.a), ey - 6, X(s.a), ey - 6 - L(Fm), C.sig, 2.8, 11); txt(ctx, "F_m " + fmt(Fm, 0) + " N", X(s.a) + 8, ey - 6 - L(Fm) + 12, { c: C.sig, b: true, s: 11.5 });
      arrow(ctx, X(s.d), ey + 6, X(s.d), ey + 6 + L(W), C.ink, 2.2, 9); ctx.fillStyle = C.ink2; ctx.fillRect(X(s.d) - 10, ey + 6 + L(W), 20, 14);
      txt(ctx, "W " + fmt(W, 0) + " N", X(s.d) + 14, ey + 6 + L(W) / 2, { c: C.ink, s: 11 });
      if (s.wf > 0) { arrow(ctx, X(15), ey + 6, X(15), ey + 6 + L(s.wf), C.cm, 1.8, 8); txt(ctx, "w_f", X(15) + 6, ey + 26, { c: C.cm, s: 10.5 }); }
      arrow(ctx, ex, ey - 8 - L(Rj), ex, ey - 8, C.ctl, 2.4, 10); txt(ctx, "R " + fmt(Rj, 0) + " N", ex + 10, ey - 8 - L(Rj) + 10, { c: C.ctl, s: 11, b: true });
      const dimY = ey + h * 0.38; seg(ctx, ex, dimY, X(s.d), dimY, C.ink3, 1); seg(ctx, ex, dimY - 4, ex, dimY + 4, C.ink3, 1); seg(ctx, X(s.d), dimY - 4, X(s.d), dimY + 4, C.ink3, 1);
      txt(ctx, "d = " + fmt(s.d, 1) + " cm", (ex + X(s.d)) / 2, dimY - 4, { a: "center", s: 10.5, c: C.ink3 });
      seg(ctx, ex, ey + 14, X(s.a), ey + 14, C.sig, 1); txt(ctx, "a", (ex + X(s.a)) / 2, ey + 26, { a: "center", s: 11, c: C.sig, serif: true, i: true });
      return { F: fmt(Fm, 1) + " N", R: fmt(Rj, 1) + " N", ma: fmt(s.a / s.d, 3), x: "× " + fmt(Fm / Math.max(W, 1e-9), 1) };
    },
  });

  const MAT = [
    { id: "ct", n: "Cortical bone, tension", xr: 0.035, yr: 220, pts: e => e <= 0.0068 ? 17000 * e : e <= 0.028 ? 115.6 + 17.4 * (1 - Math.exp(-(e - 0.0068) / 0.006)) / (1 - Math.exp(-0.0212 / 0.006)) : NaN, end: 0.028, E: "17 GPa", y: "≈ 115 MPa", u: "≈ 133 MPa" },
    { id: "cc", n: "Cortical bone, compression", xr: 0.035, yr: 220, pts: e => e <= 0.0094 ? 17000 * e : e <= 0.02 ? 160 + 33 * Math.sin((e - 0.0094) / 0.0106 * Math.PI / 2) : NaN, end: 0.02, E: "17 GPa", y: "≈ 160 MPa", u: "≈ 193 MPa" },
    { id: "can", n: "Cancellous bone, compression", xr: 0.6, yr: 14, pts: e => e <= 0.0125 ? 400 * e : e <= 0.03 ? 5 + 0.3 * Math.sin((e - 0.0125) / 0.0175 * Math.PI) - 1.5 * Math.max(0, (e - 0.0185) / 0.0115) : e <= 0.45 ? 3.5 + (e - 0.03) * 1.2 : 4 + 60 * (e - 0.45) ** 2 / 0.15 * 0.5 + 0, end: 0.6, E: "≈ 0.4 GPa (density-dependent)", y: "≈ 5 MPa", u: "≈ 5 MPa, then collapse plateau" },
    { id: "ten", n: "Tendon, tension", xr: 0.14, yr: 120, pts: e => e <= 0.02 ? 1200 * e * e / 0.04 : e <= 0.08 ? 12 + 1200 * (e - 0.02) : e <= 0.1 ? 84 + 16 * Math.sin((e - 0.08) / 0.02 * Math.PI / 2) : e <= 0.12 ? 100 * (1 - (e - 0.1) / 0.02) : NaN, end: 0.12, E: "≈ 1.2 GPa (linear region)", y: "toe region to ≈ 2 %", u: "≈ 100 MPa" }];
  reg("stress", {
    h: 330, hm: 300,
    segs: [{ k: "mat", l: "Specimen", o: MAT.map(m => [m.id, m.n.replace(", ", " · ")]), v: "ct" }],
    ctrls: [{ k: "e", l: "Strain cursor", min: 0, max: 1, step: 0.001, v: 0.3, f: (v, s) => fmt(v * pick(s, "mat", MAT).end * 100, 2) + " %" }],
    reads: [["sg", "σ at cursor", "k-sig"], ["E", "Modulus E"], ["yu", "Yield · ultimate"], ["tough", "Toughness (area)", "k-ctl"]],
    cap: "Schematic curves built from typical textbook values (they vary with age, site, density, rate and hydration). Shaded: energy absorbed up to the cursor.",
    draw(ctx, w, h, s) {
      const m = pick(s, "mat", MAT), e = s.e * m.end;
      const [x, y, cw, ch] = box(w, h, { l: 54 });
      const c = chart(ctx, x, y, cw, ch, { x: [0, m.xr], y: [0, m.yr], xl: "strain ε", fx: v => +(v * 100).toPrecision(3) + "%" });
      c.area(u => m.pts(u) || 0, 0, e, rgba(C.ctl, 0.18));
      c.fn(m.pts, C.sig, 2.4, { to: m.end, n: 800 });
      c.vl(e, C.ctl, [3, 3]); const se = m.pts(e); if (isFinite(se)) c.dot(e, se, C.ctl, 5, true);
      txt(ctx, "stress σ (MPa)", x + 4, y - 8, { serif: true, i: true, s: 12 });
      let area = 0; const n = 400; for (let k = 0; k < n; k++) { const a = e * k / n, b = e * (k + 1) / n; area += ((m.pts(a) || 0) + (m.pts(b) || 0)) / 2 * (b - a); }
      return { sg: fmt(se, 1) + " MPa", E: m.E, yu: m.y + " · " + m.u, tough: fmt(area, 2) + " MJ/m³" };
    },
  });

  reg("visco", {
    h: 360, hm: 360,
    segs: [{ k: "mod", l: "Model", o: [["mx", "Maxwell (series)"], ["kv", "Kelvin–Voigt (parallel)"], ["sls", "Standard linear solid"]], v: "mx" },
      { k: "test", l: "Test", o: [["creep", "Creep + recovery"], ["relax", "Stress relaxation"]], v: "creep" }],
    ctrls: [{ k: "E", l: "Spring E", min: 1, max: 20, step: 0.5, v: 10, f: v => fmt(v, 1) + " MPa" },
      { k: "eta", l: "Dashpot η", min: 5, max: 100, step: 1, v: 50, f: v => v + " MPa·s" }],
    reads: [["tau", "Time constant"], ["end", "Response at the end", "k-sig"], ["note", "Behaviour"]],
    cap: "Creep: σ₀ = 1 MPa applied at t = 1 s, removed at t = 11 s (Boltzmann superposition). Relaxation: ε₀ = 5 % applied at t = 1 s and held. SLS: spring E in parallel with a Maxwell arm (E, η).",
    draw(ctx, w, h, s) {
      const { E, eta } = s, md = s.mod, creep = s.test === "creep", t1 = 1, t2 = 11, T = 20;
      const J = t => t < 0 ? 0 : md === "mx" ? 1 / E + t / eta : md === "kv" ? (1 - Math.exp(-t * E / eta)) / E : 1 / E - (1 / E - 1 / (2 * E)) * Math.exp(-t / (2 * eta / E));
      const G = t => t < 0 ? 0 : md === "mx" ? E * Math.exp(-t * E / eta) : md === "kv" ? E : E + E * Math.exp(-t * E / eta);
      const resp = creep ? u => J(u - t1) - J(u - t2) : u => 0.05 * G(u - t1);
      const inp = creep ? u => (u >= t1 && u < t2 ? 1 : 0) : u => (u >= t1 ? 0.05 : 0);
      const [x, y, cw] = box(w, h, { l: 56 }), h1 = (h - 84) * 0.25, h2 = (h - 84) * 0.75;
      const c1 = chart(ctx, x, y, cw, h1, { x: [0, T], y: [0, creep ? 1.3 : 0.065], yt: creep ? [0, 1] : [0, 0.05], fy: v => creep ? v + "" : v * 100 + "%", xlab: false });
      c1.fn(inp, C.ctl, 2, { n: 800 });
      txt(ctx, creep ? "applied σ (MPa)" : "applied ε", x + 4, y - 8, { serif: true, i: true, s: 12 });
      let ymax = 0; for (let k = 0; k <= 400; k++) ymax = Math.max(ymax, resp(k / 400 * T)); ymax = creep ? Math.max(ymax * 1.15, 0.05) : Math.max(ymax * 1.15, 0.2);
      const y2 = y + h1 + 36, c2 = chart(ctx, x, y2, cw, h2, { x: [0, T], y: [0, ymax], xl: "t (s)", fy: v => creep ? +(v * 100).toPrecision(3) + "%" : +v.toPrecision(3) + "" });
      c2.fn(resp, C.sig, 2.4, { n: 1200 });
      if (!creep && md === "kv") { arrow(ctx, c2.X(t1), c2.Y(0), c2.X(t1), y2 + 4, C.sig, 2, 9); txt(ctx, "instant: infinite stress (dashpot)", c2.X(t1) + 8, y2 + 14, { c: C.sig, s: 10.5 }); }
      txt(ctx, creep ? "strain ε" : "stress σ (MPa)", x + 4, y2 - 8, { serif: true, i: true, s: 12 });
      // model sketch
      const sx = w - 150, sy = y2 + 10; ctx.save(); ctx.strokeStyle = C.ink2; ctx.lineWidth = 1.3;
      const spring = (x0, y0, len) => { ctx.beginPath(); ctx.moveTo(x0, y0); for (let i = 1; i <= 8; i++) ctx.lineTo(x0 + i * len / 9, y0 + (i % 2 ? -6 : 6)); ctx.lineTo(x0 + len, y0); ctx.stroke(); };
      const dash = (x0, y0, len) => { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + len * 0.4, y0); ctx.moveTo(x0 + len * 0.4, y0 - 8); ctx.lineTo(x0 + len * 0.4, y0 + 8); ctx.moveTo(x0 + len * 0.3, y0 - 10); ctx.lineTo(x0 + len * 0.7, y0 - 10); ctx.lineTo(x0 + len * 0.7, y0 + 10); ctx.lineTo(x0 + len * 0.3, y0 + 10); ctx.moveTo(x0 + len * 0.7, y0); ctx.lineTo(x0 + len, y0); ctx.stroke(); };
      if (md === "mx") { spring(sx, sy + 20, 60); dash(sx + 60, sy + 20, 70); }
      else if (md === "kv") { ctx.beginPath(); ctx.moveTo(sx, sy + 4); ctx.lineTo(sx, sy + 36); ctx.moveTo(sx + 130, sy + 4); ctx.lineTo(sx + 130, sy + 36); ctx.stroke(); spring(sx, sy + 4, 130); dash(sx, sy + 36, 130); }
      else { ctx.beginPath(); ctx.moveTo(sx, sy + 4); ctx.lineTo(sx, sy + 36); ctx.moveTo(sx + 130, sy + 4); ctx.lineTo(sx + 130, sy + 36); ctx.stroke(); spring(sx, sy + 4, 130); spring(sx, sy + 36, 60); dash(sx + 60, sy + 36, 70); }
      ctx.restore();
      const tau = md === "sls" && creep ? 2 * eta / E : eta / E;
      const note = md === "mx" ? (creep ? "creeps without limit; permanent set after unloading" : "relaxes completely to zero")
        : md === "kv" ? (creep ? "bounded creep; recovers fully, slowly" : "cannot relax: stress stays E·ε₀")
        : (creep ? "instant + bounded creep; full recovery" : "relaxes to a non-zero plateau");
      return { tau: fmt(tau, 2) + " s", end: creep ? fmt(resp(T) * 100, 3) + " % (strain)" : fmt(resp(T), 3) + " MPa", note };
    },
  });

  /* ============ §10 Biomaterials ============ */
  const MODS = [
    ["Hydrogel", 1e-5, 1e-3, "poly"], ["Silicone", 1e-3, 5e-2, "poly"], ["UHMWPE", 0.5, 1, "poly"], ["PMMA", 2, 3, "poly"], ["PEEK", 3, 4, "poly"],
    ["Cancellous bone", 0.1, 2, "bone"], ["Cortical bone", 15, 20, "bone"], ["Pyrolytic carbon", 20, 30, "carb"], ["Hydroxyapatite (dense)", 70, 120, "cer"],
    ["Ti-6Al-4V", 110, 114, "met"], ["316L stainless", 190, 200, "met"], ["Zirconia", 200, 210, "cer"], ["CoCrMo", 210, 240, "met"], ["Alumina", 380, 380, "cer"]];
  reg("modulus", {
    h: 420, hm: 440,
    segs: [{ k: "view", l: "View", o: [["mod", "Young's moduli"], ["comp", "Composite (rule of mixtures)"]], v: "mod" }],
    ctrls: [{ k: "mat", l: "Compare with cortical bone", opts: MODS.map((m, i) => [i, m[0]]), v: 9, when: s => s.view === "mod" },
      { k: "vf", l: "Fibre fraction V<sub>f</sub>", min: 0, max: 1, step: 0.01, v: 0.6, f: v => fmt(v * 100, 0) + " %", when: s => s.view === "comp" },
      { k: "ef", l: "Fibre E<sub>f</sub>", min: 1, max: 500, log: true, v: 230, f: v => fmt(v, 1) + " GPa", when: s => s.view === "comp" },
      { k: "em", l: "Matrix E<sub>m</sub>", min: 0.1, max: 50, log: true, v: 3.5, f: v => fmt(v, 2) + " GPa", when: s => s.view === "comp" }],
    reads: [["a", "—", "k-sig"], ["b", "—"]],
    cap: "Typical approximate ranges (log scale). Ink: metals · maroon: ceramics · blue: polymers · grey: carbon · red band: bone.",
    draw(ctx, w, h, s, t, inst) {
      const labs = inst.host.querySelectorAll(".rd .k");
      if (s.view === "mod") {
        labs[0].textContent = "Selected E"; labs[1].textContent = "Mismatch vs cortical (≈ 18 GPa)";
        const col = { poly: C.ctl, bone: C.sig, carb: C.ink3, cer: C.accent, met: C.ink };
        const lw = Math.min(170, w * 0.36), [x, y, cw, ch] = box(w, h, { l: lw, t: 10, b: 36 });
        const c = chart(ctx, x, y, cw, ch, { x: [1e-5, 1e3], y: [0, MODS.length], logx: true, yt: [], fx: v => v >= 1 ? v + "" : v.toExponential(0).replace("e-", "e−") });
        ctx.fillStyle = rgba(C.sig, 0.08); ctx.fillRect(c.X(15), y, c.X(20) - c.X(15), ch);
        const rh = ch / MODS.length;
        MODS.forEach(([n, a, b, k], i) => { const yy = y + (i + 0.5) * rh, on = i === +s.mat;
          txt(ctx, n, x - 8, yy + 4, { a: "right", s: on ? 11.5 : 10.5, b: on, c: on ? C.ink : C.ink2 });
          const x0 = c.X(a), x1 = Math.max(c.X(b), x0 + 4); ctx.fillStyle = col[k]; ctx.globalAlpha = on ? 1 : 0.65; ctx.fillRect(x0, yy - rh * 0.28, x1 - x0, rh * 0.56); ctx.globalAlpha = 1;
          if (on) { ctx.strokeStyle = C.ctl; ctx.lineWidth = 2; ctx.strokeRect(x0 - 3, yy - rh * 0.4, x1 - x0 + 6, rh * 0.8); } });
        txt(ctx, "E (GPa)", x + cw, y + ch + 30, { a: "right", serif: true, i: true, s: 12 });
        const m = MODS[+s.mat], mid = Math.sqrt(m[1] * m[2]);
        return { a: m[1] === m[2] ? fmt(m[1], 3) + " GPa" : `${fmt(m[1], 3)}–${fmt(m[2], 3)} GPa`, b: "× " + fmt(mid / 18, mid / 18 < 0.01 ? 5 : 2) + (mid > 30 ? "  → stress shielding risk" : "") };
      }
      labs[0].textContent = "Iso-strain (Voigt) E = V_f E_f + V_m E_m"; labs[1].textContent = "Iso-stress (Reuss) 1/E = V_f/E_f + V_m/E_m";
      const { vf, ef, em } = s, up = v => v * ef + (1 - v) * em, lo = v => 1 / (v / ef + (1 - v) / em);
      const [x, y, cw, ch] = box(w, h, { l: 56 });
      const c = chart(ctx, x, y, cw, ch, { x: [0, 1], y: [0, Math.max(ef, em) * 1.08], xl: "fibre volume fraction V_f", fx: v => v * 100 + "%" });
      c.area(up, 0, 1, rgba(C.ctl, 0.07));
      c.fn(up, C.sig, 2.2); c.fn(lo, C.ctl, 2.2); c.vl(vf, C.ink3, [3, 3]); c.dot(vf, up(vf), C.sig, 5, true); c.dot(vf, lo(vf), C.ctl, 5, true);
      c.label(0.62, up(0.62), "along fibres (upper bound)", C.sig, { dy: -8, s: 10.5 }); c.label(0.4, lo(0.4), "across fibres (lower bound)", C.ctl, { dy: -8, s: 10.5 });
      txt(ctx, "E_c (GPa)", x + 4, y - 8, { serif: true, i: true, s: 12 });
      return { a: fmt(up(vf), 2) + " GPa", b: fmt(lo(vf), 2) + " GPa" };
    },
  });

  const SPEC = {
    plga: { n: "PLGA scaffold", b: [[2995, 0.25, 30, "C–H stretch (CH₃)"], [2950, 0.2, 25, "C–H stretch"], [1750, 0.95, 22, "C=O ester stretch"], [1450, 0.35, 18, "CH₃ bend"], [1380, 0.3, 14, "CH₃ bend"], [1180, 0.75, 30, "C–O–C stretch"], [1090, 0.7, 30, "C–O stretch"]] },
    ha: { n: "Hydroxyapatite", b: [[3570, 0.25, 8, "O–H stretch (lattice)"], [1090, 0.8, 30, "PO₄³⁻ ν₃"], [1035, 0.95, 32, "PO₄³⁻ ν₃"], [962, 0.35, 8, "PO₄³⁻ ν₁"], [630, 0.25, 8, "O–H libration"], [603, 0.6, 12, "PO₄³⁻ ν₄"], [565, 0.6, 12, "PO₄³⁻ ν₄"]] },
    col: { n: "Collagen (protein)", b: [[3300, 0.6, 120, "Amide A: N–H stretch"], [2930, 0.2, 30, "C–H stretch"], [1650, 0.9, 30, "Amide I: C=O stretch"], [1550, 0.7, 28, "Amide II: N–H bend + C–N"], [1450, 0.3, 18, "CH₂ bend"], [1240, 0.4, 25, "Amide III"], [1080, 0.25, 30, "C–O (carbohydrate)"]] },
  };
  reg("ftir", {
    h: 320, hm: 300,
    segs: [{ k: "sp", l: "Sample", o: Object.entries(SPEC).map(([k, v]) => [k, v.n]), v: "plga" }],
    ctrls: [{ k: "nu", l: "Cursor wavenumber", min: 400, max: 4000, step: 5, v: 1750, f: v => v + " cm⁻¹" }],
    reads: [["lam", "λ = 10⁴ / ν̃", "k-ctl"], ["band", "Nearest band", "k-sig"]],
    cap: "Schematic transmittance spectra with the characteristic bands (positions from standard tables; shapes illustrative). FTIR axes run from 4000 down to 400 cm⁻¹.",
    pointer(s, px, py, type) { if (type === "down" && s._c) { s.nu = Math.round(Math.max(400, Math.min(4000, s._c.iX(px))) / 5) * 5; return true; } },
    draw(ctx, w, h, s) {
      const sp = SPEC[s.sp], A = nu => sp.b.reduce((a, [c, d, wd]) => a + d / (1 + ((nu - c) / wd) ** 2), 0);
      const Tr = nu => 100 * Math.exp(-1.6 * A(nu));
      const [x, y, cw, ch] = box(w, h, { l: 50 });
      const c = chart(ctx, x, y, cw, ch, { x: [4000, 400], y: [0, 105], yt: [0, 50, 100], xt: [4000, 3500, 3000, 2500, 2000, 1500, 1000, 500], xl: "wavenumber (cm⁻¹)", fx: v => String(v) });
      s._c = c;
      c.fn(Tr, C.sig, 1.8, { n: 2000 });
      sp.b.forEach(([cen, d, wd, lab], i) => { if (d < 0.3) return; c.label(cen, Tr(cen), String(cen), C.ink3, { a: "center", dy: 14, s: 9.5 }); });
      c.vl(s.nu, C.ctl, null, 1.4);
      txt(ctx, "transmittance (%)", x + 4, y - 8, { serif: true, i: true, s: 12 });
      const nb = sp.b.reduce((best, b) => Math.abs(b[0] - s.nu) < Math.abs(best[0] - s.nu) ? b : best, sp.b[0]);
      return { lam: fmt(1e4 / s.nu, 3) + " µm", band: Math.abs(nb[0] - s.nu) < 80 ? `${nb[3]} (${nb[0]})` : "no strong band here" };
    },
  });

  const ROUTES = {
    es: { n: "Electrospinning", fs: "fibres ≈ 0.1–10 µm", cells: "no (high voltage, solvents)", ctl: "fibre size, alignment (collector speed)", lim: "small pores limit cell infiltration" },
    fdm: { n: "3D printing (FDM)", fs: "struts ≈ 100–500 µm", cells: "no (melt)", ctl: "designed pore size and geometry", lim: "resolution limited by nozzle" },
    bio: { n: "Bioprinting", fs: "strands ≈ 150–500 µm", cells: "yes: cell-laden bioink", ctl: "placement of cells and materials", lim: "shear stress, soft constructs" },
    salt: { n: "Salt leaching", fs: "pores = salt size, ≈ 50–500 µm", cells: "no (solvents)", ctl: "pore size via salt sieving", lim: "poor interconnection, thin sections" },
    fd: { n: "Freeze-drying", fs: "pores ≈ 20–200 µm", cells: "no", ctl: "freezing rate → pore size; directional → aligned", lim: "irregular pores, weak" },
    gas: { n: "Gas foaming", fs: "pores ≈ 100–500 µm", cells: "no", ctl: "gas pressure and release rate", lim: "many closed pores, skin layer" } };
  reg("scaffold", {
    h: 340, hm: 360,
    segs: [{ k: "rt", l: "Route", o: Object.entries(ROUTES).map(([k, v]) => [k, v.n]), v: "es" }],
    ctrls: [{ k: "al", l: "Collector speed (alignment)", min: 0, max: 1, step: 0.01, v: 0.2, f: v => v < 0.33 ? "static (random)" : v < 0.7 ? "slow" : "fast (aligned)", when: s => s.rt === "es" }],
    reads: [["fs", "Feature size"], ["cells", "Cells during fabrication", "k-ctl"], ["ctl", "You control"], ["lim", "Main limitation", "k-sig"]],
    cap: "Schematic micro-structure of each route (not to a single scale). Electrospinning: drag the collector speed to align the fibres.",
    draw(ctx, w, h, s) {
      const sq = Math.min(w - 28, h - 28), x0 = (w - sq) / 2, y0 = 12, r = V.rng(17);
      ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, sq, sq); ctx.clip(); ctx.fillStyle = C.paper2; ctx.fillRect(x0, y0, sq, sq);
      const R = s.rt;
      if (R === "es") { for (let i = 0; i < 140; i++) { const a0 = (r() - 0.5) * Math.PI * (1 - s.al * 0.95), cx = x0 + r() * sq, cy = y0 + r() * sq, L = sq * 0.9;
          ctx.strokeStyle = rgba(C.ink, 0.55); ctx.lineWidth = 0.8 + r() * 1.4; ctx.beginPath(); ctx.moveTo(cx - Math.cos(a0) * L, cy - Math.sin(a0) * L);
          ctx.quadraticCurveTo(cx + (r() - 0.5) * 40 * (1 - s.al), cy + (r() - 0.5) * 40 * (1 - s.al), cx + Math.cos(a0) * L, cy + Math.sin(a0) * L); ctx.stroke(); } }
      else if (R === "fdm" || R === "bio") { const n = 7, gap = sq / n;
        for (let layer = 0; layer < 2; layer++) for (let i = 0; i < n; i++) { const p = (i + 0.5) * gap; ctx.fillStyle = layer ? rgba(C.ink, 0.35) : rgba(C.ink, 0.55);
          if (layer) ctx.fillRect(x0, y0 + p - gap * 0.18, sq, gap * 0.36); else ctx.fillRect(x0 + p - gap * 0.18, y0, gap * 0.36, sq); }
        if (R === "bio") for (let i = 0; i < 120; i++) { const k = Math.floor(r() * n), p = (k + 0.5) * gap, along = r() * sq;
          const [cx, cy] = r() < 0.5 ? [x0 + p + (r() - 0.5) * gap * 0.3, y0 + along] : [x0 + along, y0 + p + (r() - 0.5) * gap * 0.3]; circle(ctx, cx, cy, 2.6, C.paper, C.sig, 0.8); } }
      else { ctx.fillStyle = rgba(C.ink, 0.5); ctx.fillRect(x0, y0, sq, sq);
        const pores = R === "salt" ? 55 : R === "gas" ? 40 : 70;
        for (let i = 0; i < pores; i++) { const cx = x0 + r() * sq, cy = y0 + r() * sq; ctx.fillStyle = C.paper2; ctx.beginPath();
          if (R === "salt") { const a = 10 + r() * 18; ctx.save(); ctx.translate(cx, cy); ctx.rotate(r() * Math.PI); ctx.rect(-a / 2, -a / 2, a, a); ctx.restore(); }
          else if (R === "gas") { const a = 8 + r() * 22; ctx.arc(cx, cy, a, 0, 2 * Math.PI); }
          else { ctx.ellipse(cx, cy, 4 + r() * 5, 14 + r() * 18, 0.15 * (r() - 0.5), 0, 2 * Math.PI); }
          ctx.fill(); }
        if (R === "gas") { ctx.strokeStyle = rgba(C.ink, 0.75); ctx.lineWidth = 6; ctx.strokeRect(x0, y0, sq, sq); } }
      ctx.restore(); ctx.strokeStyle = C.ink3; ctx.strokeRect(x0 + 0.5, y0 + 0.5, sq, sq);
      const ro = ROUTES[R];
      return { fs: ro.fs, cells: ro.cells, ctl: ro.ctl, lim: ro.lim };
    },
  });
})();
