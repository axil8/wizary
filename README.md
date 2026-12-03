# وزاري · Wizary

Exam prep for Iraqi grade-9 students facing the ministerial maths exam: a solved question bank with marks per step, photo marking against the mark scheme, and an honest, dated map of past exam topics.

Unofficial. Not affiliated with the Iraqi Ministry of Education.

- Product: [`docs/product/PRD.md`](docs/product/PRD.md)
- How it is built: [`docs/TECH.md`](docs/TECH.md)
- Where it stands: [`docs/STATUS.md`](docs/STATUS.md)
- Design contract: [`DESIGN.md`](DESIGN.md)

## Run it

```bash
npm install
npm run db:migrate:local -w apps/api          # local D1 (in .wrangler/)
npm run db:seed:local -w apps/api             # sample questions
npm run dev                                   # API on :8787, web on :5173
```

Open http://localhost:5173. Without `ANTHROPIC_API_KEY` the app marks photos with a deterministic mock.

## Check it

```bash
npm run typecheck && npm test && npm run build
```

Tests run against a real local D1 and R2 (workerd through `wrangler`'s `getPlatformProxy`).
