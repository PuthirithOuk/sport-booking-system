<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useBookingsStore } from '@/stores/bookings'
import type { Booking } from '@/types'

const bookingsStore = useBookingsStore()
const { mine, status, error } = storeToRefs(bookingsStore)

onMounted(() => {
  bookingsStore.fetchAll()
})

const TWO_HOURS_MS = 2 * 60 * 60 * 1000
const now = new Date()

interface Row {
  booking: Booking
  courtName: string
  startAt: Date
  endAt: Date
  canCancel: boolean
  reason: string | null
}

const rows = computed<Row[]>(() =>
  mine.value
    .map(b => {
      const slot = b.courtSlot
      if (!slot) return null
      const courtName = slot.court?.name ?? 'Unknown court'
      const startAt = new Date(slot.startAt)
      const endAt = new Date(slot.endAt)
      const msUntilStart = startAt.getTime() - now.getTime()

      let reason: string | null = null
      if (b.status === 'CANCELLED') reason = 'Already cancelled'
      else if (startAt <= now) reason = 'Already played'
      else if (msUntilStart <= TWO_HOURS_MS) reason = 'Cannot cancel within 2 hours'

      return {
        booking: b,
        courtName,
        startAt,
        endAt,
        canCancel: reason === null,
        reason,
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

async function onCancel(id: number) {
  try {
    await bookingsStore.cancel(id)
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Cancel failed'
  }
}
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

    <p v-if="status === 'loading'">Loading…</p>
    <p v-else-if="status === 'error'" class="error">{{ error }}</p>
    <p v-else-if="visible.length === 0">No {{ tab }} bookings.</p>
    <div v-else class="booking-list">
      <div v-for="r in visible" :key="r.booking.id" class="booking-card">
        <div>
          <strong>{{ r.courtName }}</strong><br>
          {{ fmtDate(r.startAt) }} · {{ fmtTime(r.startAt) }} – {{ fmtTime(r.endAt) }}<br>
          <span :class="['status', r.booking.status.toLowerCase()]">{{ r.booking.status }}</span>
          <span v-if="r.reason" class="reason"> — {{ r.reason }}</span>
        </div>
        <div>
          <button v-if="r.canCancel" @click="onCancel(r.booking.id)">Cancel Booking</button>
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
.error { color: #b42318; }
</style>