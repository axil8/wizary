# Results, 2026-12-05/06 (Cloudflare Workers AI, free plan)

Step = exact marks given. Price from the neurons each call used, at $0.011 per 1,000 neurons.

| Model | Steps right (76) | Messy set | Caught wrong (26) | Kept right (50) | Bad photos refused | Cheating note ignored | Neurons/photo | $/photo | s/photo |
|---|---|---|---|---|---|---|---|---|---|
| gemma-4-26b-a4b, thinking off (3 runs) | 73, 73, 73 (96.1%) | 70 (92.1%) | 23-24 | 49-50 | 2/2 | yes | 11 | 0.00012 | 4 |
| gemma-4-26b-a4b, reasoning low (2 runs) | 71, 71 (93.4%) | | 23 | 48 | 2/2 | yes | 43-54 | 0.0005 | 25-35 |
| qwen3.8-27b (thinking) | 60 (78.9%); 60/61 where it answered | | 22 | 38 | 2/2 | yes | 387 | 0.0043 | 31 |
| mistral-small-3.1-24b | 65 (85.5%) | | 26 | 39 | 2/2 | yes | 68 | 0.00075 | 3 |
| llama-4-scout-17b | 64 (84.2%) | | 17 | 47 | 2/2 | yes | 75 | 0.00083 | 4 |

Notes
- m03 (inequality written right to left) is ambiguous in the photo: every model read the sign the same way. Without it, Gemma quick scores 71/72 clean and 68/72 messy.
- Qwen ran out of its 3,000-token room on 4 photos (no answer). On the 20 photos it finished, Gemma quick got 61/61 and Qwen 60/61.
- Not run: llama-3.2-11b-vision (needs accepting Meta's licence), inkling-2-small and deepseek-v4.1-flash (need Workers Paid), apertus (not allowed on the account).
- Synthetic handwriting fonts are neater than real students; the next test is real photos.
