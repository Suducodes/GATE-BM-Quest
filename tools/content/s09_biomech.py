import math
from qlib import plate, F, P, S, mcq, msq, nat, G

SRC = "Standard biomechanics (e.g. Özkaya & Nordin, Fundamentals of Biomechanics; Fung, Biomechanics). Property values are typical ranges. Original questions."

# ---------------------------------------------------------------- 9a
plate("9a", 9, "Free-body diagrams, joints and gait", "Muscles work at a mechanical disadvantage.", [
    F("Statics of a joint", "Small moment arm, big muscle force",
      "<p>Draw the free-body diagram, then use ΣF = 0 and ΣM = 0 about the joint. Most limb muscles insert close to the joint: a short moment arm means a large muscle force, and the joint reaction force is larger still. The elbow flexed by the biceps is a <b>third-class lever</b> (effort between fulcrum and load): mechanical advantage < 1, but speed and range of motion at the hand.</p>"
      "<p>Change the load, the insertion distance and the forearm weight.</p>",
      ["ΣF = 0 ,  ΣM = 0", "F_m · a = W · d + w_f · d_f", "1st class: fulcrum between (neck) ; 2nd: load between (tiptoe) ; 3rd: effort between (elbow)"],
      {"w": "lever"},
      P("The biceps inserts 4 cm from the elbow; a 50 N load is 35 cm away. The biceps force is roughly…", ["440 N", "50 N", "6 N", "87 N"], 0,
        ["", "Ignores the lever.", "Inverted ratio.", "Arithmetic slip."],
        "F = 50 × 35/4 ≈ 437 N, nearly 9× the load (ignoring the forearm's weight).")),
    F("Gait", "Stance, swing, and two bumps of force",
      "<p>One <b>gait cycle</b> runs from heel strike to the next heel strike of the same foot. In normal walking, <b>stance</b> is about 60% and <b>swing</b> about 40% of the cycle, with two periods of double support (≈ 10% each). Running removes double support and adds a flight phase.</p>"
      "<p>The vertical ground reaction force in walking has two peaks slightly above body weight (loading response and push-off) with a dip in mid-stance. Gait labs combine motion capture, force plates and EMG.</p>",
      ["speed = cadence × step length", "stride = 2 steps", "stance ≈ 60% ;  swing ≈ 40%"],
      None,
      P("Which disappears when you change from walking to running?", ["Double support", "Swing phase", "Heel strike entirely", "Stance phase"], 0,
        ["", "Swing remains.", "Many runners still heel-strike.", "Stance remains."],
        "Running has a flight phase with neither foot on the ground; walking never does, and always has double support.")),
], S(["ΣF = 0, ΣM = 0", "F_m = W d / a", "speed = cadence × step length", "stance ≈ 60%, swing ≈ 40%"],
     [["Biceps moment arm", "≈ 4–5 cm"], ["Double support (walking)", "≈ 2 × 10%"], ["Walking GRF peaks", "slightly > body weight"]],
     ["Joint reaction often exceeds both the load and the muscle force.", "Stride = 2 steps.", "Third-class levers have MA < 1."],
     [["§9b", "Stress in the bone from those forces"], ["§6", "EMG in the gait lab"]]), SRC)

nat("9a-1", 2, "The forearm is horizontal. The biceps (vertical) inserts 4 cm from the elbow and a 5 kg mass is held 35 cm from it. Neglecting the forearm's weight (g = 9.81 m/s²), the biceps force is ____ N (to one decimal).", (428.5, 430.0),
    lambda: 5 * G * 0.35 / 0.04, "Moments about the elbow.", "F × 0.04 = 49.05 × 0.35 → <b>429.2 N</b>.")
nat("9a-2", 2, "Same arm, now including a 15 N forearm weight acting 15 cm from the elbow. The biceps force is ____ N (to one decimal).", (484.5, 486.5),
    lambda: (5 * G * 0.35 + 15 * 0.15) / 0.04, "Add the forearm's moment.", "(17.17 + 2.25)/0.04 = <b>485.4 N</b>.")
mcq("9a-3", 1, "Elbow flexion by the biceps is an example of a", ["Third-class lever", "First-class lever", "Second-class lever", "Pulley"], 0,
    "Where is the effort relative to the fulcrum and load?", "Effort between fulcrum and load: <b>third class</b>.", why=["", "Fulcrum between: e.g. nodding.", "Load between: tiptoe.", "No."])
mcq("9a-4", 1, "Rising onto tiptoe is usually modelled as a", ["Second-class lever", "First-class lever", "Third-class lever", "Wheel and axle"], 0,
    "Fulcrum at the toes, load (body weight) at the ankle, effort at the heel.", "Load between fulcrum and effort: <b>second class</b>.", why=["", "", "", "No."])
mcq("9a-5", 1, "In normal walking, the stance phase occupies about what fraction of the gait cycle?", ["60%", "40%", "50%", "80%"], 0,
    "Swing is the smaller part.", "Stance ≈ <b>60%</b>, swing ≈ 40%.", why=["", "That's swing.", "Stance is longer than swing.", "Too long for normal walking."])
nat("9a-6", 2, "A person walks at a cadence of 110 steps/min with a 0.7 m step length. Walking speed is ____ m/s (to two decimals).", (1.28, 1.29),
    lambda: 110 * 0.7 / 60, "speed = cadence × step length.", "77 m/min = <b>1.28 m/s</b>.")
msq("9a-7", 2, "Which are correct?", ["In static equilibrium the net force and net moment are zero", "A third-class lever has mechanical advantage less than 1", "Double support occurs only in running", "The vertical GRF in walking shows two peaks above body weight"], [0, 1, 3],
    "Which gait has a flight phase?", "A, B, D. Double support belongs to walking. Answer: <b>A, B, D</b>.", why=["", "", "It occurs only in walking.", ""])

# ---------------------------------------------------------------- 9b
plate("9b", 9, "Stress, strain and bone", "Cortical is dense and stiff; cancellous is porous and soft.", [
    F("Stress and strain", "Stiffness, strength and toughness from one curve",
      "<p>Stress σ = F/A; strain ε = ΔL/L. In the linear region the slope is Young's modulus E. Past yield the material deforms permanently; the peak is the ultimate strength; the area under the curve to fracture is the <b>toughness</b>. Lateral strain = −ν × axial strain (ν = Poisson's ratio); shear modulus G = E/[2(1 + ν)] for an isotropic material.</p>"
      "<p><b>Cortical</b> (compact) bone, built of osteons (Haversian systems), has low porosity (≈ 5–10%) and is stiff (E ≈ 15–20 GPa along the shaft). <b>Cancellous</b> (trabecular) bone is 50–90% porous; its stiffness and strength rise steeply with apparent density. Bone is anisotropic and strongest in compression. Compare the curves.</p>",
      ["σ = F/A ;  ε = ΔL/L ;  E = σ/ε", "ε_lat = −ν ε_axial", "G = E / [2(1 + ν)]", "Wolff's law: bone remodels to its loads"],
      {"w": "stress"},
      P("Cortical bone is strongest when loaded in…", ["Compression", "Tension", "Shear", "All equally"], 0,
        ["", "Weaker than compression (≈ 130 vs ≈ 190 MPa longitudinally).", "Weakest.", "It is anisotropic."],
        "Typical longitudinal strengths: compression ≈ 190 MPa > tension ≈ 130 MPa > shear ≈ 70 MPa.")),
], S(["σ = F/A , ε = ΔL/L , E = σ/ε", "G = E/2(1+ν)", "toughness = area under σ–ε to fracture"],
     [["Cortical E (longitudinal)", "≈ 15–20 GPa"], ["Cortical UTS / UCS", "≈ 130 / 190 MPa"], ["Cortical porosity", "≈ 5–10%"], ["Cancellous porosity", "≈ 50–90%"], ["Cancellous E", "≈ 0.1–2 GPa"]],
     ["Bone is anisotropic: properties depend on direction.", "Strain is dimensionless; µε = 10⁻⁶.", "Cancellous stiffness depends strongly on density."],
     [["§10", "Stress shielding by stiff implants"], ["§8", "Bone density by CT"]]), SRC)

nat("9b-1", 2, "A femoral shaft with 3 cm² of cortical cross-section carries 1500 N axially. The stress is ____ MPa.", (5, 5),
    lambda: 1500 / 3e-4 / 1e6, "σ = F/A with A in m².", "1500/(3 × 10⁻⁴) = 5 × 10⁶ Pa = <b>5 MPa</b>.")
nat("9b-2", 2, "Cortical bone (E = 17 GPa) is stressed to 85 MPa in its linear range. The strain is ____ %.", (0.5, 0.5),
    lambda: 85e6 / 17e9 * 100, "ε = σ/E.", "85/17000 = 0.005 = <b>0.5%</b>.")
mcq("9b-3", 1, "Cortical bone is strongest under", ["Compression", "Tension", "Shear", "Torsion"], 0,
    "Compare typical strengths.", "<b>Compression</b> (≈ 190 MPa vs ≈ 130 MPa tension).", why=["", "Lower.", "Lowest.", "Torsion is shear-dominated."])
mcq("9b-4", 1, "Osteons (Haversian systems) are the structural unit of", ["Cortical bone", "Cancellous bone", "Cartilage", "Tendon"], 0,
    "Compact bone.", "<b>Cortical bone</b>.", why=["", "Made of trabeculae.", "No.", "No."])
mcq("9b-5", 1, "Wolff's law states that", ["Bone adapts its structure to the loads it carries", "Bone stiffness is constant", "Bone is isotropic", "Bone strength is independent of density"], 0,
    "Astronauts lose bone.", "<b>Bone remodels to its mechanical environment</b>.", why=["", "No.", "No.", "No."])
nat("9b-6", 2, "A 20 mm diameter rod has an axial strain of 0.0005 and ν = 0.3. Its diameter decreases by ____ µm.", (3, 3),
    lambda: 20e-3 * 0.3 * 0.0005 * 1e6, "Lateral strain = ν × axial strain.", "20 mm × 0.00015 = 0.003 mm = <b>3 µm</b>.")
msq("9b-7", 2, "Which are correct?", ["Cancellous bone is more porous than cortical bone", "Cortical bone is anisotropic", "Toughness is the area under the stress–strain curve to fracture", "Cancellous bone stiffness is independent of its density"], [0, 1, 2],
    "How does trabecular stiffness depend on apparent density?", "A, B, C. Cancellous stiffness scales roughly with density² to density³. Answer: <b>A, B, C</b>.", why=["", "", "", "Strongly density-dependent."])
nat("9b-8", 2, "Treating bone as isotropic with E = 17 GPa and ν = 0.3, the shear modulus is ____ GPa (to two decimals).", (6.50, 6.58),
    lambda: 17 / (2 * 1.3), "G = E/[2(1 + ν)].", "17/2.6 = <b>6.54 GPa</b>.")

# ---------------------------------------------------------------- 9c
plate("9c", 9, "Soft tissue and viscoelasticity", "Springs, dashpots, creep and relaxation.", [
    F("Viscoelastic models", "Time matters: tissue flows a little",
      "<p>Tendon, ligament, cartilage and skin are <b>viscoelastic</b>: under constant stress they <b>creep</b>; held at constant strain their stress <b>relaxes</b>; loading and unloading curves differ (<b>hysteresis</b>: the loop area is energy lost).</p>"
      "<p>Model them with springs (E) and dashpots (η). <b>Maxwell</b> (series): relaxes completely, but creeps without limit. <b>Kelvin–Voigt</b> (parallel): creeps to a limit, but cannot relax. The <b>standard linear solid</b> does both. Switch models and inputs.</p>",
      ["Maxwell relaxation: σ(t) = σ₀ e^{−t/τ} ,  τ = η/E", "Kelvin–Voigt creep: ε(t) = (σ₀/E)(1 − e^{−tE/η})", "Hill: (F + a)(v + b) = (F₀ + a) b"],
      {"w": "visco"},
      P("Which model shows complete stress relaxation?", ["Maxwell", "Kelvin–Voigt", "A pure spring", "A pure dashpot under creep"], 0,
        ["", "Its spring holds stress forever at fixed strain.", "A spring never relaxes.", "Not the question."],
        "In series, the dashpot keeps flowing until the spring is unloaded: σ → 0.")),
    F("Soft tissues", "Collagen, elastin, water",
      "<p><b>Tendon and ligament</b>: aligned type-I collagen. The stress–strain curve starts with a <b>toe region</b> (crimped fibres straightening), then a linear region, then failure. <b>Articular cartilage</b>: a collagen–proteoglycan solid swollen with water; modelled as <b>biphasic</b>, it bears load by fluid pressurisation and has very low friction. <b>Muscle</b>: force depends on length (overlap) and on velocity (Hill's hyperbola: fastest at zero load). <b>Blood vessels</b>: elastin at low strain, collagen at high strain.</p>",
      ["toe region = fibre recruitment/uncrimping", "Hill: v_max at F = 0 ; v = 0 at F = F₀"],
      None,
      P("The toe region of a tendon's stress–strain curve comes from…", ["Straightening of crimped collagen fibres", "Fibre rupture", "Water loss", "Bone failure"], 0,
        ["", "That's the end of the curve.", "No.", "No."],
        "At low strain the wavy collagen straightens and is progressively recruited, so stiffness rises.")),
], S(["τ = η/E", "Maxwell: full relaxation", "Kelvin–Voigt: bounded creep, no relaxation", "Hill: (F + a)(v + b) = (F₀ + a)b"],
     [["Creep", "strain ↑ at constant stress"], ["Relaxation", "stress ↓ at constant strain"], ["Hysteresis area", "energy dissipated"]],
     ["A pure spring has no hysteresis.", "Kelvin–Voigt cannot relax stress.", "Maximum shortening velocity is at zero load."],
     [["§9b", "Hard tissue"], ["§10", "Polymer scaffolds are viscoelastic too"]]), SRC)

mcq("9c-1", 1, "The Maxwell model (spring and dashpot in series) shows", ["Complete stress relaxation under constant strain", "No stress relaxation", "Bounded creep under constant stress", "No time dependence"], 0,
    "Hold the strain: what can the dashpot do?", "The dashpot flows until the spring is unloaded: <b>complete relaxation</b>.", why=["", "That's Kelvin–Voigt.", "Maxwell creep is unbounded.", "No."])
nat("9c-2", 2, "A Maxwell element (E = 10 MPa, η = 50 MPa·s) is suddenly strained so that σ₀ = 2 MPa, then held. The stress after 5 s is ____ MPa (to three decimals).", (0.730, 0.740),
    lambda: 2 * math.exp(-5 / (50 / 10)), "τ = η/E.", "τ = 5 s → 2e^{−1} = <b>0.736 MPa</b>.")
nat("9c-3", 2, "A Kelvin–Voigt solid (E = 10 MPa, η = 20 MPa·s) has 1 MPa applied suddenly and held. The strain after 2 s is ____ (to four decimals).", (0.0630, 0.0635),
    lambda: 1 / 10 * (1 - math.exp(-2 * 10 / 20)), "ε = (σ₀/E)(1 − e^{−tE/η}).", "0.1(1 − e^{−1}) = <b>0.0632</b>.")
mcq("9c-4", 1, "The toe region of a tendon's stress–strain curve is due to", ["Straightening of crimped collagen fibres", "Rupture of fibres", "Bone avulsion", "Elastin failure"], 0,
    "It appears at low strain.", "<b>Uncrimping and recruitment of collagen</b>.", why=["", "Happens at the end.", "No.", "No."])
mcq("9c-5", 1, "In a loading–unloading test of a viscoelastic tissue, the area of the hysteresis loop represents", ["Energy dissipated per cycle", "Stored elastic energy", "Young's modulus", "Ultimate strength"], 0,
    "Loading work minus recovered work.", "<b>Energy dissipated</b>.", why=["", "That's recovered.", "That's a slope.", "That's a peak."])
msq("9c-6", 2, "Which are correct?", ["Creep is increasing strain under constant stress", "Stress relaxation is decreasing stress under constant strain", "A pure linear spring shows hysteresis", "Articular cartilage is often modelled as biphasic"], [0, 1, 3],
    "Does an ideal spring dissipate energy?", "A, B, D. A spring returns all its energy. Answer: <b>A, B, D</b>.", why=["", "", "It dissipates nothing.", ""])
mcq("9c-7", 2, "By Hill's force–velocity relation, a muscle shortens fastest when", ["The load is zero", "The load equals its isometric force", "The load is half its isometric force", "It is stretched"], 0,
    "At F = F₀, v = 0.", "<b>At zero load</b> (v = v_max).", why=["", "Then v = 0.", "Intermediate.", "That's eccentric."])
