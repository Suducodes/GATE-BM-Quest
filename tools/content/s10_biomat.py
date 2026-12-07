import math
from qlib import plate, F, P, S, mcq, msq, nat

SRC = "Standard biomaterials texts (e.g. Ratner et al., Biomaterials Science; Park & Lakes, Biomaterials). Property values are typical approximate ranges. Original questions."

# ---------------------------------------------------------------- 10a
plate("10a", 10, "Biomaterial classes and implants", "Metals, ceramics, polymers, carbons, composites.", [
    F("Five classes", "Choose by modulus, strength, corrosion and host response",
      "<p><b>Metals</b> (316L stainless steel, CoCrMo, titanium and Ti-6Al-4V): strong and tough, used for load-bearing implants; titanium forms a protective TiO₂ passive layer. <b>Ceramics</b>: alumina and zirconia (bioinert, hard, wear-resistant), hydroxyapatite and 45S5 bioactive glass (<b>bioactive</b>: bond to bone), tricalcium phosphate (<b>resorbable</b>); brittle. <b>Polymers</b>: UHMWPE (acetabular liners), PMMA (bone cement), PEEK, silicone, hydrogels, and degradable PLA/PGA/PLGA (sutures, scaffolds). <b>Carbon</b>: pyrolytic carbon (mechanical heart valves), carbon nanotubes, graphene. <b>Composites</b>: fibre-reinforced polymers, HA–polymer.</p>"
      "<p>An implant far stiffer than bone carries the load itself, and the bone it 'shields' resorbs: <b>stress shielding</b>. Compare moduli on a log scale.</p>",
      ["modulus mismatch = E_implant / E_bone", "rule of mixtures (iso-strain): E_c = V_f E_f + (1 − V_f) E_m"],
      {"w": "modulus"},
      P("Which implant material is most likely to cause stress shielding in a femur?", ["CoCrMo alloy (E ≈ 220 GPa)", "PEEK (E ≈ 4 GPa)", "UHMWPE (E ≈ 1 GPa)", "Cancellous-bone graft"], 0,
        ["", "Closer to bone; less shielding.", "Far too compliant to shield.", "Matches bone."],
        "The stiffer the implant relative to cortical bone (~18 GPa), the more load it steals.")),
    F("How the body answers", "Biocompatible, bioactive, biodegradable",
      "<p><b>Biocompatibility</b> is the ability to perform with an appropriate host response in a specific application; it isn't a material property alone. Sequence after implantation: protein adsorption → acute then chronic inflammation → foreign-body giant cells → fibrous encapsulation (for bioinert materials). <b>Bioactive</b> materials form a direct bond with tissue (HA, bioactive glass). <b>Biodegradable</b> polymers break down: PLGA by hydrolysis (bulk erosion), polyanhydrides by surface erosion. Biological evaluation follows ISO 10993.</p>",
      ["bioinert → fibrous capsule ;  bioactive → direct bonding ;  resorbable → replaced by tissue"],
      None,
      P("Hydroxyapatite is classed as…", ["Bioactive", "Bioinert", "Resorbable polymer", "Metallic"], 0,
        ["", "Alumina is the classic bioinert ceramic.", "It's a ceramic.", "No."],
        "HA is chemically similar to bone mineral and bonds directly to bone.")),
], S(["E_c = V_f E_f + V_m E_m", "mismatch = E_implant/E_bone", "PLGA: hydrolysis, bulk erosion"],
     [["Cortical bone", "≈ 15–20 GPa"], ["Ti-6Al-4V", "≈ 110 GPa"], ["316L stainless", "≈ 190–200 GPa"], ["CoCrMo", "≈ 210–240 GPa"], ["Alumina", "≈ 380 GPa"], ["PMMA / UHMWPE", "≈ 2–3 / 0.5–1 GPa"]],
     ["Biocompatibility depends on the application.", "Alumina is bioinert; HA is bioactive; TCP is resorbable.", "Titanium is less stiff than steel, not more."],
     [["§9", "Bone mechanics"], ["§10b", "Characterising the surface"]]), SRC)

mcq("10a-1", 1, "Hydroxyapatite is an example of a", ["Bioactive ceramic", "Bioinert ceramic", "Biodegradable polymer", "Metal alloy"], 0,
    "It bonds directly to bone.", "<b>Bioactive ceramic</b>.", why=["", "Alumina/zirconia.", "No.", "No."])
mcq("10a-2", 1, "Stress shielding around an implant is caused by", ["An implant much stiffer than the surrounding bone", "An implant much softer than bone", "Corrosion products", "Infection"], 0,
    "Who carries the load?", "<b>Modulus mismatch</b>: the stiff implant carries the load and the bone resorbs.", why=["", "Soft implants don't shield.", "No.", "No."])
mcq("10a-3", 1, "Polymethyl methacrylate (PMMA) is widely used as", ["Bone cement", "Acetabular liner", "Heart-valve leaflets", "Absorbable suture"], 0,
    "It grouts implants into bone.", "<b>Bone cement</b>.", why=["", "UHMWPE.", "Pyrolytic carbon (mechanical) or tissue.", "PGA/PLGA."])
mcq("10a-4", 1, "UHMWPE is mainly used in joint replacements as", ["The bearing (acetabular cup / tibial insert)", "The femoral stem", "The bone cement", "A coating"], 0,
    "Low friction and wear against metal or ceramic.", "<b>The bearing surface</b>.", why=["", "Metal.", "PMMA.", "HA or Ti plasma spray."])
msq("10a-5", 2, "Which are correct?", ["PLGA degrades by hydrolysis", "Titanium forms a passive oxide layer", "Alumina is bioresorbable", "PGA sutures are absorbable"], [0, 1, 3],
    "Which ceramic is the classic bioinert one?", "A, B, D. Alumina is bioinert. Answer: <b>A, B, D</b>.", why=["", "", "It is bioinert.", ""])
nat("10a-6", 2, "Ti-6Al-4V has E = 110 GPa and cortical bone 18 GPa. The modulus mismatch ratio is ____ (to two decimals).", (6.10, 6.12),
    lambda: 110 / 18, "Ratio of moduli.", "110/18 = <b>6.11</b>.")
nat("10a-7", 2, "A unidirectional composite has 60% fibres (E = 230 GPa) in a matrix of E = 3.5 GPa. Its longitudinal modulus (rule of mixtures) is ____ GPa (to one decimal).", (139.3, 139.5),
    lambda: 0.6 * 230 + 0.4 * 3.5, "E_c = V_f E_f + V_m E_m.", "138 + 1.4 = <b>139.4 GPa</b>.")
mcq("10a-8", 1, "Pyrolytic carbon is best known for its use in", ["Mechanical heart valves", "Bone cement", "Contact lenses", "Absorbable sutures"], 0,
    "Thromboresistant and wear-resistant.", "<b>Mechanical heart valves</b>.", why=["", "PMMA.", "Hydrogels/silicone.", "PGA."])

# ---------------------------------------------------------------- 10b
plate("10b", 10, "Characterisation: AFM, electron microscopy, FTIR", "Topography, structure, chemistry.", [
    F("Seeing surfaces and bonds", "Three instruments, three questions",
      "<p><b>AFM</b>: a sharp tip on a cantilever scans the surface; a laser reflected off the cantilever onto a split photodiode measures its deflection; F = k·z. Contact, tapping (intermittent, gentler on soft samples) and non-contact modes. Works in air or liquid, no vacuum, gives nanoscale topography and mechanical properties.</p>"
      "<p><b>SEM</b>: a focused beam scans the surface; secondary electrons give topography, backscattered electrons give atomic-number (composition) contrast; EDS gives elements. Needs vacuum; non-conductive samples are sputter-coated (e.g. gold). <b>TEM</b>: electrons pass through an ultrathin section (< ~100 nm): internal structure at higher resolution.</p>"
      "<p><b>FTIR</b>: infrared absorption by molecular vibrations, measured with a Michelson interferometer and Fourier transform; peaks identify functional groups (wavenumber in cm⁻¹ = 10⁴/λ in µm). Explore the spectra.</p>",
      ["AFM: F = k·z", "wavenumber (cm⁻¹) = 10 000 / λ (µm)", "C=O ≈ 1700–1750 ;  O–H/N–H ≈ 3200–3500 ;  amide I ≈ 1650 ;  PO₄³⁻ ≈ 1030–1100 cm⁻¹"],
      {"w": "ftir"},
      P("A strong band near 1750 cm⁻¹ in a PLGA scaffold comes from…", ["Ester C=O stretching", "O–H stretching", "Phosphate", "C–H bending"], 0,
        ["", "That's 3200–3500 cm⁻¹.", "That's HA, ≈ 1030–1100 cm⁻¹.", "Around 1450 cm⁻¹."],
        "PLGA is a polyester; its carbonyl stretch sits near 1750 cm⁻¹.")),
], S(["F = k z", "ν̃ = 10⁴/λ(µm)", "SE → topography ; BSE → Z contrast"],
     [["AFM environment", "air or liquid"], ["SEM/TEM", "vacuum"], ["TEM sample", "< ~100 nm thick"], ["FTIR range", "≈ 4000–400 cm⁻¹"]],
     ["FTIR measures vibrations (IR), not electronic transitions (UV-vis).", "Tapping mode reduces lateral forces.", "Non-conductive SEM samples charge unless coated."],
     [["§10a", "What the surface is made of"], ["§3", "FTIR is a Fourier transform of an interferogram"]]), SRC)

nat("10b-1", 2, "An AFM cantilever (k = 0.1 N/m) deflects by 20 nm. The tip force is ____ nN.", (2, 2),
    lambda: 0.1 * 20e-9 * 1e9, "F = k z.", "0.1 × 20 × 10⁻⁹ = 2 × 10⁻⁹ N = <b>2 nN</b>.")
mcq("10b-2", 1, "A non-conductive polymer scaffold is imaged in a conventional SEM. It is usually", ["Sputter-coated with a thin conductive layer such as gold", "Imaged in liquid", "Sectioned below 100 nm", "Stained with a fluorophore"], 0,
    "What causes charging?", "<b>Sputter-coated</b> (Au, Au/Pd, C).", why=["", "That's AFM (or environmental SEM).", "That's TEM.", "That's fluorescence microscopy."])
mcq("10b-3", 1, "Transmission electron microscopy requires samples that are", ["Ultrathin (below about 100 nm)", "Several mm thick", "Conductive bulk", "Liquid"], 0,
    "Electrons must pass through.", "<b>Ultrathin</b>.", why=["", "No.", "No.", "No."])
mcq("10b-4", 1, "An FTIR band near 1750 cm⁻¹ indicates", ["C=O (ester carbonyl)", "O–H", "C≡N", "P–O"], 0,
    "Carbonyls sit around 1700–1750 cm⁻¹.", "<b>C=O</b>.", why=["", "≈ 3200–3500.", "≈ 2250.", "≈ 1030–1100."])
nat("10b-5", 2, "An absorption band at 1700 cm⁻¹ corresponds to a wavelength of ____ µm (to two decimals).", (5.87, 5.89),
    lambda: 1e4 / 1700, "λ(µm) = 10 000/ν̃.", "10 000/1700 = <b>5.88 µm</b>.")
msq("10b-6", 2, "Which are correct?", ["AFM can image samples in liquid", "Backscattered electrons give compositional (Z) contrast", "FTIR measures electronic transitions in the UV", "Conventional SEM needs a vacuum"], [0, 1, 3],
    "IR or UV?", "A, B, D. FTIR measures vibrational (infrared) absorption. Answer: <b>A, B, D</b>.", why=["", "", "It measures IR vibrations.", ""])
mcq("10b-7", 1, "Tapping mode in AFM is preferred for soft biological samples because it", ["Reduces lateral (shear) forces on the sample", "Needs no cantilever", "Works only in vacuum", "Gives elemental composition"], 0,
    "Contact mode drags the tip.", "<b>Less lateral force</b>, less damage.", why=["", "No.", "No.", "That's EDS."])

# ---------------------------------------------------------------- 10c
plate("10c", 10, "Tissue engineering, artificial organs, organoids, organ-on-chip", "Cells, scaffolds, signals, and systems on a chip.", [
    F("Scaffolds and how to make them", "The triad, and five ways to build the frame",
      "<p>Tissue engineering combines <b>cells</b>, a <b>scaffold</b> and <b>signals</b> (growth factors, mechanical and electrical cues). A good scaffold is biocompatible, has interconnected porosity (for cells, nutrients and vessels), degrades at a rate matched to new tissue formation, and has suitable mechanics.</p>"
      "<p>Compare the fabrication routes. <b>Electrospinning</b>: a high voltage (kV) draws a polymer jet from a Taylor cone into nano- to micro-fibres that mimic extracellular matrix; a rotating collector aligns them. <b>3D printing</b> (FDM, SLA, SLS) gives designed architecture. <b>Bioprinting</b> (extrusion, inkjet, laser-assisted) deposits cell-laden bioinks such as alginate or GelMA; shear stress limits cell viability. Classic routes: solvent casting with particulate leaching, freeze-drying, gas foaming.</p>",
      ["porosity = 1 − ρ_apparent / ρ_material", "triad: cells + scaffold + signals"],
      {"w": "scaffold"},
      P("Which method directly deposits living cells?", ["Bioprinting", "Electrospinning (standard)", "Solvent casting / particulate leaching", "Gas foaming"], 0,
        ["", "Usually acellular; solvents and fields harm cells.", "Uses solvents; acellular.", "Acellular."],
        "Bioprinting extrudes or jets bioinks that already contain cells.")),
    F("Organs: artificial, mini and on-chip", "Replace, model, or test",
      "<p><b>Artificial organs</b> replace function: haemodialyser (kidney), heart–lung machine with an oxygenator, ventricular assist devices and total artificial hearts, closed-loop artificial pancreas, cochlear implants. <b>Organoids</b> are 3D structures that self-organise from stem cells (pluripotent or adult) and reproduce features of an organ: models of development, disease and drug response. <b>Organ-on-chip</b> devices culture cells in perfused microfluidic channels (often PDMS), adding flow and mechanical cues such as the cyclic stretch of a lung-on-chip, to test drugs and reduce animal use.</p>",
      ["organoid: stem cells → self-organised 3D mini-organ", "organ-on-chip: microfluidics + cells + flow/mechanics"],
      None,
      P("Organoids are typically derived from…", ["Stem cells that self-organise in 3D", "Synthetic polymers only", "Single differentiated cell lines in 2D", "Decellularised whole organs"], 0,
        ["", "No cells, no organoid.", "2D monolayers don't self-organise into organ-like structures.", "That's a different approach (scaffold)."],
        "Pluripotent or adult stem cells in a 3D matrix self-organise into organ-like structures.")),
], S(["porosity = 1 − ρ_app/ρ_mat", "cells + scaffold + signals", "electrospinning: kV field → fibres"],
     [["Electrospun fibres", "nano- to micro-scale"], ["Common chip material", "PDMS"], ["Heart–lung machine", "oxygenator + pump"]],
     ["Electrospinning needs a high-voltage field.", "Scaffold degradation should match tissue growth.", "Organoids self-organise; organ-on-chip is engineered."],
     [["§6", "Dialysers and ventilators"], ["§10a", "Degradable polymers"]]), SRC)

mcq("10c-1", 1, "The tissue-engineering triad is", ["Cells, scaffold, signals", "Cells, drugs, implants", "Scaffold, sterilisation, surgery", "Cells, blood, oxygen"], 0,
    "Three ingredients.", "<b>Cells, scaffold, signals</b>.", why=["", "", "", ""])
mcq("10c-2", 1, "Electrospinning produces", ["Nano- to micro-scale fibres drawn by a high-voltage field", "Bulk porous foams by gas expansion", "Cell-laden hydrogel lattices", "Ceramic powders"], 0,
    "A jet from a Taylor cone.", "<b>Fibres drawn electrically</b>.", why=["", "Gas foaming.", "Bioprinting.", "No."])
mcq("10c-3", 1, "Organoids are", ["3D self-organised structures grown from stem cells", "Synthetic polymer organs", "2D cell monolayers", "Microfluidic chips"], 0,
    "'-oid' = organ-like.", "<b>Stem-cell-derived, self-organised 3D</b>.", why=["", "", "", "That's organ-on-chip."])
mcq("10c-4", 1, "A material commonly used to make organ-on-chip devices is", ["PDMS", "Stainless steel", "Alumina", "PMMA bone cement"], 0,
    "Transparent, gas-permeable, mouldable.", "<b>PDMS</b> (polydimethylsiloxane).", why=["", "", "", "PMMA plastic is sometimes used, but not bone cement."])
msq("10c-5", 2, "Which are correct?", ["A scaffold should have interconnected porosity", "Scaffold degradation should ideally match tissue formation", "Bioprinting deposits cell-laden bioinks", "Electrospinning requires no electric field"], [0, 1, 2],
    "Where does the 'electro' come from?", "A, B, C. Electrospinning needs a high-voltage field. Answer: <b>A, B, C</b>.", why=["", "", "", "It needs a kV field."])
nat("10c-6", 2, "A scaffold has an apparent density of 0.3 g/cm³; the solid polymer's density is 1.25 g/cm³. Its porosity is ____ %.", (76, 76),
    lambda: (1 - 0.3 / 1.25) * 100, "Porosity = 1 − ρ_app/ρ_mat.", "1 − 0.24 = <b>76%</b>.")
mcq("10c-7", 1, "In a heart–lung machine, gas exchange is performed by the", ["Oxygenator", "Roller pump", "Heat exchanger", "Arterial filter"], 0,
    "It replaces the lungs.", "<b>Oxygenator</b>.", why=["", "Replaces the heart.", "Temperature.", "Emboli."])
nat("10c-8", 2, "An electrospinning set-up applies 15 kV across a 15 cm tip-to-collector gap. The nominal field is ____ kV/cm.", (1, 1),
    lambda: 15 / 15, "E = V/d.", "15/15 = <b>1 kV/cm</b>.")
