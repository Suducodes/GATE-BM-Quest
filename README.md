# GATE BM Quest

An interactive study atlas for **GATE 2027 Biomedical Engineering (BM)**. It follows the official syllabus published by IIT Madras: General Aptitude plus all 10 BM sections. Every topic is a "plate" of short frames, each with a live figure you can manipulate, then GATE-style practice.

**Live:** https://suducodes.github.io/GATE-BM-Quest/

## What is inside

| | |
|---|---|
| Sections | GA + §1 Engineering Mathematics … §10 Biomaterials (official 2027 syllabus order) |
| Plates | 42, each with 1–4 frames, a practice set and a one-page summary sheet |
| Interactive figures | 46 canvas/SVG figures, in plain JavaScript, no libraries |
| Questions | **309 original questions**: 133 MCQ, 34 MSQ, 142 NAT |
| Verified answers | 173 keys **recomputed by the build script** (all NATs plus every computable MCQ/MSQ). The other 136 are conceptual keys and are checked by reading. |

Per section: GA 16 · §1 37 · §2 25 · §3 28 · §4 35 · §5 23 · §6 39 · §7 30 · §8 31 · §9 22 · §10 23.

All questions are written for this site. None is copied from a past GATE paper.

## How it works

- **The ascent (home).** The whole syllabus is one marked trail on a relief-shaded survey sheet. It runs from General Aptitude through §1 to §10 and up to the summit, the full mock: 55 stops in all, 43 missions and 11 camps (section tests). It has two views. The **relief model** is a 3D massif in raw WebGL2 with no libraries: it opens on the whole model, then flies to your current mission. Drag to turn it, right-drag to pan, wheel or pinch to zoom, and click a marker to open its mission card. The **survey sheet** is the 2D map; it is the default on phones and the fallback without WebGL2.
  - **Clearing a stop:**
    - a mission clears when every frame is read and 80% of its practice set is right;
    - a camp clears at 50% on the section test.
  - **Navigating:**
    - **Continue** always takes you to the next uncleared stop;
    - a stage-profile strip along the bottom shows how far you've climbed, in marks of the 100-mark paper covered;
    - every stop stays open, so you can jump ahead.
- **Atlas.** The body-and-bench map of every topic, for browsing by where a topic lives.
- **Predict first.** A frame's figure stays locked until you commit to a prediction.
- **Practice.** MCQ, MSQ and NAT questions follow GATE rules. NAT answers are accepted within a stated range. A hint unlocks after a wrong try. A worked solution appears once you answer.
- **Section test.** 10 questions per section, under exam marking.
- **Review.** A spaced-repetition queue (1, 3, 7, 16, 35 days). A miss comes back in 10 minutes.
- **Mock test.** 65 questions, 100 marks, 3 hours, with the real paper's structure:
  - GA 15 marks, Engineering Mathematics 13, BM core 72;
  - negative marking of 1/3 on 1-mark MCQs and 2/3 on 2-mark MCQs, none on MSQ or NAT;
  - a question palette with all five statuses and an on-screen scientific calculator.
- **Progress.** First-try accuracy by section, a readiness estimate weighted by each section's mark share, your weakest plates and mock history. You can export and import your progress as JSON.

XP, ranks and a day streak are kept low-key. Everything is stored in `localStorage`. There is no backend, no account and no tracking, and the site works offline once loaded.

## Project layout

```
index.html            app shell
css/app.css           Atlas (light) theme
js/data.js            GENERATED: plates + questions (do not edit by hand)
js/viz-core.js        figure framework (controls, readouts, charts, render loop)
js/viz-a.js           maths / circuits / signals / electronics / measurement figures
js/viz-b.js           physiology / bio-instrumentation / imaging / biomechanics / biomaterials figures
js/viz-inamp.js       instrumentation-amplifier figures
js/route.js           the ascent: route model, clear rules, survey sheet, stage profile
js/panorama.js        the ascent as a 3D relief model (WebGL2): terrain, trail, camera, markers
js/atlas.js           body atlas and bench map (#/atlas)
js/app.js             router, practice engine, review, mock, progress
tools/qlib.py         authoring helpers (MCQ/MSQ/NAT with calc + tolerance)
tools/content/*.py    the content, one file per section
tools/build.py        verifier + generator for js/data.js
```

## Editing content

Content is written in Python, not in the JS. A computable question carries a `calc` expression. The build recomputes it, checks the stored key or the NAT range against the result, and refuses to write `data.js` if anything disagrees.

```powershell
python tools/build.py
```

Expected output: `OK 42 plates · 309 questions (133 MCQ, 34 MSQ, 142 NAT) · 173 answers recomputed and verified · 136 conceptual keys`.

To preview locally:

```powershell
python -m http.server 8000
```

Then open http://localhost:8000.

## Sources

- Syllabus: the GATE 2027 BM syllabus, IIT Madras (organising institute).
- Exam pattern and marking: the GATE 2027 information brochure.
- Theory follows standard texts: Khandpur (biomedical instrumentation), Webster (medical instrumentation), Guyton & Hall (physiology), Bushberg (imaging physics), Oppenheim & Willsky (signals), Sedra & Smith (electronics), Ratner (biomaterials), Fung / Özkaya (biomechanics).

Questions are original practice material. They are not official GATE questions.
