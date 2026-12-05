# Inspiration — Uber Base / Base Web

Sources: [base.uber.com](https://base.uber.com/), [Base Web](https://baseweb.design/), [Introducing Base Web](https://www.uber.com/us/en/blog/introducing-base-web/), [Tokens](https://baseweb.design/components/tokens/), [Overrides](https://baseweb.design/guides/understanding-overrides/)

## What to steal (laws)

- **Near-monochrome field + one accent voltage** (Uber documents a single blue accent on black/white field) — aligns with `/taste` Law 1–2.
- **Tokens as primitives → semantic theme → components** — immutable primitives; meaning assigned in theme ([Base Web tokens](https://baseweb.design/components/tokens/)).
- **Modular type** — documented scale thinking (e.g. base size × ratio, line-height on a baseline grid) beats ad-hoc font sizes.
- **Overrides / inheritance** — Base Web is explicitly a *base* to build *other* systems on ([overrides guide](https://baseweb.design/guides/understanding-overrides/)). Same idea as Studio themes: swap tokens/overrides, don’t fork the kit.
- **Common language** across design and eng — DS as onboarding + shared building blocks ([Uber blog](https://www.uber.com/us/en/blog/introducing-base-web/)).

## What not to steal

- Uber Move, Uber blue `#276EF1`, or “rideshare utility” chrome as Studio brand.
- Styletron-era implementation details unless you choose that stack.

## Studio implication

Prefer **theme primitives + sparse accent + override hooks** when you code your kit. Figma variables should mirror the same primitive → semantic split.
