# RoverLviv — Development Plan

Work one stage per session. Each stage: plan → approval → implement → lint/tests → manual check → commit.
Tick checkboxes when a stage is confirmed by the user. Rules and details are in `CLAUDE.md`.

---

## Stage 0 — Repository and project skeleton
- [x] Ask the user whether the GitHub repo should be public or private; create `roverlviv` with `gh repo create`
- [x] `.gitignore` (node_modules, dist, .env, OS/IDE files)
- [x] `client/`: Vite + React app, React Router, Tailwind configured with class-based dark mode
- [x] `server/`: Express app with `GET /api/health`, CORS from `CLIENT_ORIGIN`, central error handler, env loading
- [x] Root `package.json` scripts: `install:all`, `dev` (concurrently), `build`, `start`, `test`, `lint`
- [x] ESLint + Prettier for both projects; Vitest set up in `server` with one sample test
- [x] `client/.env.example`, `server/.env.example`, `client/vercel.json` (SPA rewrites)
- [x] `README.md`: project description, requirements, how to install and run (will grow later)
- [x] Remind the user to create `.env` files (setup guide, part G) before Stage 1

**Done when:** `npm run install:all` and `npm run dev` work; the client opens at localhost:5173 and shows data from
`/api/health`; the first commit is on GitHub without AI attribution.

## Stage 1 — Database schema and seed data
- [x] Migration: tables, enums/checks, foreign keys, indexes (see Domain model in `CLAUDE.md`)
- [x] Trigger: create `profiles` row (role `user`) on sign-up
- [x] RLS enabled on all tables, no public policies
- [x] `seed.sql`: 2 bike types with tariffs, 12–15 real Lviv stations, 60–80 bikes, sample completed trips (30 days)
- [x] Apply via Supabase MCP; keep `supabase/` files identical to what was applied

**Done when:** tables and data are visible in the Supabase dashboard; the migration can be re-applied to an empty DB.

## Stage 2 — Backend core
- [x] Supabase admin client, config module
- [x] `requireAuth`, `requireRole('admin')` middleware
- [x] Routes/controllers/services structure; zod validation; consistent error format
- [x] Public endpoints: `/stations`, `/stations/:id`, `/bike-types`
- [x] API tests for the public endpoints

**Done when:** public endpoints return seed data; protected test route returns 401 without a token.

## Stage 3 — Frontend skeleton
- [x] `MainLayout`: responsive header with navigation, mobile menu, footer
- [x] `ThemeContext` + theme toggle (system default, saved choice)
- [x] i18n setup (`en` default, `uk`), language switcher, all texts via keys
- [x] Routes for every page in `CLAUDE.md` (placeholders allowed), 404 page
- [x] Base reusable components: `Button`, `Modal`, `StatusBadge`, `Spinner`, `EmptyState`
- [x] API client (`src/api`) with base URL and auth header support
- [x] Home page with real content (hero, how it works, CTA)

**Done when:** all routes open; theme and language switch everywhere and persist after reload; mobile layout works.

## Stage 4 — Station map and station page
- [x] `StationMap` component (react-leaflet), centered on Lviv, markers coloured by availability, theme-aware tiles
- [x] `StationCard` component (used in map sidebar/list, home, and later nearest list and admin)
- [x] `/map`: map + list with filter by bike type
- [x] `/stations/:id`: station info, mini map, list of bikes with `BikeCard` and `StatusBadge`

**Done when:** all seed stations appear on the map; clicking opens the station page with its bikes.

## Stage 5 — Tariffs, rules and cost calculator
- [x] `calculateTripCost` pure function + thorough unit tests (edge cases: 0 s, 59 s, exactly 1 day, multi-day, cap)
- [x] `POST /api/pricing/estimate`
- [x] `/pricing`: tariff cards (`PriceTag`), rental rules
- [x] `/calculator`: choose bike type and duration → cost breakdown

**Done when:** tests pass; calculator results match the formula in `CLAUDE.md`.

## Stage 6 — Authentication and account
- [x] `AuthContext` with Supabase session; register, login, logout pages with validation and error messages
- [x] `GET /api/me`; protected and admin-only route guards
- [x] `/account` page skeleton (profile info, active reservation/trip area)
- [x] Remind the user to make their account admin (setup guide, part H)

**Done when:** a user can register, log in, see `/account`, log out; guests are redirected from protected pages.

## Stage 7 — Reservations and trips (core logic)
- [x] Services: reserve, cancel, lazy expiration, start trip (with or without reservation), end trip
- [x] Rules: state machine, one active item per user, conditional updates, `STATION_FULL`
- [x] Endpoints: `/me/active`, `/reservations`, `/trips/start`, `/trips/:id/end`
- [x] Unit tests for the rules + API tests for main flows and conflicts
- [x] UI: reserve button on bikes, `/account` shows countdown timer, start trip, live trip timer and running cost,
      end trip by choosing a station, result modal with cost breakdown

**Done when:** full flow reserve → start → end works; expired reservations free the bike; conflicts show clear errors.

## Stage 8 — Trip history and malfunction reports
- [x] `GET /api/trips` with pagination; `/trips` page (table on desktop, cards on mobile)
- [x] `POST /api/reports`, `GET /api/reports/mine`; `/report` form (bike, category, description) + my reports list

**Done when:** completed trips appear in history; a report can be submitted and its status is visible.

## Stage 9 — Nearest station (geolocation)
- [x] `haversineDistance` + `findNearestStations` services with tests
- [x] `GET /api/stations/nearest`
- [x] UI on `/map`: "Find nearest" via browser Geolocation API; fallback: click on the map to set a point
      (default Lviv centre); show 3 nearest stations as `StationCard`s with distances; handle denied permission

**Done when:** nearest stations are correct for several test points; denying location still lets the user pick a point.

## Stage 10 — Admin panel and statistics
- [ ] `AdminLayout` with navigation
- [ ] `/admin/stations`: list, create, edit, deactivate
- [ ] `/admin/bikes`: list with filters, create, change station/status (e.g. `maintenance`)
- [ ] `/admin/reports`: list with status filter, change status, admin comment
- [ ] `GET /api/admin/stats` + `/admin` dashboard (Recharts): trips per day, revenue per day, top stations,
      bikes by status, reports by status, period filter

**Done when:** an admin can manage everything above; a regular user gets 403 on admin endpoints and pages.

## Stage 11 — Polish, tests, deployment
- [ ] Review every page in light/dark and en/uk, at 360 px and desktop
- [ ] Loading/empty/error states everywhere; fix lint warnings; all tests green
- [ ] Production config: CORS, `engines` field (Node LTS), `npm start` for server
- [ ] Help the user deploy (setup guide, part 3); fix deploy issues
- [ ] `README.md`: system requirements, install and run steps, env variables, deploy steps, demo accounts

**Done when:** the deployed site works end to end on Vercel + Render + Supabase.

## Stage 12 — Diagrams for the report (`docs/diagrams/*.drawio`)
- [ ] Use Case diagram (guest, user, admin)
- [ ] Activity diagram: reservation → trip → end
- [ ] Sequence diagram: ending a trip (client → API → DB)
- [ ] BPMN or DFD of the rental process (IDEF0 optional)
- [ ] ER diagram of the database
- [ ] General block diagram of the system algorithm (mandatory) + block diagram of `calculateTripCost`
- [ ] Client–server architecture diagram

**Done when:** all files open correctly in draw.io.

---

## Optional stages (do only if the user asks)

### Stage A — Keep-alive (requested by the user: do it right after the Stage 11 deployment)
- [ ] GitHub Actions workflow that calls `/api/health` (which touches the DB) twice a week, so the free Supabase
      project is not paused for inactivity (pause happens after about 7 days, so weekly is too close to the limit)
- [ ] Remind the user: GitHub disables scheduled workflows in public repos after 60 days without repo activity

### Stage B — Auto-refresh availability
- [ ] Map and station page refetch availability every 30 s (polling, paused when the tab is hidden)

### Stage C — Demo mode for the defense
- [ ] When `DEMO_MODE=true`, an admin can set a simulated duration when ending a trip, to demonstrate pricing
      for long trips

### Stage D — Passes and promo codes
- [ ] Monthly pass (e.g. first 30 minutes of each trip free) and promo codes (percent discount, expiry, usage limit)
- [ ] Extend `calculateTripCost` and its tests; UI for buying a pass (simulated) and entering a code
