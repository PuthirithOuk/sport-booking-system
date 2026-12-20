<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { get } from '@/api/http'

const stats = ref<{ courts: number; bookings: number; sports: number } | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)

onMounted(async () => {
  try {
    const [sports, courts, bookings] = await Promise.all([
      get<any[]>('/sports'),
      get<{ total: number }>('/courts'),
      get<any[]>('/bookings'),
    ])
    stats.value = {
      sports: sports.length,
      courts: courts.total,
      bookings: bookings.length,
    }
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Failed to load stats'
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div>
    <h1>Staff Dashboard</h1>
    <p>Manage your facility</p>
    <p v-if="loading">Loading…</p>
    <p v-else-if="error" class="error">{{ error }}</p>
    <div v-else-if="stats" class="tiles">
      <div class="tile"><strong>{{ stats.courts }}</strong><span>Courts</span></div>
      <div class="tile"><strong>{{ stats.bookings }}</strong><span>Total Bookings</span></div>
      <div class="tile"><strong>{{ stats.sports }}</strong><span>Sports</span></div>
    </div>
    <p class="muted">Manage Sports, Manage Courts, Generate Slots, All Bookings — coming in M4.</p>
  </div>
</template>

<style scoped>
.tiles { display: flex; gap: 1rem; margin: 1rem 0; }
.tile { border: 1px solid #ddd; border-radius: 8px; padding: 1rem 1.5rem; display: flex; flex-direction: column; }
.tile strong { font-size: 1.5rem; }
.error { color: #b42318; }
.muted { color: #888; font-size: .9em; }
</style>