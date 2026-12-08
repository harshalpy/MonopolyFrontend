## This is NOT the Next.js you know

This version has breaking changes - APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` - verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

## Project instructions

Next.js App Router website styled with Tailwind CSS v4 + shadcn/ui, dark only. The Express API lives in the
sibling `Backend` repo. Bun is the package manager; Next.js runs on Node.js.

Routes: `/`, `/how-to-play`, `/cards`, `/modes`, `/coin-tables`, `/get-the-app`, `/login`,
`/signup`, `/forgot-password`, `/reset-password`, `/settings`, `/play`, `/online`, `/room/[code]`, `/learn`,
`/daily`, `/profile`, `/players/[id]`, `/matches/[id]`.

Detailed, file-scoped rules live in `[.cursor/rules/](.cursor/rules/)`. Read the relevant rule
before changing code: `core.mdc`, `assets.mdc` (icons stay in `src/app/`; UI art in `public/`),
`security.mdc`, `nextjs-app-router.mdc`, `api-integration.mdc`, `platform-config.mdc`
(tunable values come from the Backend's `platform_config` inside each feature's API response),
`layering.mdc` (import direction between `app`, `features`, `components`, `lib`, and `services`).

```bash
bun run check                      # format, lint, unused code, typecheck, unit tests (must pass)
bun run build && bun run test:e2e  # for routing, rendering, or caching changes
```

Never commit secrets, expose server values through `NEXT_PUBLIC_`, or weaken lint/TypeScript
settings to pass checks.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes - APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` - verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Sibling repos

Deal Empire is three sibling repos (Backend, Frontend, Application), not a monorepo; the card
catalogue is `Backend/docs/CARDS.md`; game rules are implemented in `Backend/src/engine/` and
described in the Backend README "Rules engine" section. Local ports: Backend API
6060, WebSocket 6061, Frontend 8000, Expo Metro 8081, PostgreSQL 5432, Redis 6379.

The Backend README "API" section is the HTTP contract and `Backend/src/realtime/protocol.ts` the
WebSocket one. When an endpoint or message changes, update the Backend README first, then mirror
the shapes in `Frontend/src/schemas/` (plus `src/lib/api/` / `game-types`) and in `Application/src/schemas/`.

## Layering

`src/services/*` and `server-only` modules are imported only from `src/app/` (pages, layouts,
metadata). Features and components get server data as props, and Client Components call the
browser client in `src/lib/api/`. Features never import from `src/app/`. ESLint's
`no-restricted-imports` enforces this; see `.cursor/rules/layering.mdc`.
