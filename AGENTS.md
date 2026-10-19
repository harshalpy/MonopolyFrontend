## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

## Project instructions

Next.js App Router frontend (currently a single static page). The Express API lives in the
sibling `Backend` repo. Bun is the package manager; Next.js runs on Node.js.

Detailed, file-scoped rules live in `[.cursor/rules/](.cursor/rules/)`. Read the relevant rule
before changing code: `core.mdc`, `security.mdc`, `nextjs-app-router.mdc`, `api-integration.mdc`.

```bash
bun run check                      # format, lint, unused code, typecheck, unit tests (must pass)
bun run build && bun run test:e2e  # for routing, rendering, or caching changes
```

Never commit secrets, expose server values through `NEXT_PUBLIC_`, or weaken lint/TypeScript
settings to pass checks.
