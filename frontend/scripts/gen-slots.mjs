// frontend/scripts/gen-slots.mjs  ← create this file
import { writeFileSync, readFileSync } from 'node:fs'

const OPEN_HOUR = 8
const CLOSE_HOUR = 22
const days = ['2026-11-03', '2026-11-05', '2026-11-06']
const courtIds = [1, 2, 3, 4, 5]

function courtSlotIdOf(courtId, date, hour) {
  const mmdd = Number(date.slice(5, 7) + date.slice(8, 10))
  return courtId * 1_000_000 + mmdd * 100 + hour
}
function phnomPenhToIso(date, hour) {
  const hh = String(hour).padStart(2, '0')
  return new Date(`${date}T${hh}:00:00+07:00`).toISOString()
}

const db = JSON.parse(readFileSync('db.json', 'utf8'))
const booked = new Set(
  db.bookings.filter(b => b.status === 'CONFIRMED').map(b => b.courtSlotId),
)

db.slots = courtIds.flatMap(courtId =>
  days.flatMap(date => {
    const result = []
    for (let h = OPEN_HOUR; h < CLOSE_HOUR; h++) {
      const id = courtSlotIdOf(courtId, date, h)
      result.push({
        id,
        courtId,
        startAt: phnomPenhToIso(date, h),
        endAt: phnomPenhToIso(date, h + 1),
        status: booked.has(id) ? 'BOOKED' : 'AVAILABLE',
      })
    }
    return result
  }),
)

writeFileSync('db.json', JSON.stringify(db, null, 2))
console.log(`Wrote ${db.slots.length} slots`)