"""Build js/data.js from tools/content/*.py and VERIFY every answer that can be computed.

Run:  python tools/build.py
Fails (exit 1) on any problem. Checks:
  * NAT: calc() must exist and land inside the accepted range; the range must be tight.
  * MCQ with vals+calc: the keyed option must be the unique option matching calc() (within 1%).
  * MCQ/MSQ with check(): check() must return True.
  * Structure: ids unique, 4 options, valid keys, marks 1 or 2, every predict well-formed,
    every plate has >= 3 questions, the question bank can fill a full GATE mock.
"""
import importlib, json, math, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, "content"))
import qlib  # noqa: E402

MODULES = ["s01_math", "s02_circuits", "s03_signals", "s04_electronics", "s05_measure",
           "s06_bioinst", "s07_physio", "s08_imaging", "s09_biomech", "s10_biomat", "ga"]
SECTIONS = {
    0: ("General Aptitude", "Verbal, quantitative, analytical and spatial reasoning"),
    1: ("Engineering Mathematics", "Linear algebra · calculus · differential equations · complex variables · probability & statistics · numerical methods"),
    2: ("Electrical Circuits", "Sources · network theorems · transients · ac power & phasors · resonance · RLC filters · Bode plot"),
    3: ("Signals and Systems", "Convolution · Laplace & Fourier · sampling · DFT · Z-transform · FIR & IIR"),
    4: ("Analog and Digital Electronics", "Diode, BJT, MOSFET · op-amps · instrumentation amplifier · logic · ADC/DAC · microprocessor"),
    5: ("Measurements and Control Systems", "Errors & uncertainty · PMMC, MI, dynamometer · potentiometer · bridges · Q-meter · transfer function"),
    6: ("Sensors and Bioinstrumentation", "Sensors · biopotentials · ECG, EEG, EMG, EOG, ERG, GSR, PCG · pressure, flow, cardiac output · therapeutic devices · safety"),
    7: ("Cell Biology, Anatomy and Physiology", "Cell & tissues · homeostasis · musculoskeletal, respiratory, circulatory, excretory, endocrine, nervous, GI systems"),
    8: ("Medical Imaging Systems", "X-ray · CT · SPECT · PET · MRI · ultrasound"),
    9: ("Biomechanics", "Free-body diagrams · joint forces · gait · stress & strain · bone · soft tissue"),
    10: ("Biomaterials and Tissue Engineering", "Material classes · implant properties · AFM, EM, FTIR · scaffolds, electrospinning, bioprinting · organoids · organ-on-chip"),
}


def main():
    for m in MODULES:
        importlib.import_module(m)
    plates, qs = qlib.PLATES, qlib.QS
    problems, n_computed, n_concept = [], 0, 0
    pid = {p["id"]: p for p in plates}
    if len(pid) != len(plates):
        problems.append("duplicate plate ids")

    for p in plates:
        for f in p["frames"]:
            pr = f.get("predict")
            if pr:
                if len(pr["o"]) != 4 or not 0 <= pr["a"] < 4 or len(pr["why"]) != 4:
                    problems.append(f"{p['id']}: malformed predict in frame {f['t']!r}")

    seen = set()
    for q in qs:
        qid = q["id"]
        if qid in seen:
            problems.append(f"{qid}: duplicate id")
        seen.add(qid)
        pref = qid.split("-")[0]
        if pref == "ga":
            q["sec"], q["plate"] = 0, None
        elif pref in pid:
            q["sec"], q["plate"] = pid[pref]["sec"], pref
        else:
            problems.append(f"{qid}: no plate {pref!r}")
            continue
        if q["marks"] not in (1, 2):
            problems.append(f"{qid}: marks must be 1 or 2")
        for k in ("hint", "sol"):
            if not q.get(k):
                problems.append(f"{qid}: missing {k}")
        t = q["type"]
        try:
            if t == "NAT":
                lo, hi = q["rng"]
                if q.get("calc") is None:
                    problems.append(f"{qid}: NAT without calc")
                    continue
                v = q["calc"]()
                if not (lo - 1e-9 <= v <= hi + 1e-9):
                    problems.append(f"{qid}: calc() = {v!r} outside accepted range [{lo}, {hi}]")
                width = hi - lo
                if width > max(0.03 * abs(v), 0.011):
                    problems.append(f"{qid}: range [{lo}, {hi}] too loose for answer {v:.6g}")
                n_computed += 1
            else:
                o, a = q["o"], q["a"]
                if len(o) != 4:
                    problems.append(f"{qid}: needs 4 options")
                if t == "MCQ":
                    if not isinstance(a, int) or not 0 <= a < 4:
                        problems.append(f"{qid}: bad MCQ key")
                else:
                    if not a or any(not 0 <= i < 4 for i in a) or len(set(a)) != len(a):
                        problems.append(f"{qid}: bad MSQ key")
                if q.get("why") and len(q["why"]) != 4:
                    problems.append(f"{qid}: why needs 4 entries")
                computed = False
                if q.get("check") is not None:
                    if q["check"]() is not True:
                        problems.append(f"{qid}: check() failed")
                    computed = True
                if q.get("vals") is not None:
                    v = q["calc"]()
                    close = [i for i, x in enumerate(q["vals"]) if abs(x - v) <= 0.01 * max(abs(v), 1e-12) + 1e-12]
                    if close != [a]:
                        problems.append(f"{qid}: calc()={v:.6g} matches options {close}, key is {a}")
                    computed = True
                n_computed += computed
                n_concept += not computed
        except Exception as e:  # noqa: BLE001
            problems.append(f"{qid}: {type(e).__name__}: {e}")

    per_plate = {}
    for q in qs:
        if q.get("plate"):
            per_plate[q["plate"]] = per_plate.get(q["plate"], 0) + 1
    for p in plates:
        if per_plate.get(p["id"], 0) < 3:
            problems.append(f"plate {p['id']}: only {per_plate.get(p['id'], 0)} questions")

    # can the bank fill a GATE-shaped mock? GA 5x1 + 5x2 ; maths 5x1 + 4x2 ; rest 20x1 + 26x2
    def count(sec_pred, marks):
        return sum(1 for q in qs if sec_pred(q.get("sec")) and q["marks"] == marks)
    need = [("GA 1-mark", lambda s: s == 0, 1, 5), ("GA 2-mark", lambda s: s == 0, 2, 5),
            ("Maths 1-mark", lambda s: s == 1, 1, 5), ("Maths 2-mark", lambda s: s == 1, 2, 4),
            ("Core 1-mark", lambda s: s and s > 1, 1, 20), ("Core 2-mark", lambda s: s and s > 1, 2, 26)]
    for name, pred, mk, n in need:
        if count(pred, mk) < n:
            problems.append(f"mock: only {count(pred, mk)} {name} questions, need {n}")

    if problems:
        print("BUILD FAILED\n  " + "\n  ".join(problems))
        sys.exit(1)

    # ---- emit ----
    def clean_q(q):
        out = {k: q[k] for k in ("id", "type", "marks", "q", "hint", "sol", "sec", "plate")}
        if q["type"] == "NAT":
            out["rng"] = q["rng"]
        else:
            out["o"], out["a"] = q["o"], q["a"]
            if q.get("why"):
                out["why"] = q["why"]
        out["v"] = 1 if (q["type"] == "NAT" or q.get("check") or q.get("vals")) else 0
        return out

    stats = {"plates": len(plates), "questions": len(qs), "computed": n_computed, "concept": n_concept,
             "byType": {t: sum(1 for q in qs if q["type"] == t) for t in ("MCQ", "MSQ", "NAT")},
             "bySec": {s: sum(1 for q in qs if q["sec"] == s) for s in SECTIONS}}
    data = {"sections": {k: {"title": v[0], "sub": v[1]} for k, v in SECTIONS.items()},
            "plates": plates, "questions": [clean_q(q) for q in qs], "stats": stats}
    js = "/* generated by tools/build.py: do not edit */\nwindow.GBQ_DATA = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n"
    with open(os.path.join(ROOT, "js", "data.js"), "w", encoding="utf-8") as fh:
        fh.write(js)

    print(f"OK  {len(plates)} plates · {len(qs)} questions "
          f"({stats['byType']['MCQ']} MCQ, {stats['byType']['MSQ']} MSQ, {stats['byType']['NAT']} NAT)")
    print(f"    {n_computed} answers recomputed and verified · {n_concept} conceptual keys (author-checked)")
    print("    per section: " + ", ".join(f"§{s}={n}" for s, n in stats["bySec"].items()))


if __name__ == "__main__":
    main()
