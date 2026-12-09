/* GATE BM Quest: the app. Hash routes, local progress, practice, spaced review, mock test, dashboard. */
(function () {
  const D = window.GBQ_DATA, A = window.ATLAS, V = window.VIZ;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const app = $("#app");
  const PL = Object.fromEntries(D.plates.map(p => [p.id, p]));
  const QS = D.questions, QI = Object.fromEntries(QS.map(q => [q.id, q]));
  const byPlate = {}, bySec = {};
  QS.forEach(q => { if (q.plate) (byPlate[q.plate] = byPlate[q.plate] || []).push(q); (bySec[q.sec] = bySec[q.sec] || []).push(q); });
  const platesOf = sec => D.plates.filter(p => p.sec === sec);
  const SEC = D.sections, SECS = Object.keys(SEC).map(Number).sort((a, b) => a - b);
  const DAY = 864e5, INT = [1, 3, 7, 16, 35];
  const RANKS = [[0, "Reader"], [150, "Bench hand"], [600, "Lab regular"], [1500, "Instrument maker"], [3000, "Examiner-ready"]];

  /* ---------------- text helpers ---------------- */
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const fx = s => s == null ? "" : String(s)
    .replace(/([A-Za-zα-ωΑ-Ω0-9)\]′])_\{([^}]+)\}/g, "$1<sub>$2</sub>")
    .replace(/([A-Za-zα-ωΑ-Ω)\]′])_([A-Za-z0-9α-ω]+)/g, "$1<sub>$2</sub>")
    .replace(/\^\{([^}]+)\}/g, "<sup>$1</sup>")
    .replace(/([A-Za-z0-9)\]])\^([−-]?[A-Za-z0-9.]+)/g, "$1<sup>$2</sup>");
  const fe = s => fx(esc(s));
  const fmt = V.fmt;
  const secLabel = n => n === 0 ? "GA" : "§" + n;
  const RT = window.ROUTE;
  const pct = x => Math.round(x * 100) + "%";
  const localDay = (t = Date.now()) => { const d = new Date(t); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  function shuffle(a, r = Math.random) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  /* ---------------- store ---------------- */
  const KEY = "gbq-v1";
  const blank = () => ({ v: 1, q: {}, fr: {}, pr: {}, mocks: [], mock: null, days: [], boss: {} });
  let S = (() => { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return Object.assign(blank(), s); } catch (e) { /* fresh start */ } return blank(); })();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage full or blocked */ } paintMast(); }
  function touchDay() { const d = localDay(); if (!S.days.includes(d)) S.days.push(d); }
  function record(id, ok) {
    const r = S.q[id] || (S.q[id] = { a: 0, f: null, c: 0, l: 0, b: 0, d: 0 });
    r.a++; if (r.f === null) r.f = ok ? 1 : 0; if (ok) r.c = 1; r.l = ok ? 1 : 0; r.t = Date.now();
    if (ok) { r.b = Math.min(5, r.b + 1); r.d = Date.now() + INT[r.b - 1] * DAY; } else { r.b = 0; r.d = Date.now() + 10 * 60e3; }
    touchDay(); save();
  }
  const qr = id => S.q[id];
  const isDue = id => { const r = qr(id); return !!r && r.d <= Date.now(); };
  const dueList = () => QS.filter(q => isDue(q.id));
  const mastery = qs => qs.length ? qs.filter(q => qr(q.id) && qr(q.id).c).length / qs.length : 0;
  const plateM = pid => mastery(byPlate[pid] || []);
  const plateDue = pid => (byPlate[pid] || []).some(q => isDue(q.id));
  const secM = sec => mastery(bySec[sec] || []);
  const secDue = sec => (bySec[sec] || []).some(q => isDue(q.id));
  function xp() {
    let x = 0; QS.forEach(q => { const r = qr(q.id); if (r && r.c) x += 10 * q.marks; });
    Object.values(S.fr).forEach(a => { x += 2 * a.length; });
    return x;
  }
  const rank = x => RANKS.filter(r => x >= r[0]).pop()[1];
  function streak() {
    const set = new Set(S.days); let n = 0, t = Date.now();
    if (!set.has(localDay(t))) t -= DAY;
    while (set.has(localDay(t))) { n++; t -= DAY; }
    return n;
  }
  function secAcc(sec) {
    const at = (bySec[sec] || []).filter(q => qr(q.id) && qr(q.id).f !== null);
    return { n: at.length, acc: at.length ? at.filter(q => qr(q.id).f === 1).length / at.length : 0 };
  }
  // readiness: section accuracy (first attempts) weighted by the exam's marks split; sections with < 5 answers excluded
  const WEIGHT = { 0: 15, 1: 13, 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 8: 8, 9: 8, 10: 8 };
  function readiness() {
    let w = 0, sum = 0, n = 0;
    SECS.forEach(s => { const a = secAcc(s); n += a.n; if (a.n >= 5) { w += WEIGHT[s]; sum += WEIGHT[s] * a.acc; } });
    return { est: w ? sum / w : null, cover: w / 99, n };
  }

  /* ---------------- masthead ---------------- */
  function paintMast() {
    const due = dueList().length, x = xp();
    $("#mDue").textContent = due; $("#mDue").parentElement.classList.toggle("due", due > 0);
    $("#mStreak").textContent = streak();
    $("#mRank").textContent = rank(x); $("#mRank").title = x + " XP";
    $("#navDue").textContent = due ? due : "";
  }

  /* ---------------- question cards ---------------- */
  const negTxt = q => q.type === "MCQ" ? `wrong: −${q.marks === 1 ? "1/3" : "2/3"}` : "no negative";
  function qcard(q, n, opts = {}) {
    const r = qr(q.id), tagSec = opts.showSec ? `<span class="pill">${secLabel(q.sec)}${q.plate ? " · " + q.plate : ""}</span>` : "";
    return `<div class="qcard" data-id="${q.id}">
      <div class="qtag"><span class="pill t">Q${n} · ${q.type}</span><span class="pill">${q.marks} mark${q.marks > 1 ? "s" : ""}</span>${tagSec}
        <span class="pill neg">${negTxt(q)}</span>${q.v ? `<span class="pill ver" title="The answer key is recomputed by the build-time verifier">verified</span>` : ""}
        ${r && !opts.exam ? `<span class="pill was ${r.l ? "ok" : "no"}" title="Your last attempt">${r.l ? "last: right" : "last: wrong"}</span>` : ""}</div>
      <div class="qtext">${fx(q.q)}</div>
      ${q.type === "NAT" ? `<div class="nat"><input type="text" inputmode="decimal" autocomplete="off" placeholder="your answer" aria-label="Numerical answer"></div>`
        : `<div class="opts">${q.o.map((o, j) => `<button class="opt" data-j="${j}"><span class="L">${q.type === "MSQ" ? "☐" : "ABCD"[j]}</span><span>${fx(o)}</span></button>`).join("")}</div>`}
      ${opts.exam ? "" : `<div class="qact"><button class="btn primary sub">Submit</button><span class="verdict"></span></div>`}
      <div class="hint" hidden></div><div class="sol" hidden></div></div>`;
  }
  function selector(card, q) {
    let sel = new Set();
    card.querySelectorAll(".opt").forEach(b => b.addEventListener("click", () => {
      if (b.disabled) return; const j = +b.dataset.j;
      if (q.type === "MSQ") { sel.has(j) ? sel.delete(j) : sel.add(j); b.classList.toggle("sel"); b.querySelector(".L").textContent = sel.has(j) ? "☑" : "☐"; }
      else { sel = new Set([j]); card.querySelectorAll(".opt").forEach(x => x.classList.toggle("sel", x === b)); }
      card.dispatchEvent(new Event("pick"));
    }));
    return {
      get() { if (q.type === "NAT") { const raw = card.querySelector("input").value.trim().replace("−", "-").replace(",", "."); const v = parseFloat(raw); return raw === "" || isNaN(v) ? null : v; } return sel.size ? new Set(sel) : null; },
      clear() { sel.clear(); card.querySelectorAll(".opt").forEach(x => { x.classList.remove("sel"); if (q.type === "MSQ") x.querySelector(".L").textContent = "☐"; }); const i = card.querySelector("input"); if (i) i.value = ""; },
    };
  }
  function grade(q, ans) {
    if (ans === null || ans === undefined) return null;
    if (q.type === "NAT") return ans >= q.rng[0] - 1e-9 && ans <= q.rng[1] + 1e-9;
    if (q.type === "MSQ") return ans.size === q.a.length && q.a.every(x => ans.has(x));
    return ans.has(q.a);
  }
  const marksFor = (q, ok) => ok === null ? 0 : ok ? q.marks : q.type === "MCQ" ? -q.marks / 3 : 0;
  function keyText(q) { return q.type === "NAT" ? (q.rng[0] === q.rng[1] ? fmt(q.rng[0], 4) : `${fmt(q.rng[0], 4)} to ${fmt(q.rng[1], 4)}`) : q.type === "MSQ" ? q.a.map(i => "ABCD"[i]).join(", ") : "ABCD"[q.a]; }
  function reveal(card, q, ansSet) {
    card.querySelectorAll(".opt").forEach((x, j) => { x.disabled = true; const right = q.type === "MSQ" ? q.a.includes(j) : j === q.a;
      if (right) x.classList.add("right"); else if (x.classList.contains("sel") || (ansSet && ansSet.has && ansSet.has(j))) x.classList.add("wrong"); });
    const inp = card.querySelector("input"); if (inp) inp.disabled = true;
    const s = card.querySelector(".sol"); s.hidden = false;
    const whys = q.why ? q.why.map((w, j) => w ? `<div><b>${"ABCD"[j]}</b> — ${fx(w)}</div>` : "").join("") : "";
    s.innerHTML = `<div class="eyebrow">Worked solution · key ${keyText(q)}</div>${fx(q.sol)}${q.type === "NAT" ? `<div class="rngnote">Accepted range: ${keyText(q)}</div>` : ""}${whys ? `<div class="why"><div class="eyebrow" style="margin-top:8px">Why the traps are tempting</div>${whys}</div>` : ""}`;
  }
  // practice: first attempt scored (and recorded for review); a wrong first try unlocks a hint and one unscored retry
  function wirePractice(host, qs, onScore) {
    host.querySelectorAll(".qcard").forEach(card => {
      const q = QI[card.dataset.id], ui = selector(card, q); let tries = 0;
      const sub = card.querySelector(".sub"), v = card.querySelector(".verdict");
      const go = () => {
        const ans = ui.get();
        if (ans === null) { v.className = "verdict"; v.textContent = q.type === "NAT" ? "enter a number" : "choose an option"; return; }
        const ok = grade(q, ans); tries++;
        if (tries === 1) {
          record(q.id, ok); const d = marksFor(q, ok); onScore && onScore(d, q);
          v.className = "verdict " + (ok ? "ok" : "no");
          v.textContent = ok ? `correct · +${q.marks}` : `incorrect · ${d ? "−" + (q.marks === 1 ? "1/3" : "2/3") : "0"}`;
          if (!ok) { const h = card.querySelector(".hint"); h.hidden = false; h.innerHTML = `<b>HINT UNLOCKED</b><br>${fx(q.hint)}`; ui.clear(); sub.textContent = "Try again"; return; }
        } else { v.className = "verdict " + (ok ? "ok" : "no"); v.textContent = ok ? "correct on retry · unscored" : "still incorrect"; }
        sub.disabled = true; reveal(card, q, ans instanceof Set ? ans : null);
      };
      sub.addEventListener("click", go);
      const inp = card.querySelector("input"); if (inp) inp.addEventListener("keydown", e => { if (e.key === "Enter") go(); });
    });
  }

  /* ---------------- drawer ---------------- */
  const drawer = $("#drawer"), scrim = $("#scrim");
  function openDrawer(html) {
    $("#drawerBody").innerHTML = html; drawer.classList.add("open"); scrim.classList.add("open"); drawer.setAttribute("aria-hidden", "false"); $("#drawerX").focus();
  }
  function closeDrawer() { drawer.classList.remove("open"); scrim.classList.remove("open"); drawer.setAttribute("aria-hidden", "true"); }
  scrim.addEventListener("click", closeDrawer); $("#drawerX").addEventListener("click", closeDrawer);
  document.addEventListener("keydown", e => { if (e.key === "Escape") { closeDrawer(); const c = $("#calc"); if (c) c.hidden = true; } });
  drawer.addEventListener("click", e => { if (e.target.closest("a[href^='#']")) closeDrawer(); });
  function plateState(pid) { const m = plateM(pid), due = plateDue(pid), seen = (S.fr[pid] || []).length;
    return due ? ["d", "REVIEW DUE"] : m >= 0.8 ? ["m", "MASTERED"] : (m > 0 || seen) ? ["p", "IN PROGRESS"] : ["n", "NOT STARTED"]; }
  function plateList(pids) {
    return `<ul class="lessons">${pids.map(pid => { const p = PL[pid], [c, lab] = plateState(pid);
      return `<li class="${c}"><span class="dot"></span><span><a href="#/p/${pid}">${secLabel(p.sec)} · ${esc(p.title)} →</a></span><span class="tag">${lab}</span></li>`; }).join("")}</ul>`;
  }

  /* ================= HOME: the ascent (one trail, GA → §10 → mock) ================= */
  function missionCard(i) {
    const R = RT.status(S), st = RT.STOPS[i], s = R.ST[i], cur = i === R.cur;
    const stat = s.done ? ["Cleared", "var(--ok)"] : cur ? ["You are here", "#9c2a1f"] : s.touched ? ["In progress", "var(--warn)"] : ["Ahead on the trail", "var(--ink3)"];
    const where = st.kind === "exam" ? "The summit" : (st.kind === "cp" ? `Camp ${st.sec}` : `Mission ${RT.pad(st.mno)} of ${RT.MISSIONS}`) + ` · ${secLabel(st.sec)} ${esc(RT.SHORT[st.sec])}`;
    let b = `<div class="eyebrow">${where}</div><h3>${esc(st.kind === "cp" ? "Section test" : st.title)}</h3><p class="where serif"><i>${esc(st.sub || "")}</i></p>
      <div class="mc-stat"><i style="background:${stat[1]}"></i>${stat[0]}</div>`;
    if (i > R.cur && !s.done) b += `<p class="mc-note">This is ahead of where you are on the trail. It is open: jump ahead whenever you like. The trail only recommends an order.</p>`;
    if (st.kind === "m") {
      const qs = byPlate[st.id] || [], c = t => qs.filter(q => q.type === t).length, nf = st.p.frames.length;
      b += `<ol class="mc-frames">${st.p.frames.map((f, k) => `<li class="${s.seen.includes(k) ? "seen" : ""}"><a href="#/p/${st.id}/${k}">${esc(f.t)}</a><span>${s.seen.includes(k) ? "✓" : ""}</span></li>`).join("")}
        <li class="${s.nq && s.ok / s.nq >= .8 ? "seen" : ""}"><a href="#/p/${st.id}/${nf}">Practice: ${qs.length} questions (${c("MCQ")} MCQ · ${c("MSQ")} MSQ · ${c("NAT")} NAT)</a><span>${s.ok}/${s.nq}</span></li></ol>
        <p class="mc-note">Cleared when every frame is read and ${Math.ceil(.8 * qs.length)} of the ${qs.length} practice questions are right.</p>`;
    } else if (st.kind === "ga") b += `<p class="mc-note">${s.nq} original GATE-style items: verbal, quantitative, analytical and spatial reasoning. Cleared at ${Math.ceil(.8 * s.nq)} right (${s.ok} so far). GA is 15 of the 100 marks.</p>`;
    else if (st.kind === "cp") b += `<p class="mc-note">10 questions under exam rules: no hints, negative marking. Score 50% to make camp. ${s.best != null ? `Best so far: <b>${s.best}%</b>.` : ""}</p>`;
    else b += `<p class="mc-note">The whole paper under real conditions: 65 questions, 3 hours, negative marking, the question palette and the on-screen calculator.${s.n ? ` Mocks taken: <b>${s.n}</b>.` : ""}</p>`;
    b += `<div class="row-btns"><a class="btn primary" href="${RT.href(st, s)}">${s.done ? "Revisit" : s.touched ? "Continue" : "Start"} →</a>${st.kind !== "exam" ? `<a class="btn" href="#/s/${st.sec}">${secLabel(st.sec)} overview</a>` : ""}</div>`;
    openDrawer(b);
  }
  function ascent() {
    const R = RT.status(S), cs = RT.STOPS[R.cur], go = RT.href(cs, R.ST[R.cur]);
    const nDone = k => RT.STOPS.filter((x, i) => k.includes(x.kind) && R.ST[i].done).length;
    const L = (svg, t) => `<span><svg width="22" height="16" viewBox="0 0 22 16">${svg}</svg>${t}</span>`;
    app.innerHTML = `<div class="ascent">
      <section class="as-top wrap">
        <div><div class="eyebrow">Survey sheet · GATE 2027 Biomedical Engineering · the official IIT Madras syllabus</div>
          <h1 class="serif">The <i>ascent</i></h1>
          <p class="lede serif">One marked trail from the foothills of General Aptitude to the summit: the full mock. Each section is a region, each topic a mission, and each region ends at a camp, its section test. Walk it stop by stop; every stop stays open if you want to range ahead.</p></div>
        <div class="as-pos"><div class="eyebrow">Your position</div>
          <div class="as-elev"><b>${Math.round(R.elev)}</b><span>of the paper's 100 marks<br>climbed so far</span></div>
          <div class="as-nums"><div><b>${nDone(["m", "ga"])}</b>/${RT.MISSIONS} missions</div><div><b>${nDone(["cp"])}</b>/11 camps</div><div><b>${R.cleared}</b>/${RT.STOPS.length} stops</div></div>
          <div class="eyebrow" style="margin-top:16px">Next on the trail</div><div class="as-next serif">${esc(RT.stopName(cs))}</div>
          <div class="row-btns"><a class="btn primary" href="${go}">Continue →</a><button class="btn" id="asSeek">Show me on the map</button></div></div>
      </section>
      <div class="as-legend wrap">
        ${L(`<circle cx="11" cy="8" r="5" fill="#2b2620"/>`, "mission cleared")}${L(`<circle cx="11" cy="8" r="5" fill="#efe7d6" stroke="#2b2620" stroke-width="1.5"/><path d="M11 3A5 5 0 0 1 11 13Z" fill="#2b2620"/>`, "started")}
        ${L(`<circle cx="11" cy="8" r="5" fill="#efe7d6" stroke="#2b2620" stroke-width="1.5"/>`, "ahead")}${L(`<path d="M11 2L18 14L4 14Z" fill="#efe7d6" stroke="#2b2620" stroke-width="1.5"/>`, "camp: section test")}
        ${L(`<line x1="1" y1="8" x2="21" y2="8" stroke="#9c2a1f" stroke-width="2.6"/>`, "walked")}${L(`<line x1="1" y1="8" x2="21" y2="8" stroke="#9c2a1f" stroke-width="1.8" stroke-dasharray="5 4" opacity=".7"/>`, "trail ahead")}
        ${L(`<path d="M1 12Q11 1 21 12" fill="none" stroke="#8a643a" stroke-width="1"/>`, "contours: the ground rises toward the summit")}</div>
      <div class="wrap"><div class="as-views" role="tablist" aria-label="Map view">
          <button class="as-vbtn" data-v="relief" role="tab">Relief model <em>3D</em></button><button class="as-vbtn" data-v="sheet" role="tab">Survey sheet <em>2D</em></button>
          <span class="as-vhint" id="asHint"></span></div>
        <div class="as-relief" id="asRelief" hidden><div class="as-rctl"><button class="btn" id="asWhole">Whole map</button><button class="btn" id="asHere">Where I am</button></div></div>
        <div class="as-sheet" id="asSheet"></div>
        <p class="as-note">Elevation is the share of the 100-mark paper the trail has covered: GA 15, Engineering Mathematics 13, and the 72 core marks spread over §2–§10 (about 8 each; GATE does not fix a per-section split). The terrain is drawn for this sheet, not a real place.</p>
        ${foot()}</div>
      <div class="as-bar"><div class="in"><div class="as-pf" id="asPf"></div>
        <div class="as-bn"><span class="eyebrow">Next</span><span class="serif nm">${esc(RT.stopName(cs))}</span><a class="btn primary" href="${go}">Continue →</a></div></div></div>
    </div>`;
    let sh = null, rel = null;
    const can3d = !!window.PANORAMA && (() => { try { return !!document.createElement("canvas").getContext("webgl2"); } catch (e) { return false; } })();
    const narrow = matchMedia("(max-width: 719px)").matches;
    let view = localStorage.getItem("gbq-view") || (can3d && !narrow ? "relief" : "sheet");
    if (!can3d) view = "sheet";
    function show(v) {
      view = v; localStorage.setItem("gbq-view", v);
      $$(".as-vbtn").forEach(b => { b.classList.toggle("on", b.dataset.v === v); b.setAttribute("aria-selected", b.dataset.v === v); });
      $("#asRelief").hidden = v !== "relief"; $("#asSheet").hidden = v !== "sheet";
      $("#asHint").textContent = v === "relief" ? (matchMedia("(pointer: coarse)").matches ? "Drag to turn · pinch to zoom · tap a marker to open it" : "Drag to turn · right-drag to pan · wheel to zoom · click a marker to open it") : "Scroll the sheet · use ← / → to walk the stops";
      if (v === "sheet" && !sh) sh = RT.sheet($("#asSheet"), R, missionCard);
      if (v === "relief" && !rel) {
        $("#asRelief").classList.add("loading");
        setTimeout(() => {   // let the page paint before the relief is raised
          try { rel = PANORAMA.mount($("#asRelief"), R, { onPick: missionCard, res: innerWidth < 900 ? 380 : 520 }); } catch (e) { console.warn("relief", e); rel = null; }
          $("#asRelief").classList.remove("loading");
          if (!rel) { $(".as-vbtn[data-v=relief]").disabled = true; show("sheet"); return; }
          $("#asWhole").onclick = () => rel.overview(); $("#asHere").onclick = () => rel.focus();
        }, 30);
      }
    }
    $$(".as-vbtn").forEach(b => b.addEventListener("click", () => show(b.dataset.v)));
    if (!can3d) $(".as-vbtn[data-v=relief]").disabled = true;
    show(view);
    RT.profile($("#asPf"), R, missionCard);
    $("#asSeek").addEventListener("click", () => {
      if (view === "relief" && rel) { $("#asRelief").scrollIntoView({ behavior: "smooth", block: "center" }); rel.focus(); }
      else { if (!sh) show("sheet"); sh.focusCur(); }
    });
  }

  /* ================= THE ATLAS (body + bench) ================= */
  function ring(m, due, r = 8) { const C = 2 * Math.PI * r; return `<svg width="${2 * r + 6}" height="${2 * r + 6}" viewBox="0 0 ${2 * r + 6} ${2 * r + 6}" class="mring"><circle cx="${r + 3}" cy="${r + 3}" r="${r}" class="kr-bg"/><circle cx="${r + 3}" cy="${r + 3}" r="${r}" class="kr-fg${due ? " due" : ""}" stroke-dasharray="${(m * C).toFixed(1)} ${C.toFixed(1)}"/></svg>`; }
  let threadRaf = 0;
  function atlasHome() {
    const st = D.stats;
    app.innerHTML = `<div class="wrap">
      <section class="plate-head">
        <div><div class="eyebrow">Plate I · GATE 2027 Biomedical Engineering · the IIT Madras syllabus, all 10 sections + General Aptitude</div>
          <h1 class="serif">The Body <span>and</span> the Bench</h1>
          <p class="lede serif">Every topic sits where it lives: physiology and instruments on the body, the engineering that measures them on the bench. Open anything, in any order. What you haven't revisited slowly fades, and comes back for review.</p></div>
        <div class="keybox"><div class="eyebrow">Key</div><ul>
          <li>${ring(0.45, false, 8)}mastery of the topic</li><li>${ring(0.38, true, 8)}fading: review due</li>
          <li><svg width="22" height="10" viewBox="0 0 22 10"><path d="M1 5h20" class="kl-thread"/></svg>a thread joining sections</li></ul>
          <div class="eyebrow" style="margin-top:14px">Start here</div>
          <div class="starters"><a class="btn" href="#/p/4c">Sample plate: the in-amp</a><a class="btn" href="#/s/1">Begin at §1</a></div></div>
      </section>
      <section class="atlas gridpaper">
        <div class="body-pane"><svg id="atlas" viewBox="0 0 860 730" role="img" aria-label="Body atlas with topic callouts"></svg><ol class="mob-key" id="mobKey"></ol></div>
        <aside class="bench"><div class="bench-head"><div class="eyebrow">The Bench</div><div class="serif bh">Engineering that measures the body</div></div><div id="bench"></div></aside>
      </section>
      <section class="thread">
        <div class="thread-head"><div><div class="eyebrow">Thread I</div><h2 class="serif">One heartbeat, through six stations</h2></div>
          <p>Follow a single ECG from the heart to its spectrum. Each station opens a plate from a different section; the same trace, in the same colour, every time you meet it.</p></div>
        <div class="thread-strip"><canvas id="threadCv" aria-label="ECG transformed at each station"></canvas><div class="stations" id="stations"></div></div>
      </section>
      <section class="index"><div class="eyebrow">Index · the official syllabus, section by section</div><div class="idx" id="idx"></div></section>
      ${foot()}
    </div>`;
    buildAtlas(); buildBench(); buildThread(); buildIndex();
  }
  function foot() {
    const st = D.stats;
    return `<footer class="foot"><span>${st.questions} original questions (${st.byType.MCQ} MCQ · ${st.byType.MSQ} MSQ · ${st.byType.NAT} NAT) on ${st.plates} plates · ${st.computed} answer keys recomputed by the build verifier, ${st.concept} conceptual keys author-checked</span>
      <span class="mono">Syllabus: GATE 2027 BM, IIT Madras · not affiliated with GATE or IIT</span></footer>`;
  }
  function buildAtlas() {
    const svg = $("#atlas"), G = p => [A.O.x + p[0], A.O.y + p[1]];
    let html = `<g transform="translate(${A.O.x} ${A.O.y})">${A.BODY}</g>`;
    const R = 7, Cc = 2 * Math.PI * R;
    A.CALLS.forEach((c, i) => {
      const m = c.plates.reduce((a, p) => a + plateM(p), 0) / c.plates.length, due = c.plates.some(plateDue);
      const [ax, ay] = G(c.a), L = c.side === "L", ringX = L ? 214 : 626, edge = L ? 226 : 614, tx = L ? 200 : 640, elbow = L ? edge + 14 : edge - 14, an = L ? "end" : "start";
      html += `<g class="call${due ? " due" : ""}" data-i="${i}" tabindex="0" role="button" aria-label="${c.t}">
        <rect class="hit" x="${L ? 14 : 612}" y="${c.y - 16}" width="${L ? 214 : 236}" height="36"/>
        <path class="leader" d="M${ax},${ay} L${elbow},${c.y} L${edge},${c.y}"/><circle class="anchor" cx="${ax}" cy="${ay}" r="2.6"/>
        <circle class="ring-bg" cx="${ringX}" cy="${c.y}" r="${R}"/><circle class="ring" cx="${ringX}" cy="${c.y}" r="${R}" stroke-dasharray="${(m * Cc).toFixed(1)} ${Cc.toFixed(1)}" transform="rotate(-90 ${ringX} ${c.y})"/>
        <text class="t" x="${tx}" y="${c.y + 4}" text-anchor="${an}">${c.t}</text>
        <text class="s" x="${tx}" y="${c.y + 20}" text-anchor="${an}">${c.s}${due ? `<tspan class="due-t"> · REVIEW DUE</tspan>` : ""}${c.thread ? `<tspan class="due-t" style="fill:var(--sig)"> · THREAD I</tspan>` : ""}</text>
        <circle class="numdot" cx="${ax}" cy="${ay}" r="8"/><text class="num" x="${ax}" y="${ay + 3}" text-anchor="middle">${i + 1}</text></g>`;
    });
    svg.innerHTML = html;
    const mq = matchMedia("(max-width: 720px)"), fit = () => svg.setAttribute("viewBox", mq.matches ? "250 40 360 690" : "0 0 860 730");
    mq.onchange = fit; fit();
    $("#mobKey").innerHTML = A.CALLS.map((c, i) => `<li data-i="${i}" class="${c.plates.some(plateDue) ? "due" : ""}">${c.t}</li>`).join("");
    const hl = (i, on) => A.CALLS[i].hl.forEach(o => { const el = document.getElementById(o); if (!el) return;
      el.querySelectorAll(".org,.gantry").forEach(e => e.classList.toggle("hot", on)); if (el.matches(".org,.gantry")) el.classList.toggle("hot", on); });
    const open = i => { const c = A.CALLS[i];
      openDrawer(`<div class="sec">${c.s}</div><h3>${c.t}</h3><p class="where">${c.where}</p>${c.thread ? `<p class="why">Thread I starts here: this beat travels on to the instrumentation amplifier (§4), filters (§3), the ADC (§4) and the DFT (§3).</p>` : ""}
        <div class="eyebrow" style="margin-bottom:8px">Plates</div>${plateList(c.plates)}`); };
    $$(".call", svg).forEach(g => { const i = +g.dataset.i;
      g.addEventListener("mouseenter", () => hl(i, true)); g.addEventListener("mouseleave", () => hl(i, false));
      g.addEventListener("focus", () => hl(i, true)); g.addEventListener("blur", () => hl(i, false));
      g.addEventListener("click", () => open(i)); g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(i); } }); });
    $$("#mobKey li").forEach(li => li.addEventListener("click", () => open(+li.dataset.i)));
  }
  function buildBench() {
    $("#bench").innerHTML = A.BENCH.map(b => { const m = secM(b.sec), due = secDue(b.sec), np = platesOf(b.sec).length;
      return `<a class="bcard${due ? " due" : ""}" href="#/s/${b.sec}"><svg class="ic" viewBox="0 0 56 56" aria-hidden="true">${b.ic}</svg>
        <div><div class="top"><span class="bt">${b.t}</span><span class="sec">§${b.sec}</span></div>
        <div class="bs">${esc(SEC[b.sec].sub)}</div><div class="bar"><i style="width:${m * 100}%"></i></div>
        <div class="bmeta">${np} plates · ${(bySec[b.sec] || []).length} questions${due ? " · review due" : ""}</div></div></a>`; }).join("");
  }
  function buildIndex() {
    $("#idx").innerHTML = SECS.map(n => { const m = secM(n), np = platesOf(n).length;
      return `<a class="ix" href="#/s/${n}"><span class="in">${secLabel(n)}</span><div><div class="it">${esc(SEC[n].title)}</div><div class="il">${esc(SEC[n].sub)}</div>
        <div class="il mono">${np ? np + " plates · " : ""}${(bySec[n] || []).length} questions</div></div>
        <div class="ip">${pct(m)}<div class="bar"><i style="width:${m * 100}%"></i></div></div></a>`; }).join("");
  }
  function buildThread() {
    $("#stations").innerHTML = A.THREAD.map(([s, t, d, pid]) => `<a class="st open" href="#/p/${pid}"><span class="sec">${s}</span><div class="tt">${t}</div><div class="dd">${d}</div><span class="go">OPEN PLATE ${pid} →</span></a>`).join("");
    const FS = 250, NB = 10, N = Math.round(V.BEAT * NB * FS), xs = Array.from({ length: N }, (_, n) => V.ecg(n / FS)), spec = [];
    for (let k = 1; k * FS / N <= 40; k++) { let re = 0, im = 0; for (let n = 0; n < N; n++) { const a = 2 * Math.PI * k * n / N; re += xs[n] * Math.cos(a); im -= xs[n] * Math.sin(a); } spec.push([k * FS / N, Math.hypot(re, im) / N]); }
    const smax = Math.max(...spec.map(s => s[1])), cv = $("#threadCv"); let visible = true;
    new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(cv);
    cancelAnimationFrame(threadRaf);
    const draw = now => {
      if (!cv.isConnected) return; threadRaf = requestAnimationFrame(draw); if (!visible) return;
      const { ctx, w, h } = V.fit(cv), C = V.C, t = now / 1000, cols = innerWidth <= 720 ? 2 : innerWidth <= 1080 ? 3 : 6, rows = 6 / cols, cw = w / cols, rh = h / rows, tw = 2.4;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < 6; i++) {
        const x0 = (i % cols) * cw, y0 = Math.floor(i / cols) * rh, mid = y0 + rh * 0.62, pad = 14, X = u => x0 + pad + u * (cw - 2 * pad), amp = rh * 0.42;
        if (i % cols) V.seg(ctx, x0 + 0.5, y0, x0 + 0.5, y0 + rh, C.rule2, 1); if (y0) V.seg(ctx, x0, y0 + 0.5, x0 + cw, y0 + 0.5, C.rule2, 1);
        if (i === 5) { V.seg(ctx, X(0), y0 + rh - 16, X(1), y0 + rh - 16, C.ink3, 1);
          for (const [f, m] of spec) { if (m / smax < 0.01) continue; const x = X(f / 40), hh = (m / smax) * (rh - 36); V.seg(ctx, x, y0 + rh - 16, x, y0 + rh - 16 - hh, C.sig, 1.6); }
          V.txt(ctx, "0", X(0), y0 + rh - 4, { s: 10, c: C.ink3 }); V.txt(ctx, "40 Hz", X(1), y0 + rh - 4, { s: 10, c: C.ink3, a: "right" }); continue; }
        const f = u => { const tt = t - (1 - u) * tw, e = V.ecg(tt), hum = Math.sin(2 * Math.PI * 50 * tt), drift = Math.sin(2 * Math.PI * 0.27 * tt);
          if (i === 1) return [e * 0.28 + hum * 0.55 + drift * 0.25, e * 0.28 + drift * 0.25]; if (i === 2) return [e * 0.75 + hum * 0.05 + drift * 0.3]; return [e * 0.75]; };
        const n = Math.max(60, Math.round(cw * 1.6));
        if (i === 4) { const fsV = 30, q = 0.25; ctx.strokeStyle = C.sig; ctx.lineWidth = 1.5; ctx.beginPath();
          for (let k = 0; k <= n; k++) { const u = k / n, tt = t - (1 - u) * tw, ts = Math.floor(tt * fsV) / fsV, v = Math.round(V.ecg(ts) * 0.75 / q) * q, y = mid - v * amp; k ? ctx.lineTo(X(u), y) : ctx.moveTo(X(u), y); }
          ctx.stroke(); ctx.fillStyle = C.sig;
          for (let m = Math.ceil((t - tw) * fsV); m / fsV <= t; m++) { const u = 1 - (t - m / fsV) / tw; ctx.beginPath(); ctx.arc(X(u), mid - V.ecg(m / fsV) * 0.75 * amp, 1.6, 0, 7); ctx.fill(); }
          continue; }
        ctx.lineWidth = i === 1 ? 1 : 1.6; ctx.strokeStyle = i === 1 ? C.cm : C.sig; ctx.beginPath();
        for (let k = 0; k <= n; k++) { const u = k / n, y = mid - f(u)[0] * amp; k ? ctx.lineTo(X(u), y) : ctx.moveTo(X(u), y); } ctx.stroke();
        if (i === 1) { ctx.lineWidth = 1.4; ctx.strokeStyle = C.sig; ctx.beginPath(); for (let k = 0; k <= n; k++) { const u = k / n, y = mid - f(u)[1] * amp; k ? ctx.lineTo(X(u), y) : ctx.moveTo(X(u), y); } ctx.stroke(); }
      }
    };
    threadRaf = requestAnimationFrame(draw);
  }

  /* ================= SECTION ================= */
  function section(n, sub) {
    if (!(n in SEC)) return notFound();
    if (sub === "boss") return boss(n);
    const ps = platesOf(n), qs = bySec[n] || [], a = secAcc(n), best = S.boss[n];
    app.innerHTML = `<div class="pwrap">
      <div class="phead"><div class="pmeta"><a class="crumb0" href="#/">The ascent</a><span class="sec">${secLabel(n)}</span></div>
        <h1 class="serif">${esc(SEC[n].title)}</h1><p class="sub serif">${esc(SEC[n].sub)}</p>
        <div class="secstats"><div><b>${qs.length}</b>questions</div><div><b>${ps.length || "—"}</b>plates</div><div><b>${pct(secM(n))}</b>mastered</div>
          <div><b>${a.n ? pct(a.acc) : "—"}</b>first-try accuracy${a.n ? ` (${a.n})` : ""}</div></div></div>
      ${ps.length ? `<div class="plist">${ps.map((p, i) => { const m = plateM(p.id), due = plateDue(p.id), [c, lab] = plateState(p.id);
        return `<a class="pcard ${c}" href="#/p/${p.id}"><div class="pnum">${p.id}</div><div class="pbody"><div class="pt serif">${esc(p.title)}</div><div class="ps">${esc(p.sub)}</div>
          <div class="pm"><span>${p.frames.length} frames · ${(byPlate[p.id] || []).length} questions</span><span class="tag ${c}">${lab}</span></div></div>
          <div class="pring">${ring(m, due, 16)}<span>${pct(m)}</span></div></a>`; }).join("")}</div>`
        : `<div class="prose" style="max-width:760px;margin-top:10px"><p class="q">General Aptitude carries 15 of the 100 marks. These are original practice items in the GATE style; there are no plates.</p></div>
           <div class="score" id="score"></div><div class="qgrid" id="qs">${qs.map((q, i) => qcard(q, i + 1)).join("")}</div>`}
      <div class="bossbox"><div><div class="eyebrow">Section test</div><div class="serif bt2">${Math.min(10, qs.length)} questions under exam rules</div>
        <p>No hints, no retries; negative marking for wrong MCQs. Solutions after you submit. ${best != null ? `Best so far: <b>${best}%</b>.` : ""}</p></div>
        <a class="btn primary" href="#/s/${n}/boss">Start the section test</a></div>
      ${foot()}</div>`;
    if (!ps.length) { const sc = scoreTracker(qs); wirePractice($("#qs"), qs, sc); }
  }
  function scoreTracker(qs) {
    const st = { got: 0, max: qs.reduce((s, q) => s + q.marks, 0), done: 0 }, el = $("#score");
    const paint = () => { if (el) el.textContent = `This session: ${fmt(st.got, 2)} / ${st.max} marks · ${st.done} of ${qs.length} attempted`; };
    paint(); return d => { st.got += d; st.done++; paint(); };
  }

  /* ================= PLATE ================= */
  let curPlate = null, insts = [];
  function plate(pid, fi) {
    const p = PL[pid]; if (!p) return notFound();
    const nF = p.frames.length, k = Math.max(0, Math.min(nF + 1, parseInt(fi) || 0));
    const sameplate = curPlate === pid && $("#stage");
    curPlate = pid;
    if (!sameplate) {
      const th = A.THREAD.findIndex(t => t[3] === pid), ms = RT.stopOfPlate(pid);
      app.innerHTML = `<div class="pwrap">
        <div class="phead"><div class="pmeta"><a class="crumb0" href="#/s/${p.sec}">${secLabel(p.sec)} · ${esc(SEC[p.sec].title)}</a><span class="sec">PLATE ${p.id.toUpperCase()}</span>${ms ? `<a class="msn" href="#/">MISSION ${RT.pad(ms.mno)} / ${RT.MISSIONS}</a>` : ""}${th >= 0 ? `<span class="thr">THREAD I · STATION ${th + 1}</span>` : ""}</div>
          <h1 class="serif">${esc(p.title)}</h1><p class="sub serif">${esc(p.sub)}</p>
          <div class="legend"><span class="l-sig">wanted signal</span><span class="l-cm">rejected / reference</span><span class="l-ctl">what you set</span></div></div>
        <nav class="rail" id="rail" style="grid-template-columns:repeat(${nF + 2},1fr)">${p.frames.map((f, i) => `<a href="#/p/${pid}/${i}" data-i="${i}"><span class="n">${String(i + 1).padStart(2, "0")}</span><span class="t">${esc(f.t)}</span></a>`).join("")}
          <a href="#/p/${pid}/${nF}" data-i="${nF}"><span class="n">${String(nF + 1).padStart(2, "0")}</span><span class="t">Practice</span></a>
          <a href="#/p/${pid}/${nF + 1}" data-i="${nF + 1}"><span class="n">${String(nF + 2).padStart(2, "0")}</span><span class="t">The plate</span></a></nav>
        <div class="stage" id="stage"></div>
        <div class="pager"><a class="btn" id="prev">← Previous</a><span class="kbdhint">← → keys move between frames</span><a class="btn primary" id="next">Next →</a></div>
        ${th >= 0 ? threadNav(th) : ""}
        <p class="srcline">${esc(p.src)}</p></div>`;
    }
    const stage = $("#stage");
    insts = [];
    if (k < nF) {
      const f = p.frames[k];
      (S.fr[pid] = S.fr[pid] || []); if (!S.fr[pid].includes(k)) { S.fr[pid].push(k); touchDay(); save(); }
      const pkey = pid + ":" + k, answered = pkey in S.pr;
      stage.innerHTML = `<div class="frame${f.viz ? "" : " solo"}"><div class="prose"><div class="eyebrow">Frame ${k + 1} · ${esc(f.t)}</div><h2>${esc(f.h)}</h2>${fx(f.p)}
          ${f.eq.length ? `<div class="eq">${f.eq.map(e => `<div class="row">${fe(e)}</div>`).join("")}</div>` : ""}<div id="pr"></div></div>
        ${f.viz ? `<div class="fig" id="fig"></div>` : ""}</div>`;
      let inst = null;
      if (f.viz) inst = V.mount($("#fig"), f.viz, { lock: f.viz.lock && !answered });
      if (inst && answered) inst.unlock();
      if (f.predict) predict($("#pr"), f.predict, pkey, () => { if (inst) inst.unlock(); paintRail(pid); });
    } else if (k === nF) {
      const qs = byPlate[pid] || [];
      stage.innerHTML = `<div class="frame solo"><div class="practice"><div class="prose" style="max-width:780px"><div class="eyebrow">Frame ${nF + 1} · Practice</div><h2>GATE-style practice</h2>
        <p class="q">Your first attempt is scored like the exam (MCQ: −⅓ of its marks if wrong; MSQ and NAT: no negative) and goes into your review schedule. A wrong first try unlocks a hint and one more, unscored attempt.</p></div>
        <div class="score" id="score"></div><div class="qgrid" id="qs">${qs.map((q, i) => qcard(q, i + 1)).join("")}</div></div></div>`;
      wirePractice($("#qs"), qs, scoreTracker(qs));
      (S.fr[pid] = S.fr[pid] || []); if (!S.fr[pid].includes(k)) { S.fr[pid].push(k); save(); }
    } else {
      const sh = p.sheet;
      stage.innerHTML = `<div class="frame solo"><div class="sheet">
        <div class="sheet-h"><h2>Plate ${p.id} · ${esc(p.title)}</h2><span class="sec">${secLabel(p.sec)} · REVISION SHEET</span></div>
        <div class="sheet-b"><div>${pid === "4c" && V.inampCircuit ? V.inampCircuit(true) : ""}
            <div class="cell-h" style="margin-top:6px">The lines to remember</div><div class="eq" style="margin:6px 0 0">${sh.eq.map(e => `<div class="row">${fe(e)}</div>`).join("")}</div></div>
          <div><div class="cell-h">Numbers worth knowing</div><table class="vt">${sh.vals.map(([a, b]) => `<tr><td>${fe(a)}</td><td>${fe(b)}</td></tr>`).join("")}</table>
            <div class="cell-h" style="margin-top:16px">Traps GATE sets</div><ol class="traps">${sh.traps.map(t => `<li>${fe(t)}</li>`).join("")}</ol></div></div>
        ${sh.links.length ? `<div class="conn" style="grid-template-columns:repeat(${sh.links.length},1fr)">${sh.links.map(([s, t]) => `<div><span class="sec">${esc(s)}</span> ${fe(t)}</div>`).join("")}</div>` : ""}
        <div class="sheet-src">${esc(p.src)}</div></div>
        <div class="noprint sheetact"><button class="btn" onclick="print()">Print this plate</button><a class="btn" href="#/s/${p.sec}">Back to ${secLabel(p.sec)}</a><a class="btn" href="#/">Back to the trail</a></div></div>`;
      (S.fr[pid] = S.fr[pid] || []); if (!S.fr[pid].includes(k)) { S.fr[pid].push(k); save(); }
    }
    paintRail(pid, k);
    const prev = $("#prev"), next = $("#next");
    prev.href = k > 0 ? `#/p/${pid}/${k - 1}` : `#/s/${p.sec}`; prev.textContent = k > 0 ? "← Previous" : "← " + secLabel(p.sec);
    const ms = RT.stopOfPlate(pid), nst = ms ? RT.STOPS[ms.i + 1] : null;
    next.href = k < nF + 1 ? `#/p/${pid}/${k + 1}` : nst ? RT.href(nst, RT.status(S).ST[nst.i]) : `#/s/${p.sec}`;
    next.textContent = k < nF + 1 ? "Next →" : nst ? `Trail continues: ${nst.kind === "cp" ? "camp " + nst.sec + ", section test" : "mission " + RT.pad(nst.mno)} →` : "Section →";
    if (sameplate) { const r = $("#rail"); if (r.getBoundingClientRect().top < 0) scrollTo({ top: r.offsetTop - 10, behavior: "smooth" }); }
  }
  function nextPlate(pid) { const i = D.plates.findIndex(p => p.id === pid); return D.plates[i + 1] ? D.plates[i + 1].id : null; }
  function paintRail(pid, k) {
    const p = PL[pid], seen = S.fr[pid] || [];
    $$("#rail a").forEach(a => { const i = +a.dataset.i; if (k !== undefined) a.classList.toggle("on", i === k);
      const done = i < p.frames.length ? (seen.includes(i) && (!p.frames[i].predict || (pid + ":" + i) in S.pr)) : seen.includes(i);
      a.classList.toggle("done", done); });
  }
  function threadNav(i) {
    const T = A.THREAD, pv = T[i - 1], nx = T[i + 1];
    return `<div class="threadnav">${pv ? `<a class="tn" href="#/p/${pv[3]}"><span class="thr">← STATION ${i}</span><span class="serif">${pv[1]}</span></a>` : `<span class="tn"></span>`}
      <div class="tn here"><span class="thr">THREAD I · STATION ${i + 1} OF 6</span><span class="serif">${T[i][1]}</span></div>
      ${nx ? `<a class="tn r" href="#/p/${nx[3]}"><span class="thr">STATION ${i + 2} →</span><span class="serif">${nx[1]}</span></a>` : `<span class="tn"></span>`}</div>`;
  }
  function predict(host, P, key, onDone) {
    const prev = S.pr[key];
    host.innerHTML = `<div class="predict"><div class="eyebrow">Predict first</div><div class="pq">${fx(P.q)}</div>
      <div class="opts">${P.o.map((o, i) => `<button class="opt" data-i="${i}"><span class="L">${"ABCD"[i]}</span><span>${fx(o)}</span></button>`).join("")}</div><div class="fb" hidden></div></div>`;
    const show = (i, ok) => { host.querySelectorAll(".opt").forEach((x, j) => { x.disabled = true; if (j === P.a) x.classList.add("right"); });
      if (!ok && i != null) host.querySelectorAll(".opt")[i].classList.add("wrong");
      const fb = host.querySelector(".fb"); fb.hidden = false;
      fb.innerHTML = (i == null ? "" : ok ? `<b class="k-ok">Right.</b> ` : `<b class="k-sig">Not quite.</b> ${fx(P.why[i])} `) + fx(P.ex); };
    if (prev !== undefined) { show(prev.i, prev.ok); return; }
    host.querySelectorAll(".opt").forEach(b => b.addEventListener("click", () => {
      const i = +b.dataset.i, ok = i === P.a; S.pr[key] = { i, ok: ok ? 1 : 0 }; touchDay(); save(); show(i, ok); onDone && onDone(ok);
    }));
  }
  document.addEventListener("keydown", e => {
    if (!location.hash.startsWith("#/p/") || e.target.matches("input, textarea, select") || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "ArrowRight") { const n = $("#next"); if (n) location.hash = n.getAttribute("href"); }
    if (e.key === "ArrowLeft") { const p = $("#prev"); if (p) location.hash = p.getAttribute("href"); }
  });

  /* ================= SECTION TEST (boss) ================= */
  function pickSet(pool, n) {
    const ones = shuffle(pool.filter(q => q.marks === 1)), twos = shuffle(pool.filter(q => q.marks === 2));
    const want1 = Math.min(ones.length, Math.round(n * 0.45)), out = ones.slice(0, want1).concat(twos.slice(0, n - want1));
    if (out.length < n) out.push(...ones.slice(want1, want1 + n - out.length));
    return out.sort((a, b) => a.marks - b.marks);
  }
  function boss(n) {
    const qs = pickSet(bySec[n] || [], Math.min(10, (bySec[n] || []).length)), max = qs.reduce((s, q) => s + q.marks, 0);
    app.innerHTML = `<div class="pwrap"><div class="phead"><div class="pmeta"><a class="crumb0" href="#/s/${n}">${secLabel(n)} · ${esc(SEC[n].title)}</a><span class="sec">SECTION TEST</span></div>
      <h1 class="serif">${esc(SEC[n].title)}: section test</h1><p class="sub serif">${qs.length} questions · ${max} marks · exam rules: no hints, no retries.</p></div>
      <div class="qgrid one" id="qs">${qs.map((q, i) => qcard(q, i + 1, { exam: true })).join("")}</div>
      <div class="examfoot"><span id="answered">0 of ${qs.length} answered</span><button class="btn primary" id="submit">Submit the test</button></div><div id="result"></div></div>`;
    const uis = qs.map(q => { const card = $(`.qcard[data-id="${q.id}"]`), ui = selector(card, q); return { q, card, ui }; });
    const count = () => { $("#answered").textContent = `${uis.filter(u => u.ui.get() !== null).length} of ${qs.length} answered`; };
    uis.forEach(u => { u.card.addEventListener("pick", count); const i = u.card.querySelector("input"); if (i) i.addEventListener("input", count); });
    $("#submit").addEventListener("click", () => {
      const left = uis.filter(u => u.ui.get() === null).length;
      if (left && !confirm(`${left} question${left > 1 ? "s are" : " is"} unanswered. Submit anyway?`)) return;
      let got = 0, right = 0, wrong = 0;
      uis.forEach(({ q, card, ui }) => { const ans = ui.get(), ok = grade(q, ans); got += marksFor(q, ok);
        if (ok !== null) { record(q.id, ok); ok ? right++ : wrong++; }
        const v = document.createElement("div"); v.className = "verdict " + (ok ? "ok" : ok === null ? "" : "no");
        v.textContent = ok === null ? "not answered · 0" : ok ? `correct · +${q.marks}` : `incorrect · ${fmt(marksFor(q, ok), 2)}`;
        card.querySelector(".qtag").appendChild(v); reveal(card, q, ans instanceof Set ? ans : null); });
      const p = Math.max(0, Math.round(got / max * 100)); S.boss[n] = Math.max(S.boss[n] || 0, p); save();
      const cpS = RT.STOPS.find(x => x.kind === "cp" && x.sec === n), aft = cpS && RT.STOPS[cpS.i + 1];
      $("#submit").disabled = true;
      $("#result").innerHTML = `<div class="resultcard"><div class="eyebrow">Result</div><div class="big serif">${fmt(got, 2)} / ${max} marks</div>
        <p>${right} right · ${wrong} wrong · ${qs.length - right - wrong} unanswered. Every answered question is now in your review schedule.</p>
        <div class="row-btns">${p >= 50 && aft ? `<a class="btn primary" href="${RT.href(aft, RT.status(S).ST[aft.i])}">Camp made · trail continues →</a>` : ""}<button class="btn${p >= 50 ? "" : " primary"}" id="again">New test</button><a class="btn" href="#/s/${n}">Back to ${secLabel(n)}</a><a class="btn" href="#/review">Review</a></div></div>`;
      $("#result").scrollIntoView({ behavior: "smooth", block: "center" });
      $("#again").addEventListener("click", () => { boss(n); scrollTo(0, 0); });
    });
  }

  /* ================= REVIEW ================= */
  function review() {
    const due = dueList().sort((a, b) => qr(a.id).d - qr(b.id).d), batch = due.slice(0, 10);
    const upcoming = QS.filter(q => qr(q.id) && qr(q.id).d > Date.now()).sort((a, b) => qr(a.id).d - qr(b.id).d);
    const weak = D.plates.map(p => { const qs = (byPlate[p.id] || []).filter(q => qr(q.id) && qr(q.id).f !== null); return { p, n: qs.length, acc: qs.length ? qs.filter(q => qr(q.id).f === 1).length / qs.length : 1 }; })
      .filter(x => x.n >= 2 && x.acc < 0.75).sort((a, b) => a.acc - b.acc).slice(0, 6);
    app.innerHTML = `<div class="pwrap"><div class="phead"><div class="pmeta"><span class="sec">SPACED REVIEW</span></div>
      <h1 class="serif">Review</h1><p class="sub serif">Questions come back after 1, 3, 7, 16 and 35 days while you keep getting them right; a miss brings one back in ten minutes.</p></div>
      ${batch.length ? `<div class="score" id="score"></div><div class="qgrid" id="qs">${batch.map((q, i) => qcard(q, i + 1, { showSec: true })).join("")}</div>
        <div class="examfoot"><span>${due.length} due in total${due.length > 10 ? " · showing the oldest 10" : ""}</span><a class="btn" href="#/review" id="more">Load the next batch</a></div>`
        : `<div class="emptybox"><div class="serif big">Nothing is due.</div><p>${S.q && Object.keys(S.q).length ? `Next review: <b>${upcoming.length ? new Date(qr(upcoming[0].id).d).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "—"}</b>. Answer more questions on any plate to grow the schedule.` : "Answer questions on any plate and they will start coming back here on a schedule."}</p>
          <div class="row-btns"><a class="btn primary" href="#/">Back to the trail</a><a class="btn" href="#/mock">Take a mock</a></div></div>`}
      ${weak.length ? `<div class="eyebrow" style="margin:34px 0 8px">Weak spots: plates under 75 % first-try accuracy</div>${plateList(weak.map(w => w.p.id))}` : ""}
      </div>`;
    if (batch.length) { wirePractice($("#qs"), batch, scoreTracker(batch)); $("#more").addEventListener("click", e => { e.preventDefault(); review(); scrollTo(0, 0); }); }
  }

  /* ================= MOCK TEST ================= */
  const MOCK_MIN = 180;
  function buildMock() {
    const pool = (pred, m) => shuffle(QS.filter(q => pred(q.sec) && q.marks === m));
    const ga = pool(s => s === 0, 1).slice(0, 5).concat(pool(s => s === 0, 2).slice(0, 5));
    const ma1 = pool(s => s === 1, 1).slice(0, 5), ma2 = pool(s => s === 1, 2).slice(0, 4);
    const rr = m => { const per = {}; for (let s = 2; s <= 10; s++) per[s] = pool(x => x === s, m); const out = []; let s = 2, guard = 0;
      while (out.length < (m === 1 ? 20 : 26) && guard < 2000) { if (per[s].length) out.push(per[s].shift()); s = s === 10 ? 2 : s + 1; guard++; } return out; };
    const bm1 = shuffle(ma1.concat(rr(1))), bm2 = shuffle(ma2.concat(rr(2)));
    const ids = ga.map(q => q.id).concat(bm1.map(q => q.id), bm2.map(q => q.id));
    return { ids, ans: {}, st: Object.fromEntries(ids.map((_, i) => [i, "nv"])), cur: 0, start: Date.now(), end: Date.now() + MOCK_MIN * 60e3, done: false };
  }
  let mockTimer = 0;
  function mock() {
    clearInterval(mockTimer);
    const m = S.mock;
    if (!m || m.done) return mockStart();
    mockRun();
  }
  function mockStart() {
    const hist = S.mocks.slice().reverse();
    app.innerHTML = `<div class="pwrap"><div class="phead"><div class="pmeta"><span class="sec">FULL-LENGTH MOCK</span></div>
      <h1 class="serif">Mock test</h1><p class="sub serif">65 questions · 100 marks · 3 hours, in the GATE pattern.</p></div>
      <div class="mockintro"><div class="prose"><ul class="rules">
        <li><b>General Aptitude</b>: 10 questions, 15 marks (5 × 1 + 5 × 2).</li>
        <li><b>Biomedical Engineering</b>: 55 questions, 85 marks. Engineering Mathematics 13 marks (5 × 1 + 4 × 2); the core sections 72 marks (20 × 1 + 26 × 2), spread across §2–§10.</li>
        <li>Wrong MCQ: −⅓ mark (1-mark) or −⅔ mark (2-mark). MSQ and NAT: no negative marking, no partial credit.</li>
        <li>An answer counts only after <b>Save &amp; Next</b> (or <b>Mark for Review &amp; Next</b> with an answer chosen), as in the real interface.</li>
        <li>The timer keeps running if you leave the page; the test submits itself at 0:00.</li>
        <li>Questions are drawn at random from this site's bank of ${QS.length}; a new mock is a new draw.</li></ul>
        <button class="btn primary big" id="go">Start the mock</button></div>
        <div><div class="eyebrow">Your mocks</div>${hist.length ? `<table class="vt mt">${hist.map(h => `<tr><td>${new Date(h.ts).toLocaleDateString("en-IN", { dateStyle: "medium" })}</td><td>${fmt(h.score, 2)} / 100</td><td>${Math.round(h.mins)} min</td></tr>`).join("")}</table>` : `<p class="q">None yet.</p>`}</div></div></div>`;
    $("#go").addEventListener("click", () => { S.mock = buildMock(); save(); mockRun(); });
  }
  function mockRun() {
    const m = S.mock, qs = m.ids.map(id => QI[id]).filter(Boolean);
    if (qs.length !== m.ids.length) { S.mock = null; save(); return mockStart(); }
    document.body.classList.add("exam");
    app.innerHTML = `<div class="mockwrap">
      <div class="mbar"><span class="serif">GATE BM Quest · Mock</span><span class="sp"></span><button class="btn" id="calcBtn">Calculator</button><span class="timer" id="timer"></span><button class="btn" id="subBtn">Submit</button></div>
      <div class="mtabs" id="mtabs"><button data-s="ga">General Aptitude</button><button data-s="bm">Biomedical Engineering</button></div>
      <div class="mgrid"><div class="mq" id="mq"></div>
        <aside class="mpal"><div class="mleg"><span class="ps nv">not visited</span><span class="ps na">not answered</span><span class="ps a">answered</span><span class="ps m">marked</span><span class="ps am">answered &amp; marked</span></div>
          <div class="palgrid" id="pal"></div><div class="mcount" id="mcount"></div></aside></div></div>`;
    let draft = null;
    const tick = () => { const left = Math.max(0, m.end - Date.now()), h = Math.floor(left / 3600e3), mi = Math.floor(left / 60e3) % 60, s = Math.floor(left / 1e3) % 60;
      const el = $("#timer"); if (!el) { clearInterval(mockTimer); return; } el.textContent = `Time left ${h}:${String(mi).padStart(2, "0")}:${String(s).padStart(2, "0")}`; el.classList.toggle("low", left < 10 * 60e3);
      if (left <= 0) { clearInterval(mockTimer); finish(true); } };
    mockTimer = setInterval(tick, 1000); tick();
    const paintPal = () => {
      $("#pal").innerHTML = m.ids.map((_, i) => `<button class="ps ${m.st[i]}${i === m.cur ? " cur" : ""}" data-i="${i}">${i + 1}</button>`).join("");
      $$("#pal button").forEach(b => b.addEventListener("click", () => goQ(+b.dataset.i)));
      const c = k => Object.values(m.st).filter(x => x === k).length;
      $("#mcount").innerHTML = `Answered ${c("a") + c("am")} · Marked ${c("m") + c("am")} · Not answered ${c("na")} · Not visited ${c("nv")}`;
      $$("#mtabs button").forEach(b => b.setAttribute("aria-pressed", String((b.dataset.s === "ga") === (m.cur < 10))));
    };
    const showQ = () => {
      const i = m.cur, q = qs[i]; if (m.st[i] === "nv") m.st[i] = "na";
      $("#mq").innerHTML = `<div class="mqhead"><span>Question ${i + 1} of 65 · ${i < 10 ? "General Aptitude" : "Biomedical Engineering"}</span><span>${q.type} · ${q.marks} mark${q.marks > 1 ? "s" : ""} · ${q.type === "MCQ" ? "negative: " + (q.marks === 1 ? "1/3" : "2/3") : "no negative"}</span></div>
        ${qcard(q, i + 1, { exam: true })}
        <div class="mact"><button class="btn" id="mrk">Mark for Review &amp; Next</button><button class="btn" id="clr">Clear Response</button><span class="sp"></span><button class="btn" id="bk">← Back</button><button class="btn primary" id="sv">Save &amp; Next</button></div>`;
      const card = $("#mq .qcard"); card.querySelector(".pill.t").textContent = "Q" + (i + 1) + " · " + q.type;
      const ui = selector(card, q); draft = ui;
      const a = m.ans[i];
      if (a !== undefined) { if (q.type === "NAT") card.querySelector("input").value = a; else (Array.isArray(a) ? a : [a]).forEach(j => card.querySelectorAll(".opt")[j].click()); }
      $("#sv").addEventListener("click", () => commit(false)); $("#mrk").addEventListener("click", () => commit(true));
      $("#clr").addEventListener("click", () => { ui.clear(); delete m.ans[i]; m.st[i] = "na"; save(); paintPal(); });
      $("#bk").addEventListener("click", () => goQ(Math.max(0, i - 1)));
      paintPal(); save();
    };
    const commit = mark => {
      const i = m.cur, q = qs[i], ans = draft ? draft.get() : null;
      if (ans !== null) { m.ans[i] = q.type === "NAT" ? ans : [...ans]; m.st[i] = mark ? "am" : "a"; }
      else { delete m.ans[i]; m.st[i] = mark ? "m" : "na"; }
      save(); goQ(Math.min(64, i + 1));
    };
    const goQ = i => { m.cur = i; showQ(); window.scrollTo({ top: 0 }); };
    $$("#mtabs button").forEach(b => b.addEventListener("click", () => goQ(b.dataset.s === "ga" ? 0 : 10)));
    $("#calcBtn").addEventListener("click", () => { const c = $("#calc"); c.hidden = !c.hidden; });
    $("#subBtn").addEventListener("click", () => { const un = 65 - Object.keys(m.ans).length; if (confirm(`Submit the mock now?${un ? ` ${un} questions have no saved answer.` : ""}`)) finish(false); });
    const finish = auto => {
      clearInterval(mockTimer); document.body.classList.remove("exam"); $("#calc").hidden = true;
      let score = 0, right = 0, wrong = 0, lost = 0; const per = { ga: [0, 15], ma: [0, 13], core: [0, 72] };
      qs.forEach((q, i) => { const a = m.ans[i]; let ok = null;
        if (a !== undefined) { ok = grade(q, q.type === "NAT" ? a : new Set(a)); record(q.id, ok); ok ? right++ : wrong++; }
        const d = marksFor(q, ok); score += d; if (d < 0) lost -= d; per[q.sec === 0 ? "ga" : q.sec === 1 ? "ma" : "core"][0] += d; });
      const mins = (Math.min(Date.now(), m.end) - m.start) / 60e3;
      S.mocks.push({ ts: Date.now(), score: +score.toFixed(2), right, wrong, mins, per: { ga: +per.ga[0].toFixed(2), ma: +per.ma[0].toFixed(2), core: +per.core[0].toFixed(2) } });
      m.done = true; save();
      mockResult(qs, m, { score, right, wrong, lost, per, mins, auto });
    };
    showQ();
  }
  function mockResult(qs, m, r) {
    app.innerHTML = `<div class="pwrap"><div class="phead"><div class="pmeta"><span class="sec">MOCK RESULT</span></div>
      <h1 class="serif">${fmt(r.score, 2)} <span class="of">/ 100</span></h1><p class="sub serif">${r.auto ? "Time ran out; the test submitted itself. " : ""}${r.right} right · ${r.wrong} wrong · ${65 - r.right - r.wrong} not answered · ${fmt(r.lost, 2)} marks lost to negative marking · ${Math.round(r.mins)} minutes.</p></div>
      <div class="secbars">${[["General Aptitude", r.per.ga], ["Engineering Mathematics", r.per.ma], ["Core §2–§10", r.per.core]].map(([n, [g, mx]]) =>
        `<div class="sbrow"><span>${n}</span><span class="bar2"><i style="width:${Math.max(0, g / mx * 100)}%"></i></span><span class="mono">${fmt(g, 2)} / ${mx}</span></div>`).join("")}</div>
      <div class="row-btns"><a class="btn primary" href="#/mock" id="again">Start another mock</a><a class="btn" href="#/review">Go to review</a><a class="btn" href="#/progress">Progress</a></div>
      <div class="eyebrow" style="margin:28px 0 10px">Every question, with the worked solution</div><div class="qgrid one" id="qs">${qs.map((q, i) => qcard(q, i + 1, { exam: true, showSec: true })).join("")}</div></div>`;
    qs.forEach((q, i) => { const card = $(`#qs .qcard:nth-child(${i + 1})`), a = m.ans[i];
      let ok = null; if (a !== undefined) ok = grade(q, q.type === "NAT" ? a : new Set(a));
      if (a !== undefined) { if (q.type === "NAT") card.querySelector("input").value = a; else a.forEach(j => card.querySelectorAll(".opt")[j].classList.add("sel")); }
      const v = document.createElement("div"); v.className = "verdict " + (ok ? "ok" : ok === null ? "" : "no");
      v.textContent = ok === null ? "not answered · 0" : ok ? `correct · +${q.marks}` : `incorrect · ${fmt(marksFor(q, ok), 2)}`; card.querySelector(".qtag").appendChild(v);
      reveal(card, q, a !== undefined && q.type !== "NAT" ? new Set(a) : null); });
    $("#again").addEventListener("click", e => { e.preventDefault(); S.mock = null; save(); mockStart(); scrollTo(0, 0); });
  }

  /* ---------------- calculator (safe parser, no eval) ---------------- */
  function calcEval(src, degMode) {
    const s = src.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/π/g, "(pi)"); let i = 0;
    const peek = () => s[i], ws = () => { while (s[i] === " ") i++; };
    const num = () => { ws(); const m = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i.exec(s.slice(i)); if (!m) throw 0; i += m[0].length; return parseFloat(m[0]); };
    const F = { sin: x => Math.sin(degMode ? x * Math.PI / 180 : x), cos: x => Math.cos(degMode ? x * Math.PI / 180 : x), tan: x => Math.tan(degMode ? x * Math.PI / 180 : x),
      asin: x => Math.asin(x) * (degMode ? 180 / Math.PI : 1), acos: x => Math.acos(x) * (degMode ? 180 / Math.PI : 1), atan: x => Math.atan(x) * (degMode ? 180 / Math.PI : 1),
      log: Math.log10, ln: Math.log, sqrt: Math.sqrt, exp: Math.exp, abs: Math.abs };
    const prim = () => { ws(); const c = peek();
      if (c === "(") { i++; const v = expr(); ws(); if (s[i] !== ")") throw 0; i++; return v; }
      if (c === "-") { i++; return -factor(); } if (c === "+") { i++; return factor(); }
      const m = /^[a-z]+/i.exec(s.slice(i));
      if (m) { const n = m[0].toLowerCase(); i += m[0].length; if (n === "pi") return Math.PI; if (n === "e") return Math.E; if (!F[n]) throw 0; return F[n](prim()); }
      return num(); };
    const factor = () => { let b = prim(); ws(); if (s[i] === "^") { i++; return b ** factor(); } ws(); if (s[i] === "!") { i++; let f = 1; for (let k = 2; k <= b; k++) f *= k; return f; } return b; };
    const term = () => { let v = factor(); for (;;) { ws(); if (s[i] === "*") { i++; v *= factor(); } else if (s[i] === "/") { i++; v /= factor(); } else return v; } };
    const expr = () => { let v = term(); for (;;) { ws(); if (s[i] === "+") { i++; v += term(); } else if (s[i] === "-") { i++; v -= term(); } else return v; } };
    const v = expr(); ws(); if (i < s.length) throw 0; return v;
  }
  function buildCalc() {
    const c = $("#calc"); let deg = true;
    const keys = ["sin", "cos", "tan", "(", ")", "asin", "acos", "atan", "^", "√", "ln", "log", "exp", "π", "e", "7", "8", "9", "÷", "⌫", "4", "5", "6", "×", "C", "1", "2", "3", "−", "Ans", "0", ".", "EXP", "+", "="];
    c.innerHTML = `<div class="ch"><span>Calculator</span><button class="seg1" id="cdeg">DEG</button><button class="x" id="cx" aria-label="Close">×</button></div>
      <input id="cin" class="cin" autocomplete="off" spellcheck="false"><div class="cout" id="cout">0</div><div class="ckeys">${keys.map(k => `<button data-k="${k}">${k}</button>`).join("")}</div>`;
    const inp = $("#cin"), out = $("#cout"); let ans = 0;
    const run = () => { try { const v = calcEval(inp.value.replace(/Ans/g, "(" + ans + ")").replace(/√/g, "sqrt"), deg); if (!isFinite(v)) throw 0; ans = v; out.textContent = (+v.toPrecision(12)).toString(); } catch (e) { out.textContent = "error"; } };
    $$(".ckeys button", c).forEach(b => b.addEventListener("click", () => { const k = b.dataset.k;
      if (k === "=") return run(); if (k === "C") { inp.value = ""; out.textContent = "0"; return; } if (k === "⌫") { inp.value = inp.value.slice(0, -1); return; }
      const ins = ["sin", "cos", "tan", "asin", "acos", "atan", "ln", "log", "exp"].includes(k) ? k + "(" : k === "√" ? "√(" : k === "EXP" ? "e" + "" : k;
      inp.value += k === "EXP" ? "*10^" : ins; inp.focus(); }));
    inp.addEventListener("keydown", e => { if (e.key === "Enter") run(); });
    $("#cdeg").addEventListener("click", () => { deg = !deg; $("#cdeg").textContent = deg ? "DEG" : "RAD"; });
    $("#cx").addEventListener("click", () => { c.hidden = true; });
  }

  /* ================= PROGRESS ================= */
  function progress() {
    const at = QS.filter(q => qr(q.id) && qr(q.id).f !== null), ft = at.filter(q => qr(q.id).f === 1).length, rd = readiness(), x = xp();
    const marksRight = QS.reduce((s, q) => s + (qr(q.id) && qr(q.id).c ? q.marks : 0), 0), marksAll = QS.reduce((s, q) => s + q.marks, 0);
    const weak = D.plates.map(p => { const qs = (byPlate[p.id] || []).filter(q => qr(q.id) && qr(q.id).f !== null); return { p, n: qs.length, acc: qs.length ? qs.filter(q => qr(q.id).f === 1).length / qs.length : 1 }; })
      .filter(w => w.n >= 2).sort((a, b) => a.acc - b.acc).slice(0, 6);
    const nextRank = RANKS.find(r => r[0] > x);
    app.innerHTML = `<div class="pwrap"><div class="phead"><div class="pmeta"><span class="sec">PROGRESS</span></div><h1 class="serif">Where you stand</h1>
      <p class="sub serif">Everything here is computed from your own answers, stored only in this browser.</p></div>
      <div class="statgrid">
        <div class="stat"><b>${at.length}<small> / ${QS.length}</small></b>questions attempted</div>
        <div class="stat"><b>${at.length ? pct(ft / at.length) : "—"}</b>first-try accuracy</div>
        <div class="stat"><b>${marksRight}<small> / ${marksAll}</small></b>marks answered correctly at least once</div>
        <div class="stat"><b>${streak()}</b>day streak</div>
        <div class="stat"><b>${rank(x)}</b>${x} XP${nextRank ? ` · ${nextRank[0] - x} to ${nextRank[1]}` : ""}</div>
        <div class="stat"><b>${dueList().length}</b>due for review</div></div>
      <div class="ready"><div><div class="eyebrow">Readiness estimate</div>
        <div class="big serif">${rd.est === null ? "Not enough data yet" : "≈ " + Math.round(rd.est * 100) + " / 100"}</div>
        <p>${rd.est === null ? "Answer at least 5 questions in a section to include it." : `Your first-try accuracy in each section, weighted by that section's share of GATE marks (GA 15, maths 13, each core section ≈ 8). Based on ${rd.n} answers; sections covering ${Math.round(rd.cover * 100)} % of the marks have enough data. It ignores negative marking and exam pressure, so treat it as a rough guide, not a prediction.`}</p></div></div>
      <div class="eyebrow" style="margin:30px 0 10px">By section</div>
      <div class="secbars">${SECS.map(s => { const a = secAcc(s), tot = (bySec[s] || []).length;
        return `<a class="sbrow" href="#/s/${s}"><span>${secLabel(s)} · ${esc(SEC[s].title)}</span><span class="bar2 two"><i class="att" style="width:${a.n / tot * 100}%"></i><i class="acc" style="width:${a.n / tot * a.acc * 100}%"></i></span>
          <span class="mono">${a.n}/${tot} · ${a.n ? pct(a.acc) : "—"}</span></a>`; }).join("")}
        <div class="sbkey"><span><i class="att"></i>attempted</span><span><i class="acc"></i>right first time</span></div></div>
      ${weak.length ? `<div class="eyebrow" style="margin:30px 0 8px">Weakest plates</div>${plateList(weak.map(w => w.p.id))}` : ""}
      <div class="eyebrow" style="margin:30px 0 10px">Mock history</div>
      ${S.mocks.length ? `<table class="vt mt"><tr><td><b>Date</b></td><td><b>Score</b></td><td><b>GA</b></td><td><b>Maths</b></td><td><b>Core</b></td><td><b>Time</b></td></tr>${S.mocks.slice().reverse().map(h =>
        `<tr><td>${new Date(h.ts).toLocaleDateString("en-IN", { dateStyle: "medium" })}</td><td>${fmt(h.score, 2)}</td><td>${fmt(h.per.ga, 2)}</td><td>${fmt(h.per.ma, 2)}</td><td>${fmt(h.per.core, 2)}</td><td>${Math.round(h.mins)} min</td></tr>`).join("")}</table>` : `<p class="q">No mocks yet. <a href="#/mock">Take one</a>.</p>`}
      <div class="eyebrow" style="margin:30px 0 10px">Your data</div>
      <div class="row-btns"><button class="btn" id="exp">Export progress (JSON)</button><label class="btn">Import…<input type="file" id="imp" accept="application/json" hidden></label><button class="btn danger" id="rst">Reset everything</button></div>
      ${foot()}</div>`;
    $("#exp").addEventListener("click", () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: "application/json" })); a.download = "gate-bm-quest-progress-" + localDay() + ".json"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); });
    $("#imp").addEventListener("change", e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { try { const s = JSON.parse(t); if (s.v !== 1 || typeof s.q !== "object") throw 0;
      if (confirm("Replace your current progress with the imported file?")) { S = Object.assign(blank(), s); save(); progress(); } } catch (err) { alert("That file isn't a GATE BM Quest progress export."); } }); });
    $("#rst").addEventListener("click", () => { if (confirm("Delete all progress, review schedules and mock history in this browser? This cannot be undone.")) { S = blank(); save(); progress(); } });
  }

  function notFound() { app.innerHTML = `<div class="pwrap"><div class="emptybox"><div class="serif big">Not found.</div><p><a href="#/">Back to the trail</a></p></div></div>`; }

  /* ---------------- router ---------------- */
  let lastRoute = "";
  function route() {
    const h = location.hash.replace(/^#\/?/, "").split("/"), key = h.slice(0, 2).join("/");
    closeDrawer(); clearInterval(mockTimer); if (h[0] !== "mock") document.body.classList.remove("exam");
    const samePlate = h[0] === "p" && lastRoute === key;
    if (!samePlate) { curPlate = null; window.scrollTo(0, 0); }
    lastRoute = key;
    $$(".nav a").forEach(a => a.classList.toggle("on", a.dataset.r === (h[0] || "home")));
    if (!h[0]) ascent(); else if (h[0] === "atlas") atlasHome(); else if (h[0] === "s") section(+h[1], h[2]); else if (h[0] === "p") plate(h[1], h[2]);
    else if (h[0] === "review") review(); else if (h[0] === "mock") mock(); else if (h[0] === "progress") progress(); else notFound();
    const t = h[0] === "p" && PL[h[1]] ? PL[h[1]].title : h[0] === "s" && SEC[h[1]] ? SEC[h[1]].title : { review: "Review", mock: "Mock test", progress: "Progress", atlas: "Atlas" }[h[0]];
    document.title = (t ? t + " · " : "") + "GATE BM Quest";
  }
  addEventListener("hashchange", route);
  buildCalc(); paintMast(); route();
})();
