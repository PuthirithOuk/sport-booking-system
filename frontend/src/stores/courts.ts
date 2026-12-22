// src/stores/courts.ts
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Court, Sport } from '@/types'
import { courtsApi } from '@/api/courts'
import { sportsApi } from '@/api/sports'

export type Status = 'idle' | 'loading' | 'success' | 'error'

export const useCourtsStore = defineStore('courts', () => {
  const courts = ref<Court[]>([])
  const sports = ref<Sport[]>([])
  const status = ref<Status>('idle')
  const error = ref<string | null>(null)

  const byId = computed(() => (id: number) => courts.value.find(c => c.id === id))

  async function fetchAll() {
    status.value = 'loading'
    error.value = null
    try {
      const [courtsPage, sportsList] = await Promise.all([
        courtsApi.list(),
        sportsApi.list(),
      ])
      courts.value = courtsPage.items
      sports.value = sportsList
      status.value = 'success'
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load courts'
      status.value = 'error'
    }
  }

  function replace(court: Court) {
    const idx = courts.value.findIndex(c => c.id === court.id)
    if (idx >= 0) courts.value[idx] = court
  }

  return { courts, sports, status, error, byId, fetchAll, replace }
})