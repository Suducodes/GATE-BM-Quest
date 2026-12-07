import math, cmath
from qlib import plate, F, P, S, mcq, msq, nat, integrate, conv

SRC = "Standard signals and systems (e.g. Oppenheim & Willsky; Lathi). Original questions."

# ---------------------------------------------------------------- 3a
plate("3a", 3, "Convolution, correlation and LTI systems", "Flip, slide, multiply, add.", [
    F("Convolution", "The output is the input, smeared by the impulse response",
      "<p>An LTI system is fully described by its impulse response h(t). Its output is the convolution y = x ∗ h: flip h, slide it to time t, multiply with x and take the area.</p>"
      "<p>Slide t and watch the overlap build y(t) point by point.</p>",
      ["y(t) = ∫ x(τ) h(t − τ) dτ", "y[n] = Σ x[k] h[n − k]", "length(x ∗ h) = N₁ + N₂ − 1 (discrete)", "causal: h(t) = 0 for t < 0 ;  BIBO-stable: ∫|h| dt < ∞"],
      {"w": "conv"},
      P("A rectangular pulse of width 1 convolved with itself gives…", ["A triangle of width 2", "A rectangle of width 2", "A rectangle of width 1", "A triangle of width 1"], 0,
        ["", "The overlap area rises then falls linearly, so it is not flat.", "Widths add under convolution.", "Widths add: 1 + 1 = 2."],
        "The overlap grows linearly, peaks when the pulses coincide, then shrinks: a triangle of width 1 + 1 = 2.")),
    F("Correlation and system properties", "Similarity at a shift; and the checklist for a system",
      "<p><b>Correlation</b> measures how alike two signals are at a shift τ; it is convolution without the flip. The autocorrelation R<sub>xx</sub>(τ) is even and largest at τ = 0; its Fourier transform is the power spectral density.</p>"
      "<p>System properties to test one by one: <b>linear</b> (superposition holds), <b>time-invariant</b> (a delayed input gives a delayed output), <b>causal</b> (no future inputs), <b>stable</b> (bounded in, bounded out), <b>memoryless</b>.</p>",
      ["R_xy(τ) = ∫ x(t) y(t + τ) dt", "R_xx(0) ≥ |R_xx(τ)| ;  R_xx(−τ) = R_xx(τ)", "S_xx(f) = F{R_xx(τ)}"],
      None,
      P("y(t) = x(t)·cos(ω₀t) is…", ["Linear and time-varying", "Linear and time-invariant", "Non-linear and time-invariant", "Non-linear and time-varying"], 0,
        ["", "Delaying x doesn't delay the cos(ω₀t) term.", "Scaling x scales y: it is linear.", "It is linear."],
        "Superposition holds, but the multiplier depends on absolute time, so a shifted input does not give a shifted output.")),
], S(["y = x ∗ h", "length = N₁ + N₂ − 1", "rect_T ∗ rect_T = triangle of width 2T", "R_xx even, max at 0"],
     [["Convolution in time", "multiplication in frequency"], ["Area of x ∗ h", "(area of x)(area of h)"]],
     ["Correlation does not flip; convolution does.", "Time-invariance fails if t appears outside x(·).", "BIBO stability needs absolute summability, not just finite h."],
     [["§2", "RC impulse response (1/τ)e^{−t/τ}"], ["§6", "Template matching of QRS complexes is correlation"]]), SRC)

mcq("3a-1", 1, "Convolving a rectangular pulse of width T and height 1 with itself gives", ["A triangle of width 2T and peak T", "A rectangle of width 2T", "A triangle of width T and peak 1", "A sinc pulse"], 0,
    "Widths add; the peak is the full-overlap area.", "Overlap area rises linearly to T (full overlap) and back: a <b>triangle of width 2T, peak T</b>.",
    why=["", "Not flat: the overlap changes linearly.", "Width and peak are both wrong.", "Sinc lives in the frequency domain."])
nat("3a-2", 2, "x[n] = {1, 2, 3} and h[n] = {1, 1}, both starting at n = 0. The output y[2] of their linear convolution is ____.", (5, 5),
    lambda: conv([1, 2, 3], [1, 1])[2], "y[2] = x[2]h[0] + x[1]h[1].", "y = {1, 3, 5, 3} → <b>y[2] = 5</b>.")
nat("3a-3", 2, "x(t) = u(t) is applied to a system with h(t) = e^{−2t}u(t). The output at t = 1 s is ____ (to three decimals).", (0.430, 0.435),
    lambda: integrate(lambda tau: math.exp(-2 * tau), 0, 1), "y(t) = ∫₀ᵗ e^{−2τ} dτ.", "y(t) = (1 − e^{−2t})/2 → y(1) = <b>0.432</b>.")
mcq("3a-4", 1, "The system y(t) = x(t) cos(ω₀t) is", ["Linear, time-varying", "Linear, time-invariant", "Non-linear, time-invariant", "Non-linear, time-varying"], 0,
    "Test superposition, then shift the input.", "Superposition holds; a delayed input meets a different cos value: <b>linear, time-varying</b>.",
    why=["", "Shift fails.", "It is linear.", "It is linear."])
msq("3a-5", 2, "For h[n] = (0.5)ⁿ u[n], which statements are correct?", ["The system is causal", "The system is BIBO stable", "The system is FIR", "Σ h[n] over all n equals 2"], [0, 1, 3],
    "Is h[n] zero for n < 0? Is it absolutely summable? How long is it?", "Causal (u[n]); Σ 0.5ⁿ = 1/(1 − 0.5) = 2, finite → stable; infinite length → IIR. Answer: <b>A, B, D</b>.",
    why=["", "", "It never becomes exactly zero: IIR.", ""], check=lambda: abs(sum(0.5 ** n for n in range(200)) - 2) < 1e-12)
nat("3a-6", 1, "The linear convolution of a 5-sample sequence with a 3-sample sequence has ____ samples.", (7, 7),
    lambda: len(conv([1] * 5, [1] * 3)), "N₁ + N₂ − 1.", "5 + 3 − 1 = <b>7</b>.")
mcq("3a-7", 1, "For a real power signal x(t), the autocorrelation R_xx(τ) satisfies", ["R_xx(0) ≥ |R_xx(τ)| for all τ", "R_xx is an odd function", "R_xx(0) = 0", "R_xx(τ) grows with |τ|"], 0,
    "A signal resembles itself best with no shift.", "<b>R_xx(0) ≥ |R_xx(τ)|</b>; it equals the average power, and R_xx is even.",
    why=["", "It is even.", "R_xx(0) is the power, positive.", "It is maximal at the origin."])

# ---------------------------------------------------------------- 3b
plate("3b", 3, "Laplace, Fourier and the s-plane", "Where the poles sit decides how the system moves.", [
    F("Laplace and poles", "Every pole leaves a fingerprint in time",
      "<p>The Laplace transform turns differential equations into algebra: H(s) = Y(s)/X(s), with zero initial conditions. Poles in the left half-plane give decaying responses (stable); on the jω axis, sustained oscillation; in the right half, growth.</p>"
      "<p>For a second-order system, the poles sit at −ζω<sub>n</sub> ± jω<sub>n</sub>√(1 − ζ²). Drag ζ and ω<sub>n</sub>: watch the poles and the step response move together.</p>",
      ["u(t) ↔ 1/s ,  e^{−at}u(t) ↔ 1/(s + a) ,  sin ωt ↔ ω/(s² + ω²)", "x(0⁺) = lim_{s→∞} sX(s) ;  x(∞) = lim_{s→0} sX(s)", "H(s) = ω_n² / (s² + 2ζω_n s + ω_n²)", "overshoot = e^{−πζ/√(1−ζ²)} ;  t_s(2%) ≈ 4/(ζω_n)"],
      {"w": "step2", "splane": True},
      P("Moving a pair of poles further left (same imaginary part) makes the step response…", ["Settle faster", "Oscillate faster", "Unstable", "Slower to settle"], 0,
        ["", "The oscillation frequency is set by the imaginary part, unchanged.", "Moving left makes it more stable.", "The decay rate is the real part: larger means faster."],
        "The real part σ is the decay rate of the envelope e^{−σt}; more negative → faster settling.")),
    F("Fourier transform", "A pulse in time is a sinc in frequency",
      "<p>The Fourier transform is the Laplace transform on the jω axis (when it exists). Key pairs and properties: a rectangle of width T becomes T·sinc(fT) with first zeros at ±1/T; a shift in time is a linear phase; compress in time and the spectrum spreads.</p>",
      ["rect(t/T) ↔ T sinc(fT) = T sin(πfT)/(πfT)", "x(t − t₀) ↔ X(f) e^{−j2πft₀}", "x(at) ↔ (1/|a|) X(f/a)", "x ∗ h ↔ X·H ;  Parseval: ∫|x|²dt = ∫|X|²df"],
      None,
      P("You shorten a pulse from 2 ms to 1 ms. Its first spectral zero moves from 500 Hz to…", ["1000 Hz", "250 Hz", "500 Hz", "2000 Hz"], 0,
        ["", "Shorter in time = wider in frequency.", "The zero is at 1/T, which changed.", "1/T for T = 1 ms is 1 kHz."],
        "First zero at 1/T: 1/(1 ms) = 1000 Hz.")),
], S(["H(s) = Y/X (zero ICs)", "FVT: lim s→0 sY(s) (only if stable)", "overshoot = e^{−πζ/√(1−ζ²)}", "rect ↔ sinc, zero at 1/T"],
     [["Stable", "all poles in LHP"], ["ζ = 0.7", "≈ 4.6% overshoot"], ["Time constant of pole −a", "1/a"]],
     ["The final value theorem is invalid if sY(s) has RHP or jω poles.", "Overshoot depends only on ζ.", "Time shift changes phase, not magnitude."],
     [["§1", "Second-order ODEs"], ["§5", "Transfer functions and feedback"]]), SRC)

mcq("3b-1", 1, "The Laplace transform of e^{−3t}u(t) is", ["1/(s + 3)", "1/(s − 3)", "3/(s + 3)", "s/(s + 3)"], 0,
    "e^{−at}u(t) ↔ 1/(s + a).", "<b>1/(s + 3)</b>, ROC Re(s) > −3.",
    why=["", "That's e^{+3t}.", "Extra factor 3.", "That's δ(t) − 3e^{−3t}."])
nat("3b-2", 2, "Y(s) = 10/[s(s + 2)]. The final value y(∞) is ____.", (5, 5),
    lambda: 10 / (0 + 2), "lim_{s→0} sY(s); the system is stable.", "sY = 10/(s + 2) → 10/2 = <b>5</b>.")
nat("3b-3", 2, "H(s) = 25/(s² + 4s + 25). The percentage overshoot of its unit step response is ____ % (to one decimal).", (25.2, 25.6),
    lambda: 100 * math.exp(-math.pi * (4 / (2 * 5)) / math.sqrt(1 - (4 / 10) ** 2)), "ω_n = 5, ζ = 4/(2·5).", "ζ = 0.4 → e^{−π(0.4)/0.9165} = 0.254 → <b>25.4%</b>.")
mcq("3b-4", 1, "A system has poles at s = −1 ± j2. It is", ["Stable and underdamped", "Stable and overdamped", "Marginally stable", "Unstable"], 0,
    "Look at the sign of the real part, then whether the poles are complex.", "Negative real part → stable; complex → oscillatory: <b>stable, underdamped</b>.",
    why=["", "Overdamped poles are real.", "That's poles on the jω axis.", "Poles are in the LHP."])
mcq("3b-5", 2, "A rectangular pulse of amplitude A and width T (centred at 0) has Fourier transform", ["AT sinc(fT), first zero at f = 1/T", "AT sinc(fT), first zero at f = 1/(2T)", "A sinc(f/T), first zero at f = T", "AT²sinc²(fT)"], 0,
    "sinc(x) = sin(πx)/(πx) is zero at x = 1.", "X(f) = <b>AT sinc(fT)</b>, zero when fT = 1, so f = 1/T.",
    why=["", "Zero is at fT = 1, not ½.", "Scaling is inverted.", "That is the triangle (pulse ∗ pulse)."])
nat("3b-6", 1, "F(s) = (2s + 3)/(s² + 5s + 6). The initial value f(0⁺) is ____.", (2, 2),
    lambda: round((lambda s: s * (2 * s + 3) / (s * s + 5 * s + 6))(1e9), 6), "f(0⁺) = lim_{s→∞} sF(s).", "s(2s + 3)/(s² + …) → <b>2</b>.")
msq("3b-7", 2, "Which Fourier-transform properties are correct?", ["A time shift multiplies X(f) by e^{−j2πft₀}", "Compressing a signal in time spreads its spectrum", "A real, even signal has a real, even transform", "Convolution in time becomes convolution in frequency"], [0, 1, 2],
    "Which operation does convolution turn into?", "A, B, C hold. Convolution in time ↔ <i>multiplication</i> in frequency, so D is false. Answer: <b>A, B, C</b>.",
    why=["", "", "", "It becomes multiplication."])

# ---------------------------------------------------------------- 3c
plate("3c", 3, "Sampling and aliasing", "Sample too slowly and a fast wave pretends to be slow.", [
    F("The sampling theorem", "More than two samples per cycle, or the wave lies",
      "<p>A signal band-limited to f<sub>max</sub> is perfectly recoverable from samples taken at f<sub>s</sub> > 2f<sub>max</sub> (the <b>Nyquist rate</b> is 2f<sub>max</sub>). Sampling makes the spectrum repeat every f<sub>s</sub>; if the copies overlap, high frequencies fold back as false low ones: <b>aliasing</b>.</p>"
      "<p>Move the signal frequency past f<sub>s</sub>/2 and watch the samples trace a slower ghost.</p>",
      ["f_s > 2 f_max ;  Nyquist rate = 2 f_max", "alias: f_a = |f − k f_s| , folded into [0, f_s/2]", "anti-aliasing low-pass before the sampler"],
      {"w": "sampling"},
      P("A 60 Hz sine is sampled at 100 Hz. The samples look like a sine of…", ["40 Hz", "60 Hz", "160 Hz", "20 Hz"], 0,
        ["", "60 Hz is above f_s/2 = 50 Hz, so it can't survive.", "That is an image, not what you see after reconstruction.", "That would be 120 − 100."],
        "|60 − 100| = 40 Hz, which lies in [0, 50]: the samples are indistinguishable from a 40 Hz sine.")),
], S(["f_s > 2f_max", "f_a = |f − kf_s| in [0, f_s/2]", "product/squaring widens bandwidth"],
     [["Diagnostic ECG band", "0.05–150 Hz → f_s ≥ 300 Hz (500 Hz typical)"], ["Audio CD", "44.1 kHz for 20 kHz"]],
     ["Nyquist rate is 2f_max; Nyquist frequency is f_s/2.", "Squaring a signal doubles its bandwidth.", "Aliasing cannot be removed after sampling."],
     [["§4", "ADC: sample, then quantise"], ["§6", "ECG and EMG sampling rates"]]), SRC)

nat("3c-1", 1, "The Nyquist rate for x(t) = cos(200πt) + sin(500πt) is ____ Hz.", (500, 500),
    lambda: 2 * max(200 / 2, 500 / 2), "Find each frequency from ω = 2πf.", "Frequencies 100 Hz and 250 Hz → Nyquist rate 2 × 250 = <b>500 Hz</b>.")
nat("3c-2", 2, "A 70 Hz sinusoid is sampled at 100 Hz and ideally reconstructed. The reconstructed frequency is ____ Hz.", (30, 30),
    lambda: min(abs(70 - k * 100) for k in range(5)), "Fold into [0, f_s/2].", "|70 − 100| = <b>30 Hz</b>.")
mcq("3c-3", 1, "x(t) is band-limited to W Hz. The Nyquist rate of x²(t) is", ["4W", "2W", "W", "8W"], 0,
    "Squaring in time convolves the spectrum with itself.", "X ∗ X extends to 2W → Nyquist rate <b>4W</b>.",
    why=["", "That's for x(t) itself.", "Too low even for x(t).", "That's for x⁴."])
nat("3c-4", 2, "A signal band-limited to 4 kHz is sampled at 1.25 times its Nyquist rate. The sampling interval is ____ µs.", (100, 100),
    lambda: 1e6 / (1.25 * 2 * 4000), "Nyquist rate = 8 kHz.", "f_s = 10 kHz → T_s = <b>100 µs</b>.")
msq("3c-5", 2, "Which statements about sampling are correct?", ["The anti-aliasing filter is placed before the sampler", "Aliasing caused by undersampling can be removed with a sharper reconstruction filter", "Sampling makes the spectrum periodic with period f_s", "The ideal reconstruction filter is a low-pass with cutoff f_s/2"], [0, 2, 3],
    "Once spectra overlap, can any filter separate them?", "A, C, D are correct. Aliased components sit on top of genuine ones; no later filter can tell them apart. Answer: <b>A, C, D</b>.",
    why=["", "", "Overlapped spectra can't be unmixed.", ""])
mcq("3c-6", 1, "50 Hz mains interference sampled at 60 Hz appears at", ["10 Hz", "50 Hz", "110 Hz", "30 Hz"], 0,
    "f_a = |f − f_s|.", "|50 − 60| = <b>10 Hz</b>: inside the ECG band, which is why anti-alias filtering matters.",
    why=["", "50 Hz > f_s/2 = 30 Hz, so it aliases.", "That is an image above f_s.", "That's f_s/2."], vals=[10, 50, 110, 30], calc=lambda: abs(50 - 60))

# ---------------------------------------------------------------- 3d
plate("3d", 3, "Discrete-time systems: Z-transform, DFT, FIR and IIR", "Poles inside the unit circle; bins of fs/N.", [
    F("Z-transform and the DFT", "The unit circle is the frequency axis",
      "<p>The Z-transform does for sequences what Laplace does for signals. A causal system is stable when all its poles lie <b>inside the unit circle</b>; the frequency response is H(z) on the circle, z = e<sup>jω</sup>.</p>"
      "<p>The DFT of N samples gives N bins spaced f<sub>s</sub>/N apart. The FFT computes it in about (N/2)log₂N complex multiplications instead of N².</p>",
      ["aⁿu[n] ↔ 1/(1 − a z⁻¹) ,  ROC |z| > |a|", "X[k] = Σ x[n] e^{−j2πkn/N}", "bin spacing Δf = f_s / N", "FFT: (N/2)log₂N mults vs N²"],
      None,
      P("You record 2 s of ECG at 500 Hz and take the DFT of all samples. The bin spacing is…", ["0.5 Hz", "2 Hz", "500 Hz", "0.25 Hz"], 0,
        ["", "That would be a 0.5 s record.", "That's f_s itself.", "That would be 4 s of data."],
        "N = 1000, Δf = 500/1000 = 0.5 Hz = 1/(record length).")),
    F("FIR and IIR filters", "A moving average is a notch filter in disguise",
      "<p><b>FIR</b> filters use only past inputs: always stable, and exactly linear-phase when the coefficients are symmetric. <b>IIR</b> filters feed back past outputs: sharper for the same order, but they can be unstable and their phase is non-linear.</p>"
      "<p>An M-point moving average has zeros at multiples of f<sub>s</sub>/M. At f<sub>s</sub> = 500 Hz, M = 10 puts a zero exactly on 50 Hz mains. Slide M and see.</p>",
      ["FIR: y[n] = Σ b_k x[n − k]", "IIR: y[n] = Σ b_k x[n − k] − Σ a_k y[n − k]", "moving average: zeros at f = k f_s / M"],
      {"w": "fir"},
      P("Which filter type is always BIBO stable?", ["FIR", "IIR", "Both, always", "Neither"], 0,
        ["", "Feedback can put poles outside the unit circle.", "IIR can be unstable.", "FIR always is."],
        "FIR filters have no feedback; their only poles are at z = 0, inside the unit circle.")),
], S(["stable causal: |poles| < 1", "Δf = f_s/N", "FFT: (N/2)log₂N", "MA zeros at k f_s/M"],
     [["Symmetric FIR", "linear phase"], ["Same spec, fewer coefficients", "IIR"], ["Bilinear transform", "maps jω axis to unit circle"]],
     ["ROC of a causal sequence is outside the outermost pole.", "Zero-padding does not improve true resolution; it interpolates.", "IIR filters cannot be exactly linear-phase (causal)."],
     [["§3c", "Sampling sets f_s"], ["§6", "Removing 50 Hz from ECG"]]), SRC)

mcq("3d-1", 1, "The ROC of the Z-transform of x[n] = (0.5)ⁿu[n] is", ["|z| > 0.5", "|z| < 0.5", "|z| > 2", "the whole z-plane"], 0,
    "A right-sided sequence has an ROC outside its outermost pole.", "Pole at 0.5 → ROC <b>|z| > 0.5</b>.",
    why=["", "That's for the left-sided −(0.5)ⁿu[−n − 1].", "Wrong pole.", "Only finite sequences get (almost) the whole plane."])
nat("3d-2", 2, "A DFT of N = 1000 samples taken at f_s = 500 Hz has a bin spacing of ____ Hz.", (0.5, 0.5),
    lambda: 500 / 1000, "Δf = f_s/N.", "500/1000 = <b>0.5 Hz</b>.")
nat("3d-3", 2, "A 10-point moving-average filter runs at f_s = 500 Hz. The lowest frequency it rejects completely is ____ Hz.", (50, 50),
    lambda: min(f for f in [i / 10 for i in range(1, 2500)] if abs(sum(cmath.exp(-2j * math.pi * f / 500 * k) for k in range(10))) < 1e-9), "Zeros at k f_s/M.", "500/10 = <b>50 Hz</b>.")
mcq("3d-4", 1, "Which class of digital filter is always stable?", ["FIR", "IIR", "Recursive", "All-pole"], 0,
    "Which one has no feedback?", "<b>FIR</b>: poles only at z = 0.",
    why=["", "Can be unstable.", "Recursive = IIR.", "All-pole = IIR."])
nat("3d-5", 1, "For x[n] = {1, 1, 1, 1}, the 4-point DFT coefficient X[0] is ____.", (4, 4),
    lambda: sum([1, 1, 1, 1]), "X[0] is the sum of all samples.", "1 + 1 + 1 + 1 = <b>4</b> (the other bins are 0).")
mcq("3d-6", 2, "The causal filter H(z) = 1/(1 − 1.2z⁻¹) is", ["Unstable", "Stable", "Marginally stable", "FIR"], 0,
    "Where is its pole?", "Pole at z = 1.2, outside the unit circle → <b>unstable</b>; h[n] = 1.2ⁿ grows.",
    why=["", "|pole| > 1.", "That needs |pole| = 1.", "It has feedback."], check=lambda: abs(1.2) > 1)
msq("3d-7", 2, "Which statements about FIR and IIR filters are correct?", ["A symmetric FIR filter has linear phase", "An IIR filter can meet a magnitude spec with fewer coefficients", "A causal FIR filter has all its poles at z = 0", "IIR filters always have linear phase"], [0, 1, 2],
    "Feedback buys sharpness but costs phase linearity.", "A, B, C are true. Causal IIR filters are not linear-phase. Answer: <b>A, B, C</b>.",
    why=["", "", "", "Causal IIR phase is non-linear."])
nat("3d-8", 2, "A radix-2 FFT of N = 8 points needs ____ complex multiplications (using (N/2)log₂N).", (12, 12),
    lambda: 8 / 2 * math.log2(8), "Compare with N² = 64 for a direct DFT.", "(8/2) × 3 = <b>12</b>.")
