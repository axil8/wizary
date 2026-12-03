# Status

## M0 — skeleton (2026-12-03)

**Done:** npm workspaces (`apps/api`, `apps/web`, `packages/shared`), Hono Worker with secure headers + Origin check, D1 schema, R2 binding, Vite/React/Tailwind RTL shell with studio tokens + wizary theme, KaTeX helper, digit check, CI, AGENTS.md/CLAUDE.md, DESIGN.md, TECH.md.

**How verified:** `npm run typecheck && npm test && npm run build` green locally (API tests on a real local D1 through `getPlatformProxy`).

**Not tested:** the CI workflow itself (runs on push); any deploy (no Cloudflare account or secret yet).

**Decisions:** see `docs/TECH.md` §10.

**Open questions for Zaid:**
- axil8/sarh could not be attached tonight (permission refused), so the skeleton follows `docs/stack.md`; compare with sarh when you can.
