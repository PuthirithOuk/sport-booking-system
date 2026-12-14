<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { useCourtsStore } from '@/stores/courts'
import { useBookingsStore } from '@/stores/bookings'
import { slotsApi } from '@/api/slots'
import type { CourtSlot } from '@/types'
import { NOW } from '@/data/clock'

const route = useRoute()
const courtsStore = useCourtsStore()
const bookingsStore = useBookingsStore()

const courtId = computed(() => Number(route.params.id))

// Key fix: if the store hasn't loaded yet (direct URL / refresh),
// kick off fetchAll here too. App.vue also does it, but if the app
// mounted straight to /courts/1, this view must not race the store.
if (courtsStore.status === 'idle') {
  courtsStore.fetchAll()
}

const court = computed(() => courtsStore.byId(courtId.value))
const courtsLoading = computed(
  () => courtsStore.status === 'idle' || courtsStore.status === 'loading',
)

const date = ref('2026-11-05')
const slots = ref<CourtSlot[]>([])
const loading = ref(true)
const error = ref<string | null>(null)

async function loadSlots() {
  loading.value = true
  error.value = null
  try {
    slots.value = await slotsApi.byCourtOnDate(courtId.value, date.value)
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Failed to load slots'
  } finally {
    loading.value = false
  }
}

watch([courtId, date], () => loadSlots(), { immediate: true })

function isPast(iso: string) { return new Date(iso) <= new Date(NOW) }
function canBook(s: CourtSlot) { return s.status === 'AVAILABLE' && !isPast(s.startAt) }

async function onBook(slot: CourtSlot) {
  if (!canBook(slot)) return
  try {
    await bookingsStore.book(slot.id)
    slot.status = 'BOOKED'
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Booking failed'
  }
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('en-GB', {
    hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Phnom_Penh',
  })
}
</script>

<template>
  <p v-if="courtsLoading">Loading court…</p>
  <p v-else-if="courtsStore.status === 'error'" class="error">
    {{ courtsStore.error }}
    <button @click="courtsStore.fetchAll()">Try again</button>
  </p>
  <div v-else-if="court">
    <h1>{{ court.name }}</h1>
    <p>Price: ${{ court.pricePerSlot }} / hour</p>

    <label>Date: <input v-model="date" type="date" /></label>

    <h3>Available Slots</h3>
    <p v-if="loading">Loading slots…</p>
    <p v-else-if="error" class="error">{{ error }}</p>
    <p v-else-if="slots.length === 0">No slots for this date.</p>
    <div v-else class="slot-grid">
      <button
        v-for="slot in slots"
        :key="slot.id"
        :disabled="!canBook(slot)"
        :class="{ booked: slot.status === 'BOOKED', past: isPast(slot.startAt) && slot.status === 'AVAILABLE' }"
        @click="onBook(slot)"
      >
        {{ formatTime(slot.startAt) }}
      </button>
    </div>
    <br>
    <RouterLink to="/">Back to Home</RouterLink>
  </div>
  <div v-else>
    <h2>Court not found</h2>
    <RouterLink to="/">Back to Home</RouterLink>
  </div>
</template>

<style scoped>
.slot-grid { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 10px; }
.slot-grid button { padding: 10px 20px; cursor: pointer; }
.slot-grid button.booked { background: #eee; color: #aaa; cursor: not-allowed; }
.slot-grid button.past { background: #f8f8f8; color: #bbb; cursor: not-allowed; }
.error { color: #b42318; }
</style>