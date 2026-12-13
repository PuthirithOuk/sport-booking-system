<script setup lang="ts">
import { ref, computed } from 'vue'
import { RouterLink } from 'vue-router'
import type { Court, Sport } from '../types'

const props = defineProps<{
  courts: Court[]
  sports: Sport[]
  loading: boolean
  error: string | null
}>()

const selectedSportId = ref<number | null>(null)

const visibleCourts = computed(() => {
  const active = props.courts.filter(c => c.isActive)
  if (selectedSportId.value === null) return active
  return active.filter(c => c.sportId === selectedSportId.value)
})
</script>

<template>
  <div>
    <h1>Book a Court</h1>

    <div class="tabs">
      <button @click="selectedSportId = null" :class="{ active: selectedSportId === null }">All</button>
      <button
        v-for="sport in sports"
        :key="sport.id"
        @click="selectedSportId = sport.id"
        :class="{ active: selectedSportId === sport.id }"
      >
        {{ sport.name }}
      </button>
    </div>

    <p v-if="loading">Loading courts…</p>
    <p v-else-if="error" class="error">{{ error }}</p>
    <p v-else-if="visibleCourts.length === 0">No courts found for this sport.</p>
    <div v-else class="court-list">
      <div v-for="court in visibleCourts" :key="court.id" class="court-card">
        <h3>{{ court.name }}</h3>
        <p>${{ court.pricePerSlot }} / hour</p>
        <RouterLink :to="`/courts/${court.id}`">View Slots</RouterLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tabs { margin-bottom: 20px; display: flex; gap: 8px; }
.tabs button { padding: 8px 16px; cursor: pointer; }
.tabs button.active { background: black; color: white; }
.court-list { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.court-card { border: 1px solid #ccc; padding: 16px; border-radius: 8px; }
.error { color: #b42318; }
</style>