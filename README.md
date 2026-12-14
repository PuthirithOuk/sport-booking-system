# sport-booking-system

Multi-Sport Facility Booking System — customers find and book one-hour sports court
slots, and the facility operator manages sports, courts, slots and bookings.

## Screenshots

(wireframes in `docs/wireframes/`; live screenshots will be added at M5)

## Architecture

Vue 3 SPA (frontend/) -> JSON Server mock API (:3000) -> PostgreSQL (M2+).
At M1 the API is `json-server` reading `frontend/db.json`; M2 replaces it with
NestJS talking to PostgreSQL.

## Run it locally

Two terminals:

```bash
# terminal 1 — mock API on :3000
cd frontend
npm run api

# terminal 2 — dev server on :5173
cd frontend
npm run dev
