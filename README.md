# Deal Empire — Frontend

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![CI](https://github.com/harshalpy/MonopolyFrontend/actions/workflows/ci.yml/badge.svg)](https://github.com/harshalpy/MonopolyFrontend/actions/workflows/ci.yml)

Open-source web client for **Deal Empire**, a browser multiplayer property-deal card game.

**Not affiliated with Hasbro or Monopoly Deal** — see [`NOTICE`](NOTICE).

Stack: Next.js 16 (App Router) + React 19 + TypeScript, Tailwind CSS v4 and shadcn/ui (Radix,
Nova preset, Lucide, Geist). Dark-only UI. Bun is the package manager; Next.js runs on Node.js.
The API lives in the sibling [MonopolyBackend](https://github.com/harshalpy/MonopolyBackend)
repository. See [`CONTRIBUTING.md`](CONTRIBUTING.md) and [`SECURITY.md`](SECURITY.md).

## Architecture

- Routes: `/` (hero), `/how-to-play`, `/rules` (full Monopoly Deal–style rulebook),
  `/cards` (every card face, filterable by type),
  `/modes`, `/coin-tables`, `/get-the-app`, and the account
  pages `/login`, `/signup`, `/forgot-password`, `/reset-password`, and `/settings` (change your
  display name and photo; reached from the account menu at the top right), `/learn` (seven
  one-turn tutorial lessons) and `/daily` (the Daily Deal puzzle with its Coin prize per attempt, Coin balance, share grid, and
  leaderboard), `/profile` (your level road, medals, missions and achievements; from the account
  menu, with **Recent matches** and Load more) and `/players/[id]` (someone's profile, with a
  Like), and `/matches/[id]` (one finished match: places, each seat's net worth, sets, bank,
  steals, Vetoes and Mynt collected, duration, why it ended, and an on-demand play-by-play from
  `/matches/:id/events`; `noindex`). Content pages are
  prerendered; `/login` and `/signup` ask the Backend at request time (inside `<Suspense>`) which
  social sign-in buttons to show.
- **Route group `(marketing)`:** `src/app/(marketing)/` holds `/`, `/how-to-play`, `/rules`,
  `/cards`, `/modes`, `/coin-tables`, and `/get-the-app`. The parentheses keep the folder name out of the
  URL; the group exists so its `layout.tsx` (the only one that loads AdSense) wraps just those
  pages. Account, game, and puzzle routes sit directly in `src/app/`.
- **Accounts:** everyone signs up (no guest play). Log-in, sign-up, and the forgot-password form
  show Cloudflare Turnstile when `NEXT_PUBLIC_TURNSTILE_SITE_KEY` is set
  (`src/features/auth/turnstile.tsx`); its token goes in `x-captcha-response`. A `next=` return
  path must be a same-origin relative path: `safeCallbackUrl` (`src/features/auth/auth-next.ts`)
  refuses control characters and backslashes anywhere and anything `new URL()` resolves elsewhere.
- **Email verification:** Coin tables, the Comeback grant, daily rewards, and Daily Deal Coins
  answer `403 EMAIL_NOT_VERIFIED` until the email is verified. While `session.user.emailVerified`
  is false, a fixed top-right float (`FLOATING_NOTICE`) shows with **Resend**
  (`sendVerificationEmail`, landing on `/play`) - overlays the page, no second bar
  (`src/features/account/verify-email.tsx`). Confirm links in email are
  `/auth/verify-email?token=…` (`next.config.ts` rewrites that to the Backend auth handler).
  Password-reset links are `/auth/reset-password/:token` (same rewrite pattern). A
  failed link comes back as `/play?error=…` (or `/` when that was the callback), which the hub
  explains.
- **Profile photos:** `POST /me/avatar` and `DELETE /me/avatar` set and clear `users.image` on the
  server (`/api/v1/avatars/<id>.webp?v=<hash>`, `?v=` kept); Settings never sends `image` to
  `updateUser` and re-reads the session past Better Auth's 30 s cookie cache afterwards.
- **Coin tables:** `/coin-tables` pairs the pitch with one live tier table (from `GET /coin-tables`):
  pick a size, open a tier to see its entry, prize, and your balance after, join from that row,
  wait in the queue (polled every 2 s), and jump into the matched room; the table shows the pot
  and results show Coins won.
- **Game:** `/play` (quick game vs bots, create a room, join by code), `/online` (Play online:
  live list of open public rooms to join, and create a public room) and
  `/room/[code]` (lobby, live table, results). The table talks to the Backend's WebSocket
  gateway through `RoomConnection` (`src/features/game/room-connection.ts`): a fresh ticket per
  connection, reconnect with backoff, and messages queued until the socket opens. The server
  sends each seat its view and legal moves, so the client never runs game rules. Card faces are
  this site's `public/` files via `assetUrl()` / `deckArt()` (`public/cards/deck/<art>.webp`), keyed by the
  catalogue's `art` field. Every refused
  `room.join` is `ROOM_UNAVAILABLE` (or `RATE_LIMITED` past the failed-join cap): the room screen
  shows the message with **Back to Play** and stops. Close code `1008` (message flood) shows "Slow
  down" and reconnects with a longer wait each time; `4001` (signed out) never reconnects and goes
  to `/login?next=/room/CODE`. Malformed codes (anything but six letters or digits) are a 404.
- **Invites:** opening a shared `/room/CODE` link asks first (**Join room CODE** / **Cancel**),
  showing the host and seats from `GET /rooms/:code`; a gone code says the room isn't available.
  Create room, join by code, Play online, and a matched Coin table go straight in: they mark the
  code in `sessionStorage` (`src/features/game/direct-join.ts`), which a shared link can't carry,
  unlike a URL flag. A player already seated in the room (`room` in that response) rejoins at once.
- **Lobby:** Copy invite link and Show QR code (`qrcode.react`) for `/room/<code>`. The host of a
  free room opens **Edit settings** to change visibility, players, match length, turn timer,
  response window, format, and win goal; each pick sends `room.settings` and the UI shows the
  server's `room.state` (choices from `GET /rooms/options`; sizes below the seated count are
  disabled). Everyone else, and Coin tables, see read-only rule chips.
- **Ready checks and kicks:** with `requireReady` (from `GET /rooms/options`), every
  person but the host taps **I'm ready** (`room.ready`); seats show Ready / Not ready badges and the
  host's Start stays disabled with "Waiting for Rosa and Kai to get ready." (the server also
  refuses with `PLAYERS_NOT_READY`). Every room that isn't a Coin table is free, with or without
  friends, and has no daily limit.
  Removing a person kicks them: `room.kicked` sends them to `/play` with a notice, and a rejoin
  is refused like any unavailable room.
- **Emotes:** the table's smiley button sends `game.emote` with an id from `emotes.options`, then
  waits `emotes.cooldownMs`; each seat's latest emote pops as a bubble over its avatar
  (`src/features/game/table/emotes.tsx`). `RATE_LIMITED` shows in the error banner.
- **Bank now, place later:** tap a ringed card in your bank to place it (a Storefront or
  Skyscraper on a full set, a Twin Wild into a district; uses a play), or a ringed wild or upgrade
  on your table to move it to another set or back to the bank (also one play). Choices are the
  server's legal `place`, `moveWild`, `moveUpgrade`, and `bankUpgrade` moves (`table-moves.tsx`);
  the log reads `bank.placed`, `upgrade.moved`, and `upgrade.banked`.
- **Table keyboard:** `1`–`7` or `←`/`→` select a hand card, `B` bank, `L` lay, `U` use,
  `Enter` play, `Space` inspect, `Esc` cancel, `E` end turn, `?` the shortcuts popover. Arrow keys
  move through target choices in the play dialog and `Ctrl/⌘+Z` steps back a choice. Keys are
  ignored while typing or while a dialog or menu is open (`src/features/game/table/shortcuts.ts`).
- **Complete sets:** a complete set's column locks and gets a solid district-colour underline and
  filled dots (`table/column-marks.tsx`). Table SFX (`table-sfx.ts`) always play: a soft coin tick
  on bank, a place tap on lay or place from the bank, and a play tap on actions/rent/veto. The
  music toggle only pauses background music (50% volume after the first tap).
- **Live marketing values:** the hero, `/modes`, `/how-to-play`, and `/signup` read the Coin table
  sizes (`GET /coin-tables`, `src/services/coin-tables.ts`) and the default win goal and quickest
  match (`GET /rooms/options`, `getRoomDefaults` in `src/services/game.ts`) through `'use cache'`
  with `cacheLife("minutes")` and `cacheTag("coin-tables" | "rooms")`. While the Backend is down
  they return `null` and the copy drops the numbers.
- **Server caching:** `getCatalogue` and `getLessons` (`cacheLife("hours")`, tags `catalogue`,
  `tutorial`), `getRoomOptions` (`"minutes"`, `rooms`), and the social providers behind
  `getSocialProviders` (`"hours"`, `auth-providers`) use `'use cache'`. Failures throw and are
  never cached; `/daily` and `/learn` then render an offline notice at request time.
- **Browser API:** Client Components call `src/lib/api/<domain>.ts` (`rooms`, `coin-tables`,
  `progress`, `puzzles`, `matches`), built on `call()` in `src/lib/api/client.ts`: 10 s timeout,
  Zod validation, `ApiError { status, code }`, and "Try again in N seconds" for `429` with
  `Retry-After`.
- **Performance:** the React Compiler is on (`reactCompiler: true`). `PlayerAvatar`
  (`src/components/player-avatar.tsx`) renders every avatar and skips the image optimizer only for
  `/api/` uploads and data URLs. Table music is a 64 kbps MP3 fetched on the first tap or key. Card
  URLs come from `deckArt(art)` (`src/lib/deck-art.ts`); landing samples reuse the deck WebPs.
- **Accounts:** email and password, and Google, served by the Backend's Better Auth under
  `/api/v1/auth`. `next.config.ts` proxies `/api/*` to `API_BASE_URL`, so the session cookie is
  first-party and HttpOnly. Browser code uses `authClient` (`src/lib/auth-client.ts`); the header's
  `AccountMenu` shows Log in and Sign up, or the player's name with Settings and Log out. Server code calls the
  Backend only through `src/services/api-client.ts`.
- `src/app/layout.tsx` renders the shared `SiteHeader` and sets the `dark` class. There is no footer: every page fills
  the screen below the header.
- `src/components/ui/` holds shadcn/ui components. Add more with
  `bunx shadcn@latest add <name>`; they're owned code, so edit them freely.
- Theme tokens live in `src/app/globals.css` (shadcn CSS variables set to a neutral black
  palette, plus `gold`, `emerald`, `coral`, and `success`).
- **Cache Components + Partial Prefetching** are enabled (Next.js 16.4 defaults). When data is
  added, request-time work goes inside `<Suspense>`; see `.cursor/rules/nextjs-app-router.mdc`.
- Security headers (`nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`,
  `Strict-Transport-Security` (2 years, subdomains, preload), `Cross-Origin-Opener-Policy:
same-origin-allow-popups`, and a `Content-Security-Policy-Report-Only` allowing self, Cloudflare
  Turnstile, and the WebSocket origin from `REALTIME_URL`) are set in `next.config.ts`;
  `REALTIME_URL` is checked at config time by `realtimeOrigin` in `src/lib/config-urls.ts` (Zod,
  not `server-only`, since `next.config.ts` can't load `src/lib/env.ts`). Only Google
  profile photos are allowed as remote images. Next's inline scripts need `'unsafe-inline'` (no
  nonces with Partial Prerendering); switch the header to enforcing once a deploy reports no
  violations. `tests/unit/next-config.test.ts` snapshots the headers.
- **AdSense** (optional): set `NEXT_PUBLIC_ADSENSE_CLIENT` (`ca-pub-…`) so the `(marketing)`
  layout loads `adsbygoogle.js`. `AD_PAGES` in `src/lib/ad-pages.ts` lists the same paths for
  `next.config.ts`, which gives only those pages a CSP that allows Google's ad hosts. Account,
  game, and puzzle pages never allow them. `AdBoundary` reloads when leaving an ad page so the
  script is dropped. `public/ads.txt` must list your publisher; forks should replace the sample
  line. A new page goes in `(marketing)` and `AD_PAGES` only if it should show ads.
- **Universal and app links:** `/.well-known/apple-app-site-association` and
  `/.well-known/assetlinks.json` (route handlers, `application/json`, built by
  `src/lib/app-links.ts`) let `/room/*` and `/reset-password` open the app, per the Application
  README. They read `APPLE_TEAM_ID` and `ANDROID_SHA256_CERT_FINGERPRINTS` at build time and ship
  placeholders while those are unset.
- **Layering:** `src/services` and `server-only` modules are imported only from `src/app`; features,
  components, and `src/lib` can't import them or routes (ESLint `no-restricted-imports`,
  `.cursor/rules/layering.mdc`).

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
cp .env.example .env            # API_BASE_URL defaults to http://127.0.0.1:6060
bun run dev                     # http://localhost:8000 (start the Backend too for accounts)
```

## Environment

| Variable                           | Default                               | Purpose                                                                                               |
| ---------------------------------- | ------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `API_BASE_URL`                     | `http://127.0.0.1:6060`               | Backend origin for the `/api` proxy and server requests                                               |
| `SITE_URL`                         | `http://localhost:8000`               | Public origin for canonical URLs, `sitemap.xml`, `robots.txt`, share images                           |
| `REALTIME_URL`                     | `ws://127.0.0.1:6061/ws`              | The Backend's `PUBLIC_WS_URL`; `next.config.ts` puts its origin in the CSP `connect-src` (build time) |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`   | empty (off)                           | Cloudflare Turnstile site key for log-in, sign-up, and password reset (public, build time)            |
| `APPLE_TEAM_ID`                    | `APPLE_TEAM_ID` placeholder           | 10-character Apple Team ID in `apple-app-site-association` (build time)                               |
| `ANDROID_SHA256_CERT_FINGERPRINTS` | `SHA256_CERT_FINGERPRINT` placeholder | Comma-separated signing-certificate SHA-256 fingerprints in `assetlinks.json` (build time)            |

## Analytics

Vercel Web Analytics (`@vercel/analytics/next`) is mounted once in `src/app/layout.tsx` through
`src/components/site-analytics.tsx`. It reports only after **Analytics** is enabled for the project
in the Vercel dashboard. Before sending, it drops query strings and hashes (reset tokens) and
reports `/room/[code]` and `/players/[id]` instead of real codes and ids.

## SEO

`src/lib/seo.ts` holds the site name, description, keywords, and share image
(`public/brand/og-image.jpg`, 1200×630). Indexed pages export `pageMetadata({ title, description, path })`
(canonical URL, Open Graph, Twitter card); account and per-player pages export `privateMetadata(title)`
(`noindex`). Add new public routes to `INDEXED_ROUTES` so they appear in `sitemap.xml`, and private
prefixes to `PRIVATE_PATHS` so `robots.txt` blocks them. The home page carries JSON-LD
(`WebSite`, `Organization`, `VideoGame`).

Metadata route files in `src/app/`:

- `sitemap.ts` serves `/sitemap.xml` from `INDEXED_ROUTES` (absolute URLs on `SITE_URL`).
- `robots.ts` serves `/robots.txt`: allow everything except `PRIVATE_PATHS`, plus the sitemap URL.
- `manifest.ts` serves `/manifest.webmanifest` (name, theme colour, `icon.png` / `apple-icon.png`)
  so the site can be installed.
- `.well-known/apple-app-site-association/route.ts` and `.well-known/assetlinks.json/route.ts`
  serve the iOS universal-link and Android app-link files (see "Universal and app links" above).

Server variables are validated in `src/lib/env.ts` (`server-only`); `REALTIME_URL`, which only
`next.config.ts` reads, is validated by `src/lib/config-urls.ts` (an http(s) or ws(s) URL). Only variables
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
| `bun run audit`                           | `bun audit --audit-level=high`, minus the advisory below that has no fix              |

## Previewing the game screens

The lobby, table, and results need a signed-in seat in a live room. In development,
[http://localhost:8000/dev/table](http://localhost:8000/dev/table) renders the real `Lobby`,
`TableScreen`, and `Results` on fixture data (`src/features/dev/`) with every move stubbed, so
layouts can be checked without the Backend or an account:

| Query            | Effect                                                      |
| ---------------- | ----------------------------------------------------------- |
| `view=table`     | The live table (default); also `lobby`, `results`           |
| `players=2`..`5` | Seats at the table (default 3)                              |
| `myTurn=1`       | Your turn (playable hand, End turn); for `results`, you win |

The route calls `notFound()` when `NODE_ENV` is `production`, and `/dev/` is in `PRIVATE_PATHS`
(blocked in `robots.txt`, never in the sitemap).

## Debugging

`.vscode/launch.json` provides **Next.js: debug server-side**, **debug client-side** (Chrome),
**debug full stack**, and **Vitest: debug current test file**. Vitest cannot render async Server
Components; cover those with Playwright.

## Deploy

The site deploys to **Vercel** as a Next.js project with `Frontend` as the root directory (Bun is
picked up from `bun.lock`; Node.js 24 from `.nvmrc` / `engines`).

1. **Environment variables** (Project → Settings → Environment Variables, for Production and
   Preview). Most are read at build time, so redeploy after changing any of them:

    | Variable                           | Production value                                                                                   |
    | ---------------------------------- | -------------------------------------------------------------------------------------------------- |
    | `API_BASE_URL`                     | The Backend's public `https://` origin                                                             |
    | `REALTIME_URL`                     | The Backend's `wss://` gateway URL, identical to its `PUBLIC_WS_URL`                               |
    | `SITE_URL`                         | Public site origin (must match the host after redirects), e.g. `https://www.example.com`           |
    | `NEXT_PUBLIC_TURNSTILE_SITE_KEY`   | The Cloudflare Turnstile site key paired with the Backend's `TURNSTILE_SECRET_KEY`                 |
    | `NEXT_PUBLIC_ADSENSE_CLIENT`       | Optional `ca-pub-…`; omit locally. Production needs this for ads; update `public/ads.txt` to match |
    | `APPLE_TEAM_ID`                    | The Apple Developer Team ID, for universal links                                                   |
    | `ANDROID_SHA256_CERT_FINGERPRINTS` | The release and upload signing-key fingerprints, for app links                                     |

2. **Custom domain:** add your apex and `www` under Project → Domains, set `SITE_URL` to the
   canonical host after redirects, and add both origins to the Backend's `CORS_ORIGINS`.
3. **API proxy:** `next.config.ts` rewrites `/api/*`, `/auth/verify-email`, and
   `/auth/reset-password/:token` to `API_BASE_URL`, so the browser only ever
   talks to this origin and the Better Auth session cookie stays first-party. The Backend must be
   reachable from Vercel over HTTPS; the WebSocket connects straight to `REALTIME_URL`.
4. **CSP:** production should ship an enforcing `Content-Security-Policy` (already set in
   `next.config.ts`). After deploy, spot-check `/room/<code>`, Turnstile log-in, and an ad page
   for console violations.
5. Enable **Analytics** for the project if you want Vercel Web Analytics (see "Analytics").

## Rollback

Use Vercel's **Instant Rollback**: Project → Deployments, open the last good production
deployment, and choose **Instant Rollback** (or run `vercel rollback <deployment-url>`). It
re-points the production domains at that build with its original build-time environment, with no
rebuild. Vercel then stops auto-assigning new production deployments to the domains until you
promote one again. A rollback doesn't touch the Backend; if the bad release came with an API or
WebSocket change, roll the Backend back to a matching version too.

## Directory structure

```text
src/app/                 routes (/login, /signup, /forgot-password, /reset-password, /settings,
                         /play, /room/[code], /online, /learn, /daily, /profile, /players/[id],
                         /matches/[id]), icon.png, apple-icon.png (Next metadata - see assets.mdc),
                         layout.tsx, error.tsx, not-found.tsx, globals.css,
                         manifest.ts, sitemap.ts, robots.ts
src/app/(marketing)/     /, /how-to-play, /cards, /modes, /coin-tables, /get-the-app (AdSense layout)
src/app/(dev)/           /dev/table: development-only preview of the game screens (404 in production)
src/app/.well-known/     apple-app-site-association and assetlinks.json route handlers
src/components/ui/       shadcn/ui components (button, badge, card, sheet, popover, input, …)
src/components/          site-header/ (navbar, account menu, mobile sheet), page-shell.tsx,
                         player-avatar.tsx, site-analytics.tsx (Vercel Analytics),
                         ad-boundary.tsx (reload after leaving an ad page)
src/features/landing/    hero, how-to-play, cards (/cards gallery), modes, coin-tables,
                         get-the-app, marketing-copy (copy built from the Coin table and
                         room-option APIs)
src/features/auth/       auth card, login / sign-up / password forms, Google button, Turnstile
src/features/account/    settings / display name and photo, wallet, daily rewards, verify email
src/features/play/       play hub (server shell + client leaves), create room, join by code
src/features/online/     Play online hub: open public rooms, create a public room
src/features/game/       lobby (invite QR, host settings), table (threat rings, card hints, set
                         marks, keyboard shortcuts, emotes, bank placements), room connection
src/features/profile/    profile screen: level road, medals, missions, record, likes
src/features/matches/    recent matches (profile) and the match detail page
src/features/coin-tables/ Coin table matchmaking panel (picker, confirm, queue), Comeback grant
src/features/puzzles/    tutorial (/learn) and Daily Deal (/daily): puzzle table, account gate
src/features/dev/        fixtures (catalogue, table, lobby, results) for the /dev/table preview
src/lib/                 utils.ts (cn), auth-client.ts (browser), api/ (browser API client by
                         domain: client, rooms, coin-tables, progress, puzzles, matches),
                         ad-pages.ts (AdSense paths), app-links.ts (.well-known bodies),
                         config-urls.ts (REALTIME_URL check for next.config.ts),
                         floating-notice.ts, deck-art.ts, use-page-visible.ts (pause polls in
                         background tabs), env.ts and seo.ts (server-only)
src/services/, schemas/  server-only Backend client and Zod schemas for its responses
tests/                   unit/ (Vitest)  ·  e2e/ (Playwright)  ·  setup.ts
public/                  brand/, cards/deck/, coins/, illustrations/, achievements/, audio/
                         (with CREDITS.txt), bots/, ads.txt
design/                  source art, not served: cards/deck/ (58 PNG masters), achievements/,
                         bots/, audio/, table-felt.jpg
```

Source art lives in `design/` (not served). Export into `public/` when shipping. App favicons stay
in `src/app/` (Next metadata files). Every track in `public/audio/` is credited (title, author,
source, licence) in `public/audio/CREDITS.txt`; add a line there when you add audio.

## AI agent rules and skills

- `AGENTS.md`: the Next.js-managed block points agents at version-matched docs in
  `node_modules/next/dist/docs/`; the section below it covers project rules.
- `.cursor/rules/*.mdc`: core, assets, security, TypeScript, code quality, comments, testing,
  App Router, API integration, platform config, layering, documentation.
- `.agents/skills/` (pinned in `skills-lock.json`, reviewed before install):
  `vercel-react-best-practices` (vercel-labs/agent-skills), plus `test-driven-development`,
  `systematic-debugging`, `verification-before-completion` (obra/superpowers).
- Restore after cloning: `bunx skills experimental_install`. Update: `bunx skills update -p`.

## Quality gates

Husky's pre-commit hook blocks `.env` files and private keys, then runs lint-staged; commitlint (Conventional Commits) on the message, and typecheck +
unit tests on push. CI runs every check plus `bun run audit`, the production build, Playwright,
and a gitleaks secret scan over the whole history, with SHA-pinned actions and read-only
permissions. Dependabot proposes weekly grouped updates.

**Ignored advisory.** `bun run audit` skips one high advisory that has no patched release, so an
override can't fix it; drop the `--ignore` once a fix ships: `braces` ≤ 3.0.3,
[GHSA-vfj7-8cjw-p6xm](https://github.com/advisories/GHSA-vfj7-8cjw-p6xm) (deeply nested patterns
exhaust the stack). 3.0.3 is the latest release. It comes through `micromatch` in
`eslint-config-next` and the `shadcn` CLI, dev tools that only expand the project's own glob
config; it isn't in the site bundle and never sees user input.

## Troubleshooting

| Symptom                          | Fix                                                         |
| -------------------------------- | ----------------------------------------------------------- |
| Port 8000 already in use         | Stop the other process or run `bunx next dev --port <port>` |
| `Link` href type error           | Run `bun run typecheck` to regenerate route types           |
| Playwright cannot find a browser | `bun run test:e2e:install`                                  |

## License

MIT; see [LICENSE](LICENSE). Third-party audio keeps its own licence, listed in
`public/audio/CREDITS.txt`.
