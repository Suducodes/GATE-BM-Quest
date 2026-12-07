import math
from qlib import plate, F, P, S, mcq, msq, nat, eig2, det3, integrate, rk4, phi

SRC = "Standard engineering mathematics (e.g. Kreyszig, Advanced Engineering Mathematics). Original questions."

# ---------------------------------------------------------------- 1a
plate("1a", 1, "Matrices, systems and eigenvalues", "Most vectors get turned. Eigenvectors only get stretched.", [
    F("What a matrix does", "A matrix is a machine that moves every vector",
      "<p>Feed any vector into a 2×2 matrix and it comes out turned <i>and</i> stretched. A few special directions only get stretched: those are the <b>eigenvectors</b>, and the stretch factor is the <b>eigenvalue</b>.</p>"
      "<p>Drag the entries. The unit circle becomes an ellipse; the eigen-directions are the lines that stay on themselves.</p>",
      ["A v = λ v", "det(A − λI) = 0", "λ₁ + λ₂ = trace A ,  λ₁ · λ₂ = det A"],
      {"w": "eigen"},
      P("For A = [[2, 1], [1, 2]], the eigenvalues add up to…", ["2", "3", "4", "5"], 2,
        ["That's the off-diagonal sum, not the trace.", "That's one eigenvalue (3); the other is 1.", "", "Trace is 2 + 2, not 2 + 2 + 1."],
        "The sum of eigenvalues is the trace: 2 + 2 = 4 (they are 3 and 1). No characteristic equation needed.")),
    F("Systems of equations", "Rank tells you how many solutions",
      "<p>For <b>A x = b</b> with n unknowns, compare the rank of A with the rank of the augmented matrix [A | b].</p>"
      "<p>Equal ranks mean the equations agree (consistent). If that rank is also n there is exactly one solution; if it is less than n, a whole family. The homogeneous system A x = 0 has a non-zero solution only when det A = 0.</p>",
      ["rank A ≠ rank [A|b]  →  no solution", "rank A = rank [A|b] = n  →  unique", "rank A = rank [A|b] < n  →  infinitely many"],
      None,
      P("3 equations, 3 unknowns. rank A = 2 but rank [A|b] = 3. How many solutions?", ["None", "Exactly one", "Infinitely many", "Exactly two"], 0,
        ["", "Unique needs both ranks equal to 3.", "Infinite needs the two ranks to be equal.", "A linear system never has exactly two solutions."],
        "Unequal ranks mean b is not reachable from the columns of A: the system is inconsistent.")),
], S(["det(A − λI) = 0", "Σλ = trace A ,  Πλ = det A", "eig(A⁻¹) = 1/λ ,  eig(Aᵏ) = λᵏ ,  eig(A + kI) = λ + k", "triangular A → eigenvalues on the diagonal"],
     [["Symmetric real A", "real λ, orthogonal eigenvectors"], ["Singular A", "λ = 0 is an eigenvalue"], ["Aᵀ", "same eigenvalues as A"]],
     ["Eigenvalues of A⁻¹ are 1/λ, not −λ.", "A zero determinant means a zero eigenvalue, which means A is not invertible.", "Consistency depends on rank A versus rank [A|b], not on det A alone (det only exists for square A)."],
     [["§3", "Eigenvalues of a state matrix are the system poles"], ["§1d", "Characteristic equations come back in differential equations"]]), SRC)

mcq("1a-1", 1, "The eigenvalues of the matrix [[4, 1], [2, 3]] are", ["2 and 5", "1 and 6", "3 and 4", "−2 and −5"], 0,
    "Use trace = 7 and determinant = 10.", "λ² − 7λ + 10 = 0 → (λ − 2)(λ − 5) = 0 → <b>λ = 2, 5</b>. Check: sum 7 = trace, product 10 = det.",
    why=["", "Sum is 7 but the product would be 6, not 10.", "These are the diagonal entries; that only works for triangular matrices.", "Signs flipped: the product is right but the sum must be +7."],
    check=lambda: sorted(round(x.real, 9) for x in eig2([[4, 1], [2, 3]])) == [2, 5])
nat("1a-2", 1, "The determinant of [[2, 0, 1], [1, 3, 2], [0, 1, 4]] is ____.", (21, 21), lambda: det3([[2, 0, 1], [1, 3, 2], [0, 1, 4]]),
    "Expand along the first row; the middle term is zero.", "2(3·4 − 2·1) − 0 + 1(1·1 − 3·0) = 2·10 + 1 = <b>21</b>.")
nat("1a-3", 2, "A 3×3 matrix A has eigenvalues 1, 2 and 4. The trace of A⁻¹ is ____ (to two decimals).", (1.74, 1.76), lambda: 1 + 1 / 2 + 1 / 4,
    "The eigenvalues of A⁻¹ are the reciprocals.", "trace A⁻¹ = 1/1 + 1/2 + 1/4 = <b>1.75</b>.")
mcq("1a-4", 2, "The system x + y + z = 6, x + 2y + 3z = 14, x + 4y + kz = μ fails to have a unique solution when k equals",
    ["7", "5", "3", "−7"], 0, "A unique solution needs det(A) ≠ 0. Compute det(A) as a function of k.",
    "det = 1(2k − 12) − 1(k − 3) + 1(4 − 2) = k − 7, so det = 0 when <b>k = 7</b>. Whether there are then no or infinitely many solutions depends on μ.",
    why=["", "det = −2 here, non-zero.", "det = −4 here.", "Sign slip; det(−7) = −14."],
    check=lambda: det3([[1, 1, 1], [1, 2, 3], [1, 4, 7]]) == 0 and all(det3([[1, 1, 1], [1, 2, 3], [1, 4, k]]) != 0 for k in (5, 3, -7)))
msq("1a-5", 2, "Which of the following are true for every real symmetric matrix?",
    ["All eigenvalues are real", "Eigenvectors of distinct eigenvalues are orthogonal", "It is always invertible", "It can be diagonalised by an orthogonal matrix"], [0, 1, 3],
    "Think of [[1, 0], [0, 0]]: symmetric, but is it invertible?", "A, B, D are the spectral theorem. C fails: [[1, 0], [0, 0]] is symmetric and singular. Answer: <b>A, B, D</b>.",
    why=["", "", "Symmetric matrices can have a zero eigenvalue.", ""])

# ---------------------------------------------------------------- 1b
plate("1b", 1, "Calculus, vector calculus and Fourier series", "Slopes, extremes, fluxes, and building a wave from sines.", [
    F("Mean value and extremes", "Somewhere the slope equals the average slope",
      "<p><b>Lagrange's mean value theorem:</b> if f is continuous on [a, b] and differentiable inside, some c in (a, b) has f′(c) equal to the chord slope. Rolle's theorem is the special case f(a) = f(b).</p>"
      "<p>For a maximum or minimum of f(x), set f′ = 0 and check f″ (and the end points on a closed interval). For f(x, y), use r = f<sub>xx</sub>, s = f<sub>xy</sub>, t = f<sub>yy</sub>.</p>",
      ["f′(c) = [f(b) − f(a)] / (b − a)", "f(x,y): rt − s² > 0 and r < 0 → maximum ; r > 0 → minimum", "rt − s² < 0 → saddle point"],
      None,
      P("f(x) = x² on [0, 2]. Where does Lagrange's c lie?", ["c = 1", "c = 0.5", "c = 2", "c = √2"], 0,
        ["", "f′(0.5) = 1, but the chord slope is 2.", "c must lie strictly inside (0, 2).", "That's where f = 2, not where f′ = 2."],
        "Chord slope = (4 − 0)/2 = 2 = f′(c) = 2c, so c = 1.")),
    F("Vector calculus", "Three theorems that swap an integral for an easier one",
      "<p><b>Gauss</b> trades a surface flux for a volume integral of divergence. <b>Stokes</b> trades a line integral for the flux of the curl. <b>Green</b> is Stokes in a plane.</p>",
      ["∯ F·dS = ∭ (∇·F) dV            (Gauss)", "∮ F·dr = ∬ (∇×F)·dS            (Stokes)", "∮ (P dx + Q dy) = ∬ (∂Q/∂x − ∂P/∂y) dA   (Green)", "∇·(∇×F) = 0 ,  ∇×(∇f) = 0"],
      None,
      P("F = x i + y j + z k. Its divergence is…", ["0", "1", "3", "x + y + z"], 2,
        ["That's its curl.", "Each component contributes 1; there are three.", "", "Divergence differentiates each component by its own variable."],
        "∇·F = ∂x/∂x + ∂y/∂y + ∂z/∂z = 3. So its flux out of any closed surface is 3 × the enclosed volume.")),
    F("Fourier series", "Any periodic wave is a sum of sines",
      "<p>A periodic signal can be written as a sum of harmonics. For the odd square wave of height ±1, only odd sine harmonics appear, with b<sub>n</sub> = 4/(nπ).</p>"
      "<p>Add terms with the slider. Near each jump the partial sum always overshoots by about 9% of the jump, however many terms you add: the <b>Gibbs phenomenon</b>.</p>",
      ["f(t) = a₀ + Σ [aₙ cos nω₀t + bₙ sin nω₀t]", "aₙ = (2/T) ∫ f cos nω₀t dt ,  bₙ = (2/T) ∫ f sin nω₀t dt", "odd f → only sines ;  even f → only cosines (+ a₀)", "half-wave symmetry → only odd harmonics"],
      {"w": "fourier"},
      P("Which harmonics does an odd square wave contain?", ["Only odd sine terms", "Only even sine terms", "Only cosine terms", "All sines and cosines"], 0,
        ["", "Half-wave symmetry kills the even harmonics.", "Cosines are even functions; an odd wave has none.", "Symmetry removes most of them."],
        "Odd → sines only; half-wave symmetric → odd harmonics only: b₁, b₃, b₅, …")),
], S(["f′(c) = [f(b) − f(a)]/(b − a)", "rt − s² > 0 , r < 0 → max", "Gauss: ∯F·dS = ∭∇·F dV", "Stokes: ∮F·dr = ∬(∇×F)·dS", "Square wave ±A: bₙ = 4A/(nπ), n odd"],
     [["Gibbs overshoot", "≈ 9% of the jump"], ["∇·(∇×F)", "0 always"], ["∇×(∇f)", "0 always"]],
     ["On a closed interval, compare the end-point values too.", "Divergence is a scalar, curl is a vector.", "Gibbs overshoot does not shrink with more terms; it narrows."],
     [["§3", "Fourier series → Fourier transform"], ["§2", "rms of a periodic wave from its harmonics"]]), SRC)

nat("1b-1", 1, "For f(x) = x² on [1, 3], the value of c given by Lagrange's mean value theorem is ____.", (2, 2),
    lambda: (3 ** 2 - 1 ** 2) / (3 - 1) / 2, "Set f′(c) equal to the chord slope.", "Chord slope = (9 − 1)/2 = 4 = 2c → <b>c = 2</b>.")
nat("1b-2", 2, "The maximum value of f(x) = x³ − 6x² + 9x + 1 on the closed interval [0, 4] is ____.", (5, 5),
    lambda: max(x ** 3 - 6 * x ** 2 + 9 * x + 1 for x in [i / 1000 for i in range(4001)]),
    "Critical points are x = 1 and x = 3. Don't forget the end points.", "f(0) = 1, f(1) = 5, f(3) = 1, f(4) = 5. Maximum = <b>5</b> (reached at x = 1 and x = 4).")
nat("1b-3", 2, "The outward flux of F = x i + y j + z k through the sphere x² + y² + z² = 4 is ____ (to two decimals).", (100.3, 100.8),
    lambda: 3 * 4 / 3 * math.pi * 2 ** 3, "Use Gauss: flux = ∭ ∇·F dV.", "∇·F = 3, volume = (4/3)π(2)³ = 32π/3, so flux = 32π ≈ <b>100.53</b>.")
mcq("1b-4", 1, "For any twice-differentiable vector field F, ∇·(∇×F) equals", ["0", "∇²F", "|F|", "∇(∇·F)"], 0,
    "This is one of the two 'always zero' identities.", "The divergence of a curl is identically <b>0</b>.",
    why=["", "That's the vector Laplacian, a different operator.", "Not an identity of this kind.", "That appears in ∇×(∇×F) = ∇(∇·F) − ∇²F."])
nat("1b-5", 1, "A square wave of amplitude ±1 (odd, period 2π) has Fourier coefficient b₁ = ____ (to two decimals).", (1.26, 1.28),
    lambda: 2 / (2 * math.pi) * integrate(lambda t: (1 if t < math.pi else -1) * math.sin(t), 0, 2 * math.pi, 20000),
    "bₙ = 4/(nπ) for odd n.", "b₁ = 4/π ≈ <b>1.27</b>.")
nat("1b-6", 2, "The value of ∫₀¹ ∫₀² x y² dy dx is ____ (to two decimals).", (1.32, 1.35),
    lambda: integrate(lambda x: integrate(lambda y: x * y * y, 0, 2, 200), 0, 1, 200),
    "The integrand separates: (∫x dx)(∫y² dy).", "(1/2)·(8/3) = 4/3 ≈ <b>1.33</b>.")

# ---------------------------------------------------------------- 1c
plate("1c", 1, "Differential equations", "The characteristic equation decides how a system moves.", [
    F("First and second order", "Roots of the characteristic equation set the shape",
      "<p>A first-order linear ODE y′ + P y = Q is solved with the integrating factor e<sup>∫P dx</sup>.</p>"
      "<p>For a y″ + b y′ + c y = 0, try y = e<sup>mx</sup>: the roots of a m² + b m + c = 0 decide everything. Real and distinct → two exponentials; repeated → (C₁ + C₂x)e<sup>mx</sup>; complex α ± jβ → e<sup>αx</sup>(C₁ cos βx + C₂ sin βx).</p>"
      "<p>Written as a damped system, x″ + 2ζω<sub>n</sub>x′ + ω<sub>n</sub>²x = ω<sub>n</sub>²u, the damping ratio ζ moves the roots. Drag ζ and watch the roots and the response together.</p>",
      ["y′ + P y = Q :  y·e^{∫P} = ∫ Q e^{∫P} dx + C", "a m² + b m + c = 0", "ζ < 1 under-, ζ = 1 critically, ζ > 1 over-damped"],
      {"w": "step2"},
      P("y″ + 2y′ + y = 0 has characteristic roots…", ["−1, −1 (repeated)", "−1 ± j", "1, −1", "−2, 0"], 0,
        ["", "Complex roots would need b² < 4ac; here b² = 4ac.", "The product would be −1, but c = +1.", "The product of roots is c/a = 1, not 0."],
        "(m + 1)² = 0 → m = −1 twice, so y = (C₁ + C₂x)e<sup>−x</sup>: critically damped.")),
    F("Euler–Cauchy and PDEs", "Power solutions and separated variables",
      "<p><b>Cauchy–Euler:</b> x²y″ + a x y′ + b y = 0. Try y = x<sup>m</sup>: m(m − 1) + a m + b = 0.</p>"
      "<p><b>Separation of variables</b> for the heat equation u<sub>t</sub> = α u<sub>xx</sub> on 0 < x < L with u = 0 at both ends gives modes sin(nπx/L)·e<sup>−α(nπ/L)²t</sup>. Higher modes die out faster.</p>",
      ["Cauchy–Euler: m² + (a − 1)m + b = 0", "Heat eq.: uₙ = sin(nπx/L) e^{−α(nπ/L)² t}", "Wave eq. u_tt = c² u_xx : modes oscillate, don't decay"],
      None,
      P("In the heat-equation solution, mode n = 3 decays how much faster than mode n = 1?", ["9×", "3×", "Same rate", "27×"], 0,
        ["", "The exponent has n², not n.", "Higher modes decay faster.", "That would be n³."],
        "The decay rate is α(nπ/L)², so mode 3 decays 3² = 9 times faster.")),
], S(["IF = e^{∫P dx}", "repeated root m: (C₁ + C₂x)e^{mx}", "complex α ± jβ: e^{αx}(C₁cos βx + C₂ sin βx)", "x²y″ + axy′ + by = 0 → y = x^m"],
     [["ζ = b / (2√(ac))", "for a y″ + b y′ + c y = 0"], ["ω_n", "√(c/a)"]],
     ["Repeated roots need the extra factor x.", "Cauchy–Euler uses x^m, not e^{mx}.", "Initial conditions are applied to the full solution, after adding the particular part."],
     [["§2", "RLC transients are exactly these equations"], ["§3", "Laplace turns them into algebra"]]), SRC)

mcq("1c-1", 1, "The general solution of y″ + 4y = 0 is", ["C₁ cos 2x + C₂ sin 2x", "C₁e^{2x} + C₂e^{−2x}", "(C₁ + C₂x)e^{2x}", "C₁ cos 4x + C₂ sin 4x"], 0,
    "m² + 4 = 0. Are the roots real or imaginary?", "m = ±2j → <b>C₁ cos 2x + C₂ sin 2x</b>.",
    why=["", "That solves y″ − 4y = 0.", "That's for a repeated root at 2.", "ω = √4 = 2, not 4."],
    check=lambda: all(abs(-4 * math.cos(2 * x) + 4 * math.cos(2 * x)) < 1e-12 for x in (0.3, 1.1)))
nat("1c-2", 2, "If y′ + 2y = 0 and y(0) = 3, then y(1) = ____ (to three decimals).", (0.400, 0.410),
    lambda: rk4(lambda t, y: [-2 * y[0]], [3.0], 0, 1)[0], "Separate variables: y = y(0)e^{−2x}.", "y = 3e^{−2x} → y(1) = 3e^{−2} ≈ <b>0.406</b>.")
nat("1c-3", 2, "y″ − 3y′ + 2y = 0 with y(0) = 0, y′(0) = 1. Then y(1) = ____ (to two decimals).", (4.66, 4.68),
    lambda: rk4(lambda t, y: [y[1], 3 * y[1] - 2 * y[0]], [0.0, 1.0], 0, 1)[0],
    "Roots 1 and 2. Write y = Ae^x + Be^{2x} and use both conditions.", "A + B = 0, A + 2B = 1 → B = 1, A = −1. y(1) = e² − e ≈ <b>4.67</b>.")
mcq("1c-4", 1, "The general solution of x²y″ − 2xy′ + 2y = 0 (x > 0) is", ["C₁x + C₂x²", "C₁x + C₂x⁻²", "C₁e^x + C₂e^{2x}", "(C₁ + C₂ ln x)x"], 0,
    "Substitute y = x^m.", "m(m − 1) − 2m + 2 = m² − 3m + 2 = 0 → m = 1, 2 → <b>y = C₁x + C₂x²</b>.",
    why=["", "Sign error in the auxiliary equation.", "That's for constant coefficients.", "That form needs a repeated root."],
    check=lambda: all(abs(m * (m - 1) - 2 * m + 2) < 1e-12 for m in (1, 2)))
mcq("1c-5", 2, "For y″ + 4y′ + 16y = 0, the damping ratio and nature of the response are",
    ["ζ = 0.5, underdamped", "ζ = 0.25, underdamped", "ζ = 1, critically damped", "ζ = 2, overdamped"], 0,
    "Match with y″ + 2ζω_n y′ + ω_n² y = 0.", "ω_n = 4, 2ζω_n = 4 → <b>ζ = 0.5, underdamped</b>.",
    why=["", "That uses ω_n = 8.", "Critical damping needs b² = 4ac: 16 ≠ 64.", "Would need a larger coefficient on y′."],
    vals=[0.5, 0.25, 1, 2], calc=lambda: 4 / (2 * math.sqrt(16)))
msq("1c-6", 2, "For u_t = α u_xx on 0 < x < L with u(0, t) = u(L, t) = 0, separation of variables gives",
    ["Spatial modes sin(nπx/L)", "Time factors e^{−α(nπ/L)²t}", "Solutions that grow exponentially in time", "Higher modes decaying faster than lower ones"], [0, 1, 3],
    "Write u = X(x)T(t); what equation does X satisfy with these boundary conditions?",
    "X″ + λX = 0 with X(0) = X(L) = 0 gives sin(nπx/L); T′ = −αλT gives decay with rate α(nπ/L)². Answer: <b>A, B, D</b>.",
    why=["", "", "Heat spreads and decays; nothing grows.", ""])

# ---------------------------------------------------------------- 1d
plate("1d", 1, "Complex variables", "Analytic functions, contour integrals and residues.", [
    F("Analytic functions and residues", "A contour integral only sees the poles inside it",
      "<p>f = u + iv is <b>analytic</b> where it satisfies the Cauchy–Riemann equations. Inside a closed contour where f is analytic, ∮ f dz = 0 (Cauchy). If there are poles inside, each contributes 2πi times its <b>residue</b>.</p>"
      "<p>Grow the circle |z| = r around f(z) = 1/[(z − 1)(z + 2)]. The integral jumps only when the contour swallows a pole.</p>",
      ["Cauchy–Riemann: u_x = v_y ,  u_y = −v_x", "Cauchy: f(a) = (1/2πi) ∮ f(z)/(z − a) dz", "∮ f dz = 2πi Σ Res (poles inside)", "simple pole: Res = lim (z − a) f(z)"],
      {"w": "contour"},
      P("For f = 1/[(z − 1)(z + 2)], ∮ over |z| = 3 equals…", ["0", "2πi/3", "−2πi/3", "4πi/3"], 0,
        ["", "That's for 1 < r < 2, when only z = 1 is inside.", "Only z = −2 inside is impossible for a circle centred at 0 that misses z = 1.", "Residues are +1/3 and −1/3; they don't add up to 2/3."],
        "Both poles are inside; residues +1/3 (at 1) and −1/3 (at −2) cancel, so the integral is 0.")),
    F("Series", "Taylor inside the disc, Laurent around a singularity",
      "<p>A Taylor series works where f is analytic. Around an isolated singularity use a <b>Laurent series</b>, which allows negative powers; the coefficient of 1/(z − a) is the residue.</p>",
      ["f(z) = Σ aₙ (z − a)ⁿ ,  n from −∞ to ∞", "Res f(a) = a₋₁", "pole of order m: Res = [1/(m−1)!] lim d^{m−1}/dz^{m−1} [(z−a)^m f]"],
      None,
      P("e^{1/z} near z = 0 has…", ["An essential singularity", "A simple pole", "A removable singularity", "A pole of order 2"], 0,
        ["", "Its Laurent series has infinitely many negative powers, not one.", "It blows up along the positive real axis.", "Infinitely many negative powers, not two."],
        "e^{1/z} = 1 + 1/z + 1/(2!z²) + … : infinitely many negative powers → essential. Its residue is the 1/z coefficient, 1.")),
], S(["u_x = v_y , u_y = −v_x", "∮ f dz = 2πi ΣRes", "Res (simple pole a) = lim (z − a)f(z)", "Res = coefficient a₋₁ of the Laurent series"],
     [["Analytic everywhere", "eᶻ, sin z, polynomials"], ["Nowhere analytic", "z̄, |z|², Re z"]],
     ["Poles on the contour are not 'inside'.", "Residue at a double pole needs the derivative formula.", "z̄ fails Cauchy–Riemann everywhere."],
     [["§3", "Inverse Laplace and Z-transforms use residues"]]), SRC)

nat("1d-1", 2, "∮ over |z| = 2 of e^z/(z − 1) dz = k·πi. The value of k is ____ (to two decimals).", (5.43, 5.44),
    lambda: 2 * math.e, "Cauchy's integral formula with f(z) = e^z, a = 1.", "∮ = 2πi·e¹ → k = 2e ≈ <b>5.44</b>.")
mcq("1d-2", 1, "Which function is analytic everywhere in the complex plane?", ["e^z", "z̄", "|z|²", "Re(z)"], 0,
    "Test the Cauchy–Riemann equations.", "<b>e^z</b> satisfies Cauchy–Riemann everywhere; the others fail them (|z|² only at z = 0).",
    why=["", "u = x, v = −y: u_x = 1 ≠ v_y = −1.", "Satisfies CR only at the origin, so it is analytic nowhere.", "v = 0, so u_x = 1 ≠ v_y = 0."])
nat("1d-3", 2, "The residue of f(z) = z/[(z − 1)(z − 3)] at z = 3 is ____.", (1.5, 1.5), lambda: 3 / (3 - 1),
    "Simple pole: Res = lim (z − 3) f(z).", "Res = 3/(3 − 1) = <b>1.5</b>.")
mcq("1d-4", 2, "In 0 < |z| < 1, the Laurent series of 1/[z(z − 1)] is", ["−1/z − 1 − z − z² − …", "1/z + 1 + z + z² + …", "1/z − 1 + z − z² + …", "−1/z + 1 − z + z² − …"], 0,
    "Write 1/(z − 1) = −1/(1 − z) and expand the geometric series.", "1/[z(z − 1)] = −(1/z)(1 + z + z² + …) = <b>−1/z − 1 − z − …</b>.",
    why=["", "Missing the minus sign from 1/(z − 1) = −1/(1 − z).", "That's a 1/(1 + z) expansion.", "Mixed signs come from 1/(1 + z)."],
    check=lambda: abs(sum(-(0.3 ** n) for n in range(-1, 60)) - 1 / (0.3 * (0.3 - 1))) < 1e-9)
nat("1d-5", 1, "f = u + iv is analytic with u = x² − y² and v(0, 0) = 0. Then v(1, 2) = ____.", (4, 4), lambda: 2 * 1 * 2,
    "Cauchy–Riemann gives v_y = u_x = 2x and v_x = −u_y = 2y.", "v = 2xy (+ constant 0), so v(1, 2) = <b>4</b>. (f = z².)")

# ---------------------------------------------------------------- 1e
plate("1e", 1, "Probability and statistics", "Distributions, tests, power and regression.", [
    F("Distributions", "Three distributions carry most of the exam",
      "<p><b>Binomial</b>: n independent trials, success probability p. <b>Poisson</b>: rare events at average rate λ (binomial with n large, p small, np = λ). <b>Normal</b>: the bell curve; standardise with z = (x − μ)/σ.</p>"
      "<p>Move the limits and read the shaded probability.</p>",
      ["Binomial: P(k) = C(n,k) pᵏ(1−p)ⁿ⁻ᵏ ,  mean np ,  var np(1−p)", "Poisson: P(k) = e^{−λ} λᵏ/k! ,  mean = var = λ", "Normal: z = (x − μ)/σ ;  P(|z| < 1.96) = 0.95", "Bayes: P(A|B) = P(B|A)P(A) / P(B)"],
      {"w": "normal"},
      P("For a normal distribution, roughly what fraction lies within ±2σ of the mean?", ["95%", "68%", "99.7%", "50%"], 0,
        ["", "That's ±1σ.", "That's ±3σ.", "That's one side of the mean."],
        "68–95–99.7: about 95% (more exactly 95.45%) lies within ±2σ.")),
    F("Tests, power and sample size", "How sure, and how many subjects?",
      "<p>A test compares a statistic with what chance alone would give. <b>α</b> (type I error) is the chance of a false alarm; <b>β</b> (type II error) the chance of missing a real effect; <b>power = 1 − β</b>.</p>"
      "<p>To detect a mean difference δ with known σ, the sample size grows with the square of (z<sub>1−α/2</sub> + z<sub>1−β</sub>)σ/δ. Halving δ quadruples n.</p>"
      "<p><b>Regression</b>: the least-squares slope is b = Σ(x − x̄)(y − ȳ)/Σ(x − x̄)². The correlation r lies between −1 and 1.</p>",
      ["n = [ (z_{1−α/2} + z_{1−β}) σ / δ ]²  (one-sample z-test)", "z_{0.975} = 1.96 ,  z_{0.80} = 0.8416", "b = Sxy / Sxx ,  a = ȳ − b x̄", "r = Sxy / √(Sxx Syy)"],
      None,
      P("You halve the smallest difference δ you want to detect. The required sample size becomes…", ["4× larger", "2× larger", "½", "Unchanged"], 0,
        ["", "n depends on 1/δ², not 1/δ.", "Smaller effects need more subjects, not fewer.", "δ is in the formula."],
        "n ∝ 1/δ², so halving δ multiplies n by 4.")),
], S(["Binomial: np, np(1−p)", "Poisson: λ, λ", "z = (x − μ)/σ", "power = 1 − β", "n = [(z_{α/2}+z_β)σ/δ]²", "b = Sxy/Sxx"],
     [["P(|z| < 1)", "0.6827"], ["P(|z| < 2)", "0.9545"], ["P(|z| < 3)", "0.9973"], ["z for 95% two-sided", "1.96"]],
     ["Population SD divides by n; sample SD by n − 1.", "Power is 1 − β, not 1 − α.", "Always round a sample size up.", "r = 0 means no linear relation, not no relation."],
     [["§5", "Random error, standard deviation and standard error"]]), SRC)

nat("1e-1", 1, "A fair coin is tossed 10 times. P(exactly 5 heads) = ____ (to three decimals).", (0.245, 0.247), lambda: math.comb(10, 5) / 2 ** 10,
    "Binomial with n = 10, p = 0.5.", "C(10,5)/2¹⁰ = 252/1024 ≈ <b>0.246</b>.")
nat("1e-2", 2, "Arrivals at a clinic follow a Poisson distribution with mean 2 per hour. P(at most one arrival in an hour) = ____ (to three decimals).", (0.403, 0.409),
    lambda: math.exp(-2) * (1 + 2), "Add P(0) and P(1).", "e^{−2}(1 + 2) = 3e^{−2} ≈ <b>0.406</b>.")
nat("1e-3", 2, "Systolic pressure in a population is N(120, 15²) mmHg. The probability that a randomly chosen person exceeds 150 mmHg is ____ (to three decimals).", (0.022, 0.024),
    lambda: 1 - phi((150 - 120) / 15), "Standardise: z = (150 − 120)/15.", "z = 2 → P = 1 − Φ(2) ≈ <b>0.023</b>.")
mcq("1e-4", 1, "For the data 2, 4, 4, 4, 5, 5, 7, 9, the population standard deviation is", ["2", "2.14", "4", "1.5"], 0,
    "Mean first; then average the squared deviations over n.", "Mean = 5; Σ(x − 5)² = 32; σ = √(32/8) = <b>2</b>.",
    why=["", "That divides by n − 1: the sample SD.", "That is the variance.", "Not from these data."], vals=[2, 2.14, 4, 1.5],
    calc=lambda: math.sqrt(sum((x - 5) ** 2 for x in [2, 4, 4, 4, 5, 5, 7, 9]) / 8))
nat("1e-5", 2, "A one-sample z-test (σ = 10) must detect a mean shift of 5 with α = 0.05 (two-sided) and 80% power. Using z₀.₉₇₅ = 1.96 and z₀.₈₀ = 0.8416, the minimum sample size is ____.", (32, 32),
    lambda: math.ceil(((1.96 + 0.8416) * 10 / 5) ** 2), "n = [(z_{α/2} + z_β)σ/δ]², then round up.", "[(2.8016)(2)]² = 31.4 → round up → <b>32</b>.")
mcq("1e-6", 1, "The power of a statistical test is", ["1 − β", "α", "1 − α", "β"], 0,
    "β is the probability of missing a true effect.", "Power = P(reject H₀ | H₀ false) = <b>1 − β</b>.",
    why=["", "α is the type I error rate.", "That's the confidence level.", "That's the type II error rate itself."])
mcq("1e-7", 2, "A disease has prevalence 1%. A test has sensitivity 90% and specificity 95%. Given a positive result, the probability of disease is about",
    ["0.154", "0.90", "0.50", "0.05"], 0, "Bayes: true positives divided by all positives.",
    "P(D|+) = (0.9 × 0.01)/(0.9 × 0.01 + 0.05 × 0.99) = 0.009/0.0585 ≈ <b>0.154</b>.",
    why=["", "That's the sensitivity, P(+|D), not P(D|+).", "Ignores the low prevalence.", "That's the false-positive rate."],
    vals=[0.154, 0.90, 0.50, 0.05], calc=lambda: 0.9 * 0.01 / (0.9 * 0.01 + 0.05 * 0.99))
nat("1e-8", 2, "Least-squares line for (1, 2), (2, 4), (3, 5), (4, 4), (5, 5): the slope is ____.", (0.6, 0.6),
    lambda: (lambda xs, ys: sum((x - 3) * (y - 4) for x, y in zip(xs, ys)) / sum((x - 3) ** 2 for x in xs))([1, 2, 3, 4, 5], [2, 4, 5, 4, 5]),
    "x̄ = 3, ȳ = 4. Compute Sxy and Sxx.", "Sxy = 6, Sxx = 10 → b = <b>0.6</b>.")
mcq("1e-9", 1, "A correlation coefficient r = −1 means", ["A perfect negative linear relationship", "No relationship", "A weak negative relationship", "A perfect non-linear relationship"], 0,
    "|r| measures how close the points are to a straight line.", "|r| = 1 means all points lie on a line; the sign gives the direction: <b>perfect negative linear</b>.",
    why=["", "That is r = 0 (and even then only 'no linear relation').", "|r| = 1 is the strongest possible.", "r only measures linear association."])

# ---------------------------------------------------------------- 1f
plate("1f", 1, "Numerical methods", "When there is no closed form: iterate, approximate, step.", [
    F("Roots by iteration", "Follow the tangent down to the axis",
      "<p><b>Newton–Raphson</b> replaces the curve by its tangent and jumps to where the tangent crosses zero. Near a simple root, the number of correct digits roughly doubles each step (quadratic convergence). Bisection is slower but always converges.</p>"
      "<p>Drag the starting point and step through the iterations.</p>",
      ["x_{n+1} = x_n − f(x_n) / f′(x_n)", "Newton: order 2 ;  secant: ≈ 1.618 ;  bisection: linear", "Matrix inversion: Gauss–Jordan on [A | I] → [I | A⁻¹]"],
      {"w": "newton"},
      P("Newton–Raphson fails badly when…", ["f′(x) is near zero at an iterate", "f(x) is near zero", "The root is negative", "f is a polynomial"], 0,
        ["", "That means you are close to the root: good.", "The sign of the root doesn't matter.", "Polynomials are the usual case."],
        "Dividing by a tiny f′ throws the next guess far away. Start closer, or switch to bisection.")),
    F("Integration and ODE steps", "Areas from slices; trajectories from steps",
      "<p><b>Trapezoidal</b> joins points with straight lines (error ∝ h²). <b>Simpson's 1/3</b> fits parabolas through pairs of strips (error ∝ h⁴), needs an even number of strips, and is exact for cubics.</p>"
      "<p>For y′ = f(x, y), <b>Euler</b> steps along the slope at the start of the step (error ∝ h); <b>RK4</b> averages four slopes (error ∝ h⁴).</p>",
      ["Trapezoid: (h/2)[y₀ + 2(y₁ + … + y_{n−1}) + yₙ]", "Simpson ⅓: (h/3)[y₀ + 4(odd) + 2(even) + yₙ]", "Euler: y_{n+1} = yₙ + h f(xₙ, yₙ)"],
      None,
      P("Simpson's ⅓ rule on ∫₀² x³ dx with just 2 strips gives…", ["Exactly 4", "About 4.5", "About 3.5", "Exactly 2"], 0,
        ["", "Simpson is exact for cubics, no error at all.", "Same: exact for cubics.", "That's half the true value."],
        "Simpson's rule integrates cubics exactly: (1/3)[0 + 4·1 + 8] = 4 = 2⁴/4.")),
], S(["Newton: x − f/f′", "Trapezoid error O(h²) ; Simpson O(h⁴)", "Simpson needs even n, exact for degree ≤ 3", "Euler error O(h) ; RK4 O(h⁴)"],
     [["Newton order", "2"], ["Secant order", "≈ 1.618"], ["Bisection", "halves the bracket each step"]],
     ["Simpson ⅓ needs an even number of strips.", "Newton needs f′ ≠ 0 near the root.", "Euler uses the slope at the start of the step, not the middle."],
     [["§3", "Discrete-time systems are difference equations, solved step by step"]]), SRC)

nat("1f-1", 2, "Newton–Raphson on x² − 2 = 0 starting at x₀ = 1. The value of x₂ is ____ (to four decimals).", (1.4160, 1.4170),
    lambda: (lambda x1: x1 - (x1 * x1 - 2) / (2 * x1))(1 - (1 - 2) / 2), "x₁ = 1.5 first.", "x₁ = 1 − (−1)/2 = 1.5; x₂ = 1.5 − 0.25/3 = <b>1.4167</b>.")
nat("1f-2", 2, "The trapezoidal rule with h = 0.5 gives ∫₀¹ x² dx ≈ ____ (to three decimals).", (0.374, 0.376),
    lambda: 0.5 / 2 * (0 + 2 * 0.25 + 1), "Points x = 0, 0.5, 1.", "(0.5/2)[0 + 2(0.25) + 1] = <b>0.375</b> (true value 1/3).")
mcq("1f-3", 1, "Simpson's ⅓ rule integrates exactly all polynomials of degree up to", ["3", "2", "1", "4"], 0,
    "It is built on parabolas, but the error term involves the fourth derivative.", "The error ∝ f⁽⁴⁾, which vanishes for cubics: degree <b>3</b>.",
    why=["", "It fits parabolas, but symmetric cancellation makes cubics exact too.", "That's the trapezoidal rule.", "f⁽⁴⁾ ≠ 0 for quartics."],
    check=lambda: abs((1 / 3) * (0 + 4 * 1 + 8) - 4) < 1e-12)
nat("1f-4", 1, "Euler's method for y′ = y, y(0) = 1 with h = 0.1. The estimate of y(0.2) is ____ (to three decimals).", (1.209, 1.211),
    lambda: (1 * 1.1) * 1.1, "Each step multiplies y by (1 + h).", "y₁ = 1.1, y₂ = 1.21 → <b>1.210</b> (exact e^{0.2} = 1.221).")
mcq("1f-5", 1, "The order of convergence of Newton–Raphson for a simple root is", ["2", "1", "1.618", "3"], 0,
    "The error roughly squares each step.", "Quadratic: e_{n+1} ∝ e_n², order <b>2</b>.",
    why=["", "That's bisection / fixed-point iteration.", "That's the secant method.", "That's Halley's method."])
nat("1f-6", 2, "Simpson's ⅓ rule with two strips gives ∫₀² x³ dx = ____.", (4, 4),
    lambda: (1 / 3) * (0 + 4 * 1 ** 3 + 2 ** 3), "h = 1, points 0, 1, 2.", "(1/3)[0 + 4(1) + 8] = <b>4</b>, exact.")
