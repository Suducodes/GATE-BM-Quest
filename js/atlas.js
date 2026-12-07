/* The body atlas: outline, organs, callouts (each mapped to plates), bench icons, Thread I. */
(function () {
  const O = { x: 420, y: 34 };
  const HALF = [
    [0, 20], [22, 24], [35, 40], [38, 62], [34, 86], [26, 102], [16, 112], [15, 124], [17, 136],
    [36, 144], [62, 150], [80, 160], [88, 180], [92, 215], [97, 258], [104, 302], [111, 344],
    [116, 366], [122, 386], [124, 408], [119, 428], [110, 432], [104, 418], [101, 398], [97, 376],
    [91, 346], [84, 306], [78, 262], [73, 224], [68, 200], [63, 214], [60, 246], [57, 280],
    [60, 306], [68, 334], [72, 370], [71, 420], [65, 472], [58, 518], [61, 556], [56, 604],
    [48, 650], [56, 664], [52, 676], [26, 677], [22, 664], [22, 640], [18, 590], [16, 540],
    [15, 512], [11, 460], [6, 410], [0, 392],
  ];
  function closedPath(pts, k = 0.5) {
    const n = pts.length; let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      const c1 = [p1[0] + (p2[0] - p0[0]) * k / 3, p1[1] + (p2[1] - p0[1]) * k / 3];
      const c2 = [p2[0] - (p3[0] - p1[0]) * k / 3, p2[1] - (p3[1] - p1[1]) * k / 3];
      d += `C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0]},${p2[1]}`;
    }
    return d + "Z";
  }
  const left = HALF.slice(1, -1).map(([x, y]) => [-x, y]).reverse();
  const OUTLINE = closedPath([...HALF, ...left], 0.85);

  const BODY = `
  <defs><pattern id="hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <line x1="0" y1="0" x2="0" y2="4" stroke="var(--body-line)" stroke-width=".7" opacity=".55"/></pattern></defs>
  <g id="o-gantry">
    <path class="gantry" d="M-150,180 A170,170 0 0 1 150,180"/><path class="gantry" d="M-150,330 A170,170 0 0 0 150,330"/>
    ${Array.from({ length: 13 }, (_, i) => { const a = (-150 + i * 10) * Math.PI / 180, r1 = 170, r2 = 176;
      return `<line class="gantry-t" x1="${(Math.cos(a) * r1).toFixed(1)}" y1="${(255 + Math.sin(a) * r1).toFixed(1)}" x2="${(Math.cos(a) * r2).toFixed(1)}" y2="${(255 + Math.sin(a) * r2).toFixed(1)}"/>`; }).join("")}
  </g>
  <path class="bodyline" d="${OUTLINE}"/>
  <line class="spine" x1="0" y1="140" x2="0" y2="378"/>
  <g id="o-brain"><path class="org" d="M-27,60 C-31,34 -14,25 0,26 C14,25 31,34 27,60 C17,65 -17,65 -27,60Z"/>
    <path class="org-line" d="M0,27 V62 M-20,40 c5,4 10,-3 14,2 M-22,52 c6,-3 9,4 15,0 M20,40 c-5,4 -10,-3 -14,2 M22,52 c-6,-3 -9,4 -15,0"/></g>
  <g id="o-eye"><ellipse class="org" cx="-13" cy="74" rx="5.5" ry="2.6"/><ellipse class="org" cx="13" cy="74" rx="5.5" ry="2.6"/></g>
  <path id="o-thyroid" class="org" d="M-11,134 C-13,125 -4,125 -2,131 L2,131 C4,125 13,125 11,134 C9,141 -9,141 -11,134Z"/>
  <g id="o-lungs"><path class="org" d="M-12,168 C-32,162 -56,186 -57,228 C-59,252 -51,262 -39,260 C-27,258 -14,250 -10,240 C-8,214 -8,186 -12,168Z"/>
    <path class="org" d="M12,168 C32,162 56,186 57,228 C59,252 51,262 39,260 C31,259 25,255 23,249 C30,240 29,226 21,223 C14,212 12,190 12,168Z"/>
    <path class="org-line" d="M-6,150 V166 M-6,166 l-10,10 M6,166 l10,10 M-6,150 h12 M6,150 V166"/></g>
  <g id="o-heart"><path class="org" d="M2,222 C8,213 20,213 24,221 C31,217 39,224 35,236 C31,248 19,256 12,261 C5,252 -3,244 -3,234 C-3,228 -1,224 2,222Z"/>
    <path class="org-line" d="M12,222 C14,232 16,244 12,258 M4,232 C10,236 18,236 30,232"/><circle class="pulse" cx="16" cy="238" r="12"/></g>
  <path id="o-liver" class="org" d="M-56,264 C-40,254 -10,254 6,259 C3,271 -20,283 -50,287 C-58,281 -60,271 -56,264Z"/>
  <path id="o-stomach" class="org" d="M14,263 C30,257 46,263 46,277 C46,293 30,301 20,297 C14,293 22,285 14,279 C10,273 10,267 14,263Z"/>
  <g id="o-kidney"><ellipse class="org-dash" cx="-36" cy="303" rx="8" ry="13"/><ellipse class="org-dash" cx="36" cy="303" rx="8" ry="13"/></g>
  <g id="o-gut"><rect class="org" x="-34" y="302" width="68" height="52" rx="22"/>
    <path class="org-line" d="M-22,314 h40 c6,0 6,9 0,9 h-40 c-6,0 -6,9 0,9 h40 c6,0 6,9 0,9 h-40"/></g>
  <ellipse id="o-bladder" class="org" cx="0" cy="370" rx="11" ry="8"/>
  <g id="o-femur"><path class="bone" d="M34,378 C40,374 48,378 46,388 L42,505 C48,510 48,524 40,526 C34,527 30,522 31,514 L36,390 C32,386 30,381 34,378Z"/>
    <path class="cancel" d="M35,380 C40,376 46,379 45,388 L44,404 L37,404 L36,390 C33,386 32,382 35,380Z"/>
    <path class="cancel" d="M42,498 C46,506 47,520 40,524 C34,525 31,520 32,513 L33,498Z"/></g>
  <g id="o-implant"><circle class="implant" cx="-37" cy="380" r="6.5"/><path class="implant" d="M-35,386 L-31,392 L-35,452 L-40,452 L-42,394Z"/></g>
  <g id="o-knee"><path class="bone" d="M-46,506 C-38,500 -30,504 -31,514 C-31,524 -44,526 -47,518Z"/><ellipse class="org" cx="-40" cy="524" rx="7" ry="4"/></g>
  <ellipse id="o-biceps" class="org" cx="84" cy="222" rx="6.5" ry="24" transform="rotate(-5 84 222)"/>
  <g id="o-cuff"><rect class="cuff" x="-97" y="210" width="24" height="20" rx="3" transform="rotate(5 -85 220)"/><path class="org-line" d="M-74,222 C-60,232 -60,250 -72,262"/></g>
  <g id="o-gsr"><circle class="elec" cx="-112" cy="402" r="2.6"/><circle class="elec" cx="-106" cy="412" r="2.6"/></g>
  <rect id="o-spo2" class="cuff" x="108" y="418" width="14" height="12" rx="3"/>
  <g id="o-einth"><path class="einth" d="M-66,168 L66,168 L44,394Z"/>
    <circle class="elec" cx="-66" cy="168" r="3.6"/><circle class="elec" cx="66" cy="168" r="3.6"/><circle class="elec" cx="44" cy="394" r="3.6"/></g>
  <g id="o-skin"><circle class="org-dash" cx="58" cy="150" r="5"/></g>`;

  // side, anchor (body coords), label y, title, sections, organ ids, plates it opens
  const CALLS = [
    { id: "eeg", side: "L", a: [-16, 44], y: 62, t: "EEG · nervous system", s: "§6 §7", hl: ["o-brain"], plates: ["6b", "7d"], where: "Brain rhythms, evoked activity, and the neurons that make them." },
    { id: "eog", side: "L", a: [-14, 74], y: 112, t: "EOG · ERG", s: "§6", hl: ["o-eye"], plates: ["6b"], where: "The eye's standing potential and the retina's flash response." },
    { id: "endo", side: "L", a: [-6, 133], y: 162, t: "Endocrine system", s: "§7", hl: ["o-thyroid"], plates: ["7d", "7a"], where: "Hormones, feedback loops and homeostasis." },
    { id: "resp", side: "L", a: [-36, 205], y: 214, t: "Respiration · ventilator", s: "§6 §7", hl: ["o-lungs"], plates: ["7c", "6d"], where: "Lung volumes, gas exchange, and the machines that breathe for patients." },
    { id: "bp", side: "L", a: [-90, 222], y: 266, t: "Blood pressure · cuff", s: "§6", hl: ["o-cuff"], plates: ["6c"], where: "From the cuff on the arm to catheter-tip transducers." },
    { id: "gi", side: "L", a: [-24, 274], y: 318, t: "Gastro-intestinal", s: "§7", hl: ["o-liver", "o-stomach", "o-gut"], plates: ["7c"], where: "Digestion, absorption and the liver." },
    { id: "gsr", side: "L", a: [-112, 402], y: 392, t: "GSR · skin", s: "§6", hl: ["o-gsr"], plates: ["6b", "6e"], where: "Skin conductance, electrodes, and electrical safety." },
    { id: "implant", side: "L", a: [-38, 420], y: 452, t: "Implants · biomaterials", s: "§10", hl: ["o-implant"], plates: ["10a", "10b"], where: "What implants are made of and how we characterise them." },
    { id: "joint", side: "L", a: [-42, 516], y: 534, t: "Joints · gait analysis", s: "§9", hl: ["o-knee"], plates: ["9a", "9c"], where: "Forces at joints, levers, gait, and soft tissue." },
    { id: "img", side: "R", a: [128, 145], y: 62, t: "Medical imaging", s: "§8 · X-RAY CT SPECT PET MRI US", hl: ["o-gantry"], plates: ["8a", "8b", "8c", "8d"], where: "How each modality forms an image, and what it can and can't see." },
    { id: "cell", side: "R", a: [58, 150], y: 128, t: "Cell · tissues · homeostasis", s: "§7", hl: ["o-skin"], plates: ["7a", "10c"], where: "Membranes, ion gradients, and engineered tissue." },
    { id: "emg", side: "R", a: [86, 214], y: 196, t: "EMG · muscle", s: "§6 §9", hl: ["o-biceps"], plates: ["6b", "7d", "9a"], where: "Motor units, their signals, and the forces muscles make." },
    { id: "ecg", side: "R", a: [22, 240], y: 262, t: "ECG · pacemaker · defib", s: "§6 §7", hl: ["o-heart", "o-einth"], plates: ["7b", "6a", "4c", "6d"], thread: true, where: "Conduction, the cardiac cycle and every instrument that reads or drives it." },
    { id: "renal", side: "R", a: [40, 306], y: 326, t: "Excretory · dialysis", s: "§6 §7", hl: ["o-kidney"], plates: ["7c", "6d"], where: "Filtration by the kidney and by the haemodialyser." },
    { id: "spo2", side: "R", a: [119, 424], y: 400, t: "Pulse oximetry", s: "§6", hl: ["o-spo2"], plates: ["6d"], where: "Two wavelengths, one ratio, one saturation." },
    { id: "bone", side: "R", a: [44, 460], y: 470, t: "Bone · cortical, cancellous", s: "§9", hl: ["o-femur"], plates: ["9b", "10a"], where: "Stress, strain, and why bone remodels." },
  ];
  const BENCH = [
    { sec: 1, t: "Engineering Mathematics", ic: `<path class="l" d="M10 12 h-4 v32 h4 M46 12 h4 v32 h-4"/><text x="13" y="25">2</text><text x="34" y="25">1</text><text x="13" y="40">1</text><text x="34" y="40">2</text><path class="a" d="M20 50 l4 -4 4 4"/>` },
    { sec: 2, t: "Electrical Circuits", ic: `<path class="l" d="M6 14 h10 l2 -4 4 8 4 -8 4 8 4 -8 2 4 h14 v10 M50 34 v10 h-14 M28 44 h-22 v-30 M36 40 v8 M30 40 v8"/><path class="a" d="M46 24 c4 0 4 3 0 3 c4 0 4 3 0 3 c4 0 4 4 0 4"/>` },
    { sec: 3, t: "Signals and Systems", ic: `<rect class="f" x="5" y="9" width="46" height="34" rx="3"/><path class="g" d="M5 26 h46 M28 9 v34"/><path class="s" d="M8 30 h9 l2 -3 2 3 h3 l2 6 3 -20 3 18 2 -2 h6 c2 -4 4 -4 6 0 h3"/><path class="l" d="M18 49 h20"/>` },
    { sec: 4, t: "Analog & Digital Electronics", ic: `<path class="f" d="M16 12 v32 l26 -16Z"/><path class="l" d="M6 20 h10 M6 36 h10 M42 28 h10 M19 20 h5 M21.5 17.5 v5 M19 36 h5"/>` },
    { sec: 5, t: "Measurements & Control", ic: `<path class="l" d="M8 38 A20 20 0 0 1 48 38"/><path class="l" d="M12 30 l3 2 M28 18 v4 M44 30 l-3 2"/><path class="a" d="M28 38 L39 22"/><circle class="f" cx="28" cy="38" r="3"/><path class="l" d="M6 46 h44"/>` },
    { sec: 10, t: "Tissue Engineering Lab", ic: `<rect class="f" x="6" y="14" width="44" height="28" rx="4"/><path class="a" d="M12 22 h14 c4 0 4 12 8 12 h12"/><path class="l" d="M12 34 h10 M36 22 h8"/><circle class="l" cx="12" cy="22" r="1.5"/><circle class="l" cx="46" cy="34" r="1.5"/>` },
  ];
  // Thread I: one ECG beat followed through the syllabus
  const THREAD = [
    ["§7", "Heart", "The SA node fires; ~1 mV reaches the skin", "7b"],
    ["§6", "Electrodes", "The beat, buried under 50 Hz hum and drift", "6a"],
    ["§4", "Instrumentation amp", "Keep the difference, reject the common", "4c"],
    ["§3", "Filters", "High-pass removes drift; a notch or null removes 50 Hz", "3d"],
    ["§3 §4", "Sample & ADC", "Nyquist, then quantise to discrete levels", "4d"],
    ["§3", "DFT", "A 72 bpm beat = harmonics of 1.2 Hz", "3d"],
  ];
  window.ATLAS = { O, BODY, CALLS, BENCH, THREAD };
})();
