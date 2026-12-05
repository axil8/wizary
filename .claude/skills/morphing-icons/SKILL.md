---
name: morphing-icons
description: Icons that transform instead of swap. Every icon is the same three SVG lines, so any icon can morph into any other (menu → cross, play → pause, arrow → check); icons that are one shape at different angles (arrows, chevrons, plus/cross) rotate instead of morphing. From Benji Taylor's "Morphing icons with Claude" (benji.org/morphing-icons-with-claude), reimplemented as our own dependency-free core (`assets/morph.js`), a React wrapper and a sequencer to test every pair. Use when a control's icon changes state (open/close, play/pause, copy → done, expand/collapse, submit → success), when building icon motion into a component kit or the Shapes Canvas tool, or when someone asks for icon morphs, animated icons, or "the hamburger that turns into an X".
---

# Morphing icons

Source: [Morphing icons with Claude](https://benji.org/morphing-icons-with-claude), Benji Taylor, 13 Jan 2026. The article has no licence, so nothing here is copied. `assets/` is design-ops' own implementation of the technique it describes.

## Should it morph at all? (family-values + emil first)

A morph explains a change of state on the **same control**: menu ↔ close, play ↔ pause, plus → cross, copy → check, chevron down ↔ up, upload → done. If the icon changes because the control changed meaning (a different button), swap it. Keyboard-driven and high-frequency toggles get the fast version or none (`emil-design-eng`). A decorative morph that loops by itself is marketing (`stageshow`, motion-stack), not product UI.

## The technique

1. **Three lines, always.** Every icon is exactly three `<line>`s on a 14×14 grid. An icon that needs fewer lines collapses the extras to a **hidden point** (zero length, opacity 0). Because every icon has the same structure, any icon can become any other. This is the key constraint: without it the agent reaches for a crossfade (`AnimatePresence`), which is a swap, not a transformation.
2. **Rotation groups.** Icons that are the same shape at different angles share their lines and differ only by `rotation`: arrows at 0/90/180/270, chevrons the same, plus/cross 45° apart. Inside a group, rotate the whole svg the short way round. Morphing the coordinates there bends the lines; rotating "just works".
3. **Across groups the lines move.** Bake the current rotation into the coordinates (so nothing visibly jumps), then tween the 12 numbers plus opacity. Arrow → check is the showpiece.
4. **Order the lines on purpose.** Line *i* of one icon becomes line *i* of the next, so give lines with the same job the same slot: the arrow's two head strokes and the chevron's two strokes share slots 2–3, so arrow → chevron just drops the shaft. Put a hidden point where its line should grow from (the check's spare point sits on its vertex, not in the middle).
5. **Timing:** 300 ms, `cubic-bezier(0.32, 0.72, 0, 1)` (fast departure, long settle), for both rotation and morph. Stroke 1.5 on the 14 grid with round caps, so rounded ends stay rounded while a line stretches (taste §7).
6. **Interruptible.** A new state starts from wherever the icon is now. A turn that is interrupted aims at the new angle itself, never old + delta, so it always lands square.
7. **Reduced motion:** snap to the new icon.
8. **RTL:** direction icons mirror by name (`forDir('arrow-right', 'rtl')` → `arrow-left`), which is a rotation in its group. Play stays pointing right in RTL (media controls aren't mirrored); check, plus, menu and the rest don't mirror.

## Files

- `assets/morph.js`: the core. `mountMorphingIcon(el, { icon, size, stroke })` → `.set(name, { animate })`. Exports `ICONS` (21 icons), `forDir`, `DURATION`, `EASE`. No dependencies.
- `assets/MorphingIcon.tsx`: React wrapper, `<MorphingIcon icon={open ? 'cross' : 'menu'} />`.
- `assets/sequencer.html`: the article's test tool. Pick icons, click the preview (or press space) to step through them. `python3 -m http.server` in `assets/`, open `/sequencer.html?seq=menu,cross,arrow-right,check&size=48`. `window.__morph.set(name)` is there for filming.

## Adding an icon

1. Draw it on the 14 grid with three strokes (or fewer, plus hidden points). If it's another one's shape at an angle, add it to that group with a `rotation` instead.
2. Line up the slots with the icons it will most often morph to or from (step 4).
3. **Watch it.** Open the sequencer with the new icon next to its likely partners and step through every pair both ways. Then film it: step a fake clock in 50 ms ticks and lay the frames out as a sheet (the way `stageshow`'s `film.mjs` does), and look at the in-between frames. A morph can be correct at both ends and ugly at 50 ms.

## The lesson for agents (from the article)

The model optimised for *working*, not *feeling right*. "Arrows should rotate, not morph" came from watching the transitions, not from the code. So: build the test tool (the sequencer) first, watch every pair, describe what feels off in words ("the lines bend: it should rotate"), and fix the data or the grouping, not the easing. The article's starting prompt, for a fresh build in another stack:

> Build an icon component where any icon can smoothly morph into any other. Every icon should use exactly three SVG lines. Icons that need fewer lines collapse the extras to invisible center points. For icons that are the same shape at different rotations (like arrows), use rotation instead of coordinate morphing.

## Limits

- Three lines can't draw everything: no curves, no filled glyphs. It's for the small set of state icons, beside a full icon set (Phosphor in the studio kit, the product's own set elsewhere). Don't redraw a whole icon library in three lines.
- With 21 icons there are 420 ordered pairs, and some have awkward middles. Fix the pairs that ship in a real control; leave the rest.
- The look comes from the system: `currentColor`, the system's icon size tokens; stroke 1.5 at 14 ≈ 2 at 20.
