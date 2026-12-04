# Moodboard: internal review queue (teacher verification)

Mobbin, web, standard mode, query `moderation queue` (2026-12-04). Structure only.

| Reference | What we take |
|---|---|
| [Google Classroom to review](https://mobbin.com/screens/1af1974a-ea2a-4a50-b94f-16da45a502ad) | Tabs "To review / Reviewed", then rows with a title and a one-line meta (class, due date) → queue rows: question first line + `2025 · الدور الأول · 5 درجات` + report count. |
| [Slite reported answers](https://mobbin.com/screens/69bdabb6-d500-477b-946c-bae4c0bd7c24) | Reported items live in the same queue as missing items, as a filter → drafts and student reports share one queue, reports flagged. |
| [Stripe Radar reviews](https://mobbin.com/screens/2c5ac1d2-c3e5-42ae-9394-88445d4e7dd7) | Empty state that says why the queue is empty and what puts items in it. |

**Resulting structure (`/review`, internal):** token field (kept for the browser session only) → queue (four states) → item editor: rendered preview of the statement and each step (KaTeX) next to its editable source, marks per step with the running total, notes → three actions: «اعتماد» (past-paper only), «حفظ التعديل», «رفض». After a decision the next item opens, so a teacher can keep a steady pace toward 50/hour.
