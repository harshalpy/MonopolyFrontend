# Contributing

Thanks for helping improve Deal Empire.

## Setup

1. Install **Node.js 24** (see `.nvmrc`) and **Bun ≥ 1.4.3**.
2. Copy `.env.example` to `.env` and point `API_BASE_URL` / `REALTIME_URL` at a running Backend.
3. `bun install`
4. `bun run dev` (http://localhost:8000)

## Checks

Before opening a PR:

```bash
bun run check
bun run test:e2e   # optional but appreciated for UI/routing changes
```

Use [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`, …).

## Scope

- Keep AdSense and its CSP on marketing routes only (`src/lib/ad-pages.ts` + `(marketing)` layout).
- Do not commit `.env`, keys, or real publisher/API credentials.
- Respect the trademark notes in [`NOTICE`](NOTICE): this is not a Hasbro product.

## Pull requests

- Describe what changed and why.
- Link related issues.
- Keep diffs focused; avoid drive-by refactors.
