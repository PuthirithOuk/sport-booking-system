-- Enforce at most one CONFIRMED booking per slot even if application code has a bug.
CREATE UNIQUE INDEX "one_active_booking_per_slot"
ON "Booking" ("courtSlotId")
WHERE "status" = 'CONFIRMED';