import math
from qlib import plate, F, P, S, mcq, msq, nat, integrate, db

SRC = "Standard circuit theory (e.g. Hayt & Kemmerly; Alexander & Sadiku). Original questions."

# ---------------------------------------------------------------- 2a
plate("2a", 2, "Network theorems", "Shrink any linear network to one source and one resistor.", [
    F("Thevenin, Norton, superposition", "Every linear network looks like a source behind a resistor",
      "<p>Seen from two terminals, any linear network acts like a voltage V<sub>th</sub> in series with R<sub>th</sub> (Thevenin), or a current I<sub>N</sub> in parallel with R<sub>th</sub> (Norton), with V<sub>th</sub> = I<sub>N</sub>R<sub>th</sub>.</p>"
      "<p>To find R<sub>th</sub>, switch off the <i>independent</i> sources: voltage sources become shorts, current sources become opens. Dependent sources stay: use a test source instead. <b>Superposition</b> uses the same switching-off, one source at a time.</p>"
      "<p><b>Reciprocity</b>: in a passive linear network, swapping the positions of a single source and an ammeter leaves the reading unchanged.</p>",
      ["V_th = open-circuit voltage ,  I_N = short-circuit current", "R_th = V_th / I_N", "off: V-source → short ,  I-source → open"],
      None,
      P("A one-port contains resistors and a dependent source, but no independent source. Its V<sub>th</sub> is…", ["0", "Equal to the controlling voltage", "Infinite", "Cannot be found"], 0,
        ["", "Nothing excites the controlling variable, so it is zero too.", "A dead network can't produce infinite voltage.", "It can: it is zero; R_th needs a test source."],
        "With nothing to drive it, every voltage and current is zero, so V_th = 0. R_th can still be non-zero (even negative).")),
    F("Maximum power transfer", "Match the load to the source, and lose half the power",
      "<p>A load R<sub>L</sub> takes the most power when R<sub>L</sub> = R<sub>th</sub>. At that point exactly half the power is burned inside the source, so efficiency is 50%. For ac sources, use the conjugate: Z<sub>L</sub> = Z<sub>th</sub>*.</p>"
      "<p>Slide R<sub>L</sub> and watch the power peak where R<sub>L</sub> equals R<sub>th</sub>.</p>",
      ["P_L = V_th² R_L / (R_th + R_L)²", "R_L = R_th → P_max = V_th² / (4R_th)", "ac: Z_L = Z_th*"],
      {"w": "maxpower"},
      P("At maximum power transfer, the efficiency is…", ["50%", "100%", "25%", "75%"], 0,
        ["", "Only if R_th = 0, which isn't a power-transfer problem.", "That confuses power with voltage.", "Efficiency rises above 50% only when R_L > R_th."],
        "Equal resistances carry the same current, so they burn equal power: half reaches the load.")),
], S(["V_th = V_oc ,  R_th = V_oc / I_sc", "P_max = V_th² / 4R_th", "ac: Z_L = Z_th*", "Superposition: one independent source at a time"],
     [["Efficiency at P_max", "50%"], ["Dead V-source", "short circuit"], ["Dead I-source", "open circuit"]],
     ["Never switch off dependent sources.", "Superposition works for voltages and currents, not for power.", "Max power ≠ max efficiency."],
     [["§4", "Amplifier input and output impedances are Thevenin ideas"], ["§6", "Electrode impedance loads the biopotential source"]]), SRC)

nat("2a-1", 1, "A source has V<sub>th</sub> = 12 V and R<sub>th</sub> = 4 Ω. The maximum power it can deliver to a resistive load is ____ W.", (9, 9),
    lambda: 12 ** 2 / (4 * 4), "R_L = R_th, then P = V_th²/(4R_th).", "P_max = 144/16 = <b>9 W</b>.")
nat("2a-2", 2, "A 10 V source in series with 2 kΩ feeds a 3 kΩ resistor to ground. Seen across the 3 kΩ resistor, R<sub>th</sub> is ____ kΩ.", (1.2, 1.2),
    lambda: 2 * 3 / (2 + 3), "Short the voltage source; the two resistors are then in parallel.", "R_th = 2 ∥ 3 = 6/5 = <b>1.2 kΩ</b> (and V_th = 6 V).")
mcq("2a-3", 1, "When applying superposition, an ideal independent current source that is switched off is replaced by", ["An open circuit", "A short circuit", "A 1 Ω resistor", "Its internal capacitance"], 0,
    "A dead current source must carry zero current.", "Zero current at any voltage = an <b>open circuit</b>.",
    why=["", "That's for a voltage source (zero voltage).", "No such rule.", "Ideal sources have no such element."])
nat("2a-4", 2, "Node A connects to a 12 V source through 6 Ω, to ground through 3 Ω, and receives 2 A from an ideal current source (returning from ground). The voltage at A is ____ V.", (8, 8),
    lambda: (12 / 6 + 2) / (1 / 6 + 1 / 3), "Write KCL at A: (V − 12)/6 + V/3 = 2.", "V/6 + V/3 = 2 + 2 → V/2 = 4 → <b>V = 8 V</b>. Superposition: 12 V alone gives 4 V; 2 A alone gives 2 × (6∥3) = 4 V.")
mcq("2a-5", 1, "A one-port contains only resistors and dependent sources. Its Thevenin equivalent has", ["V_th = 0, and R_th found with a test source", "V_th ≠ 0 always", "R_th = 0 always", "R_th = ∞ always"], 0,
    "What excites the network if there is no independent source?", "<b>V_th = 0</b>; R_th = V_test/I_test, which can be any value (even negative).",
    why=["", "Nothing excites it.", "Dependent sources can give any R_th.", "Same: not forced."])
msq("2a-6", 2, "Which statements about maximum power transfer are correct?",
    ["For a dc network the load should equal R_th", "For an ac source with impedance Z_th, the best load is Z_th*", "The efficiency at maximum power is 100%", "P_max = V_th²/(4R_th)"], [0, 1, 3],
    "At the matched condition, how is the power split between source and load?", "A, B, D are the theorem; efficiency at the match is 50%, so C is false. Answer: <b>A, B, D</b>.",
    why=["", "", "Half the power is lost in R_th.", ""])

# ---------------------------------------------------------------- 2b
plate("2b", 2, "Transients in RC, RL and RLC circuits", "Every first-order circuit relaxes the same way.", [
    F("First order", "Start, finish and one time constant",
      "<p>Capacitor <i>voltage</i> and inductor <i>current</i> cannot jump. After a dc switch, every first-order quantity moves exponentially from its starting value to its final value with time constant τ (RC or L/R).</p>"
      "<p>After 1τ it has covered 63.2% of the way; after 5τ, more than 99%.</p>",
      ["x(t) = x(∞) + [x(0⁺) − x(∞)] e^{−t/τ}", "RC: τ = RC ;  RL: τ = L/R", "Energy: ½CV² , ½LI²"],
      {"w": "rc"},
      P("An RC circuit charges toward 10 V. After one time constant the capacitor reads…", ["6.32 V", "5 V", "3.68 V", "10 V"], 0,
        ["", "That's at t = τ ln 2 ≈ 0.69τ.", "That's what is left to go, not what has arrived.", "Only after many time constants."],
        "1 − e^{−1} = 0.632, so 6.32 V.")),
    F("Second order (series RLC)", "Two energy stores: it may ring",
      "<p>A series RLC circuit has two characteristic roots, set by α = R/2L and ω<sub>0</sub> = 1/√(LC). If α > ω<sub>0</sub> the response is overdamped; α = ω<sub>0</sub>, critically damped; α < ω<sub>0</sub>, it oscillates at ω<sub>d</sub> = √(ω<sub>0</sub>² − α²) while decaying.</p>",
      ["s = −α ± √(α² − ω₀²)", "series: α = R/2L ;  parallel: α = 1/2RC", "ω₀ = 1/√(LC) ,  ζ = α/ω₀"],
      None,
      P("Series RLC with R = 4 Ω, L = 1 H, C = 0.25 F. The response is…", ["Critically damped", "Underdamped", "Overdamped", "Undamped"], 0,
        ["", "Would need α < ω₀.", "Would need α > ω₀.", "Needs R = 0."],
        "α = 4/2 = 2 s⁻¹, ω₀ = 1/√0.25 = 2 rad/s. α = ω₀ → critically damped.")),
], S(["x(t) = x(∞) + [x(0⁺) − x(∞)]e^{−t/τ}", "τ_RC = RC ,  τ_RL = L/R", "series RLC: α = R/2L , ω₀ = 1/√LC"],
     [["After 1τ", "63.2% of the change"], ["After 5τ", "99.3%"], ["Capacitor at dc steady state", "open circuit"], ["Inductor at dc steady state", "short circuit"]],
     ["The capacitor current (not voltage) can jump.", "Use the Thevenin resistance seen by the C or L for τ.", "Parallel RLC has α = 1/2RC, not R/2L."],
     [["§3", "The same exponentials are first-order impulse responses"], ["§6", "Defibrillator: an RLC discharge"]]), SRC)

nat("2b-1", 1, "A 10 V step charges a capacitor through a resistor with τ = 1 s. The capacitor voltage at t = 2 s is ____ V (to two decimals).", (8.64, 8.65),
    lambda: 10 * (1 - math.exp(-2)), "v = V(1 − e^{−t/τ}).", "10(1 − e^{−2}) = <b>8.65 V</b>.")
nat("2b-2", 2, "A 10 V dc step is applied to a series RL circuit, R = 5 Ω, L = 0.1 H. The current at t = 20 ms is ____ A (to two decimals).", (1.26, 1.27),
    lambda: 10 / 5 * (1 - math.exp(-0.02 / (0.1 / 5))), "τ = L/R; final current = V/R.", "τ = 20 ms, I(∞) = 2 A → i = 2(1 − e^{−1}) = <b>1.26 A</b>.")
mcq("2b-3", 1, "At the instant a switch operates in a circuit with finite sources, which quantity cannot change instantaneously?", ["Capacitor voltage", "Capacitor current", "Inductor voltage", "Resistor current"], 0,
    "i = C dv/dt: what would a jump in v require?", "A jump in capacitor voltage needs infinite current, so <b>v_C</b> is continuous.",
    why=["", "Capacitor current can jump.", "Inductor voltage can jump; inductor current can't.", "Resistor quantities follow the rest of the circuit instantly."])
mcq("2b-4", 2, "A series RLC circuit has R = 4 Ω, L = 1 H, C = 0.25 F. Its natural response is", ["Critically damped", "Underdamped", "Overdamped", "Undamped"], 0,
    "Compare α = R/2L with ω₀ = 1/√(LC).", "α = 2, ω₀ = 2 → <b>critically damped</b>.",
    why=["", "Needs α < ω₀.", "Needs α > ω₀.", "Needs R = 0."], vals=[1.0, 0.5, 1.5, 0.0], calc=lambda: (4 / 2) / (1 / math.sqrt(0.25)))
nat("2b-5", 2, "A 10 µF capacitor charged to 100 V discharges through 1 MΩ. Its voltage after 20 s is ____ V (to two decimals).", (13.5, 13.6),
    lambda: 100 * math.exp(-20 / (1e6 * 10e-6)), "τ = RC = 10 s.", "100e^{−2} = <b>13.53 V</b>.")
nat("2b-6", 1, "The energy stored in a 10 µF capacitor at 100 V is ____ mJ.", (50, 50),
    lambda: 0.5 * 10e-6 * 100 ** 2 * 1e3, "E = ½CV².", "½ × 10⁻⁵ × 10⁴ = 0.05 J = <b>50 mJ</b>.")

# ---------------------------------------------------------------- 2c
plate("2c", 2, "AC: phasors, rms and power", "Rotate, project, and keep track of the angle.", [
    F("Phasors and power", "The angle between v and i decides the power",
      "<p>A sinusoid is the shadow of a rotating arrow: a <b>phasor</b>. Impedance Z = R + jX with X<sub>L</sub> = ωL and X<sub>C</sub> = −1/ωC. In an inductor, current lags voltage by 90°; in a capacitor, it leads.</p>"
      "<p>Instantaneous power p = v·i pulses at twice the frequency; its average is the real power P. Slide the phase angle and watch the average fall to zero at 90°.</p>",
      ["P = V_rms I_rms cos φ   (W)", "Q = V_rms I_rms sin φ   (VAR)", "S = V_rms I_rms = √(P² + Q²)   (VA)", "pf = cos φ = P/S"],
      {"w": "phasor"},
      P("A pure inductor across an ac supply consumes on average…", ["Zero real power", "V·I watts", "V·I/2 watts", "Power proportional to frequency"], 0,
        ["", "That ignores the 90° phase.", "No: cos 90° = 0.", "Reactive power changes with frequency; real power stays zero."],
        "φ = 90° → P = VI cos 90° = 0. It borrows energy and returns it every half cycle.")),
    F("Peak, average and rms", "rms is the dc value that heats the same",
      "<p>The <b>rms</b> value is the dc value producing the same heating. For a sine, V<sub>rms</sub> = V<sub>m</sub>/√2 and the full-cycle average is zero, so instruments quote the half-cycle average 2V<sub>m</sub>/π.</p>",
      ["sine: V_rms = V_m/√2 ,  V_avg(half cycle) = 2V_m/π", "form factor = rms/avg = 1.11 ;  crest factor = peak/rms = 1.414", "half-wave rectified: V_rms = V_m/2 ,  V_avg = V_m/π", "square ±V_m: rms = avg = V_m"],
      None,
      P("A ±10 V square wave has an rms value of…", ["10 V", "7.07 V", "6.37 V", "5 V"], 0,
        ["", "That's for a sine of peak 10 V.", "That's 2V_m/π, a sine's half-cycle average.", "That's a half-wave rectified sine."],
        "v² = 100 at every instant, so rms = √100 = 10 V.")),
], S(["P = VI cos φ , Q = VI sin φ , S = VI", "X_L = ωL , X_C = 1/ωC", "sine: rms = V_m/√2 , avg = 2V_m/π", "half-wave: rms = V_m/2 , avg = V_m/π"],
     [["Form factor (sine)", "1.11"], ["Crest factor (sine)", "1.414"], ["Mains, India", "230 V rms, 50 Hz"]],
     ["pf is lagging for inductive loads (current lags).", "S is not P + Q; it's √(P² + Q²).", "rms of a sum of different-frequency sines: √(V₁² + V₂² + …)."],
     [["§5", "PMMC reads average; MI reads rms"], ["§4", "Rectifier output averages"]]), SRC)

nat("2c-1", 1, "The mains voltage has a peak of 325 V. Its rms value is ____ V (to one decimal).", (229.5, 230.1),
    lambda: 325 / math.sqrt(2), "Divide the peak by √2.", "325/√2 = <b>229.8 V</b>.")
nat("2c-2", 2, "A 200 V rms supply feeds Z = 30 + j40 Ω. The real power consumed is ____ W.", (480, 480),
    lambda: (200 / abs(complex(30, 40))) ** 2 * 30, "Find |I| = V/|Z| first; only R consumes power.", "|Z| = 50 Ω → I = 4 A → P = I²R = 16 × 30 = <b>480 W</b>.")
mcq("2c-3", 1, "The power factor of a pure inductor is", ["0, lagging", "0, leading", "1", "0.707, lagging"], 0,
    "What is the angle between v and i?", "φ = 90° with current lagging → pf = cos 90° = <b>0, lagging</b>.",
    why=["", "Leading is the capacitor.", "That's a pure resistor.", "That's φ = 45°."])
nat("2c-4", 2, "A half-wave rectified sine has peak 10 V. Its rms value is ____ V.", (5, 5),
    lambda: math.sqrt(integrate(lambda t: (10 * math.sin(t)) ** 2 if t < math.pi else 0.0, 0, 2 * math.pi, 20000) / (2 * math.pi)),
    "Only half the cycle carries energy: square, average over the full period, root.", "V_rms = V_m/2 = <b>5 V</b>.")
mcq("2c-5", 2, "A load draws 10 kVA at 0.8 power factor lagging. Its real and reactive powers are", ["8 kW and 6 kVAR", "6 kW and 8 kVAR", "8 kW and 2 kVAR", "10 kW and 8 kVAR"], 0,
    "P = S cos φ, Q = S sin φ.", "P = 10 × 0.8 = 8 kW; sin φ = 0.6 → Q = <b>6 kVAR</b>.",
    why=["", "P and Q swapped.", "Q is not S − P.", "S is not P."], check=lambda: abs(math.hypot(8, 6) - 10) < 1e-12)
nat("2c-6", 1, "The reactance of a 1 µF capacitor at 50 Hz is ____ Ω (nearest whole number).", (3180, 3186),
    lambda: 1 / (2 * math.pi * 50 * 1e-6), "X_C = 1/(2πfC).", "1/(2π·50·10⁻⁶) ≈ <b>3183 Ω</b>.")

# ---------------------------------------------------------------- 2d
plate("2d", 2, "Resonance, RLC filters and Bode plots", "Where the reactances cancel, and how gain falls away.", [
    F("Resonance", "X_L = X_C : the circuit stops fighting",
      "<p>At ω<sub>0</sub> = 1/√(LC) the inductive and capacitive reactances cancel. A <b>series</b> RLC then has its minimum impedance (= R) and maximum current; a <b>parallel</b> RLC has its maximum impedance.</p>"
      "<p>The quality factor Q sets the sharpness: bandwidth = f<sub>0</sub>/Q.</p>",
      ["f₀ = 1 / (2π√(LC))", "series: Q = ω₀L/R = (1/R)√(L/C)", "BW = f₀ / Q ;  f₀ = √(f₁f₂)", "series: V_L = V_C = Q·V at resonance"],
      None,
      P("At series resonance the impedance is…", ["Minimum, equal to R", "Maximum", "Zero", "Equal to ωL"], 0,
        ["", "That's parallel resonance.", "R remains.", "X_L is cancelled by X_C."],
        "The reactances cancel, leaving only R: minimum |Z|, maximum current.")),
    F("Filters and Bode plots", "Log axes turn curves into straight lines",
      "<p>An RC low-pass has H = 1/(1 + jωRC). At the corner f<sub>c</sub> = 1/(2πRC) the gain is −3 dB and the phase −45°; beyond it the gain falls at 20 dB per decade. Each extra pole adds another −20 dB/decade; a second-order section with low ζ peaks near its corner.</p>"
      "<p>Choose a filter and move the corner. The straight dashed lines are the asymptotes you sketch in the exam.</p>",
      ["H_LP = 1/(1 + jω/ω_c) ,  H_HP = (jω/ω_c)/(1 + jω/ω_c)", "f_c = 1/(2πRC) or R/(2πL)", "−20 dB/decade per pole ;  +20 per zero", "|H| at f_c = −3 dB ;  phase −45° (LP)"],
      {"w": "bode"},
      P("A first-order low-pass at ten times its corner frequency has gain close to…", ["−20 dB", "−3 dB", "−10 dB", "−40 dB"], 0,
        ["", "That's at the corner itself.", "Gain falls at 20, not 10, dB/decade.", "That's a second-order filter."],
        "One decade above the corner, the single pole has taken off about 20 dB (exactly −20.04 dB).")),
], S(["f₀ = 1/2π√LC", "Q_series = (1/R)√(L/C) , BW = f₀/Q", "f_c = 1/2πRC", "−20 dB/dec per pole , −6 dB/octave"],
     [["Gain at corner", "−3 dB (1/√2)"], ["Phase at corner (1st-order LP)", "−45°"], ["Second-order roll-off", "−40 dB/decade"]],
     ["Series: Z minimum at resonance; parallel: Z maximum.", "Bode magnitude uses 20 log for voltage ratios.", "Integrators add −20 dB/dec from ω = 0, with −90° phase everywhere."],
     [["§3", "Frequency response of first and second order systems"], ["§6", "ECG front ends: high-pass 0.05 Hz, low-pass 150 Hz"]]), SRC)

nat("2d-1", 1, "L = 10 mH and C = 1 µF resonate at ____ Hz (nearest whole number).", (1590, 1593),
    lambda: 1 / (2 * math.pi * math.sqrt(10e-3 * 1e-6)), "f₀ = 1/(2π√(LC)).", "√(10⁻⁸) = 10⁻⁴ → f₀ = 10⁴/2π ≈ <b>1592 Hz</b>.")
nat("2d-2", 2, "A series RLC circuit has R = 10 Ω, L = 10 mH, C = 1 µF. Its bandwidth is ____ Hz (to one decimal).", (158.5, 159.8),
    lambda: (1 / (2 * math.pi * math.sqrt(10e-3 * 1e-6))) / ((1 / 10) * math.sqrt(10e-3 / 1e-6)), "Q = (1/R)√(L/C), then BW = f₀/Q (or R/2πL).",
    "Q = (1/10)√(10⁴) = 10 → BW = 1591.5/10 ≈ <b>159.2 Hz</b> (= R/2πL).")
mcq("2d-3", 1, "Above its corner frequency, a first-order low-pass filter's magnitude falls at", ["20 dB/decade", "40 dB/decade", "10 dB/decade", "6 dB/decade"], 0,
    "|H| ∝ 1/f far above the corner.", "One pole → <b>−20 dB/decade</b> (= −6 dB/octave).",
    why=["", "That's two poles.", "That would be |H| ∝ 1/√f.", "6 dB is per octave, not per decade."])
nat("2d-4", 2, "An RC low-pass filter (R = 1 kΩ, C = 0.1 µF) is driven at ten times its corner frequency. The gain is ____ dB (to two decimals).", (-20.1, -20.0),
    lambda: db(1 / math.sqrt(1 + 10 ** 2)), "|H| = 1/√(1 + (f/f_c)²).", "1/√101 → 20 log₁₀ = <b>−20.04 dB</b>.")
mcq("2d-5", 1, "At resonance, the impedance of a series RLC circuit is", ["Minimum and equal to R", "Maximum", "Zero", "Purely inductive"], 0,
    "X_L − X_C = 0.", "Only R remains: <b>minimum, equal to R</b>.",
    why=["", "That's parallel resonance.", "R is still there.", "The reactances cancel."])
msq("2d-6", 2, "For H(s) = 10/(s + 10), which statements are correct?",
    ["The dc gain is 0 dB", "The corner frequency is 10 rad/s", "The phase at ω = 10 rad/s is −45°", "Above the corner the magnitude falls at 40 dB/decade"], [0, 1, 2],
    "Put s = 0, then s = j10.", "H(0) = 1 (0 dB); pole at 10 rad/s; ∠H(j10) = −45°; slope −20 dB/dec. Answer: <b>A, B, C</b>.",
    why=["", "", "", "One pole gives 20, not 40."], check=lambda: abs(math.degrees(math.atan2(-10, 10)) + 45) < 1e-9)
mcq("2d-7", 2, "The Bode magnitude of H(s) = 100/[s(s + 10)] at ω = 1 rad/s is about", ["20 dB", "40 dB", "0 dB", "10 dB"], 0,
    "|H(j1)| = 100/(1·|1j + 10|).", "100/(1 × √101) ≈ 9.95 → ≈ <b>20 dB</b>.",
    why=["", "Forgot the 1/10 from the pole at 10.", "Not at ω = 1.", "Used 10 log."], vals=[20, 40, 0, 10],
    calc=lambda: db(100 / (1 * abs(complex(10, 1)))))
