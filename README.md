# Frontend

Next.js 16 (App Router) + React 19 + TypeScript. It is currently a single static page that says
**Hii**. Bun is the package manager; Next.js runs on Node.js. The Express API lives in the
sibling `Backend` repository; `.cursor/rules/api-integration.mdc` describes how to connect to it.

## Architecture

- `src/app/layout.tsx` (metadata, global styles) and `src/app/page.tsx` (the page). Both are
  Server Components and are prerendered at build time (`○ /` in the build output).
- **Cache Components + Partial Prefetching** are enabled (Next.js 16.4 defaults). When data is
  added, request-time work goes inside `<Suspense>`; see `.cursor/rules/nextjs-app-router.mdc`.
- Security headers (`nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`)
  are set in `next.config.ts`; no remote image hosts are allowed.

## Prerequisites

| Tool    | Version           |
| ------- | ----------------- |
| Node.js | 24 LTS (`.nvmrc`) |
| Bun     | ≥ 1.4.3           |

## Local ports

Shared across the three repositories:

| Service                                                    | Port | URL                                            |
| ---------------------------------------------------------- | ---- | ---------------------------------------------- |
| Backend API (`Backend`)                                    | 6060 | [http://127.0.0.1:6060](http://127.0.0.1:6060) |
| Frontend (`Frontend`)                                      | 8000 | [http://localhost:8000](http://localhost:8000) |
| Expo / Metro dev server (`Application`, Android, iOS, web) | 8081 | [http://localhost:8081](http://localhost:8081) |
| Frontend Playwright test server                            | 3100 | started by `bun run test:e2e`                  |

## Setup

```bash
bun install
bun run dev                     # http://localhost:8000
```

## Environment

No variables are required yet (`.env.example` explains the conventions). Only variables
prefixed `NEXT_PUBLIC_` reach the browser, and they are inlined at **build time**: never use them
for secrets.

## Commands

| Command                                   | What it does                                                                          |
| ----------------------------------------- | ------------------------------------------------------------------------------------- |
| `bun run dev`                             | Development server on port 8000                                                       |
| `bun run build` / `bun run start`         | Production build / serve it on port 8000                                              |
| `bun run check`                           | Format check, lint, unused code (Knip), typecheck, unit tests                         |
| `bun run lint` / `bun run lint:fix`       | ESLint (Next.js + maintainability + comment rules)                                    |
| `bun run lint:unused`                     | Knip: unused files, exports, dependencies                                             |
| `bun run typecheck`                       | Generate route types (`next typegen`), then `tsc --noEmit`                            |
| `bun run test` / `bun run test:watch`     | Vitest + React Testing Library (`tests/unit`)                                         |
| `bun run test:e2e:install`                | One-time: install Playwright's Chromium                                               |
| `bun run test:e2e`                        | Playwright (`tests/e2e`) against a production server on port 3100 (run `build` first) |
| `bun run format` / `bun run format:check` | Prettier write / verify                                                               |

## Debugging

`.vscode/launch.json` provides **Next.js: debug server-side**, **debug client-side** (Chrome),
**debug full stack**, and **Vitest: debug current test file**. Vitest cannot render async Server
Components; cover those with Playwright.

## Directory structure

```text
src/app/      layout.tsx, page.tsx, page.module.css, globals.css, favicon.ico
tests/        unit/ (Vitest)  ·  e2e/ (Playwright)  ·  setup.ts
public/       static files
```

## AI agent rules and skills

- `AGENTS.md`: the Next.js-managed block points agents at version-matched docs in
  `node_modules/next/dist/docs/`; the section below it covers project rules.
- `.cursor/rules/*.mdc`: core, security, TypeScript, code quality, comments, testing, App Router,
  API integration, documentation.
- `.agents/skills/` (pinned in `skills-lock.json`, reviewed before install):
  `vercel-react-best-practices` (vercel-labs/agent-skills), plus `test-driven-development`,
  `systematic-debugging`, `verification-before-completion` (obra/superpowers).
- Restore after cloning: `bunx skills experimental_install`. Update: `bunx skills update -p`.

## Quality gates

Husky's pre-commit hook blocks `.env` files and private keys, then runs lint-staged; commitlint (Conventional Commits) on the message, and typecheck +
unit tests on push. CI runs every check, the production build, and Playwright, with SHA-pinned
actions and read-only permissions. Dependabot proposes weekly grouped updates.

## Troubleshooting

| Symptom                          | Fix                                                         |
| -------------------------------- | ----------------------------------------------------------- |
| Port 8000 already in use         | Stop the other process or run `bunx next dev --port <port>` |
| `Link` href type error           | Run `bun run typecheck` to regenerate route types           |
| Playwright cannot find a browser | `bun run test:e2e:install`                                  |
