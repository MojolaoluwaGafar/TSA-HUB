# TSA Hub

A social network for students of Tech Studio Academy (Lagos), with a built-in AI study buddy that answers from each track's course notes. Tracks: Fullstack Development, Data Analysis, Cybersecurity, UI/UX Design.

**Status:** week 1 foundations. The app shell, health check, data models, CI. No features yet.

## Stack

| Part     | Tech                                                                                                               |
| -------- | ------------------------------------------------------------------------------------------------------------------ |
| Client   | React 19, Vite, React Router, Tailwind CSS v4, shadcn/ui, TanStack React Query (`/client`, deployed to Vercel)     |
| Server   | Node 24, Express 5, Mongoose, Zod, helmet, cors, express-rate-limit, cookie-parser (`/server`, deployed to Render) |
| Shared   | Constants and API types used by both (`/shared`)                                                                   |
| Data     | MongoDB Atlas, including Atlas Vector Search                                                                       |
| Language | TypeScript (strict), ES modules, npm workspaces                                                                    |
| Tests    | Jest + Supertest, with `mongodb-memory-server` for a throwaway test database                                       |

## Getting started

**Prerequisites:** Node 24+ (see `.nvmrc`), npm 11+, a MongoDB Atlas connection string.

```bash
# 1. Install everything (all workspaces) from the repo root
npm install

# 2. Server env: copy the example and fill in MONGODB_URI
cp server/.env.example server/.env

# 3. Run the API (http://localhost:4000) and the client (http://localhost:5173) in two terminals
npm run dev:server
npm run dev:client
```

Open http://localhost:5173. The Home tab shows "API: ok, database connected" when both halves are working.

The client calls the API at `/api` on its own origin: Vite proxies it to port 4000 in development, and `client/vercel.json` rewrites it to Render in production.

> Tip: keep the repo outside OneDrive/Dropbox. Syncing `node_modules` makes installs very slow.

## Scripts (run from the repo root)

| Script                | What it does                                                   |
| --------------------- | -------------------------------------------------------------- |
| `npm run dev:server`  | API with auto-restart on file changes (reads `server/.env`)    |
| `npm run dev:client`  | Vite dev server with hot reload                                |
| `npm test`            | Server tests (Jest + Supertest + in-memory MongoDB)            |
| `npm run lint`        | ESLint across all workspaces (`lint:fix` to auto-fix)          |
| `npm run format`      | Prettier, write changes (`format:check` only checks, as in CI) |
| `npm run typecheck`   | `tsc --noEmit` in every workspace                              |
| `npm run build`       | Production build of the client into `client/dist`              |
| `npm start -w server` | Run the API in production mode                                 |

The first `npm test` downloads a MongoDB binary (~100 MB) for `mongodb-memory-server`; later runs reuse it.

## Project layout

```
shared/src/        constants (tracks, channels, roles, limits) and API types
server/src/
  config/          env validation (Zod), MongoDB connection
  middleware/      error handler, 404, rate limits
  models/          Mongoose models: the source of truth for the data model
  routes/          one router per feature
  services/ai/     the only code that talks to the LLM/embedding provider
  utils/           AppError
server/tests/      Jest tests; helpers/db.ts starts the in-memory MongoDB
client/src/
  components/      layout (AppShell, BottomTabBar) and shadcn/ui components (ui/)
  features/        one folder per feature, added as features are built
  lib/             api() fetch wrapper, cn() helper
  pages/           route-level screens
```

## Environment variables

Every variable is documented in `server/.env.example` and `client/.env.example`.

| Variable        | Where  | Notes                                                                        |
| --------------- | ------ | ---------------------------------------------------------------------------- |
| `MONGODB_URI`   | server | Atlas connection string, including the database name (`/tsa-hub`). Required. |
| `CLIENT_ORIGIN` | server | Allowed browser origins, comma-separated                                     |
| `PORT`          | server | Defaults to 4000; Render sets it automatically                               |
| `TRUST_PROXY`   | server | Proxy hops in front of Express: `0` locally, `2` on Render behind Vercel     |
| `NODE_ENV`      | server | `development`, `test` or `production`                                        |

The server checks these at startup and refuses to start, naming the bad variable, if any are missing or invalid. Feature-specific variables (JWT secret, Cloudinary, AI provider keys, buddy limits) are added with their features.

## Atlas Vector Search index

Mongoose cannot create vector indexes, so create this one in Atlas (Database → your cluster → Atlas Search → Create Search Index → Atlas Vector Search → JSON editor) on the `noteChunks` collection, named `noteChunks_vector`. Set `numDimensions` to the embedding model's output size, chosen when the study buddy is built.

```json
{
  "fields": [
    { "type": "vector", "path": "embedding", "numDimensions": 1536, "similarity": "cosine" },
    { "type": "filter", "path": "track" }
  ]
}
```

## Deployment

**Server on Render** (Web Service, connected to this GitHub repo)

- Root directory: _(empty, repo root)_ · Build command: `npm ci` · Start command: `npm start -w server`
- Health check path: `/api/health`
- Environment: `NODE_ENV=production`, `MONGODB_URI`, `CLIENT_ORIGIN=https://<your-app>.vercel.app`, `TRUST_PROXY=2`, and `NODE_VERSION=24` (in case Render ignores `.nvmrc`)
- The free plan sleeps after ~15 minutes idle; the first request afterwards takes up to a minute.

**Client on Vercel** (project connected to this GitHub repo)

- Root directory: `client` · Framework preset: Vite (build `npm run build`, output `dist`)
- Before the first deploy, replace `YOUR-RENDER-SERVICE` in `client/vercel.json` with your Render service URL.

## Decisions

One line per decision, with the reason. Newest at the bottom.

- **TypeScript (strict) everywhere**: catches shape mismatches between client, server and DB at compile time, so a solo developer gets fewer runtime surprises.
- **TypeScript pinned to 6.0, not 7.0**: typescript-eslint (`<6.1`) and ts-jest (`<7`) don't support TS 7 yet.
- **`shared` workspace for constants and API types**: tracks, channels, roles and limits are defined once, so adding one shows every place that needs updating.
- **Server runs `.ts` directly with Node 24 (no build step)**: Node strips types natively, which removes a `dist/` build and the problems of compiling the `shared` package; `tsc --noEmit` in CI still enforces types.
- **Only erasable TS syntax (`erasableSyntaxOnly`)**: Node's type stripping can't run `enum`, `namespace` or parameter properties; we use `as const` arrays and unions instead.
- **Node's `--env-file-if-exists` instead of dotenv**: built into Node 24, so no extra dependency.
- **Express 5 with no asyncHandler wrapper**: Express 5 forwards rejected promises to the error handler by itself.
- **All API errors use one shape `{ error: { code, message, details? } }`**: the client can branch on stable codes instead of parsing messages.
- **Same-origin `/api` (Vite proxy in dev, Vercel rewrite in prod)**: keeps the httpOnly auth cookie first-party; cross-site cookies from `onrender.com` are blocked by Safari and increasingly by Chrome.
- **`TRUST_PROXY` is configurable**: rate limiting must see the real client IP, and the number of proxies differs between local, Render and Vercel → Render.
- **Tailwind v4 with tokens in `index.css` (`@theme`), no `tailwind.config.js`**: v4's CSS-first config is what current shadcn/ui expects.
- **Fonts from Google Fonts `<link>`**: no extra npm package for two fonts.
- **Jest runs with `--experimental-vm-modules` and ts-jest**: Jest's ESM support is still behind that flag; ts-jest is the standard way to run `.ts` tests.
- **`mongodb-memory-server` for tests**: tests run anywhere, including CI, without a real database or secrets.
- **CI also checks formatting, types and the client build**: catches broken builds before Vercel or Render does.
- **`.gitattributes` forces LF line endings**: development is on Windows; this keeps Prettier and git from fighting over CRLF.
- **Likes stored as a user-id array on the post (plus `likeCount`)**: no likes collection is needed at academy scale, and `$addToSet` keeps likes idempotent.
- **One `buddyChats` document per question**: the daily limit is a count and the monthly spend cap is a sum, both indexed, so no extra usage collection is needed.
- **`username` on users**: gives profiles clean, stable URLs (`/u/ada_l`) that don't expose emails.
- **Every user has a track; only students need a cohort**: tutors teach a track, but a cohort only applies to students.
- **Daily buddy limit resets at midnight Lagos time (WAT)**: matches the students' day, not UTC.
- **Embedding costs for note uploads don't count toward the monthly spend cap in v1**: only tutors upload, so the cost is small; revisit if it grows.
- **Notifications auto-delete after 90 days (TTL index)**: keeps the free Atlas tier's 512 MB from filling with old alerts.
- **Moderation hides rather than deletes (`hiddenAt`, `suspendedAt`)**: keeps an audit trail and makes mistakes reversible.
- **Sensitive and heavy fields are `select: false` (`passwordHash`, `likes`, `embedding`)**: they can't leak or slow queries by accident.
