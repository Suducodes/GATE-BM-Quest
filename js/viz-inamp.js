/* Plate 4c: the instrumentation amplifier (ported from the approved prototype).
   v_d = v1 − v2, v_cm = (v1 + v2)/2, v_out = A_d v_d + A_cm v_cm, CMRR_dB = 20 log10(A_d/A_cm)
   3-op-amp IA: G = (1 + 2R1/R_G)(R3/R2); stage-1 common-mode gain = 1.
   Difference stage with resistor tolerance ε, K = R3/R2: worst-case CMRR ≈ (1 + K)/(4ε); overall ≈ G1 × that. */
(function () {
  const V = window.VIZ, { reg, C, fmt, eng, txt, seg } = V;
  const HUM = 300; // mV common-mode hum
  const R1 = 25e3, R2 = 10e3, R3 = 10e3;

  function trace(ctx, x, y, w, h, fn, range, color, lw = 1.5) {
    const n = Math.round(w * 1.5);
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.beginPath();
    for (let k = 0; k <= n; k++) { const u = k / n, v = fn(u), yy = y + h / 2 - (v / range) * (h / 2); k ? ctx.lineTo(x + u * w, yy) : ctx.moveTo(x + u * w, yy); }
    ctx.stroke(); ctx.restore();
  }
  function axes(ctx, x, y, w, h, label, scale) {
    seg(ctx, x, y + h / 2 + 0.5, x + w, y + h / 2 + 0.5, C.rule2, 1);
    txt(ctx, label, 12, y + 16, { serif: true, i: true, s: 14, c: C.ink2 });
    txt(ctx, scale, 12, y + 31, { s: 11, c: C.ink3 });
  }
  function zigH(x1, x2, y, n = 6, a = 6) {
    const lead = 8, w = (x2 - x1 - 2 * lead) / n; let d = `M${x1},${y} H${x1 + lead}`;
    for (let i = 0; i < n; i++) d += ` L${x1 + lead + w * (i + 0.25)},${y - a} L${x1 + lead + w * (i + 0.75)},${y + a}`;
    return d + ` L${x2 - lead},${y} H${x2}`;
  }
  function zigV(x, y1, y2, n = 6, a = 6) {
    const lead = 8, h = (y2 - y1 - 2 * lead) / n; let d = `M${x},${y1} V${y1 + lead}`;
    for (let i = 0; i < n; i++) d += ` L${x - a},${y1 + lead + h * (i + 0.25)} L${x + a},${y1 + lead + h * (i + 0.75)}`;
    return d + ` L${x},${y2 - lead} V${y2}`;
  }
  function circuit(small) {
    const gnd = (x, y) => `<path class="w" d="M${x},${y} v8 M${x - 10},${y + 8} h20 M${x - 6},${y + 12} h12 M${x - 2},${y + 16} h4"/>`;
    return `<svg class="circ" viewBox="0 0 740 430" role="img" aria-label="Three op-amp instrumentation amplifier">
      ${small ? "" : `<rect class="box" x="86" y="30" width="200" height="360" rx="6"/><text class="bt" x="96" y="24">STAGE 1 · BUFFERED GAIN</text>
      <rect class="box" x="296" y="30" width="350" height="360" rx="6"/><text class="bt" x="306" y="24">STAGE 2 · DIFFERENCE AMP</text>`}
      <path class="w" d="M40,70 H150 M40,350 H150"/>
      <circle class="tm" cx="40" cy="70" r="4"/><circle class="tm" cx="40" cy="350" r="4"/>
      <text class="lb" x="18" y="58">v₁</text><text class="lb" x="18" y="338">v₂</text>
      <path class="oa" d="M150,50 L150,130 L230,90Z"/><text class="pm" x="155" y="75">+</text><text class="pm" x="155" y="115">−</text><text class="lb" x="168" y="95">A₁</text>
      <path class="w" d="M150,110 H110 V170 M230,90 H310"/>
      <g data-part="r1"><path class="w" d="M110,170 H140"/><path class="r" d="${zigH(140, 220, 170)}"/><path class="w" d="M220,170 H260 V90"/></g>
      <g data-part="rg"><path class="r" d="${zigV(110, 170, 250)}"/></g>
      ${small ? "" : `<path class="flow" data-flow d="M110,176 V244" style="display:none"/>`}
      <path class="oa" d="M150,290 L150,370 L230,330Z"/><text class="pm" x="155" y="315">−</text><text class="pm" x="155" y="355">+</text><text class="lb" x="168" y="335">A₂</text>
      <path class="w" d="M110,250 V310 H150 M230,330 H310"/>
      <g data-part="r1"><path class="w" d="M110,250 H140"/><path class="r" d="${zigH(140, 220, 250)}"/><path class="w" d="M220,250 H260 V330"/></g>
      <g data-part="r2"><path class="r" d="${zigH(310, 400, 90)}"/><path class="r" d="${zigH(310, 400, 330)}"/></g>
      <path class="w" d="M400,90 H450 V190 H500 M400,330 H450 V230 H500"/>
      <g data-part="r3"><path class="r" d="${zigH(450, 560, 90)}"/><path class="r" d="${zigH(450, 600, 330)}"/></g>
      <path class="w" d="M560,90 H580"/>${gnd(580, 90)}
      <path class="w" d="M600,330 H620 V210 M580,210 H700"/>
      <path class="oa" d="M500,170 L500,250 L580,210Z"/><text class="pm" x="505" y="195">+</text><text class="pm" x="505" y="235">−</text><text class="lb" x="518" y="215">A₃</text>
      <circle class="tm" cx="700" cy="210" r="4"/>
      ${[[110, 170], [110, 250], [260, 90], [260, 330], [450, 90], [450, 330], [620, 210]].map(([x, y]) => `<circle class="jn" cx="${x}" cy="${y}" r="3"/>`).join("")}
      <text class="lb" x="172" y="160">R₁</text><text class="lb" x="172" y="276">R₁</text>
      <text class="lb" x="70" y="215" style="fill:var(--ctl);font-weight:600">R<tspan font-size="10" dy="3">G</tspan></text>
      <text class="lb" x="346" y="78">R₂</text><text class="lb" x="346" y="318">R₂</text>
      <text class="lb" x="497" y="78">R₃</text><text class="lb" x="517" y="318">R₃</text>
      <text class="lb" x="708" y="200">v<tspan font-size="10" dy="3">out</tspan></text>
      ${small ? "" : `<text class="nv" data-n="v1" x="48" y="92"></text><text class="nv" data-n="v2" x="48" y="372"></text>
      <text class="nv" data-n="o1" x="266" y="122"></text><text class="nv" data-n="o2" x="266" y="310"></text>
      <text class="nv" data-n="irg" x="122" y="214"></text><text class="nv" data-n="out" x="640" y="240"></text>`}
    </svg>`;
  }
  V.inampCircuit = circuit;

  reg("cmproblem", {
    plain: true, anim: true,
    html: () => `<canvas class="vcv" style="height:360px"></canvas>
      <div class="ruler"><div class="eyebrow" style="margin-bottom:6px">To scale</div>
        <div class="rr"><span class="k-cm">Hum (common)</span><span class="bar2"><i style="width:100%;background:var(--cm)"></i></span><span class="num k-cm">300 mV</span></div>
        <div class="rr"><span class="k-sig">ECG (difference)</span><span class="bar2"><i style="width:max(2px,0.333%);background:var(--sig)"></i></span><span class="num k-sig">1 mV</span></div></div>`,
    cap: "Both electrode traces look like pure hum at this scale. Window 2.5 s.",
    draw(ctx, w, h, s, t) {
      const rows = [["v₁  (right arm)", "±400 mV", u => HUM * Math.sin(2 * Math.PI * 50 * (t - (1 - u) * 2.5)) + V.ecg(t - (1 - u) * 2.5) / 2, 400, C.cm],
        ["v₂  (left arm)", "±400 mV", u => HUM * Math.sin(2 * Math.PI * 50 * (t - (1 - u) * 2.5)) - V.ecg(t - (1 - u) * 2.5) / 2, 400, C.cm],
        ["v₁ − v₂", "±1.5 mV", u => V.ecg(t - (1 - u) * 2.5), 1.5, C.sig]];
      const rh = h / 3;
      rows.forEach(([lab, sc, fn, rng, col], i) => {
        const y = i * rh; axes(ctx, 0, y, w, rh, lab, sc);
        if (i === 2 && !s.unlocked) { txt(ctx, "predict first →  what survives the subtraction?", Math.min(150, w * 0.3), y + rh / 2 + 4, { b: true, s: 12, c: C.ink3 }); return; }
        trace(ctx, 140, y + 6, w - 156, rh - 12, fn, rng, col, i === 2 ? 1.8 : 1);
      });
    },
  });

  reg("cmrr", {
    plain: true, anim: true, h: 300,
    ctrls: [{ k: "cmrr", l: "CMRR", min: 40, max: 120, step: 1, v: 60, f: v => v + " dB" }],
    reads: [["ad", "A<sub>d</sub> (fixed)"], ["acm", "A<sub>cm</sub> = A<sub>d</sub> / CMRR", "k-cm"], ["ecg", "ECG at output", "k-sig"], ["hum", "Hum at output", "k-cm"]],
    cap: "Amplifier output. Input: 1 mV ECG + 300 mV hum. Rails at ±3.5 V. Window 2.5 s.",
    draw(ctx, w, h, s, t) {
      const acm = 1000 / 10 ** (s.cmrr / 20);
      axes(ctx, 0, 0, w, h, "v_out", "±3.5 V");
      const x = 110, ww = w - 126, rng = 3.5, clip = v => Math.max(-3.5, Math.min(3.5, v));
      [-3.5, 3.5].forEach(r => { const y = h / 2 - (r / rng) * (h / 2 - 10); seg(ctx, x, y, x + ww, y, C.ink3, 1, [4, 4]); });
      const tt = u => t - (1 - u) * 2.5;
      trace(ctx, x, 10, ww, h - 20, u => acm * HUM / 1000 * Math.sin(2 * Math.PI * 50 * tt(u)), rng, C.cm, 1);
      trace(ctx, x, 10, ww, h - 20, u => clip(V.ecg(tt(u)) + acm * HUM / 1000 * Math.sin(2 * Math.PI * 50 * tt(u))), rng, C.sig, 1.6);
      return { ad: "1000", acm: acm >= 0.01 ? fmt(acm, 3) : acm.toExponential(1), ecg: "1 V", hum: eng(acm * HUM / 1000, "V") };
    },
  });

  reg("inamp", {
    plain: true,
    segs: [{ k: "mode", l: "Apply at the inputs", o: [["diff", "1 mV difference"], ["cm", "300 mV common"]], v: "diff" }],
    html: () => `<div class="eq inamp-eq"><div class="row">G = (1 + <span class="term" data-hl="r1">2R₁</span> / <span class="term" data-hl="rg">R<sub>G</sub></span>) · (<span class="term" data-hl="r3">R₃</span> / <span class="term" data-hl="r2">R₂</span>)</div></div>${circuit(false)}`,
    ctrls: [{ k: "rg", l: "R<sub>G</sub>", min: 50, max: 50000, log: true, v: 100, f: v => eng(v, "Ω") }],
    reads: [["g1", "Stage 1, differential gain", "k-ctl"], ["gcm", "Stage 1, common-mode gain", "k-cm"], ["G", "Overall G", "k-ctl"], ["gdb", "G in dB"]],
    cap: "R₁ = 25 kΩ, R₂ = R₃ = 10 kΩ. Hover (or tap) a symbol in the formula to find it in the circuit.",
    mount(host) {
      host.querySelectorAll(".term").forEach(tm => {
        const on = v => { host.querySelectorAll(`[data-part="${tm.dataset.hl}"]`).forEach(p => p.classList.toggle("hot", v)); tm.classList.toggle("hot", v); };
        tm.addEventListener("mouseenter", () => on(true)); tm.addEventListener("mouseleave", () => on(false));
        tm.addEventListener("click", () => { on(true); setTimeout(() => on(false), 1200); });
      });
    },
    draw(ctx, w, h, s, t, inst) {
      const host = inst.host, g1 = 1 + 2 * R1 / s.rg, G = g1 * R3 / R2, d = s.mode === "diff";
      const set = (n, text, c) => { const e = host.querySelector(`[data-n="${n}"]`); if (e) { e.textContent = text; e.setAttribute("class", "nv " + c); } };
      if (d) { set("v1", "+0.5 mV", "sig"); set("v2", "−0.5 mV", "sig"); set("o1", "+" + eng(0.5e-3 * g1, "V"), "sig"); set("o2", "−" + eng(0.5e-3 * g1, "V"), "sig");
        set("irg", "i = " + eng(1e-3 / s.rg, "A"), "ctl"); set("out", eng(1e-3 * G, "V"), "sig"); }
      else { ["v1", "v2", "o1", "o2"].forEach(n => set(n, "300 mV", "cm")); set("irg", "i = 0", "cm"); set("out", "0 V (ideal)", "cm"); }
      const fl = host.querySelector("[data-flow]"); if (fl) fl.style.display = d ? "" : "none";
      return { g1: fmt(g1, 1), gcm: "1", G: fmt(G, 1), gdb: fmt(20 * Math.log10(G), 1) + " dB" };
    },
  });

  reg("matching", {
    plain: true,
    html: () => `<div class="dbwrap"><div class="eyebrow" style="margin-bottom:22px">Where the rejection comes from</div>
      <div class="dbstack"><div class="p p1" data-p="1"></div><div class="p p2" data-p="2"></div><div class="tgt" style="left:${100 / 160 * 100}%"><span>100 dB</span></div></div>
      <div class="dbscale"><span>0 dB</span><span>40</span><span>80</span><span>120</span><span>160 dB</span></div>
      <div class="dbkey"><span><i style="background:var(--ctl)"></i>from stage-1 gain: 20 log G₁</span><span><i style="background:color-mix(in srgb,var(--ctl) 55%,var(--ink3))"></i>from resistor matching</span><span class="k-ok">┆ a common target for ECG front ends</span></div></div>`,
    ctrls: [{ k: "g1", l: "Stage-1 gain G₁", min: 1, max: 1000, log: true, v: 100, f: v => fmt(v, v < 10 ? 1 : 0) },
      { k: "tol", l: "Tolerance ε", min: 1e-4, max: 0.05, log: true, v: 0.01, f: v => fmt(v * 100, 2) + " %" }],
    reads: [["c2", "CMRR, stage 2"], ["tot", "CMRR, total", "k-ctl"], ["hum", "Hum at output", "k-cm"], ["ecg", "ECG at output", "k-sig"]],
    cap: "K = 1. Worst-case estimate; op-amp CMRR and cable imbalance are ignored here.",
    draw(ctx, w, h, s, t, inst) {
      const host = inst.host, c2 = 2 / (4 * s.tol), d1 = 20 * Math.log10(s.g1), d2 = 20 * Math.log10(c2), tot = d1 + d2;
      const p1 = host.querySelector('[data-p="1"]'), p2 = host.querySelector('[data-p="2"]');
      p1.style.width = (d1 / 160 * 100) + "%"; p1.textContent = d1 >= 14 ? fmt(d1, 0) + " dB" : "";
      p2.style.width = (d2 / 160 * 100) + "%"; p2.textContent = fmt(d2, 0) + " dB";
      const acm = s.g1 / 10 ** (tot / 20);
      return { c2: fmt(d2, 1) + " dB", tot: `<span style="color:${tot >= 100 ? "var(--ok)" : "var(--ctl)"}">${fmt(tot, 1)} dB</span>`, hum: eng(acm * HUM / 1000, "V"), ecg: eng(s.g1 * 1e-3, "V") };
    },
  });
})();
