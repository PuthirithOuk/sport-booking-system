## M1 — Frontend prototype

### Explain: What state lives in the store and what stays inside a component? Why?

**In Pinia stores:** `courts`, `sports` (useCourtsStore) and `bookings` (useBookingsStore) — shared across routes, fetched from the API once per session, used by multiple views (CourtsView shows the catalogue; CourtDetailView looks a court up with `courtsStore.byId`; MyBookingsView joins bookings to courts).

**In components:** `selectedSportId` (CourtsView filter), `date` (CourtDetailView picker), `tab` (MyBookingsView Upcoming/Past), `form`/`errors`/`submitted` (LoginForm) — local UI state that should reset on navigation.

**Rule:** shared + async → store. Local + synchronous → component. Loading and error live in the store per slice because they describe the fetch, not the view.
