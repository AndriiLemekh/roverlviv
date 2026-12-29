# RoverLviv — City Bike Rental (university coursework)

## Context
- Coursework for "Web Technologies and Web Design" (Lviv Polytechnic). Topic: city bike rental for Lviv, Ukraine.
- The student (Andrii) must present and defend this code. **Readability beats cleverness**: simple structure,
  clear names, no unnecessary abstractions, no "magic". If a simpler solution exists, use it.
- The grade depends heavily on these criteria — keep them visibly satisfied:
  - JS framework (React) with a component approach: at least 3 components each reused in 3+ places
  - Layout with Flexbox AND Grid + a CSS framework (Tailwind)
  - Node.js backend with a framework (Express) holding the business logic
  - Cloud data storage (Supabase / PostgreSQL)
  - Build/deploy automation: install, build and start commands
  - Logical project structure; 10+ pages; real algorithmic complexity (pricing model, reservation rules,
    trip state machine, nearest-station search)
- Development machine: Windows 11, PowerShell. Give shell commands for PowerShell.

## Tech stack (fixed — ask before changing or adding libraries)
- **Client:** React (latest stable) + Vite, plain JavaScript (JSX), no TypeScript. React Router.
- **Styling:** Tailwind CSS, class-based dark mode (`dark` class on `<html>`), mobile-first responsive.
- **Map:** Leaflet + react-leaflet. OpenStreetMap tiles; the dark theme inverts them with a CSS filter
  (CARTO Dark Matter now requires an API key). Keep attribution.
- **i18n:** i18next + react-i18next. Languages: `en` (default) and `uk`. Choice persisted in localStorage.
- **Charts:** Recharts (admin statistics only).
- **Auth on client:** `@supabase/supabase-js` is used on the client ONLY for sign up / sign in / sign out / session.
  All data goes through our Express API.
- **Server:** Node.js (LTS) + Express, plain JavaScript, ES modules. `zod` for request validation.
  `@supabase/supabase-js` with the secret key (server only).
- **Database:** Supabase PostgreSQL. Schema lives in `supabase/migrations/*.sql`; demo data in `supabase/seed.sql`.
  Apply changes through the Supabase MCP server and keep the files in sync with what was applied.
- **Tests:** Vitest (server domain logic + a few API tests with supertest).
- **Quality:** ESLint + Prettier.
- **Deploy:** client → Vercel (root dir `client`), server → Render (root dir `server`), DB → Supabase cloud.

## Project structure
```
roverlviv/
  CLAUDE.md  README.md  package.json      # root package.json = convenience scripts only
  .claude/settings.json  .mcp.json
  client/                                 # standalone npm project (own package.json + lockfile)
    src/
      api/          # fetch wrappers for the Express API (one file per resource)
      components/   # reusable UI: StationCard, BikeCard, StatusBadge, Modal, Button, PriceTag, ...
      layouts/      # MainLayout, AdminLayout
      pages/        # one file per route
      context/      # AuthContext, ThemeContext
      hooks/
      i18n/         # setup + locales/en.json, locales/uk.json
      lib/          # supabase client, formatters
    vercel.json     # SPA rewrites
  server/                                 # standalone npm project (own package.json + lockfile)
    src/
      routes/       # Express routers
      controllers/  # HTTP layer: parse/validate input, call services, send JSON
      services/     # business logic (pricing, reservations, trips, geo, stats) — pure functions where possible
      middleware/   # requireAuth, requireRole, errorHandler
      lib/          # supabase admin client, config/env loading
    tests/
  supabase/
    migrations/
    seed.sql
  docs/
    PLAN.md  DEFENSE_NOTES.md
    diagrams/       # .drawio files
    screenshots/
```
- No npm workspaces: `client` and `server` must each install and run on their own (Vercel/Render deploy them
  separately). The root `package.json` only has convenience scripts.

## Commands (root)
- `npm run install:all` — install client and server dependencies
- `npm run dev` — run client (port 5173) and server (port 4000) together (via `concurrently`)
- `npm run build` — build the client
- `npm start` — start the server in production mode
- `npm test` — run server tests
- `npm run lint` — lint both projects

## Environment variables
Never commit `.env` files. Keep `.env.example` files up to date (names only, no values).
- `server/.env`: `PORT=4000`, `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `CLIENT_ORIGIN=http://localhost:5173`,
  `NODE_ENV`, `DEMO_MODE=false` (used only if optional Stage C is done)
- `client/.env`: `VITE_API_URL=http://localhost:4000/api`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`
- The secret key exists ONLY on the server. Never print secrets, never ask the user to paste them into chat.

## Domain model
Tables (all with `id`, timestamps as `timestamptz`, stored in UTC):
- `profiles` — `id` (= `auth.users.id`), `full_name`, `role` (`user` | `admin`). Created by a trigger on sign-up
  with role `user`.
- `bike_types` — `code` (`classic` | `electric`), `name_en`, `name_uk`, `unlock_fee`, `price_per_minute`,
  `daily_cap` (UAH). This table is the tariff list.
- `stations` — `name_en`, `name_uk`, `address`, `lat`, `lng`, `capacity`, `is_active`.
  Seed ~12–15 stations at real Lviv locations (Rynok Square, Stryiskyi Park, Lviv Polytechnic, Railway Station,
  Opera House, Shevchenkivskyi Hai, Forum Lviv, Vysokyi Zamok, Ivan Franko University, Sykhiv, etc.).
- `bikes` — `code` (e.g. `RL-0001`), `type_id`, `station_id` (null while in a trip), `status`
  (`available` | `reserved` | `in_use` | `maintenance`), `battery_level` (electric only). Seed ~60–80 bikes.
- `reservations` — `user_id`, `bike_id`, `station_id`, `expires_at`, `status`
  (`active` | `converted` | `cancelled` | `expired`).
- `trips` — `user_id`, `bike_id`, `start_station_id`, `end_station_id`, `started_at`, `ended_at`,
  `duration_minutes`, `cost`, `status` (`active` | `completed`).
- `malfunction_reports` — `user_id`, `bike_id`, `category` (`brakes` | `chain` | `tire` | `battery` | `lights` |
  `other`), `description`, `status` (`new` | `in_progress` | `resolved` | `rejected`), `admin_comment`, `resolved_at`.
- Enable RLS on every table with no public policies: the client never reads tables directly, the server uses the
  secret key.
- Seed also includes a few completed trips over the last 30 days so statistics are not empty.

## Business rules (implement in `server/src/services`, cover with tests)
- **Bike state machine:** `available → reserved → in_use → available` (at the end station);
  `available → in_use` (start without reservation); any → `maintenance` and back only by admin.
  Reject every other transition.
- **One active thing per user:** a user can have at most one active reservation OR one active trip.
- **Reservation:** holds a bike for 15 minutes. Expiration is **lazy**: whenever reservations/bikes are read or
  changed, active reservations with `expires_at < now()` are marked `expired` and their bikes set back to
  `available` (no cron needed; works when the free Render server sleeps).
- **Race safety:** change bike status with a conditional update (`... where id = $1 and status = 'available'`)
  and treat 0 updated rows as a conflict (409).
- **Ending a trip:** the end station must be active and have a free dock
  (bikes at station with status ≠ `in_use` < capacity). Otherwise 409 with code `STATION_FULL`.
- **Pricing model** (pure function `calculateTripCost`, document it as the math model):
  - `m = max(1, ceil(durationSeconds / 60))` billable minutes
  - `d = floor(m / 1440)` full days, `r = m mod 1440` remaining minutes
  - `cost = unlock_fee + d × daily_cap + min(r × price_per_minute, daily_cap)`, rounded to 2 decimals, UAH
  - The same function powers the public cost calculator.
- **Nearest stations:** Haversine distance (Earth radius 6371 km) from the user's point; return the 3 nearest
  active stations that have at least one available bike (optionally of a given type), sorted by distance.
- **Malfunction reports** do not change bike status automatically; the admin decides (can set `maintenance`).

## API (prefix `/api`, JSON; errors as `{ "error": { "code": "...", "message": "..." } }`)
- Public: `GET /health`, `GET /stations` (with available counts per type), `GET /stations/:id` (with bikes),
  `GET /stations/nearest?lat&lng&type`, `GET /bike-types`, `POST /pricing/estimate`
- User (Bearer token): `GET /me`, `GET /me/active`, `POST /reservations`, `DELETE /reservations/:id`,
  `POST /trips/start`, `POST /trips/:id/end`, `GET /trips` (paginated), `POST /reports`, `GET /reports/mine`
- Admin: CRUD `/admin/stations`, CRUD `/admin/bikes` (+ status change), `GET/PATCH /admin/reports`,
  `GET /admin/stats?from&to`
- `requireAuth` verifies the token with `supabase.auth.getUser(token)`; `requireRole('admin')` checks `profiles.role`.
- The client maps error codes to translated messages.

## Pages (routes)
`/` Home · `/map` Station map · `/stations/:id` Station · `/pricing` Tariffs & rules · `/calculator` Cost calculator ·
`/login` · `/register` · `/account` Active reservation/trip · `/trips` Trip history · `/report` Report a malfunction ·
`/admin` Statistics · `/admin/stations` · `/admin/bikes` · `/admin/reports` · `*` 404.
Protected routes redirect guests to `/login`; admin routes require role `admin`.

## UI rules
- Every user-visible string goes through i18n keys; always fill BOTH `en.json` and `uk.json`. No hardcoded text.
- Light and dark themes: default = system preference, toggle in the header, saved in localStorage. Every component
  must look correct in both (`dark:` classes). The map darkens its tiles with the theme.
- Use Flexbox and CSS Grid deliberately (e.g. Grid for card lists/admin dashboard, Flexbox for header/toolbars).
- Mobile-first and responsive down to 360 px width. Accessible basics: labels, alt text, focus states, contrast.
- Dates shown in the Europe/Kyiv time zone, format `DD.MM.YYYY HH:mm`. Money in UAH (₴), 2 decimals.
- Loading, empty and error states for every data view.

## Code style
- Plain JavaScript, ES modules, functional React components with hooks. Prettier formatting.
- English identifiers. Small files and functions with clear names.
- **Comments: English only and minimal** — only for complex logic or a larger block whose purpose is not obvious.
  No comments that restate the code.
- No new dependencies outside the stack without asking first.

## Workflow for every stage
1. Read `docs/PLAN.md`, work only on the requested stage.
2. In plan mode, present the implementation plan (files to create/change, order) and wait for approval.
3. Implement. Run `npm run lint` and `npm test`; fix failures.
4. Finish with a short "How to verify" list of manual checks for the user.
5. After the user confirms: tick the stage's checkboxes in `docs/PLAN.md` and append a section to
   `docs/DEFENSE_NOTES.md` (format described in that file), then commit.
- Ask before: destructive DB changes, deleting data or files, changing the stack, anything irreversible.

## Git rules
- Small, meaningful commits with Conventional Commits messages (`feat: ...`, `fix: ...`, `docs: ...`).
- **Never add `Co-Authored-By` trailers, "Generated with Claude Code" lines or any other AI attribution** to
  commits or pull requests. The user is the only author.
- Never commit `.env` files or secrets. Commit only after the user confirms. Push to `origin main` after committing.
