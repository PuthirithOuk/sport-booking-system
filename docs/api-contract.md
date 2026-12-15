# API Contract — Multi-Sport Facility Booking System

Author: Ouk Puthirith  
Repository: https://github.com/OukPuthirith/sport-booking-system.git  
Milestone: M2 (Backend API — due end of week 7)

---

## 1. Overview

| Item | Value |
|---|---|
| Base URL (local dev) | `http://localhost:3000/api` |
| Content-Type | `application/json` |
| Time zone (stored) | UTC (ISO 8601) |
| Time zone (display) | `Asia/Phnom_Penh` (UTC+7, no daylight saving) |
| Opening hours | 08:00–22:00 (last slot 21:00–22:00; 14 slots/day) |
| Pagination default | `page=1`, `pageSize=10`; `pageSize` max `100` |
| Authentication | JWT Bearer token (`Authorization: Bearer <token>`) — enforced from Week 8 / M3 |
| Transport | HTTPS in production, HTTP in local dev |

### Error format (all endpoints)

Every error response uses the same JSON shape (NestJS default):

```json
{ "statusCode": 400, "message": ["capacity must be a positive number"], "error": "Bad Request" }
```

- `message` is a **string** for a single error, or an **array of strings** for DTO validation failures.
- `statusCode` matches the HTTP status code.
- `error` is the standard HTTP status text.

### Status code rules

| Code | Meaning | When used |
|---|---|---|
| `200 OK` | Success | GET, PATCH |
| `201 Created` | Resource created | POST create endpoints |
| `204 No Content` | Deleted, empty body | DELETE |
| `400 Bad Request` | Validation failure or time-rule violation | Invalid DTO, past slot, cancel within 2 hours, invalid date range, non-numeric `:id` |
| `401 Unauthorized` | Missing or invalid JWT | Protected route without valid token |
| `403 Forbidden` | Valid token, wrong role or not owner | Customer on staff route; customer cancelling another customer's booking |
| `404 Not Found` | Resource does not exist | Unknown `:id` |
| `409 Conflict` | Conflict with current state | Slot already booked, duplicate sport/court name, email already registered, court with future bookings, sport still has courts |

**Rule:** rule violations about **time or input** return `400`; conflicts with the **current state** return `409`.

---

## 2. Resources and fields (types and rules)

### User

| Field | Type | Required | Rules |
|---|---|---|---|
| id | number | auto | server-generated, read-only |
| name | string | yes | 2–100 characters |
| email | string | yes | valid email format, unique across all users |
| passwordHash | string | auto | bcrypt or argon2 hash; **never returned in any response** |
| role | `CUSTOMER` \| `STAFF` | auto | defaults to `CUSTOMER` on registration; `role` in body is stripped by DTO whitelist; staff account created only by seed script |

### Sport

| Field | Type | Required | Rules |
|---|---|---|---|
| id | number | auto | server-generated, read-only |
| name | string | yes | 2–60 characters, unique (case-insensitive) |
| description | string | no | optional, 0–300 characters |

### Court

| Field | Type | Required | Rules |
|---|---|---|---|
| id | number | auto | server-generated, read-only |
| sportId | number | yes | must reference an existing `Sport.id` |
| name | string | yes | 2–100 characters |
| pricePerSlot | number | yes | `> 0` and `≤ 10000` |
| isActive | boolean | no | defaults to `true`; cannot be set `false` while the court has future `CONFIRMED` bookings (returns `409`) |

### CourtSlot

| Field | Type | Required | Rules |
|---|---|---|---|
| id | number | auto | server-generated, read-only |
| courtId | number | yes | must reference an existing `Court.id` |
| startAt | string (ISO 8601 UTC) | yes | on the hour, 08:00–21:00 in `Asia/Phnom_Penh` |
| endAt | string (ISO 8601 UTC) | yes | exactly `startAt + 1 hour` |
| status | `AVAILABLE` \| `BOOKED` | auto | server-controlled |

### Booking

| Field | Type | Required | Rules |
|---|---|---|---|
| id | number | auto | server-generated, read-only |
| userId | number | auto | taken from the JWT; **never accepted from the request body** |
| courtSlotId | number | yes | must reference an existing `CourtSlot.id` |
| status | `CONFIRMED` \| `CANCELLED` | auto | server-controlled; `CANCELLED` kept in history |
| createdAt | string (ISO 8601 UTC) | auto | server-generated |

---

## 3. Endpoints

One row per endpoint. `Who can call` is decided now (enforced from M3).

| Method | Path | Who can call | Request body | Success | Errors |
|---|---|---|---|---|---|
| POST | /auth/register | anyone | { name, email, password } | 201 User | 400, 409 |
| POST | /auth/login | anyone | { email, password } | 200 { accessToken, user } | 400, 401 |
| GET | /sports | logged in | - | 200 Sport[] | 401 |
| GET | /sports/:id | logged in | - | 200 Sport | 401, 404 |
| POST | /sports | staff | { name, description? } | 201 Sport | 400, 401, 403, 409 |
| PATCH | /sports/:id | staff | { name?, description? } | 200 Sport | 400, 401, 403, 404, 409 |
| DELETE | /sports/:id | staff | - | 204 | 401, 403, 404, 409 |
| GET | /courts?sportId=&date=&page=1&pageSize=10 | logged in | - | 200 { items: Court[], total, page, pageSize } | 400, 401 |
| GET | /courts/:id | logged in | - | 200 Court | 401, 404 |
| POST | /courts | staff | { sportId, name, pricePerSlot } | 201 Court | 400, 401, 403, 404 |
| PATCH | /courts/:id | staff | { name?, pricePerSlot?, isActive? } | 200 Court | 400, 401, 403, 404, 409 |
| GET | /courts/:id/slots?date=YYYY-MM-DD | logged in | - | 200 CourtSlot[] | 400, 401, 404 |
| POST | /courts/:id/slots/generate | staff | { fromDate, toDate } | 201 { created, skipped } | 400, 401, 403, 404 |
| POST | /bookings | customer | { courtSlotId } | 201 Booking | 400, 401, 404, 409 |
| GET | /bookings/mine | customer | - | 200 Booking[] | 401 |
| GET | /bookings | staff | - | 200 Booking[] | 401, 403 |
| DELETE | /bookings/:id | owner, staff | - | 204 | 400, 401, 403, 404 |

---

## 4. Who can call — auth and role decisions

| Role label | Meaning |
|---|---|
| `anyone` | public — no token required |
| `logged in` | any authenticated user (`CUSTOMER` or `STAFF`) |
| `customer` | `CUSTOMER` role only |
| `staff` | `STAFF` role only |
| `owner, staff` | the booking's `userId`, or any `STAFF` |

### Guards to implement at M3 (week 8)

- `JwtAuthGuard` — returns `401` on missing/invalid token; applied to **all** routes except `POST /auth/register` and `POST /auth/login`.
- `RolesGuard` + `@Roles('STAFF')` — returns `403` when a non-staff user calls a staff-only route.
- Ownership check in `BookingsService.cancel()` — `booking.userId === req.user.id || req.user.role === 'STAFF'`, otherwise `403`.

### Route summary by required role

- **Public:** `POST /auth/register`, `POST /auth/login`
- **Logged in (any role):** all `GET /sports`, `GET /sports/:id`, all `GET /courts`, `GET /courts/:id`, `GET /courts/:id/slots`
- **Customer only:** `POST /bookings`, `GET /bookings/mine`
- **Staff only:** `POST/PATCH/DELETE /sports`, `POST/PATCH /courts`, `POST /courts/:id/slots/generate`, `GET /bookings`
- **Owner or Staff:** `DELETE /bookings/:id`

---

## 5. Business rules (enforced at M2)

| Rule | Where enforced |
|---|---|
| Registration always creates `CUSTOMER`; a `role` field in body is stripped | `CreateUserDto` + `ValidationPipe({ whitelist: true })` |
| Email unique; password hashed; never returned | Users service + Prisma unique constraint |
| Only slots with `startAt > now` can be booked; a slot < 2h away can still be booked | Bookings service (injectable `ClockService`) |
| Customer cancellation requires `startAt - now > 2h`; exactly 2h returns `400` | Bookings service (`ClockService`) |
| Staff can cancel at any time | Bookings service role check |
| Only the owner or staff can cancel a booking | Controller guard + service ownership check |
| At most one `CONFIRMED` booking per slot | Transactional conditional update + PostgreSQL partial unique index |
| Court with future confirmed bookings cannot be deactivated (`409`) | Courts service |
| Sport with courts cannot be deleted (`409`) | Sports service (FK `onDelete: Restrict`) |
| Slot generation: 08:00–21:00 starts, 1h each, ≤ 31 days, skip existing | Slots service |
| All times stored in UTC; day boundaries in `Asia/Phnom_Penh` | `ClockService` + date helpers |
| Booking is atomic: slot claim + booking create in one transaction | Prisma `$transaction` |

---

## 6. Request / response examples

### Register — `POST /api/auth/register`

Request:
```json
{ "name": "Puthirith", "email": "puthirith@example.com", "password": "password123" }
```

Success `201`:
```json
{ "id": 1, "name": "Puthirith", "email": "puthirith@example.com", "role": "CUSTOMER" }
```

Validation error `400`:
```json
{
  "statusCode": 400,
  "message": ["email must be an email", "password must be longer than or equal to 8 characters"],
  "error": "Bad Request"
}
```

Duplicate email `409`:
```json
{ "statusCode": 409, "message": "Email already registered", "error": "Conflict" }
```

### Login — `POST /api/auth/login`

Request:
```json
{ "email": "puthirith@example.com", "password": "password123" }
```

Success `200`:
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": { "id": 1, "name": "Puthirith", "email": "puthirith@example.com", "role": "CUSTOMER" }
}
```

Wrong password `401`:
```json
{ "statusCode": 401, "message": "Invalid email or password", "error": "Unauthorized" }
```

### List courts — `GET /api/courts?sportId=1&date=2026-11-05&page=1`

Success `200`:
```json
{
  "items": [
    { "id": 1, "sportId": 1, "name": "Badminton Court A", "pricePerSlot": 10, "isActive": true }
  ],
  "total": 3,
  "page": 1,
  "pageSize": 10
}
```

### Book a slot — `POST /api/bookings`

Request:
```json
{ "courtSlotId": 1110511 }
```

Success `201`:
```json
{
  "id": 9,
  "userId": 1,
  "courtSlotId": 1110511,
  "status": "CONFIRMED",
  "createdAt": "2026-11-05T03:30:00.000Z"
}
```

Already booked `409`:
```json
{ "statusCode": 409, "message": "This slot is already booked", "error": "Conflict" }
```

Past slot `400`:
```json
{ "statusCode": 400, "message": "Cannot book a slot that has already started", "error": "Bad Request" }
```

### Cancel a booking — `DELETE /api/bookings/1`

Success `204` — empty body.

Too late (within 2 hours) `400`:
```json
{ "statusCode": 400, "message": "Cannot cancel within 2 hours of start time", "error": "Bad Request" }
```

Not the owner `403`:
```json
{ "statusCode": 403, "message": "You can only cancel your own bookings", "error": "Forbidden" }
```

### Generate slots — `POST /api/courts/1/slots/generate`

Request:
```json
{ "fromDate": "2026-11-05", "toDate": "2026-11-07" }
```

Success `201`:
```json
{ "created": 28, "skipped": 14 }
```

Invalid range `400`:
```json
{ "statusCode": 400, "message": "Date range cannot be longer than 31 days", "error": "Bad Request" }
```

### Deactivate a court with future bookings — `PATCH /api/courts/1`

Request:
```json
{ "isActive": false }
```

Conflict `409`:
```json
{
  "statusCode": 409,
  "message": "Cannot deactivate court: 2 future confirmed booking(s) exist. Cancel them first.",
  "error": "Conflict"
}
```

---

## 7. ERD reference

See **`docs/erd.md`** for the full entity-relationship diagram, unique constraints, the partial unique index migration (`WHERE status = 'CONFIRMED'`), and the "why 1-N" design explanation.

---

## 8. Alignment with M1 `db.json`

The M1 `frontend/db.json` already uses these exact keys and types:
- `users` — id, name, email, role
- `sports` — id, name, description
- `courts` — id, sportId, name, pricePerSlot, isActive
- `slots` — id, courtId, startAt, endAt, status
- `bookings` — id, userId, courtSlotId, status, createdAt

M2 replaces `json-server` with the NestJS API on the same paths — `frontend/src/api/*.ts` only needs the base URL switched to `http://localhost:3000/api`.