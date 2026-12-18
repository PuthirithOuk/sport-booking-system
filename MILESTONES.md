## M1 — Frontend prototype

### Explain: What state lives in the store and what stays inside a component? Why?

**In Pinia stores:** `courts`, `sports` (useCourtsStore) and `bookings` (useBookingsStore) — shared across routes, fetched from the API once per session, used by multiple views (CourtsView shows the catalogue; CourtDetailView looks a court up with `courtsStore.byId`; MyBookingsView joins bookings to courts).

**In components:** `selectedSportId` (CourtsView filter), `date` (CourtDetailView picker), `tab` (MyBookingsView Upcoming/Past), `form`/`errors`/`submitted` (LoginForm) — local UI state that should reset on navigation.

**Rule:** shared + async → store. Local + synchronous → component. Loading and error live in the store per slice because they describe the fetch, not the view.

## M2 — Backend API

### Explain: Why did you choose this relation (1-N or N-N) between two of your entities?

**Sport → Court is 1-N.** A court belongs to exactly one sport, and a sport has many courts. An N-N relation would require a join table and would allow a court to belong to multiple sports, which doesn't match the domain (a badminton court is badminton, not futsal). The 1-N `sportId` FK on `Court` is simpler and reflects the real facility.

**CourtSlot → Booking is 1-N for history, with a partial unique index for safety.** We keep cancelled bookings (status CANCELLED) so a slot can have many historical booking rows, but at most one CONFIRMED row at a time. A plain unique constraint would block rebooking after cancellation, so we use `CREATE UNIQUE INDEX ... WHERE status = 'CONFIRMED'` (SRS §4.3).

## M2 — Backend API

### Explain: Why did you choose this relation (1-N or N-N) between two of your entities?

**Sport → Court is 1-N.** A court belongs to exactly one sport; a sport has many courts. An N-N would need a join table and allow "both badminton and futsal" — doesn't match the domain. The 1-N `sportId` FK is simpler.

**CourtSlot → Booking is 1-N for history, with a partial unique index for safety.** Cancelled bookings are kept (`status = CANCELLED`) so a slot can have many historical rows, but at most one `CONFIRMED` at a time. A plain unique constraint would block rebooking after cancel, so we use `CREATE UNIQUE INDEX one_active_booking_per_slot ON "Booking" ("courtSlotId") WHERE status = 'CONFIRMED'`.
