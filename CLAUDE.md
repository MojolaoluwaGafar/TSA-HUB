# TSA Hub: project context for Claude

A social network for students of Tech Studio Academy (Lagos, Nigeria), with a built-in AI study buddy. Solo project, one developer.

Students belong to one of four **tracks**: Fullstack Development (`fullstack`), Data Analysis (`data`), Cybersecurity (`cyber`), UI/UX Design (`design`). Profiles, track channels and the study buddy are all track-aware.

## Working rules (always follow)

- Build **one feature at a time, end to end** (model → API → UI). Never build all the backend first.
- **Before writing code for any step, show a short plan and wait for the developer's OK.**
- **No libraries beyond the stack below** without asking first.
- Never commit secrets. Every env var goes in the relevant `.env.example` with a comment.
- Write tests where bugs would hurt most: **auth, permissions, moderation, buddy limits**.
- Keep the **Decisions** section of `README.md` up to date: one line per decision, with the reason.
- Small, clear commits with conventional messages (`feat:`, `fix:`, `chore:`, `test:`, `docs:`).
- Do not start a feature until the developer says so.

## Version 1 scope (only this; everything else is v2)

### Social

- Sign-up/login with email + password. JWT in an **httpOnly cookie**. Roles: `student`, `tutor`, `admin`. Each user has a `track` and a `cohort` number.
- Profiles: bio, skills, avatar, portfolio links. Link types: `github`, `live`, `dashboard`, `notebook`, `certification`, `ctf`, `figma`, `behance`, `other`.
- Feed: text + image posts, replies, likes. Each post belongs to a channel: `general`, `fullstack`, `data`, `cyber`, `design`. Markdown in posts with syntax-highlighted code blocks.
- Follows and a "Following" feed.
- Notifications (`like`, `reply`, `follow`) stored in the DB; the client polls every **60 seconds**. **No WebSockets in v1.**
- Moderation: students report posts; admins hide posts and suspend users.

### AI study buddy

- Tutors/admins upload course notes (PDF, Markdown, text) tagged with a track and lesson. On upload: extract text → split into chunks → create embeddings → store in MongoDB Atlas Vector Search.
- Students ask questions; answers come **only from their own track's notes**, **stream** back, and **name the source lesson**.
- Three modes: **Explain, Hint, Quiz**. Same endpoint, different system prompt.
- Track rules: the **Cybersecurity buddy teaches defence only** and refuses help attacking systems.
- **Daily question limit** per student (default 30, configurable) and a **monthly AI spend cap** via config.

### Out of scope for v1

DMs, Socket.io, reposts, hashtags, search, group chats, `@buddy` in the feed.

## Stack

- Monorepo: `/client` and `/server`, **TypeScript** (strict mode, ES modules), npm workspaces.
- **Client:** React + Vite, React Router, Tailwind CSS, shadcn/ui, TanStack React Query.
- **Server:** Node + Express, Mongoose, Zod validation, bcrypt, jsonwebtoken, helmet, cors, express-rate-limit, cookie-parser.
- **Database:** MongoDB Atlas (including Atlas Vector Search for note chunks).
- **Images:** Cloudinary, signed uploads straight from the browser (server only signs).
- **AI:** the LLM/embedding provider lives behind one module, `server/src/services/ai/`, so it can be swapped. Keys come from env.
- **Tests:** Jest + Supertest on the server.
- **CI:** GitHub Actions runs lint and tests on every push and PR.
- **Hosting:** client on Vercel, server on Render.

## Design tokens (match the mockups)

| Token          | Value                                     |
| -------------- | ----------------------------------------- |
| Background     | `#F5F6FA`                                 |
| Card           | white, `1px solid #E5E7EF`, radius `14px` |
| Text           | `#0F172A`                                 |
| Secondary text | `#586174`                                 |
| Primary        | `#2F5BEA`                                 |

| Track     | Strong    | Tint      |
| --------- | --------- | --------- |
| fullstack | `#2F5BEA` | `#E8EEFF` |
| data      | `#0E8A74` | `#DDF4EF` |
| cyber     | `#6D3FD1` | `#EFE8FD` |
| design    | `#E2541B` | `#FDEDE3` |

- Fonts: **Space Grotesk** for headings, **Inter** for body.
- Mobile-first layout with a bottom tab bar: **Home, Channels, Study Buddy (raised centre button), Alerts, Profile**.

## Data model

Mongoose collections: `users`, `posts`, `follows`, `notifications`, `noteChunks`, `buddyChats`, `reports`. Keep fields and indexes minimal. The models in `server/src/models/` are the source of truth.

## Roadmap

- **Week 1 (foundations):** CLAUDE.md, folder structure, scaffold both apps, workspaces, ESLint + Prettier, Tailwind tokens, Express app with helmet/cors/rate limiting, MongoDB connection, `GET /api/health` + test, `.env.example` files, GitHub Actions, Mongoose models, README.
- After that, features one at a time, only when the developer says so (auth first).
