# Button — spec

**Purpose.** The primary way to commit an action. One primary per view; secondary/ghost for the rest; destructive only for irreversible actions.

**Anatomy.** `[icon-start?] label [icon-end?]` inside a container. Loading replaces the icon-start with a spinner and keeps the label width (no layout jump).

**Variants.** `variant`: primary · secondary · ghost · destructive. `size`: sm 32 · md 40 · lg 48 (lg = mobile primary CTA; also the sticky bar button). `fullWidth`. `iconStart` / `iconEnd` (end icon mirrors in RTL when `directional`).

**States.** default · hover (desktop only: one tone step) · pressed (scale .98 + one tone step, ≤ 100ms) · focus-visible (ring `--focus-ring` accent, offset 2) · disabled (bg-disabled + text-disabled, no shadow, `cursor: not-allowed`) · loading (aria-busy, pointer-events none, label stays).

**Type.** md: 15/600 · sm: 13/600 · lg: 16/600. Never Bold 700. Never uppercase.

**Radius.** md → `--radius-md`; lg → `--radius-lg`; pills only when the project theme sets `--button-radius: var(--radius-full)`.

**RTL.** Logical padding; icon order follows DOM; only `directional` icons flip.

**Do / Don't.** One primary per view · label is a verb ("Save changes", "احفظ") · don't use ghost for the primary path · don't put two primaries side by side · don't shrink lg below 48 on mobile.

**Known gaps.** Icon-only button is a separate component (IconButton), not a variant here.
