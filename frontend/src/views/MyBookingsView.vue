<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Booking, Court, CourtSlot } from '../types'
import { NOW } from '../data'

const props = defineProps<{
  bookings: Booking[]
  slots: CourtSlot[]
  courts: Court[]
}>()

const emit = defineEmits<{
  cancel: [bookingId: number]
}>()

const MY_USER_ID = 1
const TWO_HOURS_MS = 2 * 60 * 60 * 1000
const now = new Date(NOW)

interface Row {
  booking: Booking
  courtName: string
  startAt: Date
  endAt: Date
  canCancel: boolean
  blockedReason: string | null
}

const mine = computed(() => props.bookings.filter(b => b.userId === MY_USER_ID))

const rows = computed<Row[]>(() =>
  mine.value
    .map(b => {
      const slot = props.slots.find(s => s.id === b.courtSlotId)
      if (!slot) return null
      const court = props.courts.find(c => c.id === slot.courtId)
      const startAt = new Date(slot.startAt)
      const endAt = new Date(slot.endAt)
      const msUntilStart = startAt.getTime() - now.getTime()

      let reason: string | null = null
      if (b.status === 'CANCELLED') reason = 'Already cancelled'
      else if (startAt <= now) reason = 'Already played'
      else if (msUntilStart <= TWO_HOURS_MS) reason = 'Cannot cancel within 2 hours'

      return {
        booking: b,
        courtName: court?.name ?? 'Unknown court',
        startAt,
        endAt,
        canCancel: reason === null,
        blockedReason: reason,
      }
    })
    .filter((r): r is Row => r !== null)
    .sort((a, b) => a.startAt.getTime() - b.startAt.getTime()),
)

const upcoming = computed(() =>
  rows.value.filter(r => r.booking.status === 'CONFIRMED' && r.startAt > now),
)
const past = computed(() =>
  rows.value.filter(r => r.booking.status === 'CANCELLED' || r.startAt <= now),
)

type Tab = 'upcoming' | 'past'
const tab = ref<Tab>('upcoming')
const visible = computed(() => (tab.value === 'upcoming' ? upcoming.value : past.value))

const fmtDate = (d: Date) =>
  d.toLocaleDateString('en-GB', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
    timeZone: 'Asia/Phnom_Penh',
  })
const fmtTime = (d: Date) =>
  d.toLocaleTimeString('en-GB', {
    hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Phnom_Penh',
  })
</script>

<template>
  <div>
    <h1>My Bookings</h1>

    <div class="tabs">
      <button :class="{ active: tab === 'upcoming' }" @click="tab = 'upcoming'">
        Upcoming ({{ upcoming.length }})
      </button>
      <button :class="{ active: tab === 'past' }" @click="tab = 'past'">
        Past ({{ past.length }})
      </button>
    </div>

    <p v-if="visible.length === 0">No {{ tab }} bookings.</p>
    <div v-else class="booking-list">
      <div v-for="r in visible" :key="r.booking.id" class="booking-card">
        <div>
          <strong>{{ r.courtName }}</strong><br>
          {{ fmtDate(r.startAt) }} · {{ fmtTime(r.startAt) }} – {{ fmtTime(r.endAt) }}<br>
          <span :class="['status', r.booking.status.toLowerCase()]">{{ r.booking.status }}</span>
          <span v-if="r.blockedReason" class="reason"> — {{ r.blockedReason }}</span>
        </div>
        <div>
          <button v-if="r.canCancel" @click="emit('cancel', r.booking.id)">
            Cancel Booking
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tabs { display: flex; gap: 8px; margin-bottom: 16px; }
.tabs button { padding: 8px 16px; cursor: pointer; border: 1px solid #ccc; background: #f5f5f5; border-radius: 6px; }
.tabs button.active { background: #ddd; font-weight: 600; }
.booking-list { display: flex; flex-direction: column; gap: 16px; }
.booking-card { border: 1px solid #ccc; padding: 16px; display: flex; justify-content: space-between; align-items: center; }
.status { font-weight: 600; }
.status.confirmed { color: #1a7f37; }
.status.cancelled { color: #b42318; }
.reason { color: #8a5a00; font-size: .9em; }
</style>