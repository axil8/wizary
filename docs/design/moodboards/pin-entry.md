# Moodboard: PIN entry + settings (devices)

Mobbin, iOS, standard mode, queries `redeem code`, `devices settings` (2026-12-03). Structure only.

| Reference | What we take |
|---|---|
| [Muse redeem referral code](https://mobbin.com/screens/bd4a29ec-b557-4ebc-a496-52e4b0a8062c) | Code shown as boxes, error text directly under the code in the error colour, primary action at the bottom. We keep the inline error, but use **one** LTR field with a fixed `XXXXX-XXXXX` mask instead of 10 boxes (boxes break paste and Arabic keyboards). |
| [stoic. redeem](https://mobbin.com/screens/9749fcc8-69e2-41da-939d-51288b7655a0) | One sentence of what the code unlocks above a single field; disabled primary until the input is valid. |
| [ASOS gift voucher](https://mobbin.com/screens/a94785ce-0a21-4bb1-a554-5b844014b1cf) | An info line saying *where* the code comes from ("from your teacher") and a small label naming the length ("10-character code"). |
| [Cash App your devices](https://mobbin.com/screens/08b14817-3f6f-436d-bdab-da18126a833f) | "This device" section with a one-line status, then a plain-text explanation of device rules. → Settings: PIN status, `1 / 2` devices, "free this device". |
| [Muse devices](https://mobbin.com/screens/c0297fc5-e22e-4d5b-91e3-151b4b7f38f6) | Grouped settings rows with a section label above each card. |

**Rejected:** illustrations (gift boxes, palm trees), 10 separate boxes, toggles we do not need.

**Resulting structure:** PIN screen: title → one-line "the code comes from your teacher" → label + single LTR monospace-ish input with mask and `inputmode=text`, `autocapitalize=characters` → inline error under it (each server code has its own sentence) → sticky primary "فعّل الرمز". Settings: card "الاشتراك" (status, expiry date, devices `1 / 2`, markings left) → card "هذا الجهاز" (free this device, delete my practice data) → about + disclaimer.
