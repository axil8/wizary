# Rauno's Field Notes, distilled

Last note recorded: **#5** (checked 2026-09-28). Source: https://rauno.me/notes/N. Paraphrased; read the originals for the recordings.

Each entry: the problem → what failed and why → the move → the rule to reuse.

## #1 Jumping back through a long chat (AI chat composer)
- **Problem:** after a long answer you're left at the bottom and have to scroll up blindly to find where it started.
- **Failed:** a "scroll up one message" button next to the existing "scroll to bottom" one. It works but only steps one message at a time, overshoots, and crowds the composer. Collapsing the agent's messages into a live minimap caused layout jank. Delaying the non-target messages made them look thrown across the page. Moving the textarea offscreen gave too many moving parts.
- **Move:** use the conversation as its own map. Blur the conversation and animate the user's own messages into a stack near the composer. Pressing one scrolls there, keeps its hover state for the duration of the scroll, and only then unblurs. Long messages clamp to about two lines. Keep the entry point (search icon) visible.
- **Rule:** make the content the navigator. Label navigation with the user's own words, not AI summaries. Hold the selection state until the motion lands. Change as few things on screen at once as possible.

## #2 Vercel project cards
- **Problem:** dense dashboard cards took too much vertical space and showed one fixed metric.
- **Moves:** tighten padding and put related data on the same line; drop data that's nearly always the same (the branch, almost always `main`). The result gained a whole extra grid row. Replace the repeated `···` button with a context menu on the whole card, which has a bigger target and less repetition. Then mirror the same actions in a regular dropdown on the detail page so discoverability isn't lost. For custom widgets, two rows of space instead of one ended the layout fight. Each widget got a distinct visual *character* so it could be scanned by shape, not just by text or colour. The widget switcher previews other widgets' data, and in empty states it explains and enables the feature.
- **Rule:** remove what's always the same. A context menu is a shortcut, never the only path. Scannable things differ in shape. Empty states sell and enable the feature.

## #3 Posters for History of Software Design
- **Process:** start by playing with the shapes of the words; accept happy accidents; choose a font for its meaning (Arial as an homage to system fonts); swap colour when contrast fails (blue → yellow). Gather references when your own drawing is weak, keep iterating hand positions until one reads as optically centred, and fix a foreign-looking photo by adjusting its contrast and brightness to the scene.
- **Rule:** in expressive work, iterate in the medium, fix contrast before style, and make supporting imagery belong through tone matching. Studying masters (Jacqueline Casey) is part of the process, not a detour.

## #4 Feature Flags → Entities tab
- **Process:** screenshot the real app and assemble it in Figma, using real data and real states. Rough approximations distract, and a GUI changes direction faster than prompting an agent.
- **Moves:** give a vague name (Entities) a two-row header with an explanation. Remove the outer container on a border-heavy page and make the entity key and label a section header. Fields that can't be edited after creation become plain table-like text; editable ones use *ghost inputs*. When a new row is created at the end of the page, temporarily extend the page height so the new input can scroll to the middle of the screen. Ghost inputs nudge their neighbours when focused so the focus ring has room. Show errors in a red tooltip at the field. In production, fresh eyes caught that the gray highlight belonged on the section header.
- **Rule:** remove borders before adding them. If something can't be edited, don't style it as an input. Make room for the scroll you trigger. Get a second pair of eyes after implementation.

## #5 Stacked notice cards in the Vercel sidebar
- **Problem:** several promo/notice cards in a narrow sidebar need navigation, and arrow buttons fit nowhere next to the dismiss ×. There were 50+ iterations.
- **Move:** stack the cards so *the cards are the controls*. Hovering the front card lifts the next one slightly as a hint. Hovering a peeking card shows its title, and the hint doesn't repeat once learned. Pressing advances one card at a time, and an invisible padded hit area makes the back cards easy to hit so you can cycle without moving the mouse. A stack below was dropped because it sat too close to the primary action. For the crossfade, only the *exiting* card fades, then jumps to the back of the queue; swapping z-index was janky. For "dismiss all": hovering × collapses the peeking cards (so it clearly means all) and shrinks the front card, with no tooltip. Scaling was chosen over moving because moving would shift the target out from under the pointer.
- **Rule:** when controls won't fit, make the content the control. Hint once, then stop. Crossfade with one moving part. Communicate scope through motion, not a tooltip. Never move a target out from under the pointer.
