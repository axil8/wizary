# Mobbin search: how to query (every repo)

Rule from Zaid (30 Oct 2026). Applies to `search_screens`, `search_flows` and `search_sections` everywhere: studio, Baly, client repos.

**Keep queries basic: one to three words.** Name the pattern, not the scenario.

| Do | Don't |
|---|---|
| `selfie verification` | `identity verification with ID document scan and selfie liveness check` |
| `empty profile` | `social video app new user empty profile with post your first video prompt` |
| `voice note` | `messaging app chat screen with voice note recording` |
| `TikTok feed` (app name + pattern, to pin one app) | `TikTok For You vertical video feed with right-side action rail` |
| `mod queue` (platform `web`) | `trust and safety content moderation review queue dashboard` |

- **Mode `standard` by default.** Use `deep` only when a short query keeps returning off-target screens, and say why.
- **Search smart, not long.** Several short searches (one per pattern) beat one long one. Use the parameters instead of words: `platform` for iOS vs web, `limit` 4–6, `exclude_screen_ids` to page past what you've seen. Use `search_flows` for multi-step journeys (onboarding, checkout, verification), `search_screens` for one state.
- **Look before you cite.** Judge the returned images, not the metadata. Keep what shows the pattern; drop the rest.
- **Take structure only:** hierarchy, states, behaviour, motion. Never colour, type, radius or LTR layout. Log what you took (project `DESIGN.md` "Observable decisions", or the brief / board).
- Mobbin screenshots are internal references; they don't go into client-facing material.
