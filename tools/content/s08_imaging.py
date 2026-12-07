import math
from qlib import plate, F, P, S, mcq, msq, nat, GAMMA_BAR_H, C_TISSUE

SRC = "Standard medical imaging physics (e.g. Bushberg et al., The Essential Physics of Medical Imaging; Suetens, Fundamentals of Medical Imaging). Values are typical. Original questions."

# ---------------------------------------------------------------- 8a
plate("8a", 8, "X-ray and CT", "Shadows, and how to rebuild a slice from them.", [
    F("X-ray production and attenuation", "Every half-value layer halves the beam",
      "<p>Electrons boiled off a hot cathode are accelerated by the tube voltage (kVp) into a tungsten anode. Most energy becomes heat (≈ 1% becomes X-rays): <b>bremsstrahlung</b> gives a continuous spectrum up to E<sub>max</sub> (keV) = kVp, plus sharp <b>characteristic</b> lines. kVp sets photon energy (penetration, contrast); mAs sets photon quantity.</p>"
      "<p>A beam is attenuated exponentially. Low energies are dominated by the <b>photoelectric</b> effect (∝ Z³/E³: bone vs soft-tissue contrast); <b>Compton</b> scatter dominates in soft tissue at diagnostic energies and fogs the image (grids reduce it). Slide μ and thickness.</p>",
      ["I = I₀ e^{−μx}", "HVL = ln 2 / μ = 0.693/μ", "E_max (keV) = kVp", "photoelectric ∝ Z³/E³"],
      {"w": "xray"},
      P("A beam passes through 3 half-value layers. The fraction transmitted is…", ["1/8", "1/3", "1/6", "1/9"], 0,
        ["", "HVLs multiply, they don't divide.", "No.", "That's (1/3)²."],
        "(½)³ = 1/8 = 12.5%.")),
    F("Computed tomography", "Projections from every angle, then back-project",
      "<p>CT measures line integrals of μ (projections) at many angles; stacked, they form the <b>sinogram</b>. Smearing each projection back across the image (<b>back-projection</b>) gives a blurred picture (1/r blur); <b>filtered back-projection</b> first applies a ramp filter to each projection, which removes the blur.</p>"
      "<p>Add angles, switch the filter on and off. Pixel values are reported in <b>Hounsfield units</b>: water 0, air −1000, dense bone up to +1000 and beyond. Helical CT: pitch = table feed per rotation / beam collimation.</p>",
      ["HU = 1000 (μ − μ_water) / μ_water", "pitch = table feed per rotation / total collimation", "FBP: ramp-filter each projection, then back-project"],
      {"w": "ct"},
      P("Plain (unfiltered) back-projection of a point gives…", ["A point blurred as 1/r", "A perfect point", "Nothing", "A ring"], 0,
        ["", "Only with the ramp filter.", "It gives something: a blur.", "No."],
        "Every line through the point adds a little everywhere along it: the density of lines falls as 1/r, hence the star/blur.")),
], S(["I = I₀e^{−μx}", "HVL = 0.693/μ", "HU = 1000(μ − μ_w)/μ_w", "pitch = feed/collimation"],
     [["Water / air", "0 / −1000 HU"], ["Fat", "≈ −100 HU"], ["Bone", "≈ +400 to +1000 HU"], ["X-ray efficiency", "≈ 1%"]],
     ["kVp → energy; mAs → number of photons.", "Compton, not photoelectric, dominates in soft tissue.", "Unfiltered back-projection is blurred."],
     [["§3", "Radon/Fourier slice theorem is a Fourier idea"], ["§9", "Bone density from CT"]]), SRC)

nat("8a-1", 2, "A material has a linear attenuation coefficient of 0.2 cm⁻¹. Its half-value layer is ____ cm (to two decimals).", (3.46, 3.47),
    lambda: math.log(2) / 0.2, "HVL = ln2/μ.", "0.693/0.2 = <b>3.47 cm</b>.")
nat("8a-2", 2, "A beam passes through three half-value layers. The transmitted intensity is ____ % of the incident beam.", (12.5, 12.5),
    lambda: 100 * 0.5 ** 3, "(½)ⁿ.", "(½)³ = <b>12.5%</b>.")
nat("8a-3", 1, "A tissue has μ = 1.1 μ_water. Its CT number is ____ HU.", (100, 100),
    lambda: 1000 * (1.1 - 1) / 1, "HU = 1000(μ − μ_w)/μ_w.", "1000 × 0.1 = <b>100 HU</b>.")
mcq("8a-4", 1, "An X-ray tube operated at 100 kVp produces photons of maximum energy", ["100 keV", "100 MeV", "50 keV", "1 keV"], 0,
    "An electron accelerated through V volts gains eV.", "<b>100 keV</b>.", why=["", "Off by 1000.", "That's roughly the mean.", "No."])
mcq("8a-5", 1, "In soft tissue at diagnostic X-ray energies, the dominant interaction is", ["Compton scattering", "Photoelectric absorption", "Pair production", "Coherent scattering"], 0,
    "Low-Z material, tens of keV.", "<b>Compton</b>.", why=["", "Dominant in bone/contrast and at low energy.", "Needs > 1.022 MeV.", "Minor."])
nat("8a-6", 2, "A helical CT scanner moves the table 15 mm per rotation with a 10 mm total beam collimation. The pitch is ____.", (1.5, 1.5),
    lambda: 15 / 10, "pitch = feed/collimation.", "<b>1.5</b>.")
msq("8a-7", 2, "About CT reconstruction:", ["Unfiltered back-projection gives 1/r blurring", "A ramp filter removes that blurring", "Air is about −1000 HU", "Increasing mAs raises the maximum photon energy"], [0, 1, 2],
    "What does mAs control?", "A, B, C. mAs changes photon number, not energy. Answer: <b>A, B, C</b>.", why=["", "", "", "kVp sets the energy."])
mcq("8a-8", 1, "The probability of photoelectric absorption varies approximately as", ["Z³/E³", "Z/E", "E³/Z³", "Z²E"], 0,
    "Why does bone look white?", "≈ <b>Z³/E³</b>.", why=["", "Too weak.", "Inverted.", "No."])

# ---------------------------------------------------------------- 8b
plate("8b", 8, "Nuclear imaging: SPECT and PET", "Image the tracer, not the anatomy.", [
    F("Decay, the gamma camera and PET", "Collimators for SPECT; coincidence for PET",
      "<p>A radiotracer decays as A = A₀e<sup>−λt</sup> with half-life T½ = ln2/λ. In the body it also clears biologically, so the effective half-life is shorter than both.</p>"
      "<p><b>Gamma camera / SPECT</b>: a lead collimator lets only photons along chosen directions reach a NaI(Tl) crystal; the flash is seen by photomultiplier tubes, and <b>Anger logic</b> locates it from their weighted signals. Workhorse: ⁹⁹ᵐTc (140 keV, T½ ≈ 6.0 h). Rotating the camera gives tomographic SPECT.</p>"
      "<p><b>PET</b>: a positron annihilates with an electron into two <b>511 keV</b> photons travelling ~180° apart; a ring of detectors records <i>coincidences</i>, so no collimator is needed (electronic collimation). Workhorse: ¹⁸F-FDG (T½ ≈ 110 min, from a cyclotron). Pick an isotope and watch it decay.</p>",
      ["A = A₀ e^{−λt} ,  T½ = 0.693/λ", "1/T_eff = 1/T_phys + 1/T_bio", "PET: 2 × 511 keV, coincidence ;  SPECT: collimator"],
      {"w": "decay"},
      P("Why does PET need no lead collimator?", ["The two 511 keV photons define a line by coincidence", "Positrons don't scatter", "PET photons are too energetic to collimate", "PET uses X-rays"], 0,
        ["", "They do; that limits resolution.", "Collimators exist for 511 keV; they're just unnecessary.", "No."],
        "Two detectors firing together define the line of response: direction comes from timing, not lead.")),
], S(["T½ = 0.693/λ", "T_eff = T_p T_b/(T_p + T_b)", "PET: 511 keV pairs", "⁹⁹ᵐTc: 140 keV, 6.0 h"],
     [["¹⁸F", "≈ 110 min"], ["¹¹C", "≈ 20.4 min"], ["¹⁵O", "≈ 2.0 min"], ["¹³¹I", "≈ 8.0 days"], ["Gamma-camera crystal", "NaI(Tl)"]],
     ["PET resolution is limited by positron range and non-collinearity.", "Effective half-life is shorter than both physical and biological.", "SPECT sensitivity is limited by the collimator."],
     [["§8a", "CT attenuation correction for PET/SPECT"]]), SRC)

nat("8b-1", 2, "⁹⁹ᵐTc has a half-life of 6.0 h. After 24 h, ____ % of the initial activity remains (to two decimals).", (6.2, 6.3),
    lambda: 100 * 0.5 ** (24 / 6), "24 h = 4 half-lives.", "(½)⁴ = <b>6.25%</b>.")
nat("8b-2", 2, "A tracer has a physical half-life of 6 h and a biological half-life of 12 h. Its effective half-life is ____ h.", (4, 4),
    lambda: 1 / (1 / 6 + 1 / 12), "1/T_eff = 1/T_p + 1/T_b.", "1/6 + 1/12 = 1/4 → <b>4 h</b>.")
nat("8b-3", 1, "Each annihilation photon in PET has an energy of ____ keV (to the nearest integer).", (510.5, 511.5),
    lambda: 9.1093837e-31 * 299792458 ** 2 / 1.602176634e-19 / 1e3, "The electron's rest energy m_e c².", "<b>511 keV</b>.")
mcq("8b-4", 1, "PET achieves directional information through", ["Coincidence detection of two opposed photons", "A parallel-hole collimator", "A pinhole collimator", "Time-of-flight only"], 0,
    "'Electronic collimation'.", "<b>Coincidence detection</b>.", why=["", "That's SPECT.", "SPECT/thyroid imaging.", "TOF refines position along the line; coincidence gives the line."])
mcq("8b-5", 1, "The principal gamma energy of ⁹⁹ᵐTc is", ["140 keV", "511 keV", "364 keV", "80 keV"], 0,
    "Ideal for NaI(Tl) gamma cameras.", "<b>140 keV</b>.", why=["", "PET.", "¹³¹I.", "No."])
nat("8b-6", 2, "370 MBq of ¹⁸F-FDG (T½ = 109.8 min) is calibrated at 08:00. The activity at 11:40 is ____ MBq (to one decimal).", (91.5, 93.0),
    lambda: 370 * 0.5 ** (220 / 109.8), "Elapsed time 220 min.", "370 × 2^{−220/109.8} ≈ <b>92.2 MBq</b>.")
msq("8b-7", 2, "About the gamma camera and PET:", ["The gamma camera uses a NaI(Tl) scintillation crystal", "Photomultiplier tubes convert scintillation light to electrical pulses", "PET requires a lead collimator", "Anger logic estimates event position from weighted PMT signals"], [0, 1, 3],
    "How does PET get direction?", "A, B, D. PET uses coincidence instead of a collimator. Answer: <b>A, B, D</b>.", why=["", "", "Coincidence replaces it.", ""])
mcq("8b-8", 2, "The decay constant of a nuclide with T½ = 6 h is", ["0.1155 h⁻¹", "0.0833 h⁻¹", "4.16 h⁻¹", "0.693 h⁻¹"], 0,
    "λ = ln 2/T½.", "0.693/6 = <b>0.1155 h⁻¹</b>.", why=["", "That's 1/12.", "That's T½/ln2 inverted wrongly.", "That's ln 2 itself."],
    vals=[0.1155, 0.0833, 4.16, 0.693], calc=lambda: math.log(2) / 6)

# ---------------------------------------------------------------- 8c
plate("8c", 8, "Magnetic resonance imaging", "Spins precess, relax, and are encoded by gradients.", [
    F("Precession and relaxation", "T1 recovers, T2 decays",
      "<p>Protons in a field B₀ precess at the <b>Larmor frequency</b>, 42.58 MHz per tesla for ¹H. A 90° RF pulse tips the magnetisation into the transverse plane, where it induces the signal. Then two clocks run: <b>T1</b> (spin–lattice) recovery of M<sub>z</sub>, and <b>T2</b> (spin–spin) decay of M<sub>xy</sub>. T2 ≤ T1 always; T2* (with field inhomogeneity) is shorter still.</p>"
      "<p>Choose TR and TE and see which tissue is brightest. Short TR and short TE → T1-weighted (fat bright, CSF dark). Long TR and long TE → T2-weighted (CSF bright). Long TR, short TE → proton-density.</p>",
      ["f = γ̄ B₀ ,  γ̄ = 42.58 MHz/T", "M_z(t) = M₀(1 − e^{−t/T1}) ;  M_xy(t) = M₀ e^{−t/T2}", "spin echo: S ∝ ρ (1 − e^{−TR/T1}) e^{−TE/T2}"],
      {"w": "mri"},
      P("Which setting gives T2 weighting?", ["Long TR, long TE", "Short TR, short TE", "Long TR, short TE", "Short TR, long TE"], 0,
        ["", "T1-weighted.", "Proton-density weighted.", "Little signal and mixed contrast."],
        "Long TR removes T1 differences; long TE lets T2 differences develop.")),
    F("Spatial encoding", "Gradients turn position into frequency and phase",
      "<p>A <b>slice-select</b> gradient during a band-limited RF pulse excites one slice: thickness = RF bandwidth / (γ̄·G). A <b>frequency-encoding</b> gradient during readout makes frequency map to position; <b>phase-encoding</b> steps fill the remaining k-space lines. A 2D Fourier transform of k-space gives the image. Scan time = TR × phase-encoding steps × averages (NEX).</p>"
      "<p>Safety: the static field (projectiles, implants), switched gradients (nerve stimulation, noise) and RF heating (SAR).</p>",
      ["slice thickness Δz = Δf / (γ̄ G)", "scan time = TR × N_phase × NEX", "image = 2D FT of k-space"],
      None,
      P("Doubling the number of phase-encoding steps (same TR, NEX) makes the scan…", ["Twice as long", "Unchanged", "Half as long", "Four times as long"], 0,
        ["", "Each phase step needs one TR.", "No.", "No."],
        "One k-space line per TR: twice the lines, twice the time.")),
], S(["f = 42.58 MHz/T × B₀", "T1-w: short TR, short TE ; T2-w: long TR, long TE", "Δz = Δf/(γ̄G)", "t = TR × N_pe × NEX"],
     [["1.5 T / 3 T", "63.9 / 127.7 MHz"], ["After t = T1", "M_z = 63% of M₀"], ["After t = T2", "M_xy = 37% of M₀"], ["CSF on T2-w", "bright"]],
     ["T2 is never longer than T1.", "The 180° pulse refocuses static dephasing (T2*), not true T2 decay.", "Larmor frequency scales with B₀."],
     [["§3", "k-space is a Fourier space"], ["§6", "MRI-safe devices"]]), SRC)

nat("8c-1", 1, "The proton Larmor frequency at 1.5 T is ____ MHz (to one decimal).", (63.8, 63.9),
    lambda: GAMMA_BAR_H * 1.5, "f = 42.58 × B₀.", "42.58 × 1.5 = <b>63.9 MHz</b>.")
nat("8c-2", 2, "A spin-echo scan uses TR = 500 ms, 256 phase-encoding steps and 2 averages. The scan time is ____ s.", (256, 256),
    lambda: 0.5 * 256 * 2, "t = TR × N_pe × NEX.", "0.5 × 256 × 2 = <b>256 s</b>.")
nat("8c-3", 2, "After a 90° pulse, M_z recovers to ____ of M₀ at t = T1 (to three decimals).", (0.630, 0.635),
    lambda: 1 - math.exp(-1), "M_z = M₀(1 − e^{−t/T1}).", "1 − e^{−1} = <b>0.632</b>.")
mcq("8c-4", 1, "A T1-weighted spin-echo image uses", ["Short TR and short TE", "Long TR and long TE", "Long TR and short TE", "Short TR and long TE"], 0,
    "Keep T1 differences, suppress T2 differences.", "<b>Short TR, short TE</b>.", why=["", "T2-weighted.", "PD-weighted.", "Poor."])
mcq("8c-5", 1, "On a T2-weighted image, cerebrospinal fluid appears", ["Bright", "Dark", "Same as fat", "Invisible"], 0,
    "CSF has a very long T2.", "<b>Bright</b>.", why=["", "That's T1-weighted.", "No.", "No."])
nat("8c-6", 2, "A slice-select gradient of 10 mT/m is used with an RF bandwidth of 1 kHz. The slice thickness is ____ mm (to two decimals).", (2.33, 2.37),
    lambda: 1e3 / (GAMMA_BAR_H * 1e6 * 10e-3) * 1e3, "Δz = Δf/(γ̄G).", "1000/(42.58×10⁶ × 0.01) = <b>2.35 mm</b>.")
msq("8c-7", 2, "About MRI:", ["T2 is always less than or equal to T1", "The 180° pulse in a spin echo refocuses static dephasing", "The Larmor frequency does not depend on B₀", "The number of phase-encoding steps sets the scan time"], [0, 1, 3],
    "f = γ̄B₀.", "A, B, D. Larmor frequency is proportional to B₀. Answer: <b>A, B, D</b>.", why=["", "", "It's proportional to B₀.", ""])

# ---------------------------------------------------------------- 8d
plate("8d", 8, "Ultrasound", "Echoes at boundaries, and the Doppler shift.", [
    F("Echoes and impedance", "Mismatch reflects; gel lets sound in",
      "<p>Sound travels at about <b>1540 m/s</b> in soft tissue. Echo depth = c·t/2 (the pulse goes there and back). At a boundary, the fraction of intensity reflected depends on the acoustic impedance mismatch, Z = ρc. Soft tissue–air reflects almost everything, so coupling gel is essential; soft tissue–bone reflects strongly, casting shadows.</p>"
      "<p>Higher frequency → shorter wavelength → better axial resolution, but more attenuation (≈ 0.5 dB/cm/MHz in soft tissue), so less depth. Pick two media and see the echo.</p>",
      ["Z = ρc ;  R = [(Z₂ − Z₁)/(Z₂ + Z₁)]²", "depth = c t / 2", "λ = c/f ;  axial resolution ≈ SPL/2", "near field N = D²/(4λ)"],
      {"w": "us"},
      P("Why is gel used between probe and skin?", ["To remove air, whose impedance mismatch reflects almost all the sound", "To cool the probe", "To increase frequency", "To absorb reflections"], 0,
        ["", "No.", "No.", "No."],
        "Air's impedance is ~4000× lower than tissue's; R ≈ 99.9%. Gel matches the probe to the skin.")),
    F("Doppler and modes", "Moving blood shifts the echo's frequency",
      "<p>Echoes from moving blood are shifted by f<sub>D</sub> = 2f₀v cos θ / c; the shift vanishes at θ = 90°, so keep the beam angle well below that (≤ 60° is standard). Continuous-wave Doppler has no range resolution; pulsed-wave Doppler has, but aliases above the Nyquist limit (PRF/2).</p>"
      "<p>Display modes: <b>A-mode</b> (amplitude vs depth), <b>B-mode</b> (2D brightness image), <b>M-mode</b> (motion of a line over time, e.g. valves).</p>",
      ["f_D = 2 f₀ v cos θ / c", "PW Doppler aliasing above PRF/2"],
      None,
      P("At an insonation angle of 90°, the Doppler shift is…", ["Zero", "Maximum", "Doubled", "Negative"], 0,
        ["", "Maximum at 0°.", "No.", "The sign flips only beyond 90°."],
        "cos 90° = 0: no velocity component along the beam.")),
], S(["c = 1540 m/s", "depth = ct/2", "R = [(Z₂−Z₁)/(Z₂+Z₁)]²", "f_D = 2f₀v cos θ/c", "N = D²/4λ"],
     [["Z soft tissue", "≈ 1.63 MRayl"], ["Z bone", "≈ 7.8 MRayl"], ["Z air", "≈ 0.0004 MRayl"], ["Attenuation", "≈ 0.5 dB/cm/MHz"]],
     ["Depth uses t/2 (round trip).", "Attenuation counts the round trip.", "Doppler shift is zero at 90°."],
     [["§6", "Doppler flowmeters"], ["§3", "Echo time and sampling"]]), SRC)

nat("8d-1", 1, "An echo returns 130 µs after the pulse (c = 1540 m/s). The reflector is ____ cm deep (to two decimals).", (9.98, 10.04),
    lambda: C_TISSUE * 130e-6 / 2 * 100, "depth = ct/2.", "1540 × 130×10⁻⁶ / 2 = 0.1001 m = <b>10.01 cm</b>.")
nat("8d-2", 2, "Soft tissue (Z = 1.63 MRayl) meets bone (Z = 7.8 MRayl) at normal incidence. The intensity reflection coefficient is ____ % (to one decimal).", (42.6, 43.0),
    lambda: 100 * ((7.8 - 1.63) / (7.8 + 1.63)) ** 2, "R = [(Z₂ − Z₁)/(Z₂ + Z₁)]².", "(6.17/9.43)² = <b>42.8%</b>.")
nat("8d-3", 2, "Soft tissue attenuates 0.5 dB/cm/MHz. A 5 MHz echo from 4 cm depth (round trip) loses ____ dB.", (20, 20),
    lambda: 0.5 * 5 * 4 * 2, "Path length = 2 × depth.", "0.5 × 5 × 8 = <b>20 dB</b>.")
mcq("8d-4", 1, "Coupling gel is used in ultrasound mainly to", ["Exclude air, which would reflect almost all the energy", "Cool the transducer", "Raise the frequency", "Lubricate only"], 0,
    "Think impedance mismatch.", "<b>Exclude air</b>.", why=["", "No.", "No.", "It lubricates too, but that's not the reason."])
mcq("8d-5", 1, "The wavelength of 3 MHz ultrasound in soft tissue (1540 m/s) is about", ["0.51 mm", "5.1 mm", "0.051 mm", "1.5 mm"], 0,
    "λ = c/f.", "1540/3×10⁶ = <b>0.51 mm</b>.", why=["", "Factor 10.", "Factor 10.", "No."], vals=[0.51, 5.1, 0.051, 1.5], calc=lambda: C_TISSUE / 3e6 * 1e3)
nat("8d-6", 2, "A 4 MHz CW Doppler beam is aligned with blood moving at 0.3 m/s (θ = 0, c = 1540 m/s). The Doppler shift is ____ Hz (nearest whole number).", (1555, 1561),
    lambda: 2 * 4e6 * 0.3 / C_TISSUE, "f_D = 2f₀v/c.", "2.4×10⁶/1540 ≈ <b>1558 Hz</b>.")
msq("8d-7", 2, "Which are correct?", ["Higher frequency improves axial resolution", "Higher frequency increases penetration depth", "M-mode shows motion along one line over time", "The Doppler shift is zero at 90°"], [0, 2, 3],
    "Attenuation rises with frequency.", "A, C, D. Higher frequency reduces penetration. Answer: <b>A, C, D</b>.", why=["", "It reduces penetration.", "", ""])
nat("8d-8", 2, "A 10 mm diameter disc transducer runs at 3.5 MHz (c = 1540 m/s). Its near-field length D²/(4λ) is ____ mm (to one decimal).", (56.5, 57.2),
    lambda: (10e-3) ** 2 / (4 * C_TISSUE / 3.5e6) * 1e3, "λ = c/f first.", "λ = 0.44 mm → 100/(4 × 0.44) = <b>56.8 mm</b>.")
