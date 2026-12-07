"""Authoring helpers for GATE BM Quest content.

Every numerical (NAT) question MUST carry a `calc` function that recomputes the
answer from first principles; build.py checks it lands inside the accepted range.
MCQ/MSQ questions whose key can be computed carry `check` (returns True) or
`vals` (numeric value of each option, with `calc`). Purely conceptual keys are
marked by having neither, and are reported as such.
"""
import math

PLATES, QS = [], []


def plate(id, sec, title, sub, frames, sheet, src):
    PLATES.append(dict(id=id, sec=sec, title=title, sub=sub, frames=frames, sheet=sheet, src=src))


def F(t, h, p, eq=None, viz=None, predict=None):
    return dict(t=t, h=h, p=p, eq=eq or [], viz=viz, predict=predict)


def P(q, o, a, why, ex):
    return dict(q=q, o=o, a=a, why=why, ex=ex)


def S(eq, vals, traps, links=()):
    return dict(eq=eq, vals=vals, traps=traps, links=list(links))


def _add(id, type, marks, q, **kw):
    QS.append(dict(id=id, type=type, marks=marks, q=q, **kw))


def mcq(id, marks, q, o, a, hint, sol, why=None, check=None, vals=None, calc=None):
    _add(id, "MCQ", marks, q, o=o, a=a, hint=hint, sol=sol, why=why, check=check, vals=vals, calc=calc)


def msq(id, marks, q, o, a, hint, sol, why=None, check=None):
    _add(id, "MSQ", marks, q, o=o, a=a, hint=hint, sol=sol, why=why, check=check)


def nat(id, marks, q, rng, calc, hint, sol):
    _add(id, "NAT", marks, q, rng=list(rng), calc=calc, hint=hint, sol=sol)


# ---- small numeric toolkit used by calc / check functions (pure Python, no numpy) ----
def eig2(m):
    (a, b), (c, d) = m
    tr, det = a + d, a * d - b * c
    disc = tr * tr - 4 * det
    r = math.sqrt(disc) if disc >= 0 else complex(0, math.sqrt(-disc))
    return [(tr + r) / 2, (tr - r) / 2]


def det3(m):
    (a, b, c), (d, e, f), (g, h, i) = m
    return a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g)


def integrate(f, a, b, n=20000):
    """Composite Simpson, n even."""
    h = (b - a) / n
    s = f(a) + f(b)
    for k in range(1, n):
        s += (4 if k % 2 else 2) * f(a + k * h)
    return s * h / 3


def rk4(f, y0, t0, t1, n=4000):
    """Integrate vector ODE y' = f(t, y) from t0 to t1."""
    h = (t1 - t0) / n
    y, t = list(y0), t0
    for _ in range(n):
        k1 = f(t, y)
        k2 = f(t + h / 2, [yi + h / 2 * ki for yi, ki in zip(y, k1)])
        k3 = f(t + h / 2, [yi + h / 2 * ki for yi, ki in zip(y, k2)])
        k4 = f(t + h, [yi + h * ki for yi, ki in zip(y, k3)])
        y = [yi + h / 6 * (a + 2 * b + 2 * c + d) for yi, a, b, c, d in zip(y, k1, k2, k3, k4)]
        t += h
    return y


def phi(z):
    return 0.5 * (1 + math.erf(z / math.sqrt(2)))


def conv(x, h):
    y = [0] * (len(x) + len(h) - 1)
    for i, xi in enumerate(x):
        for j, hj in enumerate(h):
            y[i + j] += xi * hj
    return y


def truth(f, n):
    import itertools
    return [f(*bits) for bits in itertools.product([0, 1], repeat=n)]


def db(x):
    return 20 * math.log10(x)


R_GAS, FARADAY = 8.314462618, 96485.33212
GAMMA_BAR_H = 42.577  # MHz/T for 1H
C_TISSUE = 1540.0      # m/s, soft tissue
G = 9.81
