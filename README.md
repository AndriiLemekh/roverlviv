# RoverLviv — City Bike Rental

RoverLviv is a web application for renting city bikes in Lviv, Ukraine. Users find stations on a map, reserve a
classic or electric bike, start and end trips and see their cost. Administrators manage stations, bikes and
malfunction reports and view statistics.

Coursework for the "Web Technologies and Web Design" course, Lviv Polytechnic National University.

## Tech stack

| Part     | Technologies                                                       |
| -------- | ------------------------------------------------------------------ |
| Client   | React, Vite, React Router, Tailwind CSS                            |
| Server   | Node.js, Express                                                   |
| Database | Supabase (PostgreSQL)                                              |
| Tooling  | ESLint, Prettier, Vitest, Supertest, concurrently                  |
| Deploy   | Vercel (client), Render (server), Supabase cloud (database)        |

## Requirements

- Node.js 24 LTS or newer (`node --version`)
- npm 11 or newer
- Git

## Getting started

1. Install dependencies for the root, server and client:

   ```powershell
   npm run install:all
   ```

2. Create the environment files from the examples and fill in the values:

   ```powershell
   Copy-Item server/.env.example server/.env
   Copy-Item client/.env.example client/.env
   ```

   | File          | Variable                        | Example / meaning                       |
   | ------------- | ------------------------------- | --------------------------------------- |
   | `server/.env` | `PORT`                          | `4000`                                  |
   |               | `CLIENT_ORIGIN`                 | `http://localhost:5173` (allowed CORS)  |
   |               | `NODE_ENV`                      | `development` or `production`           |
   |               | `SUPABASE_URL`                  | Supabase project URL                    |
   |               | `SUPABASE_SECRET_KEY`           | Supabase secret key (server only!)      |
   |               | `DEMO_MODE`                     | `false`                                 |
   | `client/.env` | `VITE_API_URL`                  | `http://localhost:4000/api`             |
   |               | `VITE_SUPABASE_URL`             | Supabase project URL                    |
   |               | `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key                |

   `.env` files are never committed.

3. Run the client and server together:

   ```powershell
   npm run dev
   ```

   - Client: http://localhost:5173
   - API: http://localhost:4000/api/health

## Scripts (run from the root)

| Command               | What it does                                    |
| --------------------- | ----------------------------------------------- |
| `npm run install:all` | Install root, server and client dependencies    |
| `npm run dev`         | Run server (port 4000) and client (port 5173)   |
| `npm run build`       | Build the client into `client/dist`             |
| `npm start`           | Start the server in production mode             |
| `npm test`            | Run server tests (Vitest)                       |
| `npm run lint`        | Lint server and client (ESLint)                 |
| `npm run format`      | Format server and client (Prettier)             |

## Project structure

```
roverlviv/
  client/     React + Vite app (deployed to Vercel)
  server/     Express REST API (deployed to Render)
  supabase/   database migrations and seed data
  docs/       development plan, defense notes, diagrams
```

`client` and `server` are independent npm projects; the root `package.json` only holds convenience scripts.
