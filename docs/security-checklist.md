# Security Checklist — M3

Checked at M3 (week 9). OWASP-lite review of the app.

## ✅ Confirmed good

| Item | Where | Notes |
|---|---|---|
| Passwords hashed with argon2 | `api/src/auth/auth.service.ts` | `argon2.hash` on register, `argon2.verify` on login. `passwordHash` never returned. |
| JWT secret in `.env` (not committed) | `api/.env` (gitignored) | `JWT_SECRET` only in `.env`; placeholder in `.env.example`. |
| JWT payload `{ sub, email, role }` | `auth.service.ts` | `JwtAuthGuard` verifies signature + expiry (7d). |
| Auth guard on protected routes | `JwtAuthGuard` on `sports`, `courts`, `bookings` controllers | Missing/invalid token → 401. |
| Role guard | `RolesGuard` + `@Roles('STAFF')` on staff-only routes | Non-staff → 403. |
| Ownership check on cancel | `bookings.service.ts cancel()` | Customer cannot cancel another customer's booking (403). |
| Input validation | `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })` | DTO fields validated; unknown fields → 400. |
| Registration always creates CUSTOMER | `auth.service.ts register()` sets `role: 'CUSTOMER'` | A `role` in body is stripped by DTO whitelist — no privilege escalation. |
| CORS restricted to frontend origin | `main.ts` → `enableCors({ origin: 'http://localhost:5173' })` | Other origins rejected. |
| SQL injection | Prisma parameterised queries | No raw SQL string concatenation. |
| XSS | Vue escapes `{{ }}` output by default | No `v-html` used. |
| Secrets not committed | `.gitignore` has `.env`, `node_modules`, `dist` | Verified with `git ls-files | grep "\.env$"` → empty. |
| Password minimum length | DTO `@Length(8, 100)` | Server rejects short passwords. |
| Duplicate email rejected | `auth.service.ts`: 409 on existing email | Service check + Prisma unique constraint. |
| Login failure message generic | 401 `"Invalid email or password"` | Doesn't reveal whether email exists. |

## ⚠️ Known gaps (acceptable for M3, noted for M4)

| Item | Notes |
|---|---|
| Token in `localStorage` | Persisted; readable by any script → XSS risk (see `MILESTONES.md` M3 explain). Would move to httpOnly cookie + CSRF protection at M4+ if time. |
| Rate limiting on `/auth/login` | Not implemented; brute-force possible. Could add `@nestjs/throttler` at M4. |
| HTTPS not enforced in dev | Dev is `http://localhost`; production (M5) will be behind Nginx TLS. |
| No refresh tokens | Token expires after 7 days; user must log in again. |
| No logout server-side | Logout only clears the client token; JWT stays valid until expiry. A server blacklist would be needed for immediate revocation. |

## Manual tests run

- [x] `GET /api/sports` without token → 401
- [x] `POST /api/sports` as customer → 403
- [x] `POST /api/sports` as staff → 201
- [x] `POST /api/auth/register` with `role: STAFF` in body → created user is CUSTOMER
- [x] `POST /api/auth/login` wrong password → 401 (same message as wrong email)
- [x] `GET /api/auth/me` with valid token → 200; without → 401
- [x] Customer cancelling another customer's booking → 403
- [x] `git ls-files | grep "\.env$"` → empty (only `.env.example` committed)