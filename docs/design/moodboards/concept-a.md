# Moodboard: Concept A, "Daily coach" (المدرّب اليومي)

Mobbin MCP, iOS, mode standard, 4 Dec 2026. Queries: `study plan`, `daily goal progress`, `weekly report`.
Contract: `DESIGN.md` (studio · wizary theme). References are for structure, never for look: our look stays warm paper + ink indigo + the mark tally.

| Reference | What to take | What to leave |
|---|---|---|
| [Brilliant: learning plan](https://mobbin.com/screens/10af6f6b-f0e0-4104-8551-289cbeca755c) | A finite, ordered path with one "start here" step lit and the rest dimmed. → our **plan to exam day**: weeks as a vertical path, this week lit. | Illustrated tiles and gradients. |
| [Headway: plan step card](https://mobbin.com/screens/c5478ea6-a3f9-43a6-b857-116fafc4f99f) | "Finish 1 of 3" framing on today's card. → «اليوم: 2 من 5». | Carousel; book-cover art. |
| [Imprint: set a daily goal](https://mobbin.com/screens/7ccfb1ff-2d36-44f5-bb5a-5132de925072) | Three time-boxed choices in one tap (2 / 5 / 10 min). → onboarding asks «كم دقيقة يومياً؟» 15 / 25 / 40. | Chat-bubble coach voice. |
| [Neo Financial: goal ring](https://mobbin.com/screens/b2341ff3-9878-4bd7-98aa-32232581047a) | One big arc, value **with its maximum** under it (`$2.00 / $3.00`). → readiness arc `62 / 100` with the tally rule. | Toast styling. |
| [Fitbit: today ring + coach note](https://mobbin.com/screens/59bc2882-bb6b-4964-aaa7-00defb0b42a4) | A ring on top, then a short written note explaining what today means. → under the readiness arc: «خسرت أغلب درجاتك في خطوة التعويض». | Multiple competing rings; "Ask Coach" FAB. |
| [Atoms: progress](https://mobbin.com/screens/e4401680-581f-4705-afe7-0a62921d4afd) | Calm big number + stacked bar + "Share" on the card. → weekly card for the parent, shareable. | Identity copy. |
| [Imprint: streaks & goals](https://mobbin.com/screens/b8a45b5a-177f-48dc-b6af-19fe969afd03) | The **week row of 7 days** as plain dots. | **The flame, freezes and "bronze".** DESIGN.md bans streaks: we show days practised this week (e.g. 5 / 7), never a counter that resets to 0. |

**Decisions for the prototype**
- Home = the plan. Order of the screen: countdown in weeks → readiness arc → today's 5 → mistakes due.
- The motivator is **marks recovered** («استرجعت 7 درجات هذا الأسبوع»), not points.
- Per-step result rows follow the existing Mark screen exactly (✓/✗ + words + corrected step).
