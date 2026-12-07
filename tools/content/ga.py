import math
from qlib import mcq, msq, nat

# General Aptitude: original questions in the GATE style.
mcq("ga-1", 1, "Choose the word closest in meaning to <i>meticulous</i>.", ["Careful", "Careless", "Quick", "Generous"], 0,
    "Think of a surgeon's attention to detail.", "<b>Careful</b> (extremely attentive to detail).", why=["", "Opposite.", "Unrelated.", "Unrelated."])
mcq("ga-2", 1, "Neither the doctor nor the nurses ____ available on Sunday.", ["were", "was", "is", "has been"], 0,
    "With 'neither…nor', the verb agrees with the nearer subject.", "Nearer subject 'nurses' is plural → <b>were</b>.", why=["", "Agrees with 'doctor', the farther subject.", "Wrong tense and number.", "Singular."])
mcq("ga-3", 1, "Cardiologist : heart :: nephrologist : ____", ["Kidney", "Nerve", "Lung", "Skin"], 0,
    "Greek 'nephros'.", "<b>Kidney</b>.", why=["", "Neurologist.", "Pulmonologist.", "Dermatologist."])
nat("ga-4", 1, "One pump fills a tank in 6 hours and another in 3 hours. Working together, they fill it in ____ hours.", (2, 2),
    lambda: 1 / (1 / 6 + 1 / 3), "Add the rates.", "1/6 + 1/3 = 1/2 per hour → <b>2 h</b>.")
mcq("ga-5", 1, "Next in the series 2, 6, 12, 20, 30, ____", ["42", "40", "36", "44"], 0,
    "Differences 4, 6, 8, 10, …", "Next difference 12 → <b>42</b> (n(n + 1)).", why=["", "", "", ""], check=lambda: [n * (n + 1) for n in range(1, 7)] == [2, 6, 12, 20, 30, 42])
mcq("ga-6", 2, "A price rises by 20% and then falls by 20%. The net change is", ["4% decrease", "No change", "4% increase", "2% decrease"], 0,
    "Multiply the factors.", "1.2 × 0.8 = 0.96 → <b>4% decrease</b>.", why=["", "Percentages don't cancel.", "Sign error.", "No."], vals=[-4, 0, 4, -2], calc=lambda: (1.2 * 0.8 - 1) * 100)
nat("ga-7", 2, "Two fair dice are rolled. The probability that the sum is 7 is ____ (to three decimals).", (0.166, 0.167),
    lambda: sum(1 for a in range(1, 7) for b in range(1, 7) if a + b == 7) / 36, "Count the favourable pairs.", "6/36 = <b>0.167</b>.")
mcq("ga-8", 2, "<i>\"Hospitals that adopted electronic records reported fewer prescription errors. Therefore electronic records reduce prescription errors.\"</i> Which, if true, most weakens the argument?",
    ["The hospitals that adopted electronic records had also hired more pharmacists at the same time", "Electronic records are expensive", "Some doctors prefer paper", "Prescription errors are serious"], 0,
    "Look for another cause of the same effect.", "A simultaneous change (more pharmacists) offers an <b>alternative explanation</b>.", why=["", "Irrelevant to cause.", "Irrelevant.", "Irrelevant."])
nat("ga-9", 2, "A cube painted on all faces is cut into 27 equal smaller cubes. The number of small cubes with exactly two painted faces is ____.", (12, 12),
    lambda: sum(1 for x in range(3) for y in range(3) for z in range(3) if sum(c in (0, 2) for c in (x, y, z)) == 2), "They sit on the edges, not the corners.", "One per edge × 12 edges = <b>12</b>.")
mcq("ga-10", 2, "Statements: All monitors are devices. Some devices are portable. Which conclusion follows?", ["None of the given conclusions follows definitely", "Some monitors are portable", "All devices are monitors", "No monitor is portable"], 0,
    "Can the portable devices all be non-monitors?", "The portable devices may or may not include monitors: <b>no definite conclusion</b>.", why=["", "Possible, not certain.", "Converse of the first statement.", "Possible, not certain."])
nat("ga-11", 2, "A car travels to a town at 60 km/h and returns along the same road at 40 km/h. Its average speed for the round trip is ____ km/h.", (48, 48),
    lambda: 2 * 60 * 40 / (60 + 40), "Average speed = total distance / total time (harmonic mean).", "2 × 60 × 40/100 = <b>48 km/h</b>.")
mcq("ga-12", 1, "Choose the correct sentence.", ["The new drug had a marked effect on recovery.", "The new drug had a marked affect on recovery.", "The new drug effected recovery's markedly.", "The new drug affect was marked on recovery."], 0,
    "'Effect' is usually the noun.", "<b>effect</b> (noun) is correct here.", why=["", "'Affect' is usually a verb.", "Ungrammatical.", "Ungrammatical."])
mcq("ga-13", 2, "If A : B = 2 : 3 and B : C = 4 : 5, then A : B : C is", ["8 : 12 : 15", "2 : 3 : 5", "8 : 12 : 10", "4 : 6 : 5"], 0,
    "Make B the same in both ratios.", "B → 12: A = 8, C = 15 → <b>8 : 12 : 15</b>.", why=["", "B not matched.", "C wrong.", "B not matched."], check=lambda: 8 / 12 == 2 / 3 and 12 / 15 == 4 / 5)
nat("ga-14", 1, "₹10 000 is invested at 10% per annum compounded annually. After 2 years the amount is ₹____.", (12100, 12100),
    lambda: 10000 * 1.1 ** 2, "A = P(1 + r)ⁿ.", "10 000 × 1.21 = <b>₹12 100</b>.")
mcq("ga-15", 2, "The angle between the hour and minute hands of a clock at 3:30 is", ["75°", "90°", "60°", "105°"], 0,
    "The hour hand moves 0.5° per minute.", "Minute hand at 180°; hour hand at 90 + 15 = 105° → <b>75°</b>.", why=["", "Ignores the hour hand's motion.", "", ""],
    vals=[75, 90, 60, 105], calc=lambda: abs(30 * 6 - (3 * 30 + 30 * 0.5)))
mcq("ga-16", 1, "Choose the option that best completes: The results were ____ ; repeated trials gave the same values.", ["reproducible", "erratic", "ambiguous", "fabricated"], 0,
    "The second clause explains the first.", "Same values on repetition = <b>reproducible</b>.", why=["", "Opposite.", "Not implied.", "Not implied."])
