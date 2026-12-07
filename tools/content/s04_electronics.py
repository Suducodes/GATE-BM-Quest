import math
from qlib import plate, F, P, S, mcq, msq, nat, truth, db

SRC = "Standard electronics (e.g. Sedra & Smith; Gayakwad for op-amps; Morris Mano for digital; Gaonkar for the 8085). Original questions."
VT = 1.380649e-23 * 300 / 1.602176634e-19

# ---------------------------------------------------------------- 4a
plate("4a", 4, "Diode, BJT and MOSFET", "One junction, two junctions, one gate.", [
    F("The diode", "Every 60 mV multiplies the current by ten",
      "<p>A pn-junction diode follows the Shockley equation. Forward current rises exponentially: at room temperature an ideal diode needs only about 60 mV more to carry ten times the current. That is why we treat a conducting silicon diode as a roughly constant 0.6–0.7 V drop.</p>"
      "<p>Diodes rectify (half-wave average V<sub>m</sub>/π), clip, clamp and, in reverse breakdown, regulate (Zener).</p>",
      ["I = I_S (e^{V/(nV_T)} − 1)", "V_T = kT/q ≈ 25.9 mV at 300 K", "ΔV per decade = n V_T ln 10 ≈ 60 mV (n = 1)", "half-wave: V_avg = V_m/π ;  full-wave: 2V_m/π"],
      {"w": "diode"},
      P("For an ideal diode at 300 K, raising V by 60 mV raises the current by about…", ["10×", "2×", "60%", "e×"], 0,
        ["", "Exponentials grow faster than that.", "That's linear thinking.", "e× needs only 25.9 mV."],
        "e^{0.060/0.0259} ≈ 10.2: roughly one decade per 60 mV.")),
    F("BJT and MOSFET", "Current-controlled versus voltage-controlled",
      "<p>A <b>BJT</b> in the active region (B–E forward, B–C reverse biased) passes I<sub>C</sub> = βI<sub>B</sub>; α = β/(β + 1) is the fraction of emitter current reaching the collector. In saturation both junctions are forward-biased and V<sub>CE</sub> ≈ 0.2 V.</p>"
      "<p>A <b>MOSFET</b> draws no dc gate current. An n-channel enhancement device is off below V<sub>t</sub>; in saturation (V<sub>DS</sub> ≥ V<sub>GS</sub> − V<sub>t</sub>) it follows the square law. Transconductance g<sub>m</sub> = 2I<sub>D</sub>/(V<sub>GS</sub> − V<sub>t</sub>).</p>",
      ["BJT: I_C = βI_B , I_E = (β + 1)I_B , α = β/(β + 1)", "MOSFET sat: I_D = ½ μ_nC_ox (W/L)(V_GS − V_t)²", "triode: I_D = μ_nC_ox (W/L)[(V_GS − V_t)V_DS − V_DS²/2]", "g_m (BJT) = I_C/V_T"],
      None,
      P("β = 100. What fraction of the emitter current reaches the collector?", ["0.990", "0.010", "0.909", "1.000"], 0,
        ["", "That's the base fraction 1/(β + 1).", "That would be β = 10.", "Some current always leaves through the base."],
        "α = β/(β + 1) = 100/101 = 0.990.")),
], S(["I = I_S(e^{V/nV_T} − 1)", "α = β/(β+1)", "I_D = ½k′(W/L)(V_GS − V_t)²", "g_m = I_C/V_T (BJT) ; 2I_D/V_ov (MOS)"],
     [["V_T at 300 K", "25.9 mV"], ["Si diode drop", "≈ 0.6–0.7 V"], ["BJT V_CE(sat)", "≈ 0.2 V"]],
     ["Saturation means different things: BJT (both junctions forward) vs MOSFET (pinched-off channel, constant current).", "A Zener regulates in reverse breakdown.", "Half-wave average is V_m/π, not V_m/2."],
     [["§4b", "Op-amps are built from these"], ["§6", "Photodiodes and sensors"]]), SRC)

nat("4a-1", 1, "A BJT has β = 100. Its common-base current gain α is ____ (to three decimals).", (0.989, 0.991),
    lambda: 100 / 101, "α = β/(β + 1).", "100/101 = <b>0.990</b>.")
nat("4a-2", 2, "An n-MOSFET in saturation has μ_nC_ox = 200 µA/V², W/L = 10, V_GS = 2 V and V_t = 1 V. I_D is ____ mA.", (1, 1),
    lambda: 0.5 * 200e-6 * 10 * (2 - 1) ** 2 * 1e3, "Square law.", "½ × 200 µ × 10 × 1² = <b>1 mA</b>.")
nat("4a-3", 2, "An ideal diode (n = 1) at 300 K has its forward voltage raised by 60 mV. The current increases by a factor of ____ (to one decimal).", (10.0, 10.3),
    lambda: math.exp(0.060 / VT), "Ratio = e^{ΔV/V_T}, V_T = 25.85 mV.", "e^{60/25.85} ≈ <b>10.2</b>.")
mcq("4a-4", 1, "In a voltage regulator, a Zener diode operates in", ["Reverse breakdown", "Forward conduction", "Cut-off", "Saturation"], 0,
    "Where is the voltage nearly constant over a wide current range?", "<b>Reverse breakdown</b>: V_Z stays nearly fixed as current changes.",
    why=["", "Forward drop also varies little, but regulators use the sharper breakdown.", "No current flows.", "That's a transistor term."])
mcq("4a-5", 2, "A BJT (β = 150) has I_B = 20 µA, V_CC = 12 V and R_C = 2 kΩ (emitter grounded). The operating point is", ["V_CE = 6 V, active", "V_CE = 0.2 V, saturated", "V_CE = 12 V, cut-off", "V_CE = 9 V, active"], 0,
    "I_C = βI_B, then V_CE = V_CC − I_C R_C. Is V_CE above ~0.2 V?", "I_C = 3 mA → V_CE = 12 − 6 = <b>6 V, active</b>.",
    why=["", "Saturation would need I_C R_C ≈ 12 V.", "Base current is flowing.", "Used I_C = 1.5 mA."], vals=[6, 0.2, 12, 9], calc=lambda: 12 - 150 * 20e-6 * 2e3)
msq("4a-6", 2, "Which statements about an n-channel enhancement MOSFET are correct?", ["The gate draws essentially no dc current", "In saturation, I_D ∝ (V_GS − V_t)²", "It is in cut-off when V_GS < V_t", "Its transconductance is independent of the bias current"], [0, 1, 2],
    "g_m = 2I_D/(V_GS − V_t).", "A, B, C are correct; g_m grows with bias current, so D is false. Answer: <b>A, B, C</b>.",
    why=["", "", "", "g_m depends on I_D."])
nat("4a-7", 1, "A half-wave rectifier with an ideal diode receives a 10 V peak sine. The dc (average) output is ____ V (to two decimals).", (3.17, 3.19),
    lambda: 10 / math.pi, "V_avg = V_m/π.", "10/π = <b>3.18 V</b>.")

# ---------------------------------------------------------------- 4b
plate("4b", 4, "Op-amp circuits", "Two rules, a dozen circuits.", [
    F("The two rules", "No input current; the inputs track each other",
      "<p>With negative feedback, an ideal op-amp (1) draws no input current and (2) drives its output so that v<sub>+</sub> = v<sub>−</sub> (virtual short). Those two rules derive every linear circuit.</p>"
      "<p>Pick a circuit, change the parts, and watch the output follow the formula until it hits the ±12 V rails.</p>",
      ["inverting: −R_f/R₁ ;  non-inverting: 1 + R_f/R₁ ;  follower: 1", "summing: v_o = −R_f(v₁/R₁ + v₂/R₂ + …)", "difference (matched): v_o = (R₂/R₁)(v₂ − v₁)", "integrator: v_o = −(1/RC)∫v_i dt ;  differentiator: −RC dv_i/dt"],
      {"w": "opamp"},
      P("A non-inverting amplifier has R<sub>f</sub> = 90 kΩ and R₁ = 10 kΩ. Its gain is…", ["10", "9", "−9", "0.9"], 0,
        ["", "That's |gain| of the inverting version.", "Non-inverting gain is positive.", "Inverted ratio."],
        "1 + R_f/R₁ = 1 + 9 = 10.")),
    F("Comparators, Schmitt triggers and oscillators", "Positive feedback makes decisions and clocks",
      "<p>Without negative feedback the op-amp is a <b>comparator</b>. Add <i>positive</i> feedback and it becomes a <b>Schmitt trigger</b> with two thresholds ±βV<sub>sat</sub>, ignoring noise smaller than the hysteresis gap. Feed its output back through an RC to the other input and it oscillates: the astable multivibrator. A Wien-bridge oscillator needs an amplifier gain of exactly 3.</p>",
      ["Schmitt: thresholds ±βV_sat ,  β = R₂/(R₁ + R₂) ;  hysteresis 2βV_sat", "relaxation oscillator: T = 2RC ln[(1 + β)/(1 − β)]", "Wien bridge: f = 1/(2πRC) , gain = 3", "555 astable: f ≈ 1.44 / [(R_A + 2R_B)C]"],
      None,
      P("Why add hysteresis to a comparator that reads a noisy ECG?", ["To stop chattering near the threshold", "To raise the gain", "To lower the input impedance", "To filter 50 Hz"], 0,
        ["", "Gain is already enormous.", "Not the purpose.", "It doesn't filter, it ignores small reversals."],
        "Noise riding on a slow crossing would flip a plain comparator many times; two thresholds make it switch once.")),
], S(["virtual short: v₊ = v₋ , i_in = 0", "inverting −R_f/R₁ , non-inv 1 + R_f/R₁", "integrator −(1/RC)∫v dt", "Schmitt ±βV_sat , β = R₂/(R₁+R₂)"],
     [["Ideal op-amp", "A → ∞, R_in → ∞, R_out → 0, CMRR → ∞"], ["Wien-bridge gain", "3"], ["Follower", "gain 1, R_in → ∞"]],
     ["Virtual short needs negative feedback; it fails in comparators.", "The output can't exceed the supply rails.", "A practical integrator needs a resistor across C to stop drift."],
     [["§4c", "Three op-amps make the instrumentation amplifier"], ["§3", "Active filters realise H(s)"]]), SRC)

nat("4b-1", 1, "An inverting amplifier uses R_f = 100 kΩ and R₁ = 10 kΩ. Its voltage gain is ____.", (-10, -10),
    lambda: -100 / 10, "Gain = −R_f/R₁.", "−100/10 = <b>−10</b>.")
nat("4b-2", 2, "A summing amplifier has R_f = 10 kΩ, R₁ = 10 kΩ, R₂ = 5 kΩ, with v₁ = 0.5 V and v₂ = 0.2 V. The output is ____ V.", (-0.9, -0.9),
    lambda: -10e3 * (0.5 / 10e3 + 0.2 / 5e3), "v_o = −R_f(v₁/R₁ + v₂/R₂).", "−(0.5 + 2 × 0.2) = <b>−0.9 V</b>.")
nat("4b-3", 2, "An ideal integrator (R = 10 kΩ, C = 1 µF, v_o(0) = 0) receives a constant 1 V for 5 ms. Its output is then ____ V.", (-0.5, -0.5),
    lambda: -(1 / (10e3 * 1e-6)) * 1 * 5e-3, "v_o = −(1/RC)∫v_i dt.", "RC = 10 ms → −(1/0.01)(1)(0.005) = <b>−0.5 V</b>.")
nat("4b-4", 2, "An inverting Schmitt trigger saturates at ±12 V. Its feedback divider puts β = R₂/(R₁ + R₂) of the output on the + input, with R₁ = 40 kΩ and R₂ = 10 kΩ. The hysteresis width is ____ V.", (4.8, 4.8),
    lambda: 2 * 10 / (40 + 10) * 12, "Thresholds ±βV_sat.", "β = 0.2 → thresholds ±2.4 V → width <b>4.8 V</b>.")
mcq("4b-5", 1, "A Wien-bridge oscillator needs its non-inverting amplifier to have a gain of", ["3", "1", "1/3", "29"], 0,
    "At f₀ the RC network passes 1/3 of the signal.", "Loop gain 1 → amplifier gain <b>3</b>.",
    why=["", "Too low to sustain oscillation.", "That's the network's attenuation.", "That's the RC phase-shift oscillator."])
nat("4b-6", 2, "An op-amp relaxation oscillator has β = 0.5, R = 10 kΩ and C = 0.1 µF. Its frequency is ____ Hz (nearest whole number).", (453, 457),
    lambda: 1 / (2 * 10e3 * 0.1e-6 * math.log((1 + 0.5) / (1 - 0.5))), "T = 2RC ln[(1 + β)/(1 − β)].", "T = 2 × 1 ms × ln 3 = 2.197 ms → f ≈ <b>455 Hz</b>.")
mcq("4b-7", 1, "A voltage follower (unity-gain buffer) has", ["Gain 1 and very high input impedance", "Gain 0 and low input impedance", "Gain −1", "Gain ∞"], 0,
    "Output wired to the inverting input.", "<b>Gain 1</b>, with the op-amp's very high input impedance: ideal for not loading a source.",
    why=["", "", "That's an inverting amp with R_f = R₁.", "That's open loop."])
msq("4b-8", 2, "An ideal op-amp has", ["Infinite open-loop gain", "Zero output impedance", "Infinite input bias current", "Infinite CMRR"], [0, 1, 3],
    "Ideal means 'perfect': what current should flow into the inputs?", "A, B, D. Ideal input current is zero. Answer: <b>A, B, D</b>.",
    why=["", "", "Ideal input current is zero.", ""])

# ---------------------------------------------------------------- 4c (the instrumentation amplifier, Thread I)
plate("4c", 4, "The instrumentation amplifier", "Keep the difference. Reject what is common.", [
    F("The problem", "The beat is buried under the hum",
      "<p>Two electrodes on the skin. Each sees the heart's signal, about <b class=\"k-sig\">1 mV</b>. Each also picks up mains hum coupled through the body, here <b class=\"k-cm\">300 mV</b>.</p>"
      "<p>The hum is the <i>same</i> at both electrodes: it is <span class=\"k-cm\">common-mode</span>. The ECG is <i>different</i> between them: it is <span class=\"k-sig\">differential</span>.</p>",
      ["v_d = v₁ − v₂", "v_cm = (v₁ + v₂) / 2"],
      {"w": "cmproblem"},
      P("Subtract the two electrode voltages, v₁ − v₂. What is left?", ["Mostly hum: it is 300× bigger", "The ECG: the hum is identical in both, so it cancels", "Nothing: the two traces look identical", "Twice the hum"], 1,
        ["Size doesn't matter here; what matters is whether it is the same at both electrodes.", "", "They look identical only because 1 mV is invisible next to 300 mV.", "Subtraction removes what is common; it doesn't add it."],
        "Whatever is common to both inputs cancels in the difference. An amplifier that responds only to v₁ − v₂ keeps the ECG and throws away the hum.")),
    F("Difference & CMRR", "No amplifier is perfectly blind to the common part",
      "<p>A real difference amplifier amplifies v<sub>d</sub> by A<sub>d</sub> but lets a little of v<sub>cm</sub> through with gain A<sub>cm</sub>. It's 20 log, not 10 log: CMRR is a ratio of <i>voltage</i> gains.</p>",
      ["v_out = A_d·v_d + A_cm·v_cm", "CMRR = A_d / A_cm", "CMRR_dB = 20 log₁₀(A_d / A_cm)"],
      {"w": "cmrr", "lock": True},
      P("You raise CMRR from 60 dB to 100 dB. The hum at the output shrinks by a factor of…", ["×4", "×40", "×100", "×10 000"], 2,
        ["Decibels aren't linear: 40 dB is not 4×.", "40 dB is a power of ten, not ×40.", "", "That would be 80 dB, or treating 40 dB as 10 log."],
        "+40 dB in a voltage ratio = 10^(40/20) = 100. Now drag the slider and watch the hum go.")),
    F("Three op-amps", "Buffer, then subtract",
      "<p>Two followers-with-gain (A₁, A₂) take the electrodes straight into their + inputs, so the input impedance is huge. One difference amp (A₃) subtracts. A single resistor, <span class=\"k-ctl\">R<sub>G</sub></span>, sets the gain. Hover a symbol to find it in the circuit (R₁ = 25 kΩ, R₂ = R₃ = 10 kΩ).</p>",
      ["G = (1 + 2R₁/R_G) · (R₃/R₂)"],
      {"w": "inamp"},
      P("Switch to “300 mV common”. Why does stage 1 pass it with gain 1, whatever R<sub>G</sub> is?", ["Both − inputs sit at the same voltage, so no current flows in R<sub>G</sub> or R₁", "Op-amps reject common-mode internally", "R₁ is much larger than R<sub>G</sub>", "A₃ subtracts it before it reaches stage 1"], 0,
        ["", "The op-amp's own CMRR is a small effect; it isn't why the gain is exactly 1.", "Their ratio sets the differential gain, not the common-mode gain.", "Signals don't flow backwards."],
        "Each op-amp forces its − input to equal its + input. Equal inputs → equal ends of R<sub>G</sub> → zero current → no drop across R₁ → each output equals its input.")),
    F("Matching", "Put the gain up front",
      "<p>The difference stage only cancels v<sub>cm</sub> if its resistors match. Stage 1 multiplies the ECG by G₁ but leaves the hum at ×1, so every dB of front-end gain is a dB of rejection.</p>",
      ["CMRR_stage2 ≈ (1 + K) / (4ε) ,  K = R₃/R₂ (worst case)", "CMRR_total ≈ G₁ · CMRR_stage2"],
      {"w": "matching"},
      P("Resistors improve from 1% to 0.1% tolerance. Stage-2 worst-case CMRR rises by…", ["+20 dB", "+10 dB", "+6 dB", "+1000 dB"], 0,
        ["", "That's 10 log, for power ratios.", "+6 dB is a factor of 2, not 10.", "dB are logarithmic; ×10 is +20 dB."],
        "CMRR ∝ 1/ε, so ε ÷ 10 → CMRR × 10 → +20 dB. With the slider: 1% gives 34 dB, 0.1% gives 54 dB.")),
], S(["v_d = v₁ − v₂ , v_cm = (v₁ + v₂)/2", "CMRR_dB = 20 log₁₀(A_d/A_cm)", "G = (1 + 2R₁/R_G)(R₃/R₂)", "CMRR_total ≈ G₁·(1+K)/(4ε)"],
     [["Surface ECG amplitude", "≈ 1 mV (0.5–4 mV)"], ["Diagnostic ECG bandwidth", "0.05–150 Hz"], ["Monitoring ECG bandwidth", "≈ 0.5–40 Hz"], ["Mains (India)", "50 Hz"], ["+20 / +40 / +60 dB", "×10 / ×100 / ×1000"]],
     ["CMRR in dB uses 20 log₁₀, not 10 log₁₀.", "R_G changes the gain, not the input impedance: v₁ and v₂ enter + inputs.", "Stage 1's common-mode gain is 1 for any R_G.", "CMRR is limited by stage-2 resistor matching, multiplied by stage-1 gain."],
     [["§6", "Electrode–skin interface: why v_cm exists"], ["§3", "What's left: drift (high-pass) and 50 Hz residue (notch)"], ["§5", "A Wheatstone bridge output is the same problem"]]),
      "Standard instrumentation-amplifier analysis (e.g. Webster, Medical Instrumentation; Pallas-Areny & Webster for the matching estimate). Original questions.")

mcq("4c-1", 1, "A biopotential amplifier has a differential gain of 1000 and a common-mode gain of 0.01. Its CMRR is", ["50 dB", "80 dB", "100 dB", "120 dB"], 2,
    "CMRR is a ratio of voltage gains. Which log factor do voltage ratios use?", "1000/0.01 = 10⁵ → 20 log₁₀(10⁵) = <b>100 dB</b>.",
    why=["10 log₁₀(10⁵): the power-ratio formula.", "That would need A_cm = 0.1.", "", "That would need A_cm = 0.001."], vals=[50, 80, 100, 120], calc=lambda: db(1000 / 0.01))
nat("4c-2", 2, "A three-op-amp instrumentation amplifier uses R₁ = 25 kΩ (each), R₂ = 10 kΩ and R₃ = 20 kΩ. For an overall gain of 1000, R_G is ____ Ω (to one decimal).", (100.0, 100.4),
    lambda: 2 * 25e3 / (1000 / (20 / 10) - 1), "Stage 2 already gives R₃/R₂ = 2. What must stage 1 give?", "1 + 50 000/R_G = 500 → R_G = 50 000/499 = <b>100.2 Ω</b>.")
msq("4c-3", 2, "For the ideal three-op-amp instrumentation amplifier, which are correct?", ["The overall gain can be set by changing the single resistor R_G", "For a purely common-mode input, both stage-1 outputs equal the input", "Reducing R_G lowers the input impedance", "Mismatch among the difference-stage resistors limits the CMRR"], [0, 1, 3],
    "Look at where v₁ and v₂ enter the op-amps, and what happens when they are equal.", "A: G depends on R_G alone ✓. B: equal inputs → no current in R_G ✓. C: inputs see + terminals ✗. D ✓. Answer: <b>A, B, D</b>.",
    why=["", "", "R_G sits in the feedback network; it doesn't load the source.", ""])
nat("4c-4", 1, "Stage 1 of an instrumentation amplifier has differential gain 100 and common-mode gain 1. The difference stage alone has CMRR 60 dB. The overall CMRR is ____ dB.", (99.9, 100.1),
    lambda: db(100) + 60, "Stage 1 raises A_d by 100 but leaves A_cm unchanged. Multiplying ratios = adding dB.", "20 log₁₀(100) + 60 = 40 + 60 = <b>100 dB</b>.")

# ---------------------------------------------------------------- 4d
plate("4d", 4, "Logic, multivibrators and data converters", "From Boolean algebra to bits of an ECG.", [
    F("Logic and multivibrators", "Two values, a handful of laws",
      "<p>Number systems: binary, octal, hex, and <b>2's complement</b> for signed integers (n bits cover −2<sup>n−1</sup> to 2<sup>n−1</sup> − 1). Boolean algebra simplifies circuits; De Morgan swaps AND and OR under inversion. A 2<sup>n</sup>:1 <b>MUX</b> needs n select lines; a decoder turns n inputs into 2<sup>n</sup> lines.</p>"
      "<p><b>Multivibrators</b>: bistable (flip-flop, two stable states), monostable (one-shot pulse), astable (free-running clock, e.g. the 555).</p>",
      ["De Morgan: (AB)′ = A′ + B′ ,  (A + B)′ = A′B′", "A + AB = A ,  A + A′B = A + B", "2's complement = invert all bits + 1", "555 astable: f ≈ 1.44/[(R_A + 2R_B)C]"],
      None,
      P("8-bit 2's complement 1111 1111 represents…", ["−1", "255", "−127", "−128"], 0,
        ["", "That's the unsigned value.", "That's 1000 0001.", "That's 1000 0000."],
        "Invert → 0000 0000, add 1 → 0000 0001, so the value is −1.")),
    F("ADC and DAC", "Each extra bit buys 6 dB",
      "<p>An N-bit ADC splits its range into 2<sup>N</sup> levels of size V<sub>ref</sub>/2<sup>N</sup> (1 LSB). Rounding error is at most ±½ LSB, giving an ideal SQNR of 6.02N + 1.76 dB for a full-scale sine.</p>"
      "<p><b>Flash</b>: 2<sup>N</sup> − 1 comparators, fastest. <b>SAR</b>: binary search, N clock cycles. <b>Dual-slope</b>: integrates, slow but accurate and rejects mains if the integration time is a whole number of mains periods. <b>Σ-Δ</b>: oversampling, high resolution. DACs: weighted-resistor or the <b>R-2R ladder</b> (two resistor values only).</p>",
      ["LSB = V_ref / 2^N", "SQNR = 6.02N + 1.76 dB", "flash: 2^N − 1 comparators ;  SAR: N cycles"],
      {"w": "adc"},
      P("Going from a 10-bit to a 12-bit ADC improves ideal SQNR by about…", ["12 dB", "2 dB", "6 dB", "20 dB"], 0,
        ["", "Each bit is worth ~6 dB, not 1 dB.", "That's one bit.", "That's ×10 in amplitude."],
        "Two more bits × 6.02 dB ≈ 12 dB.")),
], S(["2's comp range: −2^{n−1} … 2^{n−1} − 1", "2^n:1 MUX → n select lines", "LSB = V_ref/2^N , SQNR = 6.02N + 1.76", "555: f ≈ 1.44/[(R_A+2R_B)C]"],
     [["Flash comparators", "2^N − 1"], ["SAR conversion", "N clock cycles"], ["R-2R ladder", "2 resistor values"]],
     ["SAR takes N cycles, not 2^N.", "Quantisation error is ±½ LSB, not ±1 LSB.", "In 2's complement there is one more negative number than positive."],
     [["§3", "Sampling comes before quantising"], ["§4e", "The microprocessor reads the ADC"]]), SRC)

nat("4d-1", 1, "The 8-bit 2's-complement number 1111 1011 equals ____ in decimal.", (-5, -5),
    lambda: int("11111011", 2) - 256, "Invert and add 1 to find the magnitude.", "0000 0100 + 1 = 0000 0101 = 5 → <b>−5</b>.")
nat("4d-2", 2, "A 10-bit ADC has a 5 V reference. One LSB is ____ mV (to two decimals).", (4.88, 4.89),
    lambda: 5 / 2 ** 10 * 1e3, "LSB = V_ref/2^N.", "5/1024 = <b>4.88 mV</b>.")
nat("4d-3", 1, "An 8-bit flash ADC needs ____ comparators.", (255, 255),
    lambda: 2 ** 8 - 1, "One comparator per threshold.", "2⁸ − 1 = <b>255</b>.")
mcq("4d-4", 1, "An N-bit successive-approximation ADC completes a conversion in", ["N clock cycles", "2^N clock cycles", "1 clock cycle", "N² clock cycles"], 0,
    "It decides one bit per step.", "Binary search, one bit per cycle: <b>N cycles</b>.",
    why=["", "That's a counting (ramp) ADC's worst case.", "That's flash.", "No."])
nat("4d-5", 2, "The ideal SQNR of a 12-bit ADC for a full-scale sine is ____ dB (to one decimal).", (73.9, 74.1),
    lambda: 6.02 * 12 + 1.76, "6.02N + 1.76.", "72.24 + 1.76 = <b>74.0 dB</b>.")
mcq("4d-6", 2, "Y = AB + AB′ + A′B simplifies to", ["A + B", "AB", "A ⊕ B", "A′ + B′"], 0,
    "Combine AB + AB′ first.", "AB + AB′ = A; then A + A′B = <b>A + B</b>.",
    why=["", "Only one of the three terms.", "XOR excludes AB.", "That's NAND."],
    check=lambda: truth(lambda a, b: (a and b) or (a and not b) or (not a and b), 2) == truth(lambda a, b: a or b, 2))
mcq("4d-7", 1, "An 8:1 multiplexer needs", ["3 select lines", "8 select lines", "2 select lines", "4 select lines"], 0,
    "2^n = 8.", "<b>3</b> select lines address 8 inputs.", why=["", "That's one per input.", "Only 4 inputs.", "16 inputs."],
    check=lambda: 2 ** 3 == 8)
nat("4d-8", 2, "A 555 astable has R_A = 1 kΩ, R_B = 10 kΩ and C = 0.1 µF. Its frequency is ____ Hz (nearest whole number; use f = 1.44/[(R_A + 2R_B)C]).", (680, 690),
    lambda: 1.44 / ((1e3 + 2 * 10e3) * 0.1e-6), "(R_A + 2R_B)C = 21 kΩ × 0.1 µF.", "1.44/(2.1 ms) ≈ <b>686 Hz</b>.")
msq("4d-9", 2, "Which statements about data converters are correct?", ["A dual-slope ADC rejects 50 Hz if it integrates for a multiple of 20 ms", "A flash ADC is the fastest type", "An R-2R ladder DAC needs only two resistor values", "An N-bit SAR ADC needs 2^N clock cycles"], [0, 1, 2],
    "How many decisions does a binary search make?", "A, B, C are true; SAR needs N cycles. Answer: <b>A, B, C</b>.",
    why=["", "", "", "N cycles, not 2^N."])
mcq("4d-10", 2, "Decimal 45 in hexadecimal is", ["2D", "2F", "D2", "35"], 0,
    "45 = 2 × 16 + 13.", "2 × 16 + 13 → <b>2D</b>.", why=["", "That's 47.", "Digits reversed.", "35H is 53 in decimal."],
    check=lambda: format(45, "X") == "2D")

# ---------------------------------------------------------------- 4e
plate("4e", 4, "Microprocessor and interfacing", "Address lines, data lines, and who is listening.", [
    F("Architecture and memory", "16 address lines reach 64 KB",
      "<p>A microprocessor fetches instructions over its buses. The classic 8-bit <b>8085</b> has an 8-bit data bus and a 16-bit address bus (2¹⁶ = 64 KB). Its low address byte shares pins with data (AD₀–AD₇), separated by the <b>ALE</b> pulse and a latch. Key registers: accumulator, B–L, 16-bit program counter (next instruction) and stack pointer, and a flag register.</p>"
      "<p>To interface a memory chip, its own address pins take the low lines; a decoder on the remaining high lines selects it. Pick a chip size and a base address to see the range.</p>",
      ["address lines for a chip = log₂(size in bytes)", "last address = base + size − 1", "8085: 16-bit address (64 KB), 8-bit data"],
      {"w": "memmap"},
      P("An 8 KB chip starts at 2000H. Its last address is…", ["3FFFH", "2FFFH", "4000H", "27FFH"], 0,
        ["", "That's a 4 KB chip.", "That's the next chip's first address.", "That's a 2 KB chip."],
        "8 KB = 2000H bytes, so the last address is 2000H + 2000H − 1 = 3FFFH.")),
    F("I/O and interrupts", "Two ways to talk to the outside",
      "<p><b>Memory-mapped I/O</b> treats ports as memory locations, so every memory instruction works on them. <b>I/O-mapped</b> (peripheral-mapped) I/O uses IN/OUT with an 8-bit port address: up to 256 input and 256 output ports.</p>"
      "<p>8085 interrupts: TRAP (non-maskable, highest priority), RST 7.5, 6.5, 5.5 (maskable, vectored) and INTR. DMA lets a peripheral move data while the CPU releases the bus (HOLD/HLDA).</p>",
      ["I/O-mapped: 8-bit port address → 256 ports", "priority: TRAP > RST7.5 > RST6.5 > RST5.5 > INTR"],
      None,
      P("Which 8085 interrupt cannot be masked?", ["TRAP", "RST 7.5", "INTR", "RST 5.5"], 0,
        ["", "Maskable via SIM.", "Maskable.", "Maskable."],
        "TRAP is non-maskable and has the highest priority: used for power-fail and similar emergencies.")),
], S(["chip address lines = log₂(bytes)", "last = base + size − 1", "8085: 16-bit address, 8-bit data", "I/O-mapped: 256 ports"],
     [["8085 memory", "64 KB"], ["Non-maskable", "TRAP"], ["Program counter", "16-bit, next instruction"]],
     ["The stack pointer is 16-bit, not 8-bit.", "ALE demultiplexes AD₀–AD₇, not the high byte.", "Memory-mapped I/O uses up memory addresses."],
     [["§4d", "ADC chips sit on these buses"]]), SRC)

nat("4e-1", 1, "A 16 KB memory chip needs ____ address lines.", (14, 14),
    lambda: math.log2(16 * 1024), "2^n = 16 × 1024.", "2¹⁴ = 16 384 → <b>14</b>.")
mcq("4e-2", 2, "An 8 KB memory is mapped starting at 2000H. Its last address is", ["3FFFH", "2FFFH", "4000H", "27FFH"], 0,
    "8 KB = 2000H bytes.", "2000H + 1FFFH = <b>3FFFH</b>.",
    why=["", "A 4 KB chip.", "One past the end.", "A 2 KB chip."], check=lambda: 0x2000 + 8 * 1024 - 1 == 0x3FFF)
mcq("4e-3", 1, "The non-maskable interrupt of the 8085 is", ["TRAP", "RST 7.5", "INTR", "RST 6.5"], 0,
    "It has the highest priority.", "<b>TRAP</b>.", why=["", "Maskable.", "Maskable.", "Maskable."])
nat("4e-4", 1, "The 8085, with a 16-bit address bus, can address ____ KB of memory.", (64, 64),
    lambda: 2 ** 16 / 1024, "2¹⁶ bytes.", "65 536 B = <b>64 KB</b>.")
mcq("4e-5", 1, "With I/O-mapped I/O in the 8085, the maximum number of input ports is", ["256", "64 K", "16", "8"], 0,
    "IN uses an 8-bit port address.", "2⁸ = <b>256</b>.", why=["", "That's memory-mapped.", "No.", "No."], check=lambda: 2 ** 8 == 256)
msq("4e-6", 2, "Which statements about the 8085 are correct?", ["Memory-mapped I/O allows all memory instructions to act on I/O", "ALE is used to demultiplex AD₀–AD₇", "The program counter holds the address of the next instruction", "The stack pointer is an 8-bit register"], [0, 1, 2],
    "How wide must the stack pointer be to address all of memory?", "A, B, C are true; SP is 16-bit. Answer: <b>A, B, C</b>.",
    why=["", "", "", "It is 16-bit."])
