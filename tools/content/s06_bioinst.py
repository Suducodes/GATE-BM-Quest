import math
from qlib import plate, F, P, S, mcq, msq, nat, db, R_GAS, FARADAY, C_TISSUE

SRC = "Standard medical instrumentation (e.g. Webster, Medical Instrumentation: Application and Design; Khandpur, Handbook of Biomedical Instrumentation). Ranges are typical textbook values. Original questions."

# ---------------------------------------------------------------- 6a
plate("6a", 6, "Biopotentials, electrodes and the ECG", "One heart vector, many viewpoints.", [
    F("Where biopotentials come from", "Ions move; the body conducts; the skin is the bottleneck",
      "<p>Excitable cells depolarise; the ionic currents spread through the body as a <b>volume conductor</b>, leaving millivolt-level potential differences on the skin. An electrode turns ionic current into electronic current. It has a <b>half-cell potential</b> and an impedance (a resistor in parallel with a capacitor, plus a series resistance).</p>"
      "<p><b>Non-polarisable</b> electrodes (Ag/AgCl) pass current freely by chemical exchange: stable, low motion artefact. <b>Polarisable</b> electrodes (noble metals) behave like capacitors. Mismatched half-cell potentials and moving electrode–gel layers create the dc offsets and motion artefacts that the amplifier must survive.</p>",
      ["electrode model: E_hc + R_s + (R_d ∥ C_d)", "Ag/AgCl: nearly non-polarisable, low noise"],
      None,
      P("Why are Ag/AgCl electrodes preferred for ECG?", ["They are nearly non-polarisable: low, stable offset and motion artefact", "They have zero half-cell potential", "They are polarisable, so they block dc", "They need no gel"], 0,
        ["", "Every electrode has a half-cell potential.", "Polarisable electrodes are worse for motion artefact.", "They are used with gel."],
        "Ag/AgCl exchanges chloride ions freely, so its potential stays steady when current flows or the skin moves.")),
    F("Leads and the electrical axis", "Each lead is a projection of one vector",
      "<p>At each instant the heart acts like a single dipole, the <b>cardiac vector</b>. Each limb lead sees its projection onto the lead's direction: I at 0°, II at +60°, III at +120°, aVF at +90°. That's why <b>II = I + III</b> (Einthoven's law). The augmented leads use Goldberger's terminals; the precordial leads V1–V6 look in the horizontal plane against the Wilson central terminal.</p>"
      "<p>Rotate the vector and read the six frontal leads. The normal axis lies roughly between −30° and +90°.</p>",
      ["I = Φ_LA − Φ_RA ,  II = Φ_LL − Φ_RA ,  III = Φ_LL − Φ_LA", "II = I + III", "aVR + aVL + aVF = 0", "ECG paper 25 mm/s, 10 mm/mV ;  HR = 1500 / (RR in mm)"],
      {"w": "einthoven"},
      P("Lead I reads +0.4 mV and lead III +0.6 mV at the same instant. Lead II reads…", ["+1.0 mV", "+0.2 mV", "−0.2 mV", "+0.5 mV"], 0,
        ["", "That's III − I.", "That's I − III.", "That's an average."],
        "Einthoven: II = I + III = 0.4 + 0.6 = 1.0 mV.")),
], S(["II = I + III", "aVR + aVL + aVF = 0", "HR = 1500/RR(mm) at 25 mm/s", "Wilson terminal = RA, LA, LL through equal resistors"],
     [["PR interval", "0.12–0.20 s"], ["QRS duration", "< 0.12 s"], ["ECG paper", "25 mm/s, 10 mm/mV"], ["Normal axis", "≈ −30° to +90°"]],
     ["Precordial leads view the horizontal, not frontal, plane.", "Right-leg drive reduces common-mode voltage; it is not a recording lead.", "Polarisable ≠ better: Ag/AgCl is non-polarisable."],
     [["§7", "Where the cardiac vector comes from"], ["§4c", "How the lead voltage is amplified"]]), SRC)

nat("6a-1", 1, "At an instant, lead I = 0.5 mV and lead III = 0.7 mV. Lead II is ____ mV.", (1.2, 1.2),
    lambda: 0.5 + 0.7, "Einthoven's law.", "II = I + III = <b>1.2 mV</b>.")
nat("6a-2", 2, "On standard ECG paper (25 mm/s), successive R waves are 20 mm apart. The heart rate is ____ bpm.", (75, 75),
    lambda: 60 / (20 / 25), "RR in seconds = 20/25.", "RR = 0.8 s → <b>75 bpm</b>.")
mcq("6a-3", 1, "Ag/AgCl surface electrodes are preferred for ECG mainly because they are", ["Nearly non-polarisable", "Perfectly polarisable", "Free of half-cell potential", "Purely capacitive"], 0,
    "Which type gives stable potentials when current flows?", "<b>Nearly non-polarisable</b>: low motion artefact and noise.",
    why=["", "Polarisable electrodes suffer motion artefact.", "All electrodes have one.", "That's the polarisable ideal."])
nat("6a-4", 2, "The net QRS deflection is +5 mm in lead I and +5 mm in aVF. The mean electrical axis is ____ degrees.", (45, 45),
    lambda: math.degrees(math.atan2(5, 5)), "Lead I is at 0°, aVF at +90°: they're perpendicular.", "tan⁻¹(5/5) = <b>45°</b>.")
mcq("6a-5", 1, "The PR interval mainly reflects", ["Atrial depolarisation and the AV-nodal delay", "Ventricular depolarisation", "Ventricular repolarisation", "Atrial repolarisation only"], 0,
    "It runs from the start of P to the start of QRS.", "<b>Atrial depolarisation + AV-node delay</b>.",
    why=["", "That's QRS.", "That's the T wave.", "Hidden in the QRS."])
mcq("6a-6", 2, "The Wilson central terminal is formed by", ["Joining RA, LA and LL through equal resistors", "Shorting LA and LL", "Grounding the right leg", "Joining V1 to V6"], 0,
    "It approximates a zero-potential reference for the chest leads.", "<b>RA, LA, LL joined through equal resistors</b> (≈ 5 kΩ).",
    why=["", "That's a Goldberger augmented terminal.", "That's the reference/drive electrode.", "No."])
msq("6a-7", 2, "Which are correct?", ["II = I + III", "aVR + aVL + aVF = 0", "The precordial leads record the frontal plane", "A right-leg drive reduces common-mode interference"], [0, 1, 3],
    "Which plane do V1–V6 look at?", "A, B, D. V1–V6 look at the horizontal plane. Answer: <b>A, B, D</b>.",
    why=["", "", "They look at the horizontal plane.", ""],
    check=lambda: all(abs((math.cos(math.radians(a - 60))) - (math.cos(math.radians(a)) + math.cos(math.radians(a - 120)))) < 1e-12 for a in range(0, 360, 7)))

# ---------------------------------------------------------------- 6b
plate("6b", 6, "The biosignal map: EEG, EMG, EOG, ERG, GSR, PCG", "Every signal has an amplitude and a band.", [
    F("Amplitude versus frequency", "Know each signal by where it sits",
      "<p>Each biosignal sits in its own box of amplitude and frequency, and that box decides the amplifier gain, the filter corners and the sampling rate. Hover a box for its source and its typical range.</p>"
      "<p><b>EEG</b> rhythms: δ 0.5–4 Hz (deep sleep), θ 4–8 Hz, α 8–13 Hz (relaxed, eyes closed, occipital), β 13–30 Hz (alert), γ > 30 Hz. <b>EOG</b>: the corneo-retinal standing potential, for eye movement. <b>ERG</b>: the retina's response to a light flash. <b>GSR/EDA</b>: skin conductance from sweat glands (sympathetic). <b>PCG</b>: heart sounds: S1 at AV-valve closure (start of systole), S2 at semilunar-valve closure.</p>",
      ["ECG 0.5–4 mV, 0.01–250 Hz", "EEG 5–300 µV, dc–150 Hz", "EMG 0.1–5 mV, dc–10 kHz (needle)", "EOG 50–3500 µV, dc–50 Hz ;  ERG 0–900 µV, dc–50 Hz"],
      {"w": "biomap"},
      P("Which biosignal needs the widest amplifier bandwidth?", ["EMG", "EEG", "EOG", "GSR"], 0,
        ["", "EEG content is mostly below 100 Hz.", "EOG is near dc.", "GSR changes over seconds."],
        "Motor-unit potentials have fast edges: EMG content reaches kHz (needle recordings even higher).")),
], S(["EEG α 8–13 Hz, β 13–30, θ 4–8, δ 0.5–4", "S1: mitral & tricuspid close ; S2: aortic & pulmonary close", "Gain needed (dB) = 20 log(V_ADC / V_signal)"],
     [["ECG", "0.5–4 mV ; 0.01–250 Hz"], ["EEG", "5–300 µV ; dc–150 Hz"], ["EMG", "0.1–5 mV ; up to kHz"], ["EOG", "50–3500 µV ; dc–50 Hz"], ["ERG", "0–900 µV ; dc–50 Hz"]],
     ["EEG is the smallest; it needs the most gain.", "Alpha is strongest with eyes closed.", "S1 is near the QRS, S2 near the end of T."],
     [["§7", "Neurons and muscle produce these"], ["§3", "Bandwidth sets the sampling rate"]]), SRC)

mcq("6b-1", 1, "The EEG alpha rhythm lies in the band", ["8–13 Hz", "0.5–4 Hz", "4–8 Hz", "13–30 Hz"], 0,
    "It dominates with the eyes closed and relaxed.", "<b>8–13 Hz</b>, occipital, eyes closed.",
    why=["", "Delta.", "Theta.", "Beta."])
mcq("6b-2", 1, "Which biosignal has the highest frequency content?", ["EMG", "EEG", "ECG", "EOG"], 0,
    "Think of fast motor-unit action potentials.", "<b>EMG</b> reaches kHz.", why=["", "Mostly < 100 Hz.", "Up to ~150–250 Hz.", "Near dc."])
mcq("6b-3", 1, "The electro-oculogram (EOG) records", ["The corneo-retinal potential as the eye moves", "The retina's response to a flash", "Eye muscle EMG only", "Intra-ocular pressure"], 0,
    "The eye behaves like a dipole.", "The <b>corneo-retinal standing potential</b>, changing with gaze.",
    why=["", "That's the ERG.", "Not primarily.", "That's tonometry."])
mcq("6b-4", 1, "The electroretinogram (ERG) is", ["The retina's electrical response to a light stimulus", "The cornea's standing potential", "Optic-nerve conduction velocity", "Scalp EEG over the visual cortex"], 0,
    "'Retino-'.", "<b>Retinal response to light</b>.", why=["", "That's EOG.", "No.", "That's a VEP."])
mcq("6b-5", 2, "Galvanic skin response (electrodermal activity) mainly reflects", ["Sweat-gland activity changing skin conductance (sympathetic)", "Muscle tone", "Skin temperature", "Peripheral blood flow"], 0,
    "Which branch of the autonomic system drives sweat glands?", "<b>Sympathetically driven sweating</b> raises skin conductance.",
    why=["", "That's EMG.", "Thermometry.", "Plethysmography."])
msq("6b-6", 2, "About the phonocardiogram (PCG):", ["S1 is produced by closure of the mitral and tricuspid valves", "S2 is produced by closure of the aortic and pulmonary valves", "S1 coincides with the T wave", "Murmurs arise from turbulent blood flow"], [0, 1, 3],
    "S1 marks the start of ventricular systole. Where is that on the ECG?", "A, B, D. S1 follows the QRS, not the T wave. Answer: <b>A, B, D</b>.",
    why=["", "", "S1 is just after the QRS.", ""])
nat("6b-7", 2, "A 50 µV EEG must be amplified to 2.5 V at the ADC input. The required gain is ____ dB (to one decimal).", (93.9, 94.1),
    lambda: db(2.5 / 50e-6), "Gain = 2.5/50 µ = 50 000.", "20 log₁₀(50 000) = <b>94.0 dB</b>.")

# ---------------------------------------------------------------- 6c
plate("6c", 6, "Pressure, flow, cardiac output, respiration, temperature", "Measuring the circulation and the breath.", [
    F("Blood pressure", "The cuff oscillates most at mean pressure",
      "<p>In the <b>auscultatory</b> method the cuff is deflated slowly: Korotkoff sounds appear at systolic pressure and disappear (phase V) at diastolic. The <b>oscillometric</b> method used by automatic monitors records the small pressure pulses in the cuff: they peak at the <b>mean arterial pressure</b>; systolic and diastolic are estimated from the envelope with empirical ratios.</p>"
      "<p>Set the patient's pressures and watch the cuff deflate. Invasive pressure uses a catheter and transducer; its natural frequency and damping must be adequate to follow the waveform.</p>",
      ["MAP ≈ DBP + (SBP − DBP)/3", "Korotkoff: first sound = SBP ; disappearance = DBP"],
      {"w": "oscillo"},
      P("In oscillometry, the largest cuff oscillation occurs at…", ["Mean arterial pressure", "Systolic pressure", "Diastolic pressure", "Zero cuff pressure"], 0,
        ["", "Systolic is estimated, not read at the peak.", "Same: estimated from the envelope.", "Oscillations vanish when the cuff is slack."],
        "The artery wall is most compliant when the transmural pressure is near zero on average: at MAP.")),
    F("Flow, output, breath and heat", "Faraday, Fick, Doppler, and thermistors",
      "<p><b>Electromagnetic flowmeter</b>: blood is a moving conductor in a magnetic field; e = B·d·u. <b>Ultrasonic</b> Doppler and transit-time meters measure velocity. <b>Cardiac output</b>: Fick (oxygen balance), indicator dilution (Stewart–Hamilton), thermodilution (cold saline), impedance cardiography.</p>"
      "<p><b>Respiration</b>: spirometer (volumes), pneumotachometer (pressure drop across a known resistance ∝ flow), impedance pneumography. <b>Temperature</b>: thermistor (NTC, large non-linear), thermocouple (Seebeck, needs a reference junction), Pt RTD (linear), infrared tympanic.</p>",
      ["e = B d u", "Fick: CO = VO₂ / (CaO₂ − CvO₂)", "Stewart–Hamilton: CO = m / ∫c dt", "Doppler: f_D = 2 f₀ v cos θ / c"],
      None,
      P("Which temperature sensor needs a reference (cold) junction?", ["Thermocouple", "Thermistor", "Pt RTD", "IR thermometer"], 0,
        ["", "A resistance sensor; no junction.", "A resistance sensor.", "Measures radiation."],
        "A thermocouple's emf depends on the temperature difference between its two junctions.")),
], S(["MAP ≈ DBP + PP/3", "CO = VO₂/(CaO₂ − CvO₂)", "CO = m/∫c dt", "e = Bdu", "f_D = 2f₀v cos θ/c"],
     [["Normal CO", "≈ 5 L/min"], ["Resting VO₂", "≈ 250 mL/min"], ["a–v O₂ difference", "≈ 50 mL/L"]],
     ["Oscillometry measures MAP; SBP/DBP are derived.", "Indicator-dilution needs recirculation removed from the curve.", "Thermistors are non-linear; RTDs are linear."],
     [["§7", "Cardiac output and the circulation"], ["§8", "Doppler ultrasound"]]), SRC)

nat("6c-1", 1, "For a blood pressure of 120/80 mmHg, the estimated mean arterial pressure is ____ mmHg (to one decimal).", (93.2, 93.5),
    lambda: 80 + (120 - 80) / 3, "DBP + (SBP − DBP)/3.", "80 + 40/3 = <b>93.3 mmHg</b>.")
nat("6c-2", 2, "Oxygen uptake is 250 mL/min; arterial and mixed-venous O₂ contents are 200 and 150 mL/L. The cardiac output is ____ L/min.", (5, 5),
    lambda: 250 / (200 - 150), "Fick: CO = VO₂/(CaO₂ − CvO₂).", "250/50 = <b>5 L/min</b>.")
nat("6c-3", 2, "5 mg of dye is injected; the area under the first-pass concentration curve is 50 mg·s/L. The cardiac output is ____ L/min.", (6, 6),
    lambda: 5 / 50 * 60, "CO = m/∫c dt, then convert per-second to per-minute.", "5/50 = 0.1 L/s = <b>6 L/min</b>.")
mcq("6c-4", 1, "In the oscillometric method, the point of maximum cuff-pressure oscillation corresponds to", ["Mean arterial pressure", "Systolic pressure", "Diastolic pressure", "Pulse pressure"], 0,
    "The others are estimated from the envelope.", "<b>MAP</b>.", why=["", "Estimated from the envelope.", "Estimated.", "That's a difference, not a cuff pressure."])
nat("6c-5", 2, "An electromagnetic flowmeter (B = 0.03 T) is placed on a 4 mm vessel with mean velocity 0.5 m/s. The induced emf is ____ µV.", (60, 60),
    lambda: 0.03 * 0.004 * 0.5 * 1e6, "e = B·d·u.", "0.03 × 0.004 × 0.5 = 60 × 10⁻⁶ V = <b>60 µV</b>.")
mcq("6c-6", 1, "During cuff deflation, the first Korotkoff sound appears at", ["Systolic pressure", "Diastolic pressure", "Mean pressure", "Venous pressure"], 0,
    "When does blood first spurt under the cuff?", "<b>Systolic</b>.", why=["", "That's where sounds disappear.", "No.", "No."])
msq("6c-7", 2, "Which statements about temperature sensors are correct?", ["An NTC thermistor's resistance falls as temperature rises", "A thermocouple needs a reference junction", "A Pt RTD is more linear than a thermistor", "A thermocouple's output is a change in resistance"], [0, 1, 2],
    "What does the Seebeck effect produce?", "A, B, C. A thermocouple produces an emf. Answer: <b>A, B, C</b>.",
    why=["", "", "", "It produces a voltage."])
nat("6c-8", 2, "A 5 MHz Doppler probe insonates blood moving at 0.5 m/s at 60°. With c = 1540 m/s, the Doppler shift is ____ Hz (nearest whole number).", (1620, 1627),
    lambda: 2 * 5e6 * 0.5 * math.cos(math.radians(60)) / C_TISSUE, "f_D = 2f₀v cos θ/c.", "2 × 5×10⁶ × 0.5 × 0.5 / 1540 ≈ <b>1623 Hz</b>.")

# ---------------------------------------------------------------- 6d
plate("6d", 6, "Therapeutic and life-support devices", "Pacemaker, defibrillator, ventilator, oximeter, dialyser.", [
    F("Pacemakers and defibrillators", "A letter code and ½CV²",
      "<p>Pacemakers are described by the <b>NBG code</b>: chamber paced, chamber sensed, response to sensing, (rate modulation). VVI paces and senses the ventricle and is inhibited by a sensed beat; DDD paces and senses both chambers. Demand pacemakers stay quiet while the heart beats on its own.</p>"
      "<p>A <b>defibrillator</b> stores energy in a capacitor, E = ½CV², and discharges it through the chest. Biphasic waveforms work at lower energy (typically 120–200 J) than monophasic ones (360 J). <b>Cardioversion</b> is synchronised to the R wave, avoiding the vulnerable T wave.</p>",
      ["E = ½ C V²", "NBG: I paced · II sensed · III response (I, T, D) · IV rate modulation"],
      None,
      P("A VVI pacemaker…", ["Paces and senses the ventricle; a sensed beat inhibits pacing", "Paces both chambers", "Triggers on every atrial beat", "Paces at a fixed rate regardless"], 0,
        ["", "That's DDD.", "That's a triggered (T) mode.", "That's VOO (asynchronous)."],
        "V paced, V sensed, I = inhibited: it only fires if no intrinsic ventricular beat arrives in time.")),
    F("Ventilator, oximeter, dialyser", "Breath, oxygen and blood cleaning",
      "<p><b>Pulse oximetry</b> shines red (≈ 660 nm) and infrared (≈ 940 nm) light through tissue. Oxy- and deoxy-haemoglobin absorb these differently. The pulsatile (AC) part isolates arterial blood; the ratio R = (AC/DC)<sub>red</sub>/(AC/DC)<sub>IR</sub> maps to SpO₂ through an empirical calibration curve (roughly SpO₂ ≈ 110 − 25R).</p>"
      "<p><b>Ventilators</b> deliver volume- or pressure-controlled breaths with PEEP. <b>Haemodialysers</b> clean blood across a semipermeable membrane by diffusion, with counter-current dialysate, and remove water by ultrafiltration under transmembrane pressure.</p>",
      ["R = (AC_red/DC_red)/(AC_IR/DC_IR)", "SpO₂ ≈ 110 − 25R  (approximate calibration)", "minute ventilation = V_T × RR"],
      {"w": "spo2"},
      P("Why does a pulse oximeter use only the pulsatile (AC) part of the signal?", ["To isolate arterial blood from tissue and venous blood", "Because DC light is invisible", "To measure heart rate only", "To cancel 50 Hz"], 0,
        ["", "DC light is measured: it normalises the AC.", "Heart rate is a by-product.", "That's not the reason."],
        "Only arterial volume pulses with each beat; tissue, bone and venous blood give a steady (DC) absorption.")),
], S(["E = ½CV²", "R = (AC/DC)_red / (AC/DC)_IR", "SpO₂ ≈ 110 − 25R", "V_E = V_T × RR"],
     [["Oximeter wavelengths", "≈ 660 nm & 940 nm"], ["Biphasic defib", "≈ 120–200 J"], ["Monophasic defib", "360 J"], ["Normal SpO₂", "≈ 95–100%"]],
     ["Cardioversion is synchronised; defibrillation is not.", "SpO₂ uses a calibration curve, not Beer–Lambert alone.", "Dialysis membranes keep cells and proteins in the blood."],
     [["§7", "Oxygen transport and the kidney"], ["§2", "Capacitor energy"]]), SRC)

nat("6d-1", 1, "A defibrillator's 32 µF capacitor is charged to 5 kV. The stored energy is ____ J.", (400, 400),
    lambda: 0.5 * 32e-6 * 5000 ** 2, "E = ½CV².", "½ × 32×10⁻⁶ × 25×10⁶ = <b>400 J</b>.")
mcq("6d-2", 1, "A pacemaker coded VVI", ["Paces the ventricle, senses the ventricle, and is inhibited by sensed beats", "Paces both chambers", "Paces the atrium only", "Paces asynchronously"], 0,
    "Read the letters in order: paced, sensed, response.", "<b>V paced, V sensed, Inhibited</b>.",
    why=["", "That's DDD.", "That's AAI.", "That's VOO."])
mcq("6d-3", 1, "Cardioversion differs from defibrillation in that it is", ["Synchronised with the R wave", "Delivered at higher energy", "Applied internally only", "Always monophasic"], 0,
    "Why avoid the T wave?", "<b>Synchronised to the R wave</b>, to avoid shocking during the vulnerable period.",
    why=["", "Usually lower energy.", "External too.", "No."])
nat("6d-4", 2, "Using the approximate calibration SpO₂ = 110 − 25R, a ratio R = 0.6 gives SpO₂ = ____ %.", (95, 95),
    lambda: 110 - 25 * 0.6, "Plug in R.", "110 − 15 = <b>95%</b>.")
mcq("6d-5", 1, "A conventional pulse oximeter uses light near", ["660 nm and 940 nm", "450 nm and 550 nm", "1.3 µm and 10.6 µm", "405 nm only"], 0,
    "Red and near-infrared.", "<b>660 nm (red) and 940 nm (IR)</b>.", why=["", "Blue/green.", "Far IR.", "Single wavelength can't separate two haemoglobins."])
msq("6d-6", 2, "In haemodialysis:", ["Solutes move by diffusion down their concentration gradients", "Counter-current flow keeps the gradient high", "Ultrafiltration of water is driven by transmembrane pressure", "The membrane lets blood cells and proteins through"], [0, 1, 2],
    "What should never cross the membrane?", "A, B, C. Cells and proteins are retained. Answer: <b>A, B, C</b>.",
    why=["", "", "", "They must stay in the blood."])
nat("6d-7", 1, "A ventilator delivers a tidal volume of 500 mL at 12 breaths/min. The minute ventilation is ____ L/min.", (6, 6),
    lambda: 0.5 * 12, "V_E = V_T × RR.", "0.5 × 12 = <b>6 L/min</b>.")
mcq("6d-8", 2, "A DDD pacemaker", ["Paces and senses both chambers, with dual (triggered and inhibited) response", "Paces only the atrium", "Paces the ventricle at a fixed rate", "Senses but never paces"], 0,
    "D = dual.", "<b>Dual paced, dual sensed, dual response</b>.", why=["", "AAI.", "VOO.", "No."])

# ---------------------------------------------------------------- 6e
plate("6e", 6, "Sensors, LASER, isolation and safety", "From transducer principles to keeping the patient safe.", [
    F("Sensors and LASER", "Resistive, capacitive, inductive, piezo, Hall, electrochemical, optical",
      "<p><b>Strain gauge</b>: ΔR/R = GF·ε (metal GF ≈ 2). <b>Capacitive</b>: C = εA/d. <b>LVDT</b> (inductive): output amplitude ∝ displacement, phase gives direction. <b>Piezoelectric</b>: charge q = d·F; leaks away, so it measures only dynamic force (charge amplifier). <b>Hall</b>: V<sub>H</sub> = IB/(nqt). <b>Electrochemical</b>: pH glass electrode (Nernstian, ≈ 59.2 mV/pH at 25 °C), Clark electrode (pO₂, amperometric), Severinghaus (pCO₂). <b>Optical</b>: photodiodes, fibre optics.</p>"
      "<p><b>LASER</b> light is monochromatic, coherent and collimated. Therapy: CO₂ (10.6 µm, absorbed by water: cutting), Nd:YAG (1064 nm: deep coagulation), argon (488/514 nm: retinal photocoagulation), excimer (193 nm: corneal reshaping). Sensing: laser-Doppler flowmetry.</p>",
      ["GF = (ΔR/R)/ε", "C = ε₀ε_r A/d", "V_H = IB/(nqt)", "pH slope = 2.303RT/F ≈ 59.16 mV at 25 °C"],
      None,
      P("Why can't a piezoelectric sensor measure a constant force?", ["The generated charge leaks away", "It needs a magnetic field", "Its output is too large", "It only works in liquid"], 0,
        ["", "That's a Hall sensor.", "No.", "No."],
        "A static force produces a one-off charge that decays through the finite insulation and amplifier input resistance.")),
    F("Isolation and electrical safety", "Milliamps at the skin, microamps at the heart",
      "<p><b>Macroshock</b>: current through the body from skin contact. Typical 50/60 Hz thresholds (1–3 s, hand to hand): perception ≈ 0.5 mA, let-go ≈ 6–16 mA, ventricular fibrillation ≈ 75–400 mA, sustained myocardial contraction 1–6 A. <b>Microshock</b>: current delivered straight to the heart (catheter, pacing lead): tens of µA can fibrillate, so cardiac applied parts (type CF) are limited to 10 µA patient leakage in normal condition.</p>"
      "<p>Protection: isolation (optical, transformer, capacitive) of patient circuits, isolation amplifiers, equipotential grounding, ground-fault interrupters. Applied-part classes B, BF, CF (IEC 60601). Regulation: India's Medical Devices Rules 2017 classify devices A to D by risk (A lowest, D highest); the US FDA uses classes I–III.</p>",
      ["macroshock: perception 0.5 mA ; let-go 6–16 mA ; VF 75–400 mA", "microshock: CF leakage limit 10 µA", "isolation: optical, magnetic (transformer), capacitive"],
      {"w": "shock"},
      P("A patient with a central venous catheter is most at risk from…", ["Microshock currents of tens of µA", "Static electricity", "Currents below 1 µA", "Only currents above 100 mA"], 0,
        ["", "Not the main concern.", "Far below fibrillation risk.", "That's macroshock through the skin."],
        "A conductive path to the heart bypasses the skin and spreads current, so tiny leakage currents become dangerous.")),
], S(["GF = (ΔR/R)/ε", "C = εA/d", "V_H = IB/(nqt)", "pH: 59.16 mV/pH at 25 °C"],
     [["Let-go current", "≈ 6–16 mA"], ["VF (macroshock)", "≈ 75–400 mA"], ["CF leakage limit", "10 µA"], ["CO₂ laser", "10.6 µm"], ["Nd:YAG", "1064 nm"]],
     ["Piezo sensors are dynamic only.", "Microshock thresholds are ~1000× lower than macroshock.", "Type CF = cardiac floating, the strictest class."],
     [["§4", "Isolation amplifiers and opto-couplers"], ["§5", "Bridges for strain gauges"]]), SRC)

nat("6e-1", 2, "A 120 Ω strain gauge with GF = 2.1 experiences 1000 µε. Its resistance change is ____ Ω (to three decimals).", (0.251, 0.253),
    lambda: 120 * 2.1 * 1000e-6, "ΔR = R·GF·ε.", "120 × 2.1 × 10⁻³ = <b>0.252 Ω</b>.")
nat("6e-2", 2, "A glass pH electrode at 25 °C has an ideal Nernstian slope. Blood pH falls from 7.4 to 7.0. The electrode voltage changes by ____ mV (to two decimals).", (23.6, 23.7),
    lambda: math.log(10) * R_GAS * 298.15 / FARADAY * 0.4 * 1e3, "Slope = 2.303RT/F per pH unit.", "59.16 mV × 0.4 = <b>23.66 mV</b>.")
mcq("6e-3", 1, "A piezoelectric force sensor cannot measure static forces because", ["Its charge leaks away over time", "It needs ac excitation", "It is a resistive sensor", "It saturates at zero force"], 0,
    "What happens to a charge on a non-ideal capacitor?", "<b>The charge leaks</b> through finite resistances.", why=["", "It's self-generating.", "No.", "No."])
mcq("6e-4", 1, "The Clark electrode measures", ["Partial pressure of oxygen (amperometric)", "pH (potentiometric)", "pCO₂", "Glucose by optics"], 0,
    "It reduces O₂ at a polarised cathode.", "<b>pO₂</b>, amperometrically.", why=["", "Glass electrode.", "Severinghaus.", "No."])
mcq("6e-5", 1, "For 50/60 Hz current applied hand to hand, the 'let-go' threshold is of the order of", ["10 mA", "10 µA", "1 A", "100 mA"], 0,
    "Above it, you can't release the conductor.", "≈ 6–16 mA: order of <b>10 mA</b>.", why=["", "That's the microshock range.", "That's sustained contraction.", "That's VF range."])
mcq("6e-6", 1, "An applied part of type CF is", ["Suitable for direct cardiac application", "For external non-patient use only", "Earthed directly to the patient", "Used only for battery devices"], 0,
    "C = cardiac.", "<b>Cardiac floating</b>: strictest leakage limits (10 µA).", why=["", "No.", "Floating means isolated.", "No."])
msq("6e-7", 2, "About medical lasers:", ["Laser light is monochromatic and coherent", "The CO₂ laser (10.6 µm) is strongly absorbed by water", "Argon lasers are used for retinal photocoagulation", "Laser light is fundamentally incoherent"], [0, 1, 2],
    "What does coherence mean?", "A, B, C. Coherence is what makes it a laser. Answer: <b>A, B, C</b>.", why=["", "", "", "It is coherent."])
nat("6e-8", 2, "An air-gap parallel-plate capacitive sensor has A = 1 cm² and d = 0.1 mm. Its capacitance is ____ pF (to two decimals).", (8.84, 8.87),
    lambda: 8.8541878128e-12 * 1e-4 / 1e-4 * 1e12, "C = ε₀A/d.", "8.854×10⁻¹² × 10⁻⁴/10⁻⁴ = <b>8.85 pF</b>.")
mcq("6e-9", 2, "In a Hall sensor, the magnetic field is doubled and the plate thickness halved (same current and material). The Hall voltage becomes", ["4 times", "2 times", "the same", "half"], 0,
    "V_H = IB/(nqt).", "B × 2 and t ÷ 2 → V_H × <b>4</b>.", why=["", "Only one factor counted.", "No.", "No."],
    vals=[4, 2, 1, 0.5], calc=lambda: (2) / (0.5))
