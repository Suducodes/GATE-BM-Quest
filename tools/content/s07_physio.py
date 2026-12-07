import math
from qlib import plate, F, P, S, mcq, msq, nat, R_GAS, FARADAY

SRC = "Standard physiology (e.g. Guyton & Hall, Textbook of Medical Physiology; OpenStax Anatomy & Physiology 2e). Values are typical adult textbook values. Original questions."
RT_F_37 = R_GAS * 310.15 / FARADAY * 1e3  # mV

# ---------------------------------------------------------------- 7a
plate("7a", 7, "Cell, tissues, homeostasis and the membrane potential", "Every cell is a tiny battery.", [
    F("Cells, tissues and control", "Four tissues, and feedback that holds the body steady",
      "<p>Organelles: <b>nucleus</b> (DNA), <b>mitochondria</b> (ATP by oxidative phosphorylation), <b>ribosomes</b> (protein synthesis), rough ER (secreted/membrane proteins), Golgi (packaging), lysosomes (digestion). Cells form four primary tissues: <b>epithelial, connective, muscle, nervous</b>; tissues form organs; organs form systems.</p>"
      "<p><b>Homeostasis</b> keeps the internal environment steady, mostly with <b>negative feedback</b> (sensor → controller → effector opposes the change): temperature via the hypothalamus, glucose via insulin (lowers) and glucagon (raises). <b>Positive feedback</b> amplifies a change to finish an event: oxytocin in labour, the clotting cascade.</p>",
      ["negative feedback: opposes deviation (stability)", "positive feedback: amplifies (completes an event)"],
      None,
      P("Which is an example of positive feedback?", ["Oxytocin release during labour", "Sweating when hot", "Insulin release after a meal", "Baroreceptor reflex"], 0,
        ["", "Cooling opposes the rise: negative.", "Lowers glucose back: negative.", "Restores pressure: negative."],
        "Stretch of the cervix releases oxytocin, which strengthens contractions, which stretch more, until delivery.")),
    F("The membrane potential", "Concentration gradients become voltages",
      "<p>The Na⁺/K⁺-ATPase pumps 3 Na⁺ out and 2 K⁺ in per ATP, keeping K⁺ high inside and Na⁺ high outside. Each ion alone would drive the membrane to its <b>Nernst potential</b>. The resting membrane, mostly permeable to K⁺, sits near E<sub>K</sub>; the Goldman (GHK) equation weights each ion by its permeability.</p>"
      "<p>Change the concentrations and permeabilities and watch the potentials move.</p>",
      ["E = (RT/zF) ln(C_out/C_in)  ≈ 61.5 log₁₀(C_out/C_in) mV at 37 °C (z = +1)", "GHK: V = (RT/F) ln[(P_K K_o + P_Na Na_o + P_Cl Cl_i)/(P_K K_i + P_Na Na_i + P_Cl Cl_o)]", "typical: E_K ≈ −94 mV, E_Na ≈ +61 mV, V_rest ≈ −70 to −90 mV"],
      {"w": "nernst"},
      P("Extracellular K⁺ rises (hyperkalaemia). The resting potential becomes…", ["Less negative (depolarised)", "More negative", "Unchanged", "Positive"], 0,
        ["", "That would need lower external K⁺.", "E_K depends directly on K_out.", "It moves toward zero, not past it."],
        "A smaller K⁺ gradient means a smaller E_K in magnitude; the membrane depolarises, which is why hyperkalaemia is dangerous to the heart.")),
], S(["E_ion = (RT/zF) ln(C_o/C_i)", "61.5 mV per decade at 37 °C", "Na/K pump: 3 Na⁺ out, 2 K⁺ in", "4 tissues: epithelial, connective, muscle, nervous"],
     [["K⁺ in / out", "≈ 140 / 4 mM"], ["Na⁺ in / out", "≈ 14 / 142 mM"], ["E_K", "≈ −94 mV"], ["E_Na", "≈ +61 mV"], ["RT/F at 37 °C", "26.7 mV"]],
     ["Nernst for an anion (z = −1) flips the sign.", "The resting potential is near E_K, not E_Na.", "The pump is electrogenic but contributes only a few mV directly."],
     [["§6", "Origin of biopotentials"], ["§7d", "The action potential"]]), SRC)

nat("7a-1", 2, "At 37 °C, with K⁺ = 5 mM outside and 150 mM inside, the K⁺ Nernst potential is ____ mV (to one decimal).", (-91.3, -90.5),
    lambda: RT_F_37 * math.log(5 / 150), "E = (RT/F) ln(C_o/C_i), RT/F = 26.7 mV.", "26.73 × ln(1/30) = <b>−90.9 mV</b>.")
mcq("7a-2", 1, "Most of a cell's ATP is produced in the", ["Mitochondria", "Ribosomes", "Golgi apparatus", "Lysosomes"], 0,
    "Oxidative phosphorylation.", "<b>Mitochondria</b>.", why=["", "Proteins.", "Packaging.", "Digestion."])
mcq("7a-3", 1, "Which is a positive-feedback mechanism?", ["Oxytocin release during childbirth", "Thermoregulation", "Blood-glucose control by insulin", "Baroreceptor reflex"], 0,
    "Positive feedback amplifies a change until an event ends.", "<b>Oxytocin in labour</b>.", why=["", "Negative.", "Negative.", "Negative."])
mcq("7a-4", 1, "Per ATP hydrolysed, the Na⁺/K⁺-ATPase moves", ["3 Na⁺ out and 2 K⁺ in", "2 Na⁺ out and 3 K⁺ in", "3 Na⁺ in and 2 K⁺ out", "1 Na⁺ out and 1 K⁺ in"], 0,
    "It makes the cell interior more negative.", "<b>3 Na⁺ out, 2 K⁺ in</b>.", why=["", "Reversed.", "Wrong directions.", "Not electrogenic."])
mcq("7a-5", 1, "Which is NOT one of the four primary tissue types?", ["Glandular tissue", "Epithelial tissue", "Connective tissue", "Nervous tissue"], 0,
    "Glands are made from one of the four.", "<b>Glandular</b> tissue is a kind of epithelium; the four are epithelial, connective, muscle, nervous.", why=["", "Primary.", "Primary.", "Primary."])
msq("7a-6", 2, "About homeostasis:", ["Negative feedback opposes a deviation", "Insulin lowers blood glucose", "Glucagon lowers blood glucose", "The thermoregulatory centre is in the hypothalamus"], [0, 1, 3],
    "Glucagon is released when glucose is low.", "A, B, D. Glucagon raises glucose. Answer: <b>A, B, D</b>.", why=["", "", "It raises glucose.", ""])
nat("7a-7", 2, "At 37 °C, Na⁺ is 145 mM outside and 15 mM inside. E_Na is ____ mV (to one decimal).", (60.3, 61.0),
    lambda: RT_F_37 * math.log(145 / 15), "Same Nernst formula, z = +1.", "26.73 × ln(9.667) = <b>60.6 mV</b>.")

# ---------------------------------------------------------------- 7b
plate("7b", 7, "The heart and the circulation", "A pump, a loop, and a pressure–volume cycle.", [
    F("The cardiac cycle", "Four phases make one loop",
      "<p>Excitation starts at the <b>SA node</b> (the pacemaker), spreads over the atria, is delayed at the <b>AV node</b> (≈ 0.1 s, so the ventricles can fill), then races down the bundle of His and Purkinje fibres. The ventricle then goes through: filling → <b>isovolumetric contraction</b> (all valves shut) → ejection → <b>isovolumetric relaxation</b> → filling.</p>"
      "<p>Drag end-diastolic and end-systolic volume and watch the pressure–volume loop: width = stroke volume, area = stroke work.</p>",
      ["SV = EDV − ESV ,  EF = SV/EDV", "CO = HR × SV", "Frank–Starling: ↑ EDV → ↑ force of contraction"],
      {"w": "pvloop"},
      P("During isovolumetric contraction…", ["All four valves are closed", "The aortic valve is open", "The mitral valve is open", "Blood is ejected"], 0,
        ["", "It opens only when LV pressure exceeds aortic pressure.", "It just closed (S1).", "That's the next phase."],
        "Pressure rises with no volume change because both inlet and outlet valves are shut.")),
    F("Pressure, flow and resistance", "Ohm's law for blood, and radius to the fourth",
      "<p>The circulation behaves like a circuit: pressure difference = flow × resistance. For laminar flow in a tube, Poiseuille's law makes resistance depend on r⁴, so arterioles control the distribution of flow with small changes in diameter.</p>",
      ["MAP − CVP = CO × TPR", "Poiseuille: R = 8ηL / (πr⁴)", "Q = ΔP / R"],
      None,
      P("An arteriole constricts to half its radius. Its resistance rises…", ["16×", "2×", "4×", "8×"], 0,
        ["", "R ∝ 1/r⁴, not 1/r.", "That's 1/r².", "That's 1/r³."],
        "(1/0.5)⁴ = 16.")),
], S(["CO = HR × SV", "EF = (EDV − ESV)/EDV", "MAP − CVP = CO × TPR", "R = 8ηL/πr⁴"],
     [["Resting CO", "≈ 5 L/min"], ["EDV / ESV", "≈ 120 / 50 mL"], ["Normal EF", "≈ 55–70%"], ["Aortic pressure", "≈ 120/80 mmHg"], ["Pulmonary artery", "≈ 25/8 mmHg"]],
     ["S1 = AV valves close (start of systole); S2 = semilunar valves close.", "Ejection fraction uses EDV in the denominator.", "Resistance ∝ 1/r⁴."],
     [["§6", "ECG, PCG and cardiac output measurement"], ["§9", "Blood as a fluid"]]), SRC)

nat("7b-1", 1, "Heart rate 70 bpm, stroke volume 70 mL. The cardiac output is ____ L/min.", (4.9, 4.9),
    lambda: 70 * 70 / 1000, "CO = HR × SV.", "4900 mL/min = <b>4.9 L/min</b>.")
nat("7b-2", 2, "EDV = 120 mL and ESV = 50 mL. The ejection fraction is ____ % (to one decimal).", (58.2, 58.5),
    lambda: (120 - 50) / 120 * 100, "EF = SV/EDV.", "70/120 = <b>58.3%</b>.")
nat("7b-3", 2, "A vessel's radius halves; length and viscosity are unchanged. Its resistance increases by a factor of ____.", (16, 16),
    lambda: (1 / 0.5) ** 4, "Poiseuille: R ∝ 1/r⁴.", "2⁴ = <b>16</b>.")
mcq("7b-4", 1, "The normal pacemaker of the heart is the", ["SA node", "AV node", "Bundle of His", "Purkinje fibres"], 0,
    "Highest intrinsic rate.", "<b>SA node</b>.", why=["", "Delays; backup ~40–60 bpm.", "Conducts.", "Slow backup."])
mcq("7b-5", 1, "During isovolumetric ventricular contraction", ["All heart valves are closed", "The aortic valve is open", "The mitral valve is open", "The ventricle is filling"], 0,
    "Volume can't change.", "<b>All valves closed</b>.", why=["", "Opens at the end of this phase.", "Closed (S1).", "No."])
msq("7b-6", 2, "Which are correct?", ["The AV node delays conduction so the ventricles can fill", "The aortic valve opens when LV pressure exceeds aortic pressure", "S2 marks the start of systole", "By Frank–Starling, a larger EDV gives a stronger contraction"], [0, 1, 3],
    "S1 or S2 at the start of systole?", "A, B, D. S2 marks the end of systole. Answer: <b>A, B, D</b>.", why=["", "", "S2 is at the end of systole.", ""])
nat("7b-7", 2, "MAP = 93 mmHg, CVP = 3 mmHg, CO = 5 L/min. Total peripheral resistance is ____ mmHg·min/L.", (18, 18),
    lambda: (93 - 3) / 5, "TPR = (MAP − CVP)/CO.", "90/5 = <b>18</b>.")

# ---------------------------------------------------------------- 7c
plate("7c", 7, "Respiration, kidney and the gut", "Gas exchange, filtration and absorption.", [
    F("Lung volumes", "Four volumes, four capacities",
      "<p>A spirometer measures the volumes it can see moving: tidal volume, inspiratory and expiratory reserves. It <b>cannot</b> measure the residual volume (it never leaves the lungs), so FRC and TLC need helium dilution, nitrogen washout or body plethysmography.</p>"
      "<p>Pick a capacity to see which volumes make it. Only alveolar air exchanges gas: alveolar ventilation = (V<sub>T</sub> − dead space) × rate.</p>",
      ["VC = IRV + TV + ERV ;  FRC = ERV + RV", "IC = TV + IRV ;  TLC = VC + RV", "V_A = (V_T − V_D) × RR"],
      {"w": "spiro"},
      P("Which can a simple spirometer NOT measure?", ["Residual volume", "Tidal volume", "Vital capacity", "Expiratory reserve volume"], 0,
        ["", "It moves in and out: measurable.", "Measurable.", "Measurable."],
        "RV stays in the lungs even after maximal expiration, so it never reaches the spirometer.")),
    F("Kidney, oxygen transport and the gut", "Filter, reabsorb, absorb",
      "<p><b>Kidney</b>: the glomerulus filters ≈ 125 mL/min (≈ 180 L/day). The proximal tubule reabsorbs about two-thirds of Na⁺ and water; the loop of Henle builds the medullary gradient by counter-current multiplication; ADH inserts water channels in the collecting duct; aldosterone increases Na⁺ reabsorption. <b>Clearance</b> C = UV/P; inulin clearance equals GFR.</p>"
      "<p><b>O₂ transport</b>: haemoglobin's sigmoid dissociation curve (P₅₀ ≈ 27 mmHg) shifts right with more CO₂, H⁺, temperature or 2,3-BPG, unloading O₂ to active tissue. <b>GI</b>: salivary and pancreatic amylase (starch), pepsin (protein, stomach), trypsin and lipase (pancreas), bile emulsifies fat; absorption mostly in the small intestine (villi).</p>",
      ["C = U·V / P", "GFR ≈ 125 mL/min", "right shift: ↑CO₂, ↑H⁺, ↑T, ↑2,3-BPG"],
      None,
      P("Inulin is used to measure GFR because it is…", ["Freely filtered and neither reabsorbed nor secreted", "Fully reabsorbed", "Actively secreted", "Bound to plasma proteins"], 0,
        ["", "Then its clearance would be 0.", "Then clearance > GFR.", "Then it wouldn't be filtered."],
        "Everything filtered is excreted and nothing else is, so its clearance equals the filtration rate.")),
], S(["VC = IRV + TV + ERV", "TLC = VC + RV", "V_A = (V_T − V_D)RR", "C = UV/P"],
     [["TV / IRV / ERV / RV", "500 / 3000 / 1100 / 1200 mL"], ["VC / TLC / FRC", "4600 / 5800 / 2300 mL"], ["Anatomical dead space", "≈ 150 mL"], ["GFR", "≈ 125 mL/min"], ["P₅₀", "≈ 27 mmHg"]],
     ["Spirometry can't give RV, FRC or TLC.", "ADH acts on the collecting duct; aldosterone on Na⁺ reabsorption.", "Right shift = easier O₂ unloading."],
     [["§6", "Spirometers, pneumotachs, dialysers"], ["§10", "Artificial kidney"]]), SRC)

nat("7c-1", 2, "Tidal volume 500 mL, dead space 150 mL, rate 12 breaths/min. Alveolar ventilation is ____ L/min.", (4.2, 4.2),
    lambda: (500 - 150) * 12 / 1000, "(V_T − V_D) × RR.", "350 × 12 = 4200 mL/min = <b>4.2 L/min</b>.")
nat("7c-2", 1, "TV = 500 mL, IRV = 3000 mL, ERV = 1100 mL. Vital capacity is ____ mL.", (4600, 4600),
    lambda: 500 + 3000 + 1100, "VC = IRV + TV + ERV.", "<b>4600 mL</b>.")
nat("7c-3", 2, "Urine inulin 100 mg/dL, urine flow 1.25 mL/min, plasma inulin 1 mg/dL. GFR is ____ mL/min.", (125, 125),
    lambda: 100 * 1.25 / 1, "C = UV/P.", "100 × 1.25/1 = <b>125 mL/min</b>.")
mcq("7c-4", 1, "A simple spirometer cannot measure", ["Residual volume", "Tidal volume", "Vital capacity", "Inspiratory reserve volume"], 0,
    "What never leaves the lungs?", "<b>Residual volume</b>.", why=["", "Measurable.", "Measurable.", "Measurable."])
mcq("7c-5", 1, "Antidiuretic hormone increases water reabsorption mainly in the", ["Collecting duct", "Glomerulus", "Proximal tubule", "Ascending loop of Henle"], 0,
    "Where are aquaporin-2 channels inserted?", "<b>Collecting duct</b>.", why=["", "Filters only.", "Reabsorbs water obligatorily.", "Impermeable to water."])
mcq("7c-6", 1, "Most nutrient absorption takes place in the", ["Small intestine", "Stomach", "Large intestine", "Oesophagus"], 0,
    "Villi and microvilli.", "<b>Small intestine</b>.", why=["", "Little absorption.", "Mainly water and electrolytes.", "None."])
msq("7c-7", 2, "Which are correct?", ["Bile emulsifies fats", "Pepsin digests proteins in the stomach", "Salivary amylase digests fats", "A right shift of the O₂–Hb curve favours O₂ unloading"], [0, 1, 3],
    "What does amylase act on?", "A, B, D. Amylase digests starch. Answer: <b>A, B, D</b>.", why=["", "", "It digests starch.", ""])
nat("7c-8", 1, "With VC = 4600 mL and RV = 1200 mL, total lung capacity is ____ mL.", (5800, 5800),
    lambda: 4600 + 1200, "TLC = VC + RV.", "<b>5800 mL</b>.")

# ---------------------------------------------------------------- 7d
plate("7d", 7, "Nerve, muscle and the endocrine system", "Spikes, cross-bridges and hormones.", [
    F("The action potential", "All or nothing",
      "<p>A stimulus that takes the membrane past threshold (≈ −55 mV) opens voltage-gated Na⁺ channels: Na⁺ rushes in (depolarisation). Na⁺ channels then inactivate while K⁺ channels open: K⁺ leaves (repolarisation, then a brief hyperpolarisation). During the <b>absolute refractory period</b> no stimulus can fire another spike; in the <b>relative</b> one, only a stronger stimulus can.</p>"
      "<p>This is a live Hodgkin–Huxley model. Below threshold nothing happens; above it you always get a full spike.</p>",
      ["depolarisation: Na⁺ in ;  repolarisation: K⁺ out", "myelin + nodes of Ranvier → saltatory conduction", "velocity ↑ with diameter and myelination"],
      {"w": "hh"},
      P("Doubling a supra-threshold stimulus makes the action potential…", ["The same height", "Twice as tall", "Half as tall", "Longer"], 0,
        ["", "Spikes are all-or-none.", "No.", "Duration is set by channel kinetics."],
        "Intensity is coded by spike frequency, not spike size.")),
    F("Muscle and hormones", "Calcium, troponin, and the master gland",
      "<p><b>Sliding filaments</b>: a nerve impulse releases ACh at the neuromuscular junction; the muscle action potential releases Ca²⁺ from the sarcoplasmic reticulum; Ca²⁺ binds <b>troponin</b>, moving tropomyosin off actin; myosin heads cycle using ATP (ATP is needed to detach). Skeletal (voluntary, striated), cardiac (striated, involuntary, gap junctions), smooth (non-striated).</p>"
      "<p><b>Endocrine</b>: anterior pituitary (GH, TSH, ACTH, FSH, LH, prolactin); posterior pituitary releases ADH and oxytocin made in the hypothalamus. Thyroid T₃/T₄ (metabolism); parathyroid PTH (raises Ca²⁺); adrenal cortex (cortisol, aldosterone), medulla (adrenaline); pancreas β-cells insulin, α-cells glucagon. <b>Autonomic</b>: sympathetic (fight-or-flight: ↑HR, pupil dilation) vs parasympathetic (rest-and-digest).</p>",
      ["Ca²⁺ + troponin → cross-bridges", "posterior pituitary: ADH, oxytocin", "PTH ↑ Ca²⁺ ;  calcitonin ↓ Ca²⁺"],
      None,
      P("In skeletal muscle, Ca²⁺ triggers contraction by binding…", ["Troponin", "Myosin", "Actin directly", "Acetylcholine"], 0,
        ["", "Smooth muscle uses calmodulin/MLCK.", "It binds troponin on the thin filament.", "ACh is the transmitter at the junction."],
        "Ca²⁺–troponin shifts tropomyosin and exposes myosin-binding sites on actin.")),
], S(["Na⁺ in → depolarise ; K⁺ out → repolarise", "CV = distance / latency", "Ca²⁺ binds troponin", "posterior pituitary: ADH, oxytocin"],
     [["Resting potential (neuron)", "≈ −70 mV"], ["Threshold", "≈ −55 mV"], ["Peak", "≈ +30 to +40 mV"], ["Myelinated CV", "up to ~120 m/s"]],
     ["The absolute refractory period limits maximum firing rate.", "ADH and oxytocin are made in the hypothalamus, released from the posterior pituitary.", "PTH raises blood calcium."],
     [["§6", "EMG and EEG record these events"], ["§9", "Muscle mechanics"]]), SRC)

mcq("7d-1", 1, "The rising (depolarising) phase of a nerve action potential is due to", ["Na⁺ influx", "K⁺ efflux", "Cl⁻ influx", "Ca²⁺ efflux"], 0,
    "Which ion has a positive equilibrium potential?", "<b>Na⁺ influx</b>.", why=["", "That's repolarisation.", "Hyperpolarises.", "No."])
mcq("7d-2", 1, "Saltatory conduction occurs in", ["Myelinated axons", "Unmyelinated axons", "Skeletal muscle fibres", "Dendrites"], 0,
    "Jumping between nodes of Ranvier.", "<b>Myelinated axons</b>.", why=["", "Continuous conduction.", "No myelin.", "No."])
mcq("7d-3", 1, "During the absolute refractory period", ["No stimulus, however strong, can produce another action potential", "A stronger stimulus can produce one", "The membrane is at rest", "K⁺ channels are all closed"], 0,
    "Na⁺ channels are inactivated.", "<b>No second spike is possible</b>.", why=["", "That's the relative refractory period.", "No.", "They are opening."])
mcq("7d-4", 1, "In skeletal muscle, Ca²⁺ initiates contraction by binding to", ["Troponin", "Tropomyosin", "Myosin", "Titin"], 0,
    "The thin-filament regulator.", "<b>Troponin</b>.", why=["", "It is moved, not bound.", "No.", "No."])
mcq("7d-5", 1, "ADH and oxytocin are released from the", ["Posterior pituitary", "Anterior pituitary", "Adrenal medulla", "Thyroid"], 0,
    "They are made in the hypothalamus.", "<b>Posterior pituitary</b>.", why=["", "GH, TSH, ACTH, FSH, LH, PRL.", "Adrenaline.", "T₃/T₄."])
msq("7d-6", 2, "Which are correct?", ["Insulin is secreted by pancreatic β-cells", "Aldosterone promotes Na⁺ reabsorption", "PTH lowers blood calcium", "TSH comes from the anterior pituitary"], [0, 1, 3],
    "Which hormone lowers calcium?", "A, B, D. PTH raises Ca²⁺ (calcitonin lowers it). Answer: <b>A, B, D</b>.", why=["", "", "PTH raises it.", ""])
nat("7d-7", 2, "Two recording electrodes 10 cm apart on a nerve show a latency difference of 2 ms. The conduction velocity is ____ m/s.", (50, 50),
    lambda: 0.10 / 2e-3, "v = distance/time.", "0.1 m / 0.002 s = <b>50 m/s</b>.")
mcq("7d-8", 2, "Sympathetic stimulation causes", ["Increased heart rate and pupil dilation", "Decreased heart rate and pupil constriction", "Increased gut motility", "Bronchoconstriction"], 0,
    "Fight or flight.", "<b>↑HR, pupil dilation</b> (and bronchodilation, reduced gut motility).", why=["", "Parasympathetic.", "Parasympathetic.", "Parasympathetic."])
