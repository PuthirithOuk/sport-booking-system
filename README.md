# sport-booking-system

Multi-Sport Facility Booking System — customers find and book one-hour sports court slots, and the facility operator manages sports, courts, slots and bookings.

## Screenshots

- Wireframes: `docs/wireframes/` (M1)
- Live screenshots will be added at M5

## Architecture

```
Vue 3 SPA (frontend/ :5173)
        │
        ▼
NestJS REST API (api/ :3001/api)
        │
        ▼
PostgreSQL (sport_booking) via Prisma ORM
```

- **M1**: frontend prototype on `json-server` (`:3000`)
- **M2**: NestJS + Prisma + PostgreSQL backend
- **M3+**: frontend switches to the real NestJS API

## Repository Structure

```
my-project/
├── frontend/          Vue 3 + Vite + TypeScript SPA (M1)
├── api/               NestJS REST API + Prisma (M2)
│   ├── prisma/        schema.prisma, migrations/, seed.ts
│   └── src/           modules: sports, courts, bookings, prisma
├── docs/              wireframes, ERD, API contract
├── docker-compose.yml (optional) PostgreSQL
├── PROPOSAL.md
├── SRS.md
├── MILESTONES.md
└── README.md
```

## Run it locally

### Prerequisites

- Node.js (v22+ recommended)
- PostgreSQL running locally (user `postgres`, database `sport_booking`)

### 1. Start the backend API (M2)

```bash
# terminal 1
cd api
cp .env.example .env          # edit DATABASE_URL if needed
npm install
npx prisma migrate deploy     # apply migrations
npx prisma db seed            # seed users, sports, courts, slots
npm run start:dev             # http://localhost:3001/api
```

> **Optional** — if you use Docker instead of local PostgreSQL:
> ```bash
> docker compose up -d
> ```

### 2. Start the frontend (M1 prototype)

```bash
# terminal 2
cd frontend
npm install
npm run api                   # json-server mock API on :3000
npm run dev                   # Vite dev server on :5173
```

Open **http://localhost:5173**

### 3. (Optional) Browse the database

```bash
cd api
npx prisma studio             # http://localhost:5555
```

## Environment Variables

Backend (`api/.env` — see `api/.env.example`):

| Name | Purpose | Example |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://postgres:123@localhost:5432/sport_booking?schema=public` |
| `SEED_STAFF_EMAIL` | Seeded staff account email | `staff@example.com` |
| `SEED_STAFF_PASSWORD` | Seeded staff account password | `change-me` |
| `SEED_CUSTOMER_EMAIL` | Seeded customer email | `puthirith@example.com` |
| `SEED_CUSTOMER_PASSWORD` | Seeded customer password | `change-me` |
| `FACILITY_TIMEZONE` | Display timezone | `Asia/Phnom_Penh` |
| `PORT` | API port | `3001` |

> `.env` is git-ignored. Commit `.env.example` only.

## Test Accounts (seeded)

| Role | Email | Password |
|---|---|---|
| STAFF | `staff@example.com` | (from `SEED_STAFF_PASSWORD`) |
| CUSTOMER | `puthirith@example.com` | (from `SEED_CUSTOMER_PASSWORD`) |

> Authentication (JWT) is added at M3. Until then, controllers use a hard-coded demo customer id.

## API Documentation

- API contract: [`docs/api-contract.md`](docs/api-contract.md) (Appendix B format)
- ERD: [`docs/erd.md`](docs/erd.md)
- Swagger: to be added at M4 (`/api/docs`)

## Database

- Prisma schema: `api/prisma/schema.prisma`
- Migrations: `api/prisma/migrations/`
  - `20261217182630_init` — tables, FKs, indexes
  - `20261218000000_one_active_booking_per_slot` — partial unique index for concurrency safety
- Seed: `api/prisma/seed.ts`

Reset + reseed:

```bash
cd api
npx prisma migrate reset --force
npx prisma db seed
```

## Tests

- M1 frontend tests: to be added
- M2 backend tests: to be added at M4 (`npm run test`, `npm run test:e2e`)

Run Prisma checks:

```bash
cd api
npx prisma migrate status
npx tsc --noEmit
```