import math
from qlib import plate, F, P, S, mcq, msq, nat, integrate

SRC = "Standard measurements & instrumentation (e.g. A.K. Sawhney; Helfrick & Cooper). Original questions."

# ---------------------------------------------------------------- 5a
plate("5a", 5, "Errors and uncertainty", "Accurate is on target. Precise is tightly grouped.", [
    F("Accuracy and precision", "Bias moves the group; noise spreads it",
      "<p><b>Systematic</b> errors push every reading the same way (zero offset, calibration, loading); they set the <b>accuracy</b>. Averaging does not remove them; calibration does. <b>Random</b> errors scatter readings; they set the <b>precision</b>, and averaging n readings shrinks the uncertainty of the mean by √n.</p>"
      "<p>Move the bias and the spread and fire a burst of readings.</p>",
      ["mean x̄ ,  standard deviation σ", "standard error of the mean = σ/√n", "SI base units: m, kg, s, A, K, mol, cd"],
      {"w": "target"},
      P("A thermometer always reads 0.5 °C high. Taking 100 readings and averaging will…", ["Leave the 0.5 °C error unchanged", "Remove it", "Reduce it by 10×", "Double it"], 0,
        ["", "Averaging only cancels errors that go both ways.", "√n reduction is for random error.", "Averaging doesn't amplify."],
        "A constant offset is systematic; every reading carries it, so the average does too. Calibrate instead.")),
    F("Propagation of errors", "Add absolute errors for sums, relative errors for products",
      "<p>For y = x₁ ± x₂, worst-case absolute errors add. For y = x₁<sup>a</sup> x₂<sup>b</sup>, worst-case <i>relative</i> errors add, weighted by the powers. If the errors are independent and random, combine them as a root sum of squares instead.</p>"
      "<p><b>Limiting error</b> of an instrument is quoted as a percentage of full scale, so a reading low on the scale carries a much larger relative error.</p>",
      ["y = x₁x₂ or x₁/x₂ :  δy/y = δx₁/x₁ + δx₂/x₂ (worst case)", "y = xⁿ :  δy/y = n δx/x", "independent: (δy/y)² = Σ (nᵢ δxᵢ/xᵢ)²", "relative error at reading = (limiting error × FS) / reading"],
      None,
      P("P = I²R. I has ±1% and R has ±2% error. Worst-case error in P is…", ["±4%", "±3%", "±2%", "±5%"], 0,
        ["", "Forgot the square on I.", "Only R's part.", "Squared R instead of I."],
        "2 × 1% + 2% = 4%.")),
], S(["σ_mean = σ/√n", "products: relative errors add", "powers: multiply by the exponent", "independent: root-sum-square"],
     [["SI base units", "7"], ["Averaging n readings", "random error ÷ √n"]],
     ["Accuracy ≠ precision.", "% of full-scale error grows (relatively) at low readings.", "Systematic errors don't average out."],
     [["§1", "Normal distribution and standard deviation"]]), SRC)

nat("5a-1", 2, "Power is found from P = I²R. The current has ±1% error and the resistance ±2%. The worst-case error in P is ±____ %.", (4, 4),
    lambda: 2 * 1 + 2, "δP/P = 2(δI/I) + δR/R.", "2(1) + 2 = <b>4%</b>.")
nat("5a-2", 2, "Two independent random errors of 2% each contribute to a product. The combined (root-sum-square) error is ____ % (to two decimals).", (2.82, 2.84),
    lambda: math.hypot(2, 2), "√(2² + 2²).", "√8 = <b>2.83%</b>.")
mcq("5a-3", 1, "Accuracy of a measurement describes", ["Closeness to the true value", "Repeatability of readings", "Smallest detectable change", "Number of significant figures"], 0,
    "Precision is the other one.", "<b>Closeness to the true value</b>.",
    why=["", "That's precision.", "That's resolution.", "That's display, not accuracy."])
nat("5a-4", 1, "100 readings have a standard deviation of 0.5 units. The standard error of their mean is ____.", (0.05, 0.05),
    lambda: 0.5 / math.sqrt(100), "σ/√n.", "0.5/10 = <b>0.05</b>.")
mcq("5a-5", 1, "Which of these is an SI base unit?", ["kelvin", "newton", "volt", "ohm"], 0,
    "Base units can't be written in terms of others.", "<b>kelvin</b>; the others are derived.",
    why=["", "kg·m/s².", "W/A.", "V/A."])
nat("5a-6", 2, "A 0–100 V voltmeter has a limiting error of ±1% of full scale. When it reads 25 V, the relative error is ±____ %.", (4, 4),
    lambda: 1 / 100 * 100 / 25 * 100, "Absolute error = 1% of 100 V = 1 V.", "1 V / 25 V = <b>4%</b>.")
msq("5a-7", 2, "Which statements about systematic errors are correct?", ["They can be reduced by calibration", "They are reduced by averaging many readings", "Loading effects are systematic", "A zero offset is a systematic error"], [0, 2, 3],
    "Does an error that always points the same way cancel on averaging?", "A, C, D. Averaging only helps random error. Answer: <b>A, C, D</b>.",
    why=["", "", "Averaging can't cancel a constant bias.", ""])

# ---------------------------------------------------------------- 5b
plate("5b", 5, "PMMC, MI, dynamometer and the potentiometer", "Which needle reads what.", [
    F("Indicating instruments", "Average, rms, or true power",
      "<p><b>PMMC</b>: torque ∝ I, so it reads the <i>average</i>; uniform scale; dc only (it reads zero on pure ac). <b>Moving iron</b>: torque ∝ I², so it reads <i>rms</i> on ac or dc; scale cramped at the low end. <b>Electrodynamometer</b>: torque ∝ i₁i₂, so with one coil on current and one on voltage it reads true power, VI cos φ.</p>"
      "<p>Feed the meters a waveform and compare the needles.</p>",
      ["PMMC: θ ∝ I_avg ;  MI: θ ∝ I_rms² ;  dynamometer: θ ∝ I₁I₂ cos φ", "ammeter shunt: R_sh = R_m/(m − 1) ,  m = I/I_m", "voltmeter multiplier: R_s = V/I_m − R_m"],
      {"w": "meters"},
      P("A PMMC ammeter (no rectifier) carries 1 A rms of 50 Hz ac. It reads…", ["0", "1 A", "0.9 A", "1.414 A"], 0,
        ["", "That's an MI meter.", "That's an average-responding rectifier meter.", "That's the peak."],
        "The torque reverses every half cycle; the needle can't follow 50 Hz and sits at the average, zero.")),
    F("DC potentiometer", "Measure by balancing, so no current is drawn",
      "<p>A potentiometer compares the unknown emf with a calibrated drop along a slide wire. At balance the galvanometer reads zero, so the source supplies <b>no current</b> and its internal resistance doesn't matter. It is first standardised against a standard cell.</p>",
      ["E_x = (l_x / l_s) E_s", "null method: zero current at balance"],
      None,
      P("Why is a potentiometer more accurate than a voltmeter for measuring an emf?", ["It draws no current at balance", "It has a larger scale", "It is calibrated in mV", "It uses ac"], 0,
        ["", "Scale size isn't the reason.", "Any meter can be.", "This is a dc instrument."],
        "No current → no drop across the source's internal resistance → it reads the true emf.")),
], S(["PMMC → average ; MI → rms ; dynamometer → VI cos φ", "R_sh = R_m/(m − 1)", "R_s = V/I_m − R_m", "potentiometer: E_x = (l_x/l_s)E_s"],
     [["PMMC scale", "uniform"], ["MI scale", "non-uniform (square law)"], ["PMMC damping", "eddy current"]],
     ["PMMC on pure ac reads zero.", "MI reads rms on any waveform (within its frequency range).", "Shunts are small resistors in parallel; multipliers large in series."],
     [["§2", "rms and average values"], ["§5c", "Null methods: bridges"]]), SRC)

nat("5b-1", 2, "A PMMC movement (R_m = 100 Ω, full scale 1 mA) is extended to 1 A. The shunt is ____ Ω (to four decimals).", (0.1000, 0.1002),
    lambda: 100 / (1 / 1e-3 - 1), "m = 1000; R_sh = R_m/(m − 1).", "100/999 = <b>0.1001 Ω</b>.")
nat("5b-2", 2, "The same movement (100 Ω, 1 mA) is made into a 0–10 V voltmeter. The series multiplier is ____ Ω.", (9900, 9900),
    lambda: 10 / 1e-3 - 100, "Total R = V/I_m.", "10 kΩ − 100 Ω = <b>9900 Ω</b>.")
mcq("5b-3", 1, "A PMMC instrument (no rectifier) connected to a 50 Hz sinusoidal current reads", ["Zero", "The rms value", "The peak value", "The average of one half-cycle"], 0,
    "Torque ∝ instantaneous current.", "The average of a sine over a cycle is <b>zero</b>.",
    why=["", "That's MI.", "No.", "Only with a rectifier."])
nat("5b-4", 2, "A half-wave rectified sine of peak 10 V is applied to a PMMC voltmeter. It reads ____ V (to two decimals).", (3.17, 3.19),
    lambda: integrate(lambda t: 10 * math.sin(t) if t < math.pi else 0.0, 0, 2 * math.pi) / (2 * math.pi), "PMMC reads the average.", "V_m/π = <b>3.18 V</b>. (An MI meter would read V_m/2 = 5 V.)")
mcq("5b-5", 1, "An electrodynamometer wattmeter on ac reads", ["True (active) power", "Apparent power", "Reactive power", "Peak power"], 0,
    "Torque ∝ i_v·i_c averaged.", "Average of v·i = VI cos φ: <b>true power</b>.",
    why=["", "That would ignore φ.", "That needs a 90° shifted pressure coil.", "No."])
msq("5b-6", 2, "Which are correct?", ["Moving-iron instruments have non-uniform scales", "PMMC instruments have uniform scales", "A potentiometer draws current from the unknown source at balance", "PMMC instruments can't measure ac without a rectifier"], [0, 1, 3],
    "What does the galvanometer read at balance?", "A, B, D. At balance the potentiometer draws no current. Answer: <b>A, B, D</b>.",
    why=["", "", "Zero current at balance is the point.", ""])

# ---------------------------------------------------------------- 5c
plate("5c", 5, "Bridges and the Q-meter", "Balance the arms and read the unknown.", [
    F("Wheatstone and friends", "At balance, the ratios match",
      "<p>A <b>Wheatstone</b> bridge is balanced when its ratio arms match: no current in the detector. Find the null and read the unknown. Strain gauges sit in such bridges, where the output near balance is proportional to strain.</p>"
      "<p>ac bridges balance both magnitude and phase: <b>Maxwell</b> (inductance against a capacitor), <b>Hay</b> (high-Q coils), <b>Schering</b> (capacitance and dissipation factor), <b>Wien</b> (frequency). Low resistances (< 1 Ω) need the <b>Kelvin double bridge</b>, which cancels lead and contact resistance.</p>",
      ["Wheatstone: R = S·P/Q (P, Q ratio arms ; S standard)", "Maxwell L–C: L_x = R₂R₃C₁ ,  R_x = R₂R₃/R₁", "quarter bridge: V_o ≈ V·GF·ε/4"],
      {"w": "bridge"},
      P("Which bridge would you choose for a 0.01 Ω resistance?", ["Kelvin double bridge", "Wheatstone", "Schering", "Maxwell"], 0,
        ["", "Lead resistances swamp a 0.01 Ω unknown.", "For capacitors.", "For inductors."],
        "The Kelvin double bridge's second set of ratio arms cancels the leads and contacts.")),
    F("The Q-meter", "Tune to resonance and read Q off the capacitor",
      "<p>A Q-meter drives a series circuit (the coil under test + a calibrated capacitor) with a small known voltage. At resonance the capacitor voltage is Q times the drive, so the meter reads Q directly. The coil's own <b>distributed capacitance</b> C<sub>d</sub> is found by resonating at f and 2f.</p>",
      ["Q = V_C / V at resonance", "C_d = (C₁ − 4C₂)/3  (resonance at f₁ with C₁, at 2f₁ with C₂)"],
      None,
      P("At resonance in the Q-meter circuit, the capacitor voltage is…", ["Q times the source voltage", "Equal to the source voltage", "Zero", "1/Q of the source"], 0,
        ["", "That's across R only.", "No.", "Inverted."],
        "Series resonance: current = V/R, so V_C = I·X_C = V·X_C/R = Q·V.")),
], S(["Wheatstone: P/Q = R/S", "Maxwell: L = R₂R₃C₁", "Q = V_C/V", "C_d = (C₁ − 4C₂)/3"],
     [["Low R (< 1 Ω)", "Kelvin double bridge"], ["Capacitance & tan δ", "Schering"], ["High-Q inductors", "Hay"], ["Medium-Q inductors", "Maxwell"]],
     ["Name the bridge from what it measures.", "ac bridges need both magnitude and angle conditions.", "Bridge output is only linear near balance."],
     [["§6", "Strain gauges and RTDs live in bridges"], ["§4c", "Bridge output is a small difference on a large common mode"]]), SRC)

nat("5c-1", 1, "A balanced Wheatstone bridge has ratio arms P = 1 kΩ and Q = 10 kΩ, and standard S = 470 Ω. The unknown R = S·P/Q is ____ Ω.", (47, 47),
    lambda: 470 * 1e3 / 10e3, "R = S·P/Q.", "470 × 0.1 = <b>47 Ω</b>.")
mcq("5c-2", 1, "The Kelvin double bridge is used to measure", ["Very low resistances", "Very high resistances", "Capacitance", "Inductance"], 0,
    "What does it cancel?", "It cancels lead/contact resistance: for <b>low resistances</b>.",
    why=["", "Use a megger or guard methods.", "Schering.", "Maxwell/Hay."])
mcq("5c-3", 1, "The Schering bridge measures", ["Capacitance and dissipation factor", "Low resistance", "Frequency", "Mutual inductance"], 0,
    "Used for insulation testing.", "<b>Capacitance and tan δ</b>.",
    why=["", "Kelvin.", "Wien.", "Campbell / Heaviside."])
nat("5c-4", 2, "A Maxwell inductance–capacitance bridge balances with R₂ = R₃ = 1 kΩ and C₁ = 0.5 µF. The unknown inductance is ____ H.", (0.5, 0.5),
    lambda: 1e3 * 1e3 * 0.5e-6, "L_x = R₂R₃C₁.", "10⁶ × 0.5 × 10⁻⁶ = <b>0.5 H</b>.")
nat("5c-5", 2, "A Q-meter resonates a coil at f₁ with C₁ = 400 pF and at 2f₁ with C₂ = 94 pF. The coil's distributed capacitance is ____ pF.", (8, 8),
    lambda: (400 - 4 * 94) / 3, "C_d = (C₁ − 4C₂)/3.", "(400 − 376)/3 = <b>8 pF</b>.")
nat("5c-6", 2, "A quarter-bridge strain gauge (GF = 2) sees 500 µε with 5 V excitation. The bridge output is ____ mV (to two decimals).", (1.24, 1.26),
    lambda: 5 * (2 * 500e-6) / (4 + 2 * 2 * 500e-6) * 1e3, "V_o ≈ V·GF·ε/4.", "5 × 2 × 500 × 10⁻⁶ / 4 = <b>1.25 mV</b>.")

# ---------------------------------------------------------------- 5d
plate("5d", 5, "Transfer functions and feedback", "Output over input, with the loop closed.", [
    F("Transfer function", "Close the loop and divide by 1 + GH",
      "<p>A <b>transfer function</b> is the Laplace transform of the output over that of the input, with all initial conditions zero. Blocks in series multiply, in parallel add. A negative-feedback loop with forward path G and feedback H gives T = G/(1 + GH).</p>"
      "<p>Feedback trades gain for speed and robustness: sensitivity to changes in G falls by the factor 1 + GH. Raise the loop gain K and watch the response speed up while the steady-state error shrinks.</p>",
      ["T(s) = G / (1 + GH)", "sensitivity S_G^T = 1 / (1 + GH)", "unity feedback, step input: e_ss = 1/(1 + K_p) ,  K_p = lim_{s→0} G(s)"],
      {"w": "feedback"},
      P("G = K/(s + 1) with unity negative feedback. As K increases, the closed-loop pole…", ["Moves left: faster response", "Moves right: slower", "Stays at −1", "Moves onto the jω axis"], 0,
        ["", "It moves left.", "Feedback moves it.", "A first-order loop never oscillates."],
        "T = K/(s + 1 + K): the pole sits at −(1 + K), so a larger K means a faster, more accurate response.")),
], S(["T = G/(1 + GH)", "S = 1/(1 + GH)", "e_ss(step) = 1/(1 + K_p)", "series: G₁G₂ ; parallel: G₁ + G₂"],
     [["Transfer function", "zero initial conditions"], ["Negative feedback", "less gain, more bandwidth and robustness"]],
     ["The sign in 1 + GH is for negative feedback.", "Transfer functions apply to linear time-invariant systems only.", "Higher loop gain can destabilise higher-order loops."],
     [["§3", "Poles, ζ and step response"], ["§4", "Op-amp negative feedback"]]), SRC)

nat("5d-1", 2, "G(s) = 10/(s + 1) with unity negative feedback. The closed-loop dc gain is ____ (to three decimals).", (0.905, 0.913),
    lambda: 10 / (0 + 1) / (1 + 10 / (0 + 1)), "T(0) = G(0)/(1 + G(0)).", "10/11 = <b>0.909</b>.")
mcq("5d-2", 1, "A transfer function is defined assuming", ["Zero initial conditions", "Zero input", "Unit initial conditions", "A sinusoidal input only"], 0,
    "It describes the system, not its stored energy.", "<b>Zero initial conditions</b>.", why=["", "Then there would be no output to relate.", "No.", "Any input."])
mcq("5d-3", 1, "Negative feedback reduces the closed-loop sensitivity to changes in G by the factor", ["1 + GH", "GH", "1/G", "H"], 0,
    "S = (dT/T)/(dG/G).", "S = 1/(1 + GH): reduced by <b>1 + GH</b>.", why=["", "Close, but the 1 matters.", "No.", "No."])
nat("5d-4", 2, "A unity-feedback loop has G(s) = 20/(s + 5). The closed-loop time constant is ____ s.", (0.04, 0.04),
    lambda: 1 / (5 + 20), "T = 20/(s + 25).", "Pole at −25 → τ = 1/25 = <b>0.04 s</b>.")
