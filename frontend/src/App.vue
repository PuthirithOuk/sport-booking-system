<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, RouterView } from 'vue-router'
import { courts, sports, slots as initialSlots, bookings as initialBookings } from './data'
import type { CourtSlot, Booking } from './types'

const allCourts = ref(courts)
const allSports = ref(sports)
const allSlots = ref<CourtSlot[]>([...initialSlots])
const allBookings = ref<Booking[]>([...initialBookings])

// Loading/error exist so M1's checklist passes. For step 6 data is synchronous,
// so they stay false/null; M1 will drive them from a real fetch.
const loading = ref(false)
const error = ref<string | null>(null)

function onBookSlot(slotId: number) {
  const slot = allSlots.value.find(s => s.id === slotId)
  if (!slot || slot.status === 'BOOKED') return
  slot.status = 'BOOKED'
  allBookings.value.push({
    id: Date.now(), // TODO M2: server-generated id
    userId: 1,
    courtSlotId: slotId,
    status: 'CONFIRMED',
    createdAt: new Date().toISOString(),
  })
}

function onCancelBooking(bookingId: number) {
  const booking = allBookings.value.find(b => b.id === bookingId)
  if (!booking) return
  booking.status = 'CANCELLED'
  const slot = allSlots.value.find(s => s.id === booking.courtSlotId)
  if (slot) slot.status = 'AVAILABLE'
}
</script>

<template>
  <div class="app-shell">
    <nav>
      <RouterLink to="/">Home</RouterLink>
      <RouterLink to="/bookings">My Bookings</RouterLink>
    </nav>

    <main>
      <RouterView v-slot="{ Component }">
        <component
          :is="Component"
          :courts="allCourts"
          :sports="allSports"
          :slots="allSlots"
          :bookings="allBookings"
          :loading="loading"
          :error="error"
          @book="onBookSlot"
          @cancel="onCancelBooking"
        />
      </RouterView>
    </main>
  </div>
</template>

<style>
body { font-family: sans-serif; margin: 0; padding: 20px; }
nav { margin-bottom: 20px; display: flex; gap: 16px; }
nav a { text-decoration: none; color: blue; }
nav a.router-link-active { font-weight: bold; }
</style>