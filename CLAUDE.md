# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Keeping this file up to date

This file is only useful while it matches reality. When a change you make would make a statement here stale, update CLAUDE.md in the **same** change — don't leave it for later. Watch especially for:

- **Versions / tooling** — framework or language versions, package manager, lint/format tooling (`Repository Structure`, `Key Patterns`).
- **Commands / scripts** — added, renamed, or removed `package.json` scripts, shell scripts, or `./migration` usage (`Frontend Commands`, `Backend Commands`, `Migrations`).
- **Paths** — moved or renamed files referenced here (e.g. `getBackendUrl`, `getUserFromSessionCookie`, the `db-types` directory).
- **Architecture** — new/changed backend endpoints, Redis channels, data sources, Firestore collections, or auth flow (`Architecture & Data Flow`).
- **Env vars** — new required variables or changed defaults (`Environment Setup`).
- **Conventions** — changes to commit/branch conventions, the PR template, or the GraphQL/`docs/EXPLORER_LINKS.md` regeneration rule.

If a change touches developer-facing setup or workflow, also check whether `README.md`, `tavla/README.md`, `backend/readme.md`, or `docs/` need the same update. When unsure whether something belongs here, prefer a short, factual line over silence.

## What is Tavla

Tavla is a free, real-time public departure board service for Norwegian public transport (Entur). Users create customizable boards for any transit stop in Norway, configure appearance, and share them via public URLs.

## Repository Structure

Monorepo with two main applications:

- **`tavla/`** – Next.js 16 frontend (React 19, TypeScript, Tailwind CSS, Firebase emulator in dev)
- **`backend/`** – Rust/Axum API server: thin layer between frontend and Redis pub/sub for real-time board updates
- **`redirect/`** – Rust redirect service for custom board URLs
- **`tavla/migrations/`** – Python migration scripts for Firestore

This repo is the **admin/configuration app** where boards are created and edited. The public-facing board display (what renders on the screens) lives in a separate repo: [`entur/tavla-visning`](https://github.com/entur/tavla-visning). Run it locally to preview boards.

## Frontend Commands (`tavla/` directory)

```bash
yarn install --frozen-lockfile   # Install dependencies
yarn dev:persist                 # Start dev server + Firebase emulators (recommended, persists .db)
yarn dev                         # Start dev without state persistence
yarn dev:readonly                # Start dev loading .db, but never write back (e.g. after restoring prod data)
yarn fix                         # Fix lint + format (Biome)
yarn lint                        # Check only
yarn typecheck                   # TypeScript check
yarn test                        # Run unit tests (Vitest `unit` project, run mode)
yarn test:watch                  # Run unit tests in watch mode
yarn test:firestore              # Run data-layer integration tests against a Firestore emulator
yarn generate                    # Regenerate GraphQL types (run after schema changes)
yarn build                       # Build (dev)
yarn build:prod                  # Build for production
```

Unit tests use Vitest (`*.test.ts`, co-located). CI runs `yarn lint`, `yarn typecheck` and `yarn test`.

Data-layer integration tests (`src/firestore/*.test.ts`) are a separate Vitest project (`firestore`), excluded from `yarn test`. `yarn test:firestore` (`scripts/test-firestore.mjs`) picks a free port with `e2e/pick-ports.mjs`, writes `firebase.firestore-test.json` and runs Vitest inside `firebase emulators:exec --only firestore` with the emulator-only project `demo-tavla-test`, so it never touches `dev:persist`'s emulator or `.db`. `src/firestore/test/setup.ts` refuses to run unless `FIRESTORE_EMULATOR_HOST` is set and `GOOGLE_PROJECT_ID` is `demo-tavla-test`, and clears the emulator before every test; create test data with the helpers in `src/firestore/test/testData.ts`. `server-only` is aliased to an empty module in this project, and `logToGcp` is a no-op when `NODE_ENV=test`. CI runs these in the `firestore-integration` job in `ci-frontend.yml`.

```bash
yarn test:e2e             # Playwright E2E against Firebase emulators
yarn test:e2e:ui          # interactive UI mode
yarn test:e2e:install     # one-time browser install
```

Playwright's `webServer` wraps `next dev` in `firebase emulators:exec`, so the emulator suite is started/stopped automatically. Specs live in `tavla/e2e/`. Global setup at `tavla/e2e/global-setup.ts` resets emulator state and seeds a test user + starter board on every run.

`playwright.config.ts` picks fresh OS-assigned free ports for the Auth/Firestore/Storage/UI emulators and the Next dev server on every run (via `e2e/pick-ports.mjs`, cached per-run in `e2e/.ports.json`) and writes them into a generated `firebase.e2e.json`. This is deliberate: it keeps `yarn test:e2e` fully isolated from a concurrently running `yarn dev:persist` (which always uses the fixed ports below), so a local test run can never reset or overwrite `dev:persist`'s persisted `.db` state. `next.config.js`'s `distDir` is also overridden (`NEXT_DIST_DIR=.next-e2e`) so the e2e Next process doesn't collide with `dev:persist`'s dev-server lock.

Dev URLs (for plain `yarn dev`/`yarn dev:persist`, not e2e): App at `http://localhost:3000`, Firebase Emulator UI at `http://127.0.0.1:4000/`

## Design system

When working with Entur components, branding, or accessibility, read and follow:
https://raw.githubusercontent.com/entur/design-system/main/skills/entur-linje/SKILL.md

## Backend Commands (`backend/` directory)

```bash
./start-redis.sh   # Start Redis locally
./run-local.sh     # Start backend with local env vars
./stop-redis.sh    # Stop Redis
cargo run          # Run backend manually (requires env vars set)
cargo test         # Run all tests
cargo test <name>  # Run a specific test
cargo clippy -- --deny warnings   # Lint
cargo fmt --all --check           # Format check
```

Test the running server: `curl localhost:3001/active -H "Authorization: Bearer super_secret_key"`

## Architecture & Data Flow

1. Frontend calls backend REST endpoints (e.g. `POST /refresh/:bid`)
2. Backend publishes to Redis channels (`update` global, or `<board-id>` specific)
3. Frontend long-polls `GET /subscribe/:bid` — returns first event or times out after 90s, then re-subscribes
4. `active_boards` counter in Redis tracks currently connected boards
5. `POST /heartbeat` — sent every 60s by tavla-visning for presence/analytics tracking; the response also returns the backend's current time (`{ time: <ms since epoch> }`), which tavla-visning uses to keep its displayed clock correct even when the display hardware's own system clock is wrong. The same timestamp is stored as `last_seen` in the `heartbeat:<bid>` Redis entry (24h TTL) and returned by `GET /heartbeat/active`
6. `POST /heartbeat/last-seen` (bearer auth) — takes `{ "bids": [...] }` (max 1000), reads `heartbeat:<bid>` with one `MGET` and returns `{ <bid>: last_seen | null }`. The admin's "Sist aktiv" column (`/oversikt`, `/mapper/[id]`) calls it via `app/_utils/getLastSeen.ts` and shows the newest of this and Firestore's `meta.lastActiveTimestamp`

In dev/prd, Redis is Google Memorystore, provisioned with Team Plattform's Terraform module in [`entur/tavla-deployment-config`](https://github.com/entur/tavla-deployment-config); `REDIS_HOST`/`REDIS_PORT`/`REDIS_PASSWORD` come from Secret Manager. Locally, `backend/start-redis.sh` runs a plain Redis.

Firebase Functions (`tavla/firebaseFunctions/`) are deployed by `.github/workflows/cd-firebase-functions.yml` on merge to `main` when files under `tavla/firebaseFunctions/**` change, first to dev and then to prd (`firebase deploy --only functions`, authenticated with Workload Identity Federation). To test a branch in dev before merging, run `cd-firebase-functions-dev.yml` manually (`workflow_dispatch`). Don't deploy functions from your own machine.

Changing a folder logo calls `POST /update/:bid` for every board in the folder (via `app/_utils/updateBoardsInFolder.ts`), which makes tavla-visning reload and fetch the new logo.

**Frontend data sources:**
- Entur GraphQL API (`https://api.entur.io/journey-planner/v3/graphql`) — transit departures, stops, routes
- Firestore — board configs, user data, folders
- Custom backend — real-time refresh signals

**Auth:** Firebase Authentication with session cookies. Server-side verification via `getUserFromSessionCookie()` in `tavla/app/(innlogget)/utils/server.ts`.

**Database:** Cloud Firestore collections: `boards`, `folders`, `users`, `config`. Schema validated with Zod in `tavla/src/types/db-types/`.

## Environment Setup

Frontend needs `.env.local` in `tavla/` (get secrets from team password manager). Required variables include Firebase credentials, `BACKEND_API_KEY`, and `GOOGLE_APPLICATION_CREDENTIALS`.

To connect frontend to local backend, temporarily change `getBackendUrl()` in `tavla/src/utils/backendUrl.ts` to return `'http://127.0.0.1:3001'`. **Do not commit this change.**

Backend env vars for local dev: `BACKEND_API_KEY=super_secret_key`, `REDIS_PASSWORD=super_secret_redis_pw`, plus Redis host/port vars. See `backend/readme.md` for the full table.

## Key Patterns

**File organization:** Files shared across multiple routes belong in `tavla/app/_components`, `tavla/app/_hooks`, or `tavla/app/_utils`. Route-specific files stay co-located with their route.

**Forms and server actions:** A form calls its server action through a local `handleX` function (e.g. `handleSave`) passed to `useActionState`. Each form component gets its own folder with `actions.ts` (server actions) and `validation.ts` (Zod schema) next to it. Reference: `tavla/app/(innlogget)/tavler/[id]/rediger/components/EditTitle/`.

**Access checks:** Every server action in the edit view (`tavler/[id]/rediger`) that writes to a board checks `userCanEditBoard(bid)` (`tavla/app/(innlogget)/utils/firebase.ts`) before writing, so nobody can change someone else's board.

**PostHog tracking:** Track through `usePosthogTracking()` (`tavla/app/posthog/usePosthogTracking.ts`), not `posthog.capture` directly. Events and their properties are typed in `EventMap` in `tavla/app/posthog/events.ts`, grouped by a `location` from `LOCATIONS` (e.g. `edit_board_page`) so related events get consistent names and are easy to find.

**Firestore access:** All Firestore reads/writes live in `tavla/src/firestore/<collection>.ts` (`boards.ts`, `folders.ts`, `users.ts`, `config.ts`) — pure DB access: fetch, Zod validation and logging bundled together, no business rules. `tavla/app/(innlogget)/utils/firebase.ts` is server-side orchestration and access checks (e.g. `userCanEditBoard`), calling into `src/firestore/*` rather than Firestore directly. `tavla/src/utils/firebaseClient.ts` only sets up the client-side Firebase app. Don't add new `adminDb` calls anywhere else — add a function to the relevant `src/firestore/<collection>.ts` file instead.

**JSDoc on utils:** Every exported (and non-trivial internal) function in a utils file (`tavla/app/_utils/`, `tavla/src/utils/`, or any `_utils` folder) must have a JSDoc comment: a short description, `@param` for each parameter, `@returns`, and `@template` for generic type parameters. See `omitUndefinedValues` in `tavla/src/utils/typeguards.ts` for the expected style.

**GraphQL:** Operations defined in `.graphql` files, types generated via `yarn generate` (config in `codegen.ts` and `graphql.config.json`). Always run `yarn generate` after schema changes.

Codegen writes three files, split deliberately so types flow in one direction (base ← operations ← documents):
- `src/types/graphql-schema.ts` — base schema types (objects, enums, inputs, scalars), `typescript` plugin only.
- `src/types/operations.ts` — operation/fragment result + variable types (`T*Query`, `T*Fragment`), imports base types from `graphql-schema`.
- `src/graphql/index.ts` — typed document strings, imports operation types from `operations`.

The split is required because `@graphql-codegen/typescript-operations` v6 re-emits every enum/input it references; co-locating it with the `typescript` plugin produced duplicate-identifier types. Import operation types from `types/operations`, base types from `types/graphql-schema`. All three are generated — commit them together after `yarn generate`. They are excluded from Biome (`tavla/biome.json`) and written unformatted; don't hand-edit or lint-fix them.

**Naming convention — `T` prefix:** only codegen-generated types (everything in `graphql-schema.ts`/`operations.ts`, e.g. `TQuay`, `TLine`, `TStopPlaceEditQuery`) carry a `T` prefix. A type you derive or narrow by hand from one of those (e.g. unwrapping GraphQL nullability with `NonNullable<...>`) should NOT carry the prefix, so the `T` stays a reliable signal for "this came from codegen, don't hand-edit it."

When adding, removing, or modifying any `.graphql` file under `tavla/src/graphql/` (queries or fragments), regenerate `docs/EXPLORER_LINKS.md` by re-running the same Python script logic used to create it: merge each query with its fragments recursively, URL-encode as `query`+`operationName`+`variables` parameters, and write the updated file. Use the same realistic NSR example IDs (`NSR:StopPlace:59872` Oslo S, `NSR:StopPlace:6013` Bergen stasjon, `NSR:Quay:107371` Oslo S pl. 1).

**Linting/formatting:** Biome (not ESLint/Prettier). Pre-commit hooks run Biome on staged files via Husky.

**Component library:** `@entur/*` design system components throughout the frontend.

**Feature flags:** Controlled in posthog. 

**Accessibility:** All UI/UX changes must follow WCAG (semantic HTML, ARIA, color contrast, keyboard navigation).

## Code Style

Conventions agreed at the developer sync (2026-12-03), shared with `tavla-visning`. They apply to new and changed code — don't rewrite existing code just to follow them.

- **Exports:** put `export` on the declaration (`export function X`, `export type Y`), not in an `export { X }` list at the bottom of the file.
- **Functions:** use `function` declarations for components and named functions, not `const X = () => …`. Inline callbacks can stay arrow functions.
- **File names:** name a new component's file after the component (`EditTitle.tsx`), not `index.tsx`. Rename an existing `index.tsx` when you're working in it anyway.
- **Lists:** prefer `.map` / `.filter` / `.reduce` over `for` loops.
- **Comments:** write code comments in English.
- **Component file order:** imports → constants → props type → main component → helper functions.
- **`T` prefix:** only codegen-generated types — see **Naming convention — `T` prefix** under Key Patterns.

## Commit & PR Title Convention (gitmoji subset)

We squash-merge, so the **PR title** becomes the commit message on `main`. Start PR titles with an emoji and an imperative Norwegian verb. Commits inside a PR are free-form.

| Emoji | When |
|-------|------|
| ✨ | New feature |
| 🐛 | Bug fix |
| 💄 | Visual/CSS changes |
| 🧹 | Refactor/cleanup |
| 🚸 | UX/accessibility improvement |
| 📦 | Dependencies |
| 👷 | CI/CD, build tooling |
| 🔒 | Security |
| 📝 | Docs |
| 📈 | Metrics/telemetry |
| 🤖 | AI, agents, bots (skills, CLAUDE.md, agent instructions) |

Branch naming: `feature/`, `bugfix/`, `rydding/` prefix + short description.

## Pull Requests

Always write PR titles and descriptions in Norwegian. Follow the repo's PR template (`.github/pull_request_template.md`):

```markdown
### 🥅 Bakgrunn

### ✨ Løsning

- 

### 📸 Bilder

| Før   | Etter |
| ----- | ----- |
| bilde | bilde |

### ✅ Sjekkliste

- [ ] Testet i Chrome, Firefox og Safari
- [ ] Lagt på aktuell posthog-tracking
- [ ] Husket og testet UU
- [ ] Oppdatert dokumentasjon (hvis relevant)
```

Keep sections Bilder and Sjekkliste, but dont change them from the template - a human should look add images and go through the check list.

## Migrations

From the `tavla/migrations/` directory (Python migration scripts for Firestore):

```bash
./migration setup          # First-time environment setup
./migration run scripts/<filename>   # Run a migration script
```

To test locally with real dev data: stop emulator, run `./migration run scripts/rollback_firestore.py local` (from `tavla/migrations/`), restart with `yarn dev:persist`.
