<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import type { Court, CourtSlot } from '../types'
import { NOW } from '../data'

const props = defineProps<{
  courts: Court[]
  slots: CourtSlot[]
}>()

const emit = defineEmits<{
  book: [slotId: number]
}>()

const route = useRoute()
const courtId = computed(() => Number(route.params.id))
const court = computed(() => props.courts.find(c => c.id === courtId.value))

// Only one day at a time, like the wireframe
const date = ref<string>('2026-11-05')

const courtSlots = computed(() =>
  props.slots
    .filter(s => s.courtId === courtId.value)
    .filter(s => toPPDate(s.startAt) === date.value)
    .sort((a, b) => a.startAt.localeCompare(b.startAt)),
)

// All days that have slots for this court, for the picker
const availableDates = computed(() => {
  const set = new Set<string>()
  for (const s of props.slots) {
    if (s.courtId === courtId.value) set.add(toPPDate(s.startAt))
  }
  return [...set].sort()
})

function toPPDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-CA', { timeZone: 'Asia/Phnom_Penh' })
}
function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('en-GB', {
    hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Phnom_Penh',
  })
}
function isPast(iso: string) {
  return new Date(iso) <= new Date(NOW)
}
function canBook(slot: CourtSlot) {
  return slot.status === 'AVAILABLE' && !isPast(slot.startAt)
}
</script>

<template>
  <div v-if="court">
    <h1>{{ court.name }}</h1>
    <p>Price: ${{ court.pricePerSlot }} / hour</p>

    <label>
      Date:
      <select v-model="date">
        <option v-for="d in availableDates" :key="d" :value="d">{{ d }}</option>
      </select>
    </label>

    <h3>Available Slots</h3>
    <p v-if="courtSlots.length === 0">No slots for this date.</p>
    <div v-else class="slot-grid">
      <button
        v-for="slot in courtSlots"
        :key="slot.id"
        :disabled="!canBook(slot)"
        :class="{ booked: slot.status === 'BOOKED', past: isPast(slot.startAt) && slot.status === 'AVAILABLE' }"
        @click="emit('book', slot.id)"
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
</style>