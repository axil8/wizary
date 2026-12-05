---
name: skullet
description: Loading states with Skullet (skullet.lochie.me, Lochie Axon, MIT): skeletons measured from the real content, so the skeleton takes exactly the content's space and nothing moves when data arrives. React, Vue, Svelte, web component and vanilla JS; one shimmer stream across the page; smart reveals; empty and error slots; remembered shapes; SSR without a flash. Use whenever you build or review a loading state, a skeleton, a list or card that fetches, Suspense fallbacks, or the "four states" (skeleton, empty, error, populated) in any web UI, including the studio kit's Skeleton and Shapes Canvas. Covers when to use it, theming from our tokens, RTL and Arabic rules, and the checks.
---

# Skullet: skeletons that are the content's shape

Library: [skullet.lochie.me](https://skullet.lochie.me) · [github.com/lochie/skullet](https://github.com/lochie/skullet) · `npm i skullet` · MIT · studied at v0.0.3 (early, so pin the exact version). Full API: `references/api.md` (the package README, copied with its licence).

Our rule (`spine` §2) is that every list has four states: skeleton, empty, error, populated. Skullet does the hardest of the four properly. It renders the real component with sample data, unseen, measures it, and draws a bar for every line of text and a block for every image and control. The skeleton is the content's own shape, so the populated state lands without a layout shift. Hand-drawn skeletons drift from the real layout the moment someone edits the component.

## When to use it

| Situation | Do |
|---|---|
| A web list, card, feed, profile or dashboard tile that fetches (React, Vue, Svelte, plain HTML) | `<Skeleton data={x} sample={SAMPLE_X}>{x => <Card x={x} />}</Skeleton>` |
| A refetch over data already on screen | `loading` over the data: the skeleton is drawn from what's there |
| React/Vue Suspense | `SkeletonSuspense` with the sample in `skeleton` |
| One fixed placeholder (an avatar before its row exists) | `SkeletonBox`, or a static `Component.Skeleton` |
| A loading wait over ~2 s | Still a skeleton, **plus** staged copy beside it (`spine` principles #10): "Reading the notes…". A skeleton alone isn't a conversation. |
| A button's own pending state, a progress you can measure, an upload | Not a skeleton: the control's own pending state or a progress bar |
| React Native / Expo, SwiftUI | Not available: it's web-only. Follow the same rules by hand (`animate-expo`) |
| Baly in Figma | It's code-only. In Figma the skeleton variant is still drawn by hand |

## Set it up once per app

```tsx
import { SkulletProvider } from "skullet/react";

<SkulletProvider mode="system" theme={theme} reveal="smart">
  <App />
</SkulletProvider>
```

`reveal="smart"` (the default) is the right call and matches emil's rules. A load under 150 ms shows no skeleton at all (no flash); someone mid-gesture gets content at once; a refetch gets a quick crossfade; otherwise pieces come in where their skeleton was, in reading order. Keep it unless a design review says otherwise.

### Theme from the system's tokens, never its defaults

Skullet reads plain custom properties, so bind them to semantic tokens in the app's CSS. No hex in components (`spine` §2):

```css
/* studio */
:root {
  --skullet-base: color-mix(in oklab, var(--text-primary) 7%, transparent);
  --skullet-highlight: color-mix(in oklab, var(--bg-primary) 60%, transparent);
  --skullet-radius: var(--radius-xs);
}
```

- **Baly:** base from `--bg-tertiary`, radius from the Baly radius token the real text block uses (`TOKENS.md`). Never studio values.
- **Colour:** one neutral family. A skeleton is never tinted with the accent (taste: one accent per surface, and a skeleton isn't it).
- **Motion:** `animation: "shimmer"` (one sweep across the page, the library's best feature) or `"pulse"`. Never two kinds of motion on one page. Speed `slow` (4 s) for content pages, `fast` for dense tools.

## RTL and Arabic (all Baly; studio when the project is Arabic-first)

- **Bars follow the layout by themselves:** they're measured from the rendered content, so right-aligned Arabic gets right-aligned bars. Check it once with `?skullet-debug`.
- **The shimmer has no RTL setting.** It always sweeps left → right, which reads as going backwards in an RTL interface (taste §7: motion reads in the direction of meaning). For RTL screens use `animation: "pulse"`, which has no direction. Don't fork the library to flip it. If it matters later, raise it upstream.
- **Fonts first.** Bars are measured from the font's own metrics (`ascender` to `descender` by default). Graphik Arabic (Baly) or the project's Arabic face has to be loaded before the first measure, or the bars come out at the fallback font's size. For Baly: if Graphik Arabic can't load, stop and report (Baly `DESIGN.md`). Arabic has tall ascenders and deep descenders, so keep the default text box; `x-height` bars look too thin for Arabic.
- **Sample data is Arabic too:** realistic name and amount lengths (long Iraqi names, IQD with separators), or the skeleton is the wrong width.

## The sample is a design decision

The `sample` decides the skeleton's shape, so write it like real content at **typical** length, not worst case (that's `break-ui`'s job). Lists get their usual count (3–6 rows, not 20). In development, Skullet logs a ready-made sample from your data's shape when one is missing. Paste it, then edit the lengths. Give every image a size (`width`/`height` or `aspect-ratio`), or it moves on load. Clear remembered shapes on sign-out with `forgetShapes()`.

## Accessibility (already right; don't break it)

While loading, the region is `aria-busy` and the skeleton is `inert` and hidden from screen readers. Pass `label="Loading orders"` (in the UI's language). Under `prefers-reduced-motion` everything holds still. In tests, query by role, not text: the sample's text is in the DOM while loading.

## Checks before you call it done

1. Throttle the network (Slow 4G) and watch the loading → populated change: nothing moves. `?skullet-debug` outlines every reveal and says whether the content shifted anything. The dev console warns when a skeleton and its content differ in size; fix every warning.
2. Fast network: no skeleton flash.
3. Empty and error states exist and are designed (`empty` + `emptyMessage`, `error`), with an action (KIT.md #13).
4. Light and dark; LTR and RTL if the product has both; reduced motion.
5. Film it for motion review like any transition (frame by frame around the reveal), not from a settled screenshot (taste §7).
