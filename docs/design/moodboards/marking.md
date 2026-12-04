# Moodboard: photo marking (capture → wait → result)

Mobbin, iOS, standard mode, queries `scan homework`, `quiz results score` (2026-12-03). Structure only.

| Reference | What we take |
|---|---|
| [Cal AI scan intro](https://mobbin.com/screens/c49552cc-b70f-497b-95d7-638c645e7855) | Before the camera: a short list of *how to get an accurate result* (icon + one line each), then one primary "scan now". → our three photo tips (whole answer in frame, good light, one question per photo). |
| [WhatsApp document scan](https://mobbin.com/screens/f32be422-4dd1-4a3f-bb6f-618206c5f70c) | One instruction line over the camera and a single shutter. We use the phone's own camera through `<input capture>` (works on every cheap Android browser) rather than a custom viewfinder. |
| [Brainly score](https://mobbin.com/screens/589c4de2-57d9-4dbe-8936-382eeb486e0d) | The score as a large `5 / 15` numeral with a small label above and one sentence below → our tally. Mascots, stickers and "NICE ONE!" rejected. |
| [DoorDash correct answers](https://mobbin.com/screens/f7c10a82-4eb3-401b-abe8-8414697d7789) | Per-item ✓/✗ rows under each prompt → per-step rows: status icon on the start side, then the reason, then the corrected step. |
| [Rover quiz done](https://mobbin.com/screens/b37ebddf-e79c-4d4b-95da-f4a72baa3003) | Small "4/4 correct" meta line above a short headline; one primary action at the bottom. |

**Rejected:** confetti, illustrations, full-screen colour backgrounds, colour-only correctness.

**Resulting structure:** Capture: question reminder (collapsed) → tips list → two buttons: "صوّر الحل" (camera) and "اختر من المعرض" → allowance line ("باقي لك 2 تصحيح اليوم"). Waiting: the photo thumbnail + staged copy that changes every ~2 s (نرفع الصورة → نقرأ خطك → نقارن مع سلّم الدرجات). Result: label "درجتك" → tally `3 / 5` → summary sentence → per-step rows → actions: "ليش؟ اسأل عن الحل" (sheet), "بلّغ عن خطأ", "صوّر مرة ثانية", "سؤال آخر". Errors keep the photo and offer retry; quota errors explain the limit and point to the PIN screen.
