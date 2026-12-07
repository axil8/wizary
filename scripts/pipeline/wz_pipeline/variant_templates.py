"""Templates for our own practice questions (variants.py). No AI: each template draws numbers, computes every
step with SymPy and writes the steps, the marks, a key per marked step, three hints and the common errors.
The pipeline's CAS check then proves every step and the final answer before anything is used.

A template is a function (rng) -> item. Numbers are drawn from short lists chosen so that answers stay
clean, as on a real paper. Every item is our own SAMPLE question (never a past paper, never a year).
"""
from __future__ import annotations

import random
from dataclasses import dataclass, field
from typing import Any, Callable

import sympy as sp

x, y = sp.symbols("x y")
L = sp.latex


def s(e: Any) -> str:
    """SymPy syntax the pipeline parser reads (i for the imaginary unit)."""
    return str(sp.sympify(e)).replace("I", "i")


def step(text_md: str, marks: int, checks: list[dict], key: str, accept: str) -> dict:
    return {"text_md": text_md, "marks": marks, "checks": checks, "key": key, "accept": accept}


def par(n: int) -> str:
    """A number as written after a minus sign: (-3) in brackets, 3 bare."""
    return f"({n})" if n < 0 else f"{n}"


def cx(re_: Any, im_: Any) -> str:
    """A complex number as a student writes it: 3 - 2i, -1 + i, 4i."""
    re_, im_ = int(re_), int(im_)
    if im_ == 0:
        return f"{re_}"
    mag = "" if abs(im_) == 1 else f"{abs(im_)}"
    if re_ == 0:
        return f"{'-' if im_ < 0 else ''}{mag}i"
    return f"{re_} {'-' if im_ < 0 else '+'} {mag}i"


def signed(n: int) -> str:
    """'+ 3' or '- 3' for writing a term after another."""
    return f"+ {n}" if n >= 0 else f"- {-n}"


@dataclass
class Item:
    text_md: str
    answer_kind: str
    steps: list[dict]
    final: dict
    hints: list[str]
    common_errors: list[dict]
    cas_task: dict | None = None
    extra: dict = field(default_factory=dict)

    @property
    def marks(self) -> int:
        return sum(st["marks"] for st in self.steps)


@dataclass
class Template:
    id: str
    chapter: int
    topic: str
    difficulty: int
    make: Callable[[random.Random], Item]
    parent: str | None = None  # the bank question it is a variant of (grade-9 samples)


# ---------------------------------------------------------------- grade 9 (variants of the 22 samples)

def g9_roots(r: random.Random) -> Item:
    k = r.choice([2, 3, 5])
    a, b, c = r.sample([2, 3, 4, 5], 3)
    m = r.choice([2, 3])
    total = a + m * b - c
    terms = [(a * a * k, a), (b * b * k, b), (c * c * k, c)]
    expr = f"sqrt({terms[0][0]})+{m}*sqrt({terms[1][0]})-sqrt({terms[2][0]})"
    return Item(
        text_md=f"بسّط المقدار الآتي: $\\sqrt{{{terms[0][0]}}} + {m}\\sqrt{{{terms[1][0]}}} - \\sqrt{{{terms[2][0]}}}$",
        answer_kind="value",
        cas_task={"type": "simplify", "expr": expr},
        steps=[
            step(f"$\\sqrt{{{terms[0][0]}}} = \\sqrt{{{a*a} \\times {k}}} = {a}\\sqrt{{{k}}}$", 1,
                 [{"type": "chain", "exprs": [f"sqrt({terms[0][0]})", f"sqrt({a*a})*sqrt({k})", f"{a}*sqrt({k})"]}],
                 f"{a}*sqrt({k})", f"يُمنح على كتابة $\\sqrt{{{terms[0][0]}}}={a}\\sqrt{{{k}}}$."),
            step(f"${m}\\sqrt{{{terms[1][0]}}} = {m}\\sqrt{{{b*b} \\times {k}}} = {m*b}\\sqrt{{{k}}}$", 1,
                 [{"type": "chain", "exprs": [f"{m}*sqrt({terms[1][0]})", f"{m}*{b}*sqrt({k})", f"{m*b}*sqrt({k})"]}],
                 f"{m*b}*sqrt({k})", f"يُمنح على تبسيط ${m}\\sqrt{{{terms[1][0]}}}$ إلى ${m*b}\\sqrt{{{k}}}$."),
            step(f"$\\sqrt{{{terms[2][0]}}} = \\sqrt{{{c*c} \\times {k}}} = {c}\\sqrt{{{k}}}$", 1,
                 [{"type": "equal", "lhs": f"sqrt({terms[2][0]})", "rhs": f"{c}*sqrt({k})"}],
                 f"{c}*sqrt({k})", f"يُمنح على كتابة $\\sqrt{{{terms[2][0]}}}={c}\\sqrt{{{k}}}$."),
            step(f"المقدار $= {a}\\sqrt{{{k}}} + {m*b}\\sqrt{{{k}}} - {c}\\sqrt{{{k}}} = {L(total*sp.sqrt(k))}$", 1,
                 [{"type": "chain", "exprs": [expr, f"{a}*sqrt({k})+{m*b}*sqrt({k})-{c}*sqrt({k})", f"{total}*sqrt({k})"]}],
                 f"{total}*sqrt({k})", f"يُمنح على الناتج النهائي ${L(total*sp.sqrt(k))}$."),
        ],
        final={"kind": "value", "value": f"{total}*sqrt({k})"},
        hints=[
            "اكتب كل عدد تحت الجذر كحاصل ضرب مربع كامل في عدد آخر.",
            f"كل الأعداد هنا فيها العامل {k} مضروباً في مربع كامل.",
            f"بعد إخراج المربعات الكاملة تحصل على حدود كلها بـ $\\sqrt{{{k}}}$؛ اجمع معاملاتها.",
        ],
        common_errors=[
            {"step": 4, "error": "جمع ما تحت الجذور مباشرة في جذر واحد", "why": "الجذر لا يتوزع على الجمع، ولا تُجمع إلا الجذور المتشابهة."},
            {"step": 2, "error": f"كتابة ${m}\\sqrt{{{terms[1][0]}}} = {m}\\times {b*b}\\sqrt{{{k}}}$", "why": f"الخارج من الجذر هو جذر {b*b} أي {b}، وليس {b*b} نفسها."},
        ],
    )


def g9_linear_ineq(r: random.Random) -> Item:
    while True:
        p, rr = r.sample([2, 3, 4, 5, 6, 7], 2)
        if p < rr:
            break
    bound = r.choice([-5, -4, -3, -2, 2, 3, 4])
    q = r.choice([1, 2, 3, 5, 6, 7, 8])
    sconst = (p - rr) * bound - q  # p x - q < rr x + sconst  ⇔  (p-rr) x < sconst + q
    lhs, rhs = f"{p}*x - {q}", f"{rr}*x + ({sconst})"
    sol = f"Interval.open({bound}, oo)"
    d = p - rr
    return Item(
        text_md=f"حل المتباينة الآتية في $\\mathbb{{R}}$: ${p}x - {q} < {rr}x {signed(sconst)}$",
        answer_kind="interval",
        cas_task={"type": "inequality", "ineq": f"{lhs} < {rhs}", "var": "x"},
        steps=[
            step(f"ننقل الحدود: ${p}x - {rr}x < {sconst} + {q}$", 1,
                 [{"type": "inequality", "ineq": f"{p}*x - {rr}*x < {sconst} + {q}", "var": "x", "solution": sol}],
                 f"{d}*x < {sconst + q}", "يُمنح على نقل الحدود بإشاراتها الصحيحة."),
            step(f"${d}x < {sconst + q}$", 1,
                 [{"type": "inequality", "ineq": f"{d}*x < {sconst + q}", "var": "x", "solution": sol}],
                 f"{d}*x < {sconst + q}", "يُمنح على التبسيط."),
            step(f"نقسم على ${d}$ فتنقلب المتباينة: $x > {bound}$", 1,
                 [{"type": "inequality", "ineq": f"x > {bound}", "var": "x", "solution": sol}],
                 f"x > {bound}", "يُمنح على قلب إشارة المتباينة عند القسمة على عدد سالب."),
            step(f"مجموعة الحل $= \\{{x : x > {bound}\\}} = ({bound}, \\infty)$", 1,
                 [{"type": "inequality", "ineq": f"{lhs} < {rhs}", "var": "x", "solution": sol}],
                 f"x > {bound}", "يُمنح على كتابة مجموعة الحل."),
        ],
        final={"kind": "interval", "value": sol},
        hints=[
            "اجمع حدود $x$ في طرف والأعداد في الطرف الآخر.",
            "بعد النقل يصير عندك $x$ مضروباً في عدد؛ انتبه لإشارة هذا العدد.",
            f"معامل $x$ هو ${d}$، وهو سالب: عند القسمة عليه تنقلب المتباينة.",
        ],
        common_errors=[
            {"step": 3, "error": f"كتابة $x < {bound}$", "why": "القسمة على عدد سالب تقلب اتجاه المتباينة، ونسيانها يضيّع درجة الخطوة والجواب."},
            {"step": 1, "error": "نقل حد دون تغيير إشارته", "why": "الحد ينتقل إلى الطرف الآخر بعكس إشارته."},
        ],
    )


def g9_factor_squares(r: random.Random) -> Item:
    k = r.choice([2, 3, 5])
    m = r.choice([2, 3, 4, 5])
    expr = f"{k}*x**2 - {k*m*m}"
    return Item(
        text_md=f"حلّل المقدار الآتي تحليلاً تاماً: ${k}x^2 - {k*m*m}$",
        answer_kind="value",
        cas_task={"type": "factor", "expr": expr},
        steps=[
            step(f"نخرج العامل المشترك: ${k}x^2 - {k*m*m} = {k}(x^2 - {m*m})$", 2,
                 [{"type": "equal", "lhs": expr, "rhs": f"{k}*(x**2 - {m*m})"}],
                 f"{k}*(x**2 - {m*m})", f"يُمنح على إخراج العامل المشترك {k}."),
            step(f"فرق بين مربعين: $= {k}(x - {m})(x + {m})$", 2,
                 [{"type": "chain", "exprs": [f"{k}*(x**2 - {m*m})", f"{k}*(x - {m})*(x + {m})"]}],
                 f"{k}*(x - {m})*(x + {m})", "يُمنح على تحليل الفرق بين مربعين."),
        ],
        final={"kind": "value", "value": f"{k}*(x - {m})*(x + {m})"},
        hints=[
            "ابدأ بالبحث عن عامل مشترك بين الحدين.",
            "بعد إخراج العامل المشترك انظر إلى ما بين القوسين: هل هو فرق بين مربعين؟",
            f"$x^2 - {m*m} = x^2 - {m}^2$.",
        ],
        common_errors=[
            {"step": 1, "error": "البدء بالفرق بين مربعين دون إخراج العامل المشترك", "why": f"${k}x^2$ و ${k*m*m}$ ليسا مربعين كاملين، فالتحليل لا يكون تاماً."},
            {"step": 2, "error": f"التوقف عند ${k}(x^2 - {m*m})$", "why": "السؤال يطلب تحليلاً تاماً، والقوس ما زال يتحلل."},
        ],
    )


def g9_factor_trinomial(r: random.Random) -> Item:
    p, q = sorted(r.sample([1, 2, 3, 4, 5, 6, 7], 2))
    b, c = p + q, p * q
    expr = f"x**2 - {b}*x + {c}"
    return Item(
        text_md=f"حلّل المقدار الثلاثي الآتي: $x^2 - {b}x + {c}$",
        answer_kind="value",
        cas_task={"type": "factor", "expr": expr},
        steps=[
            step(f"نبحث عن عددين حاصل ضربهما ${c}$ ومجموعهما $-{b}$: هما $-{p}$ و $-{q}$", 2,
                 [{"type": "equal", "lhs": f"(-{p})*(-{q})", "rhs": f"{c}"}, {"type": "equal", "lhs": f"(-{p})+(-{q})", "rhs": f"-{b}"}],
                 f"{c}", "يُمنح على إيجاد العددين."),
            step(f"$x^2 - {b}x + {c} = (x - {p})(x - {q})$", 2,
                 [{"type": "equal", "lhs": expr, "rhs": f"(x - {p})*(x - {q})"}],
                 f"(x - {p})*(x - {q})", "يُمنح على كتابة التحليل."),
        ],
        final={"kind": "value", "value": f"(x - {p})*(x - {q})"},
        hints=[
            "المقدار على شكل $x^2 + bx + c$؛ ابحث عن عددين.",
            f"العددان حاصل ضربهما ${c}$ ومجموعهما $-{b}$.",
            f"جرّب أزواج عوامل ${c}$ بإشارة سالبة.",
        ],
        common_errors=[
            {"step": 1, "error": f"اختيار عددين حاصل ضربهما ${c}$ لكن مجموعهما ليس $-{b}$", "why": "الشرطان معاً: الضرب يعطي الحد المطلق، والجمع يعطي معامل $x$."},
            {"step": 2, "error": f"كتابة $(x + {p})(x + {q})$", "why": "بفك هذا القوسين يظهر $+{b}x$ لا $-{b}x$، فالإشارة خاطئة."},
        ],
    )


def g9_quadratic_factor(r: random.Random) -> Item:
    p, q = sorted(r.sample([1, 2, 3, 4, 5, 6], 2))
    b, c = p + q, p * q
    eq = f"x**2 - {b}*x + {c} = 0"
    return Item(
        text_md=f"حل المعادلة الآتية بالتحليل: $x^2 - {b}x + {c} = 0$",
        answer_kind="set",
        cas_task={"type": "solve", "equation": eq, "var": "x"},
        steps=[
            step(f"نحلل الطرف الأيسر: $(x - {p})(x - {q}) = 0$", 2,
                 [{"type": "equal", "lhs": f"x**2-{b}*x+{c}", "rhs": f"(x-{p})*(x-{q})"}],
                 f"(x-{p})*(x-{q}) = 0", "يُمنح على التحليل الصحيح."),
            step(f"إما $x - {p} = 0$ ومنها $x = {p}$", 1,
                 [{"type": "solve", "equation": f"x - {p} = 0", "var": "x", "solutions": [f"{p}"], "domain": "real"}],
                 f"x = {p}", "يُمنح على الجذر الأول."),
            step(f"أو $x - {q} = 0$ ومنها $x = {q}$", 1,
                 [{"type": "solve", "equation": f"x - {q} = 0", "var": "x", "solutions": [f"{q}"], "domain": "real"}],
                 f"x = {q}", "يُمنح على الجذر الثاني."),
            step(f"مجموعة الحل $= \\{{{p}, {q}\\}}$", 1,
                 [{"type": "solve", "equation": eq, "var": "x", "solutions": [f"{p}", f"{q}"], "domain": "real"}],
                 eq, "يُمنح على كتابة مجموعة الحل."),
        ],
        final={"kind": "set", "values": [f"{p}", f"{q}"]},
        hints=[
            "حلّل الطرف الأيسر إلى قوسين.",
            "حاصل ضرب عاملين يساوي صفراً إذا كان أحدهما صفراً.",
            f"$x^2 - {b}x + {c} = (x - {p})(x - {q})$؛ ساوِ كل قوس بالصفر.",
        ],
        common_errors=[
            {"step": 1, "error": "تحليل بإشارات خاطئة", "why": "افحص التحليل بفك القوسين: يجب أن يرجع المقدار الأصلي نفسه."},
            {"step": 4, "error": "كتابة جذر واحد فقط", "why": "لمعادلة الدرجة الثانية هنا جذران، ونقص أحدهما يضيّع درجة."},
        ],
    )


def g9_quadratic_formula(r: random.Random) -> Item:
    while True:
        a = r.choice([1, 2, 3])
        b = r.choice([-6, -4, -2, 2, 4, 6])
        c = r.choice([-5, -4, -3, -2, -1])
        disc = b * b - 4 * a * c
        if disc > 0 and sp.sqrt(disc).is_rational is False:
            break
    eq = f"{a}*x**2 + ({b})*x + ({c}) = 0"
    r1, r2 = [sp.nsimplify(v) for v in ((-b + sp.sqrt(disc)) / (2 * a), (-b - sp.sqrt(disc)) / (2 * a))]
    s1, s2 = sp.radsimp(r1), sp.radsimp(r2)
    ax = "" if a == 1 else str(a)
    return Item(
        text_md=f"حل المعادلة الآتية باستخدام الدستور: ${ax}x^2 {signed(b)}x {signed(c)} = 0$",
        answer_kind="set",
        cas_task={"type": "solve", "equation": eq, "var": "x"},
        steps=[
            step(f"$a = {a}$ ، $b = {b}$ ، $c = {c}$ ، والمميز $b^2 - 4ac = ({b})^2 - 4({a})({c}) = {disc}$", 2,
                 [{"type": "chain", "exprs": [f"({b})**2-4*{a}*({c})", f"{disc}"]}],
                 f"{disc}", "يُمنح على حساب المميز."),
            step(f"$x = \\dfrac{{-b \\pm \\sqrt{{b^2-4ac}}}}{{2a}} = \\dfrac{{{-b} \\pm \\sqrt{{{disc}}}}}{{{2*a}}}$", 2,
                 [{"type": "solve", "equation": eq, "var": "x", "solutions": [f"({-b}+sqrt({disc}))/{2*a}", f"({-b}-sqrt({disc}))/{2*a}"], "domain": "real"}],
                 f"({-b}+sqrt({disc}))/{2*a}", "يُمنح على التعويض الصحيح في الدستور."),
            step(f"مجموعة الحل $= \\left\\{{{L(s1)}, {L(s2)}\\right\\}}$", 2,
                 [{"type": "solve", "equation": eq, "var": "x", "solutions": [s(s1), s(s2)], "domain": "real"}],
                 eq, "يُمنح على تبسيط الجذرين وكتابة مجموعة الحل."),
        ],
        final={"kind": "set", "values": [s(s1), s(s2)]},
        hints=[
            "حدّد $a$ و $b$ و $c$ بإشاراتها.",
            "احسب المميز $b^2 - 4ac$ أولاً.",
            f"المميز يساوي ${disc}$؛ عوّض في $x = \\dfrac{{-b \\pm \\sqrt{{b^2-4ac}}}}{{2a}}$.",
        ],
        common_errors=[
            {"step": 1, "error": "نسيان إشارة $c$ السالبة عند حساب $-4ac$", "why": "مع $c$ سالب يصير $-4ac$ موجباً، والخطأ فيه يغيّر المميز وكل ما بعده."},
            {"step": 2, "error": "القسمة على $a$ بدل $2a$", "why": "المقام في الدستور $2a$، وتغييره يغيّر الجذرين."},
        ],
    )


def g9_simultaneous(r: random.Random) -> Item:
    xv, yv = r.choice([2, 3, 4, 5, 6]), r.choice([1, 2, 3, 4])
    p = r.choice([2, 3])
    s1, t = xv + yv, p * xv - yv
    return Item(
        text_md=f"حل المعادلتين الآتيتين آنياً: $x + y = {s1}$ ، ${p}x - y = {t}$",
        answer_kind="set",
        cas_task={"type": "solve_system", "equations": [f"x + y = {s1}", f"{p}*x - y = {t}"], "vars": ["x", "y"]},
        steps=[
            step(f"نجمع المعادلتين لحذف $y$: ${p+1}x = {s1 + t}$", 2,
                 [{"type": "equation_equiv", "lhs": f"(x + y) + ({p}*x - y) = {s1} + {t}", "rhs": f"{p+1}*x = {s1 + t}"}],
                 f"{p+1}*x = {s1 + t}", "يُمنح على حذف أحد المتغيرين."),
            step(f"$x = {xv}$", 1,
                 [{"type": "solve", "equation": f"{p+1}*x = {s1 + t}", "var": "x", "solutions": [f"{xv}"], "domain": "real"}],
                 f"x = {xv}", "يُمنح على قيمة $x$."),
            step(f"نعوض في الأولى: ${xv} + y = {s1}$ ومنها $y = {yv}$", 2,
                 [{"type": "solve", "equation": f"{xv} + y = {s1}", "var": "y", "solutions": [f"{yv}"], "domain": "real"}],
                 f"y = {yv}", "يُمنح على قيمة $y$."),
            step(f"مجموعة الحل $= \\{{({xv}, {yv})\\}}$", 1,
                 [{"type": "satisfies", "equation": f"x + y = {s1}", "subs": {"x": f"{xv}", "y": f"{yv}"}},
                  {"type": "satisfies", "equation": f"{p}*x - y = {t}", "subs": {"x": f"{xv}", "y": f"{yv}"}}],
                 f"y = {yv}", "يُمنح على كتابة الحل زوجاً مرتباً."),
        ],
        final={"kind": "set", "values": [[f"{xv}", f"{yv}"]]},
        hints=[
            "انظر إلى معاملي $y$ في المعادلتين.",
            "معاملا $y$ متعاكسان، فالجمع يحذف $y$.",
            f"بعد الجمع: ${p+1}x = {s1 + t}$.",
        ],
        common_errors=[
            {"step": 1, "error": "طرح المعادلتين بدل جمعهما", "why": "الطرح هنا لا يحذف $y$ بل يضاعفه، فلا تصل إلى معادلة بمتغير واحد."},
            {"step": 3, "error": "التعويض في معادلة بخطأ في الإشارة", "why": "تحقق من الحل بالتعويض في المعادلتين معاً."},
        ],
    )


TRIPLES = [(3, 4, 5), (6, 8, 10), (5, 12, 13), (8, 6, 10), (4, 3, 5), (12, 5, 13)]


def g9_distance(r: random.Random) -> Item:
    dx, dy, d = r.choice(TRIPLES)
    x1, y1 = r.choice([-2, -1, 0, 1, 2]), r.choice([-3, -1, 0, 2, 3])
    x2, y2 = x1 + dx, y1 + dy
    return Item(
        text_md=f"جد المسافة بين النقطتين $A({x1}, {y1})$ و $B({x2}, {y2})$.",
        answer_kind="value",
        cas_task={"type": "eval", "expr": f"sqrt(({x2}-({x1}))**2+({y2}-({y1}))**2)"},
        steps=[
            step(f"$AB = \\sqrt{{(x_2 - x_1)^2 + (y_2 - y_1)^2}} = \\sqrt{{({x2} - {par(x1)})^2 + ({y2} - {par(y1)})^2}}$", 1,
                 [{"type": "equal", "lhs": f"sqrt(({x2}-({x1}))**2+({y2}-({y1}))**2)", "rhs": f"sqrt({dx}**2+{dy}**2)"}],
                 f"sqrt({dx}**2+{dy}**2)", "يُمنح على القانون والتعويض."),
            step(f"$= \\sqrt{{{dx*dx} + {dy*dy}}} = \\sqrt{{{d*d}}}$", 2,
                 [{"type": "chain", "exprs": [f"sqrt({dx}**2+{dy}**2)", f"sqrt({dx*dx}+{dy*dy})", f"sqrt({d*d})"]}],
                 f"sqrt({d*d})", "يُمنح على الحساب."),
            step(f"$= {d}$ وحدة", 1,
                 [{"type": "equal", "lhs": f"sqrt({d*d})", "rhs": f"{d}"}],
                 f"{d}", "يُمنح على الناتج."),
        ],
        final={"kind": "value", "value": f"{d}"},
        hints=[
            "استعمل قانون المسافة بين نقطتين.",
            "احسب فرق الإحداثيات السينية وفرق الإحداثيات الصادية.",
            f"الفرقان ${dx}$ و ${dy}$؛ ربّع كلاً منهما واجمع.",
        ],
        common_errors=[
            {"step": 1, "error": "طرح الإحداثي السيني من الصادي", "why": "يُطرح $x$ من $x$ و $y$ من $y$ فقط."},
            {"step": 2, "error": "الجمع تحت الجذر ثم أخذ جذر كل حد منفرداً", "why": "$\\sqrt{a+b} \\ne \\sqrt{a} + \\sqrt{b}$."},
        ],
    )


def g9_line(r: random.Random) -> Item:
    m = r.choice([-3, -2, 2, 3])
    c = r.choice([-4, -1, 1, 3, 5])
    x1, x2 = sorted(r.sample([-1, 0, 1, 2, 3, 4], 2))
    y1, y2 = m * x1 + c, m * x2 + c
    line = f"y = {m}*x + ({c})"
    return Item(
        text_md=f"جد معادلة المستقيم المار بالنقطتين $({x1}, {y1})$ و $({x2}, {y2})$.",
        answer_kind="equation",
        steps=[
            step(f"الميل: $m = \\dfrac{{y_2 - y_1}}{{x_2 - x_1}} = \\dfrac{{{y2} - {par(y1)}}}{{{x2} - {par(x1)}}} = {m}$", 2,
                 [{"type": "chain", "exprs": [f"({y2}-({y1}))/({x2}-({x1}))", f"{m}"]}],
                 f"{m}", "يُمنح على حساب الميل."),
            step(f"بالنقطة والميل: $y - {par(y1)} = {m}(x - {par(x1)})$", 2,
                 [{"type": "equation_equiv", "lhs": f"y - ({y1}) = {m}*(x - ({x1}))", "rhs": line}],
                 f"y - ({y1}) = {m}*(x - ({x1}))", "يُمنح على صيغة النقطة والميل."),
            step(f"$y = {m}x {signed(c)}$", 1,
                 [{"type": "satisfies", "equation": line, "subs": {"x": f"{x1}", "y": f"{y1}"}},
                  {"type": "satisfies", "equation": line, "subs": {"x": f"{x2}", "y": f"{y2}"}}],
                 line, "يُمنح على المعادلة بأبسط صورة."),
        ],
        final={"kind": "equation", "value": line},
        hints=[
            "ابدأ بالميل من النقطتين.",
            "بعد الميل استعمل صيغة النقطة والميل $y - y_1 = m(x - x_1)$.",
            f"الميل يساوي ${m}$؛ عوّض بالنقطة $({x1}, {y1})$.",
        ],
        common_errors=[
            {"step": 1, "error": "قسمة فرق السينات على فرق الصادات", "why": "الميل فرق الصادات على فرق السينات، وقلبه يعطي ميلاً آخر."},
            {"step": 2, "error": "خطأ في إشارة النقطة عند التعويض", "why": "النقطة تُطرح: $x - x_1$، فإذا كان $x_1$ سالباً صار جمعاً."},
        ],
    )


def g9_cylinder(r: random.Random) -> Item:
    rad = r.choice([2, 4, 5, 6])
    h = r.choice([3, 7, 8, 12])
    v = rad * rad * h
    return Item(
        text_md=f"أسطوانة دائرية قائمة طول نصف قطر قاعدتها {rad} سم وارتفاعها {h} سم. جد حجمها بدلالة $\\pi$.",
        answer_kind="value",
        cas_task={"type": "eval", "expr": f"pi*{rad}**2*{h}"},
        steps=[
            step("الحجم $= \\pi r^2 h$", 1, [{"type": "equal", "lhs": f"pi*{rad}**2*{h}", "rhs": f"pi*{rad}**2*{h}"}],
                 f"pi*{rad}**2*{h}", "يُمنح على القانون."),
            step(f"$= \\pi \\times {rad}^2 \\times {h} = \\pi \\times {rad*rad} \\times {h}$", 2,
                 [{"type": "chain", "exprs": [f"pi*{rad}**2*{h}", f"pi*{rad*rad}*{h}"]}], f"pi*{rad*rad}*{h}", "يُمنح على التعويض."),
            step(f"$= {v}\\pi$ سم³", 2, [{"type": "equal", "lhs": f"pi*{rad*rad}*{h}", "rhs": f"{v}*pi"}], f"{v}*pi", "يُمنح على الناتج مع الوحدة."),
        ],
        final={"kind": "value", "value": f"{v}*pi"},
        hints=[
            "حجم الأسطوانة = مساحة القاعدة × الارتفاع.",
            "القاعدة دائرة مساحتها $\\pi r^2$.",
            f"عوّض $r = {rad}$ و $h = {h}$.",
        ],
        common_errors=[
            {"step": 2, "error": f"استعمال القطر بدل نصف القطر", "why": "القانون بنصف القطر، والقطر يضاعف الناتج أربع مرات."},
            {"step": 3, "error": "نسيان الوحدة المكعبة", "why": "الحجم بوحدة مكعبة (سم³)، وكثير من سلالم التصحيح تخصم عليها."},
        ],
    )


TRIG_TERMS = [
    ("\\sin^2 30^\\circ", "sin(pi/6)**2", sp.Rational(1, 4)),
    ("\\cos^2 60^\\circ", "cos(pi/3)**2", sp.Rational(1, 4)),
    ("\\tan 45^\\circ", "tan(pi/4)", sp.Integer(1)),
    ("\\sin^2 45^\\circ", "sin(pi/4)**2", sp.Rational(1, 2)),
    ("\\cos^2 30^\\circ", "cos(pi/6)**2", sp.Rational(3, 4)),
    ("\\tan^2 60^\\circ", "tan(pi/3)**2", sp.Integer(3)),
]


def g9_trig(r: random.Random) -> Item:
    terms = r.sample(TRIG_TERMS, 3)
    expr = "+".join(t[1] for t in terms)
    vals = [t[2] for t in terms]
    total = sum(vals)
    return Item(
        text_md=f"جد قيمة المقدار: ${' + '.join(t[0] for t in terms)}$",
        answer_kind="value",
        cas_task={"type": "eval", "expr": expr},
        steps=[
            step(f"${terms[i][0]} = {L(vals[i])}$", 1, [{"type": "equal", "lhs": terms[i][1], "rhs": s(vals[i])}], s(vals[i]),
                 "يُمنح على القيمة الصحيحة للنسبة.")
            for i in range(3)
        ] + [
            step(f"المقدار $= {' + '.join(L(v) for v in vals)} = {L(total)}$", 1,
                 [{"type": "chain", "exprs": [expr, "+".join(s(v) for v in vals), s(total)]}], s(total), "يُمنح على الناتج."),
        ],
        final={"kind": "value", "value": s(total)},
        hints=[
            "احفظ جدول النسب للزوايا 30 و 45 و 60.",
            "عند التربيع ربّع البسط والمقام كليهما.",
            "اكتب قيمة كل حد ثم اجمع.",
        ],
        common_errors=[
            {"step": 1, "error": "عدم تربيع النسبة", "why": "الرمز $\\sin^2$ يعني مربع الجيب، لا الجيب نفسه."},
            {"step": 4, "error": "خطأ في جمع الكسور", "why": "وحّد المقامات قبل الجمع."},
        ],
    )


def g9_mean_median(r: random.Random) -> Item:
    while True:
        vals = r.sample(range(2, 15), 5)
        if sum(vals) % 5 == 0:
            break
    mean = sum(vals) // 5
    med = sorted(vals)[2]
    shown = " ، ".join(str(v) for v in vals)
    return Item(
        text_md=f"جد الوسط الحسابي والوسيط للقيم الآتية: {shown}",
        answer_kind="tuple",
        steps=[
            step(f"الوسط الحسابي $= \\dfrac{{{' + '.join(map(str, vals))}}}{{5}} = \\dfrac{{{sum(vals)}}}{{5}} = {mean}$", 2,
                 [{"type": "chain", "exprs": [f"({'+'.join(map(str, vals))})/5", f"{sum(vals)}/5", f"{mean}"]}], f"{mean}",
                 "يُمنح على الوسط الحسابي."),
            step(f"نرتب القيم: {' ، '.join(map(str, sorted(vals)))}؛ عددها فردي فالوسيط القيمة الثالثة $= {med}$", 2,
                 [{"type": "equal", "lhs": f"{sorted(vals)[2]}", "rhs": f"{med}"}], f"{med}", "يُمنح على الترتيب والوسيط."),
        ],
        final={"kind": "tuple", "values": [f"{mean}", f"{med}"]},
        hints=[
            "الوسط الحسابي: مجموع القيم على عددها.",
            "الوسيط: رتّب القيم أولاً.",
            "عدد القيم 5، فالوسيط هو القيمة الثالثة بعد الترتيب.",
        ],
        common_errors=[
            {"step": 2, "error": "أخذ القيمة الوسطى قبل الترتيب", "why": "الوسيط هو الأوسط بعد ترتيب القيم، لا في ترتيب السؤال."},
            {"step": 1, "error": "القسمة على عدد خاطئ", "why": "يُقسم المجموع على عدد القيم (5)."},
        ],
    )


# ---------------------------------------------------------------- grade 12 scientific maths (our own practice)

def g12_complex_divide(r: random.Random) -> Item:
    while True:
        c, d = r.choice([(1, 1), (1, 2), (2, 1), (1, -1), (2, -1), (1, -2)])
        p, q = r.choice([-2, -1, 1, 2, 3]), r.choice([-2, -1, 1, 2, 3])
        z = (p + q * sp.I) * (c + d * sp.I)  # numerator chosen so the answer is p + q i
        a, b = sp.re(z), sp.im(z)
        if a != 0 and b != 0:
            break
    num, den = f"({a} + ({b})*i)", f"({c} + ({d})*i)"
    conj = f"({c} - ({d})*i)"
    nn = c * c + d * d
    top = sp.expand((a + b * sp.I) * (c - d * sp.I))
    ans = f"{p} + ({q})*i"
    return Item(
        text_md=f"ضع العدد الآتي بالصيغة الجبرية $x + yi$: $\\dfrac{{{cx(a, b)}}}{{{cx(c, d)}}}$",
        answer_kind="value",
        cas_task={"type": "simplify", "expr": f"{num}/{den}"},
        steps=[
            step(f"نضرب البسط والمقام في مرافق المقام ${cx(c, -d)}$", 1,
                 [{"type": "equal", "lhs": f"{num}/{den}", "rhs": f"{num}*{conj}/({den}*{conj})"}],
                 f"{num}*{conj}/({den}*{conj})", "يُمنح على الضرب في المرافق."),
            step(f"المقام: $({c})^2 + ({d})^2 = {nn}$", 1,
                 [{"type": "chain", "exprs": [f"{den}*{conj}", f"{c}**2+({d})**2", f"{nn}"]}], f"{nn}", "يُمنح على المقام."),
            step(f"البسط: ${cx(a, b)}$ مضروباً في ${cx(c, -d)}$ يساوي ${cx(sp.re(top), sp.im(top))}$", 2,
                 [{"type": "equal", "lhs": f"{num}*{conj}", "rhs": s(top)}], s(top), "يُمنح على فك البسط مع $i^2 = -1$."),
            step(f"الناتج $= \\dfrac{{{cx(sp.re(top), sp.im(top))}}}{{{nn}}} = {cx(p, q)}$", 1,
                 [{"type": "chain", "exprs": [f"({s(top)})/{nn}", ans]}], ans, "يُمنح على الناتج بالصيغة الجبرية."),
        ],
        final={"kind": "value", "value": ans},
        hints=[
            "لا نترك $i$ في المقام: ما الذي يجعل المقام عدداً حقيقياً؟",
            "اضرب البسط والمقام في مرافق المقام.",
            f"مرافق ${cx(c, d)}$ هو ${cx(c, -d)}$، و $(a+bi)(a-bi) = a^2 + b^2$.",
        ],
        common_errors=[
            {"step": 3, "error": "اعتبار $i^2 = 1$", "why": "$i^2 = -1$، والخطأ فيه يغيّر الجزء الحقيقي كله."},
            {"step": 2, "error": "كتابة المقام $c^2 - d^2$", "why": "حاصل ضرب العدد في مرافقه $c^2 + d^2$، لأن $-(di)^2 = +d^2$."},
        ],
    )


def g12_complex_quadratic(r: random.Random) -> Item:
    h = r.choice([-3, -2, -1, 1, 2, 3])
    k = r.choice([1, 2, 3, 4])
    b, c = -2 * h, h * h + k * k
    eq = f"z**2 + ({b})*z + ({c}) = 0"
    disc = b * b - 4 * c
    r1, r2 = f"{h} + {k}*i", f"{h} - {k}*i"
    zz = sp.Symbol("z")
    return Item(
        text_md=f"حل المعادلة الآتية في مجموعة الأعداد المركبة: ${L(zz**2 + b*zz + c)} = 0$",
        answer_kind="set",
        cas_task={"type": "solve", "equation": eq, "var": "z", "domain": "complex"},
        steps=[
            step(f"المميز: $b^2 - 4ac = ({b})^2 - 4(1)({c}) = {disc}$", 1,
                 [{"type": "chain", "exprs": [f"({b})**2-4*1*({c})", f"{disc}"]}], f"{disc}", "يُمنح على المميز."),
            step(f"$\\sqrt{{{disc}}} = {2*k}i$", 1,
                 [{"type": "equal", "lhs": f"sqrt({disc})", "rhs": f"{2*k}*i"}], f"{2*k}*i", "يُمنح على جذر العدد السالب بدلالة $i$."),
            step(f"$z = \\dfrac{{{-b} \\pm {2*k}i}}{{2}}$", 1,
                 [{"type": "solve", "equation": eq, "var": "z", "solutions": [f"({-b}+{2*k}*i)/2", f"({-b}-{2*k}*i)/2"], "domain": "complex"}],
                 f"({-b}+{2*k}*i)/2", "يُمنح على التعويض في الدستور."),
            step(f"مجموعة الحل $= \\{{{cx(h, k)}, {cx(h, -k)}\\}}$", 2,
                 [{"type": "solve", "equation": eq, "var": "z", "solutions": [r1, r2], "domain": "complex"}], eq,
                 "يُمنح على الجذرين المترافقين."),
        ],
        final={"kind": "set", "values": [r1, r2]},
        hints=[
            "استعمل الدستور كما في المعادلات الحقيقية.",
            "المميز سالب: اكتب جذره بدلالة $i$.",
            f"$\\sqrt{{{disc}}} = \\sqrt{{{-disc}}}\\,i = {2*k}i$.",
        ],
        common_errors=[
            {"step": 2, "error": "قول إن المعادلة ليس لها حل", "why": "في مجموعة الأعداد المركبة للمميز السالب جذر، والجذران مترافقان."},
            {"step": 4, "error": "كتابة جذر واحد", "why": "الجذران مترافقان دائماً حين تكون المعاملات حقيقية."},
        ],
    )


def g12_parabola(r: random.Random) -> Item:
    p = r.choice([-3, -2, -1, 1, 2, 3, 4])
    eqv = f"y**2 = {4*p}*x"
    return Item(
        text_md=f"جد معادلة القطع المكافئ الذي رأسه نقطة الأصل وبؤرته $({p}, 0)$، ثم اكتب معادلة دليله.",
        answer_kind="equation",
        steps=[
            step(f"البؤرة على محور السينات فالمعادلة $y^2 = 4px$ و $p = {p}$", 1,
                 [{"type": "eval", "expr": "4*a", "subs": {"a": f"{p}"}, "result": f"{4*p}"}], f"{4*p}", "يُمنح على الصيغة وقيمة $p$."),
            step(f"$y^2 = 4({p})x = {4*p}x$", 2,
                 [{"type": "equation_equiv", "lhs": f"y**2 = 4*({p})*x", "rhs": eqv},
                  {"type": "satisfies", "equation": eqv, "subs": {"x": f"{p}", "y": f"{2*p}"}}], eqv, "يُمنح على المعادلة."),
            step(f"الدليل: $x = -p$ أي $x = {-p}$", 1,
                 [{"type": "solve", "equation": f"x + ({p}) = 0", "var": "x", "solutions": [f"{-p}"], "domain": "real"}], f"x = {-p}",
                 "يُمنح على معادلة الدليل."),
        ],
        final={"kind": "equation", "value": eqv},
        hints=[
            "أين تقع البؤرة: على محور السينات أم الصادات؟",
            "بؤرة على محور السينات ورأس في الأصل: $y^2 = 4px$ والبؤرة $(p, 0)$.",
            f"هنا $p = {p}$، والدليل $x = -p$.",
        ],
        common_errors=[
            {"step": 2, "error": "كتابة $x^2 = 4py$", "why": "هذه صيغة قطع بؤرته على محور الصادات؛ البؤرة هنا على محور السينات."},
            {"step": 3, "error": f"كتابة الدليل $x = {p}$", "why": "الدليل على الجهة الأخرى من الرأس، على بعد $p$ منه: $x = -p$."},
        ],
    )


ELLIPSES = [(5, 4, 3), (5, 3, 4), (13, 12, 5), (13, 5, 12), (10, 8, 6), (10, 6, 8)]


def g12_ellipse(r: random.Random) -> Item:
    a, b, c = r.choice(ELLIPSES)
    eqv = f"x**2/{a*a} + y**2/{b*b} = 1"
    return Item(
        text_md=f"جد معادلة القطع الناقص الذي مركزه نقطة الأصل، وبؤرتاه $(\\pm {c}, 0)$، وطول محوره الكبير {2*a} وحدات.",
        answer_kind="equation",
        steps=[
            step(f"$2a = {2*a}$ إذن $a = {a}$ ، و $c = {c}$", 1,
                 [{"type": "solve", "equation": f"2*a = {2*a}", "var": "a", "solutions": [f"{a}"], "domain": "real"}], f"{a}",
                 "يُمنح على $a$ و $c$."),
            step(f"$b^2 = a^2 - c^2 = {a*a} - {c*c} = {b*b}$", 2,
                 [{"type": "chain", "exprs": [f"{a}**2-{c}**2", f"{a*a}-{c*c}", f"{b*b}"]}], f"{b*b}", "يُمنح على $b^2$."),
            step(f"المعادلة: $\\dfrac{{x^2}}{{{a*a}}} + \\dfrac{{y^2}}{{{b*b}}} = 1$", 2,
                 [{"type": "satisfies", "equation": eqv, "subs": {"x": f"{a}", "y": "0"}},
                  {"type": "satisfies", "equation": eqv, "subs": {"x": "0", "y": f"{b}"}}], eqv, "يُمنح على المعادلة."),
        ],
        final={"kind": "equation", "value": eqv},
        hints=[
            "البؤرتان على محور السينات، فالمحور الكبير على محور السينات.",
            "طول المحور الكبير $2a$، والعلاقة بين $a$ و $b$ و $c$ في الناقص: $c^2 = a^2 - b^2$.",
            f"$a = {a}$ و $c = {c}$؛ احسب $b^2$ ثم عوّض في $\\dfrac{{x^2}}{{a^2}} + \\dfrac{{y^2}}{{b^2}} = 1$.",
        ],
        common_errors=[
            {"step": 2, "error": "استعمال $b^2 = a^2 + c^2$", "why": "هذه علاقة القطع الزائد؛ في الناقص $b^2 = a^2 - c^2$."},
            {"step": 3, "error": "وضع $a^2$ تحت $y^2$", "why": "البؤرتان على محور السينات، فـ $a^2$ تحت $x^2$."},
        ],
    )


def g12_extrema(r: random.Random) -> Item:
    a = r.choice([1, 2, 3])
    k = r.choice([-4, -2, 0, 1, 3, 5])
    f = f"x**3 - {3*a*a}*x + ({k})"
    fx = sp.sympify(f.replace("x", "X")).subs(sp.Symbol("X"), x)
    vmax, vmin = fx.subs(x, -a), fx.subs(x, a)
    return Item(
        text_md=f"جد النقاط الحرجة للدالة $f(x) = {L(fx)}$ وبيّن نوع كل منها (نهاية عظمى أو صغرى محلية).",
        answer_kind="set",
        cas_task={"type": "extrema", "f": f, "var": "x"},
        steps=[
            step(f"$f'(x) = 3x^2 - {3*a*a}$", 1, [{"type": "derivative", "f": f, "var": "x", "result": f"3*x**2 - {3*a*a}"}],
                 f"3*x**2 - {3*a*a}", "يُمنح على المشتقة."),
            step(f"$f'(x) = 0 \\Rightarrow x^2 = {a*a} \\Rightarrow x = \\pm {a}$", 2,
                 [{"type": "solve", "equation": f"3*x**2 - {3*a*a} = 0", "var": "x", "solutions": [f"{-a}", f"{a}"], "domain": "real"}],
                 f"x**2 = {a*a}", "يُمنح على قيمتي $x$ الحرجتين."),
            step(f"$f''(x) = 6x$: عند $x = {-a}$ سالبة (عظمى)، وعند $x = {a}$ موجبة (صغرى)", 1,
                 [{"type": "derivative", "f": f, "var": "x", "order": 2, "result": "6*x"}], "6*x", "يُمنح على اختبار المشتقة الثانية."),
            step(f"$f({-a}) = {vmax}$ و $f({a}) = {vmin}$: النقطة $({-a}, {vmax})$ عظمى محلية و $({a}, {vmin})$ صغرى محلية", 2,
                 [{"type": "eval", "expr": f, "subs": {"x": f"{-a}"}, "result": f"{vmax}"},
                  {"type": "eval", "expr": f, "subs": {"x": f"{a}"}, "result": f"{vmin}"}], f"{vmin}", "يُمنح على النقطتين ونوعيهما."),
        ],
        final={"kind": "set", "values": [[f"{-a}", f"{vmax}"], [f"{a}", f"{vmin}"]]},
        hints=[
            "النقاط الحرجة حيث المشتقة الأولى صفر.",
            "اشتق، ساوِ بالصفر، وحل لـ $x$.",
            "لنوع النقطة: إشارة $f''$ عندها (سالبة عظمى، موجبة صغرى).",
        ],
        common_errors=[
            {"step": 2, "error": f"أخذ $x = {a}$ فقط", "why": f"$x^2 = {a*a}$ له جذران، والجذر السالب نقطة حرجة أيضاً."},
            {"step": 4, "error": "كتابة الإحداثي السيني فقط", "why": "النقطة تُكتب زوجاً $(x, f(x))$؛ بدون $f(x)$ تُخصم درجة."},
        ],
    )


def g12_tangent(r: random.Random) -> Item:
    a = r.choice([1, 2, 3])
    b = r.choice([-4, -2, 1, 3])
    x0 = r.choice([-1, 1, 2])
    f = f"{a}*x**2 + ({b})*x"
    y0 = a * x0 * x0 + b * x0
    m = 2 * a * x0 + b
    line = f"y = {m}*x + ({y0 - m*x0})"
    fx = a * x**2 + b * x
    return Item(
        text_md=f"جد معادلة المماس لمنحني الدالة $f(x) = {L(fx)}$ عند النقطة التي إحداثيها السيني $x = {x0}$.",
        answer_kind="equation",
        steps=[
            step(f"$f({x0}) = {y0}$ فالنقطة $({x0}, {y0})$", 1, [{"type": "eval", "expr": f, "subs": {"x": f"{x0}"}, "result": f"{y0}"}],
                 f"{y0}", "يُمنح على نقطة التماس."),
            step(f"$f'(x) = {L(sp.diff(fx, x))}$ و $m = f'({x0}) = {m}$", 2,
                 [{"type": "derivative", "f": f, "var": "x", "result": s(sp.diff(fx, x))},
                  {"type": "eval", "expr": s(sp.diff(fx, x)), "subs": {"x": f"{x0}"}, "result": f"{m}"}], f"{m}", "يُمنح على الميل."),
            step(f"$y - {par(y0)} = {m}(x - {par(x0)})$ أي $y = {L(m*x + y0 - m*x0)}$", 2,
                 [{"type": "equation_equiv", "lhs": f"y - ({y0}) = {m}*(x - ({x0}))", "rhs": line}], line, "يُمنح على معادلة المماس."),
        ],
        final={"kind": "equation", "value": line},
        hints=[
            "تحتاج نقطة وميلاً.",
            "الميل هو قيمة المشتقة عند نقطة التماس.",
            f"$f'(x) = {L(sp.diff(fx, x))}$؛ عوّض $x = {x0}$.",
        ],
        common_errors=[
            {"step": 2, "error": "استعمال $f'(x)$ نفسها ميلاً", "why": "الميل عدد: قيمة المشتقة عند النقطة، لا الدالة المشتقة."},
            {"step": 1, "error": "نسيان حساب $f(x_0)$", "why": "معادلة المماس تحتاج الإحداثي الصادي لنقطة التماس."},
        ],
    )


def g12_definite_integral(r: random.Random) -> Item:
    a, b, c = r.choice([3, 6]), r.choice([2, 4]), r.choice([1, 2, 5])
    lo, hi = r.choice([(0, 1), (0, 2), (1, 2), (1, 3)])
    f = f"{a}*x**2 + {b}*x + {c}"
    F = f"{a//3}*x**3 + {b//2}*x**2 + {c}*x"
    Fx = sp.sympify(F)
    val = Fx.subs(x, hi) - Fx.subs(x, lo)
    return Item(
        text_md=f"جد قيمة التكامل: $\\displaystyle\\int_{{{lo}}}^{{{hi}}} ({a}x^2 + {b}x + {c})\\,dx$",
        answer_kind="value",
        cas_task={"type": "integral", "f": f, "var": "x", "lower": f"{lo}", "upper": f"{hi}"},
        steps=[
            step(f"الدالة المقابلة: $F(x) = {L(Fx)}$", 2, [{"type": "integral", "f": f, "var": "x", "result": F}], F,
                 "يُمنح على التكامل غير المحدد."),
            step(f"$F({hi}) - F({lo}) = {Fx.subs(x, hi)} - {Fx.subs(x, lo)}$", 1,
                 [{"type": "eval", "expr": F, "subs": {"x": f"{hi}"}, "result": s(Fx.subs(x, hi))},
                  {"type": "eval", "expr": F, "subs": {"x": f"{lo}"}, "result": s(Fx.subs(x, lo))}], s(Fx.subs(x, hi)),
                 "يُمنح على التعويض بالحدين."),
            step(f"$= {val}$", 1, [{"type": "integral", "f": f, "var": "x", "lower": f"{lo}", "upper": f"{hi}", "result": s(val)}], s(val),
                 "يُمنح على الناتج."),
        ],
        final={"kind": "value", "value": s(val)},
        hints=[
            "كامل كل حد وحده: $\\int x^n\\,dx = \\dfrac{x^{n+1}}{n+1}$.",
            "التكامل المحدد = قيمة الدالة المقابلة عند الحد الأعلى ناقص قيمتها عند الحد الأدنى.",
            f"$F(x) = {L(Fx)}$.",
        ],
        common_errors=[
            {"step": 1, "error": "نسيان القسمة على الأس الجديد", "why": f"تكامل ${a}x^2$ هو ${a//3}x^3$، لا ${a}x^3$."},
            {"step": 2, "error": "طرح بالترتيب المعكوس", "why": "الحد الأعلى أولاً: $F(b) - F(a)$."},
        ],
    )


def g12_area(r: random.Random) -> Item:
    k = r.choice([2, 3, 4, 6])
    area = sp.Rational(k**3, 6)
    return Item(
        text_md=f"جد مساحة المنطقة المحددة بالمنحني $y = x^2$ والمستقيم $y = {k}x$.",
        answer_kind="value",
        cas_task={"type": "area_between", "f": f"{k}*x", "g": "x**2", "var": "x", "lower": "0", "upper": f"{k}"},
        steps=[
            step(f"نقاط التقاطع: $x^2 = {k}x \\Rightarrow x = 0$ أو $x = {k}$", 1,
                 [{"type": "solve", "equation": f"x**2 = {k}*x", "var": "x", "solutions": ["0", f"{k}"], "domain": "real"}], f"x = {k}",
                 "يُمنح على حدود التكامل."),
            step(f"في الفترة $[0, {k}]$ المستقيم فوق المنحني: $A = \\displaystyle\\int_0^{{{k}}} ({k}x - x^2)\\,dx$", 1,
                 [{"type": "eval", "expr": f"{k}*x - x**2", "subs": {"x": f"{sp.Rational(k, 2)}"}, "result": s(sp.Rational(k * k, 4))}],
                 f"{k}*x - x**2", "يُمنح على تكوين التكامل الصحيح."),
            step(f"$= \\left[\\dfrac{{{k}x^2}}{{2}} - \\dfrac{{x^3}}{{3}}\\right]_0^{{{k}}}$", 1,
                 [{"type": "integral", "f": f"{k}*x - x**2", "var": "x", "result": f"{k}*x**2/2 - x**3/3"}], f"{k}*x**2/2 - x**3/3",
                 "يُمنح على الدالة المقابلة."),
            step(f"$= {L(area)}$ وحدة مربعة", 2,
                 [{"type": "integral", "f": f"{k}*x - x**2", "var": "x", "lower": "0", "upper": f"{k}", "result": s(area)}], s(area),
                 "يُمنح على الناتج مع الوحدة."),
        ],
        final={"kind": "value", "value": s(area)},
        hints=[
            "ابدأ بنقاط تقاطع المنحنيين: هي حدود التكامل.",
            "المساحة = تكامل (الدالة العليا − الدالة السفلى).",
            f"بين $0$ و ${k}$ المستقيم $y = {k}x$ أعلى من $y = x^2$.",
        ],
        common_errors=[
            {"step": 2, "error": "طرح المستقيم من المنحني", "why": "يعطي قيمة سالبة؛ المساحة تُحسب بالعليا ناقص السفلى."},
            {"step": 1, "error": f"نسيان الجذر $x = 0$ بالقسمة على $x$", "why": "القسمة على $x$ تُسقط جذراً؛ حلّل بدل القسمة."},
        ],
    )


def g12_ode_separable(r: random.Random) -> Item:
    k = r.choice([2, 3, 4, 5])
    ode = f"Derivative(Y(x), x) - {2*k}*x*Y(x)"
    sol = f"Y(x) = C1*exp({k}*x**2)"
    return Item(
        text_md=f"حل المعادلة التفاضلية: $\\dfrac{{dy}}{{dx}} = {2*k}xy$",
        answer_kind="ode_solution",
        cas_task={"type": "ode", "ode": ode},
        extra={"ode": ode},
        steps=[
            step(f"نفصل المتغيرات: $\\dfrac{{dy}}{{y}} = {2*k}x\\,dx$", 1,
                 [{"type": "integral", "f": f"{2*k}*x", "var": "x", "result": f"{k}*x**2"}], f"{2*k}*x", "يُمنح على فصل المتغيرات."),
            step(f"نكامل الطرفين: $\\ln|y| = {k}x^2 + c$", 2,
                 [{"type": "integral", "f": "1/y", "var": "y", "result": "log(y)"},
                  {"type": "integral", "f": f"{2*k}*x", "var": "x", "result": f"{k}*x**2"}], f"{k}*x**2", "يُمنح على التكامل."),
            step(f"$y = C e^{{{k}x^2}}$", 2, [{"type": "ode", "ode": ode, "solution": sol}], f"C1*exp({k}*x**2)", "يُمنح على الحل العام."),
        ],
        final={"kind": "ode_solution", "value": sol, "ode": ode},
        hints=[
            "هل يمكن وضع كل ما فيه $y$ في طرف وكل ما فيه $x$ في الطرف الآخر؟",
            "اقسم على $y$ واضرب في $dx$، ثم كامل الطرفين.",
            "$\\int \\dfrac{dy}{y} = \\ln|y|$، ثم خذ الدالة الأسية للطرفين.",
        ],
        common_errors=[
            {"step": 2, "error": "نسيان ثابت التكامل", "why": "بدون الثابت تحصل على حل واحد لا الحل العام، وتُخصم الدرجة."},
            {"step": 3, "error": "كتابة $y = e^{x^2} + C$", "why": "الثابت بعد أخذ الأسية يصير معاملاً مضروباً، لا حداً مضافاً."},
        ],
    )


def g12_ode_direct(r: random.Random) -> Item:
    a = r.choice([1, 2, 3])
    b = r.choice([-3, -1, 2, 4])
    ode = f"Derivative(Y(x), x) - ({2*a}*x + ({b}))"
    sol = f"Y(x) = {a}*x**2 + ({b})*x + C1"
    return Item(
        text_md=f"حل المعادلة التفاضلية: $\\dfrac{{dy}}{{dx}} = {L(2*a*x + b)}$",
        answer_kind="ode_solution",
        cas_task={"type": "ode", "ode": ode},
        extra={"ode": ode},
        steps=[
            step(f"$dy = ({L(2*a*x + b)})\\,dx$", 1,
                 [{"type": "equal", "lhs": f"{2*a}*x + ({b})", "rhs": f"{2*a}*x + ({b})"}], f"{2*a}*x + ({b})", "يُمنح على الفصل."),
            step(f"نكامل: $y = {L(a*x**2 + b*x)} + c$", 2,
                 [{"type": "integral", "f": f"{2*a}*x + ({b})", "var": "x", "result": f"{a}*x**2 + ({b})*x"}],
                 f"{a}*x**2 + ({b})*x", "يُمنح على التكامل."),
            step(f"الحل العام: $y = {L(a*x**2 + b*x)} + c$ حيث $c$ ثابت اختياري", 1, [{"type": "ode", "ode": ode, "solution": sol}], f"{a}*x**2 + ({b})*x + C1",
                 "يُمنح على كتابة الحل العام بثابته."),
        ],
        final={"kind": "ode_solution", "value": sol, "ode": ode},
        hints=[
            "الطرف الأيمن دالة في $x$ فقط.",
            "اضرب في $dx$ وكامل الطرفين.",
            "لا تنسَ ثابت التكامل.",
        ],
        common_errors=[
            {"step": 3, "error": "نسيان ثابت التكامل", "why": "الحل العام فيه ثابت؛ بدونه يكون الحل ناقصاً."},
            {"step": 2, "error": "اشتقاق الطرف الأيمن بدل تكامله", "why": "نريد $y$ من مشتقتها، فنكامل."},
        ],
    )


G9_TOPICS = {"c1-roots": "s-001", "c1-ineq": "s-003", "c2-factor": "s-005", "c3-quadratic": "s-009", "c3-simul": "s-012",
             "c4-distance": "s-013", "c4-line": "s-015", "c5-volume": "s-018", "c6-trig": "s-020", "c7-stats": "s-021"}

SETS: dict[str, dict[str, Any]] = {
    "variants-g9": {
        "paper": {
            "id": "variants-g9", "kind": "sample", "subject": "math", "stage": 9, "branch": "general",
            "title": "Similar questions: CAS-proven variants of the grade-9 samples",
            "source_note": "Our own SAMPLE questions made by scripts/pipeline/variants.py from the grade-9 sample questions: same method, other numbers. Not a past paper, no year. Every step and answer is proven by the CAS.",
            "generator": "variants.py",
        },
        "per_template": 2,
        "id_prefix": "g9v",
        "templates": [
            Template("roots", 1, "c1-roots", 1, g9_roots, "s-001"),
            Template("linear-ineq", 1, "c1-ineq", 1, g9_linear_ineq, "s-003"),
            Template("factor-squares", 2, "c2-factor", 1, g9_factor_squares, "s-005"),
            Template("factor-trinomial", 2, "c2-factor", 1, g9_factor_trinomial, "s-007"),
            Template("quadratic-factor", 3, "c3-quadratic", 1, g9_quadratic_factor, "s-009"),
            Template("quadratic-formula", 3, "c3-quadratic", 2, g9_quadratic_formula, "s-010"),
            Template("simultaneous", 3, "c3-simul", 1, g9_simultaneous, "s-012"),
            Template("distance", 4, "c4-distance", 1, g9_distance, "s-013"),
            Template("line", 4, "c4-line", 2, g9_line, "s-015"),
            Template("cylinder", 5, "c5-volume", 1, g9_cylinder, "s-018"),
            Template("trig-values", 6, "c6-trig", 1, g9_trig, "s-020"),
            Template("mean-median", 7, "c7-stats", 1, g9_mean_median, "s-021"),
        ],
    },
    "practice-g12-math": {
        "paper": {
            "id": "practice-g12-math", "kind": "sample", "subject": "math", "stage": 12, "branch": "scientific",
            "title": "Our own grade-12 scientific maths practice questions, by chapter",
            "source_note": "Our own SAMPLE practice questions written as templates in scripts/pipeline/variants.py, in the style of the grade-12 scientific maths paper. Not a past paper, no year. Every step and answer is proven by the CAS. Chapter 6 (space geometry) is proofs and is not generated.",
            "generator": "variants.py",
        },
        "per_template": 2,
        "id_prefix": "g12p",
        "topics": {
            "g12m-c1-complex": [1, "الأعداد المركبة", "العمليات على الأعداد المركبة والمعادلات"],
            "g12m-c2-conics": [2, "القطوع المخروطية", "القطع المكافئ والقطع الناقص"],
            "g12m-c3-diffapp": [3, "تطبيقات التفاضل", "النهايات المحلية والمماس"],
            "g12m-c4-integral": [4, "التكامل", "التكامل المحدد والمساحات"],
            "g12m-c5-ode": [5, "المعادلات التفاضلية الاعتيادية", "فصل المتغيرات"],
            # Lesson-only topics (learn first): no questions yet; sort = chapter x 10 + n keeps them after the bank topic.
            "g12m-c1-polar": [1, "الأعداد المركبة", "الصيغة القطبية ومبرهنة ديموافر", 11],
            "g12m-c1-sqrt": [1, "الأعداد المركبة", "الجذور التربيعية للعدد المركب والمعادلة التربيعية", 12],
            "g12m-c2-hyperbola": [2, "القطوع المخروطية", "القطع الزائد", 21],
            "g12m-c3-related": [3, "تطبيقات التفاضل", "المعدلات المرتبطة", 31],
            "g12m-c3-rolle": [3, "تطبيقات التفاضل", "مبرهنة رول ومبرهنة القيمة المتوسطة", 32],
            "g12m-c3-concavity": [3, "تطبيقات التفاضل", "التقعر ونقط الانقلاب", 33],
            "g12m-c3-optimisation": [3, "تطبيقات التفاضل", "تطبيقات عملية على النهايات العظمى والصغرى", 34],
            "g12m-c4-indefinite": [4, "التكامل", "التكامل غير المحدد وقواعده", 41],
            "g12m-c4-trig": [4, "التكامل", "تكامل الدوال المثلثية", 42],
            "g12m-c4-exp-ln": [4, "التكامل", "تكامل الدوال الأسية واللوغاريتمية", 43],
            "g12m-c4-volumes": [4, "التكامل", "الحجوم الدورانية", 44],
            "g12m-c5-basics": [5, "المعادلات التفاضلية الاعتيادية", "رتبة ودرجة المعادلة التفاضلية والتحقق من الحل", 51],
            "g12m-c5-homogeneous": [5, "المعادلات التفاضلية الاعتيادية", "المعادلات التفاضلية المتجانسة", 52],
            "g12m-c6-perp": [6, "الهندسة الفضائية", "المستقيم العمودي على مستوٍ ومبرهنة الأعمدة الثلاثة", 61],
            "g12m-c6-dihedral": [6, "الهندسة الفضائية", "الزاوية الزوجية والمستويات المتعامدة", 62],
        },
        "templates": [
            Template("complex-divide", 1, "g12m-c1-complex", 1, g12_complex_divide),
            Template("complex-quadratic", 1, "g12m-c1-complex", 2, g12_complex_quadratic),
            Template("parabola", 2, "g12m-c2-conics", 1, g12_parabola),
            Template("ellipse", 2, "g12m-c2-conics", 2, g12_ellipse),
            Template("extrema", 3, "g12m-c3-diffapp", 2, g12_extrema),
            Template("tangent", 3, "g12m-c3-diffapp", 1, g12_tangent),
            Template("definite-integral", 4, "g12m-c4-integral", 1, g12_definite_integral),
            Template("area", 4, "g12m-c4-integral", 2, g12_area),
            Template("ode-separable", 5, "g12m-c5-ode", 2, g12_ode_separable),
            Template("ode-direct", 5, "g12m-c5-ode", 1, g12_ode_direct),
        ],
    },
}
