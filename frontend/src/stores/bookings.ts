import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Booking } from '@/types'
import { bookingsApi } from '@/api/bookings'

export const useBookingsStore = defineStore('bookings', () => {
  const bookings = ref<Booking[]>([])
  const status = ref<'idle' | 'loading' | 'success' | 'error'>('idle')
  const error = ref<string | null>(null)

  const mine = computed(() => bookings.value)

  async function fetchAll() {
    status.value = 'loading'
    error.value = null
    try {
      bookings.value = await bookingsApi.mine()
      status.value = 'success'
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load bookings'
      status.value = 'error'
    }
  }

  async function book(courtSlotId: number) {
    const created = await bookingsApi.create({ courtSlotId })
    // POST response is flat (no courtSlot nested). Re-fetch /mine so the list
    // contains the nested courtSlot → court → sport the view needs.
    await fetchAll()
    return created
  }

  async function cancel(bookingId: number) {
    await bookingsApi.remove(bookingId)
    const b = bookings.value.find(x => x.id === bookingId)
    if (b) b.status = 'CANCELLED'
  }

  return { bookings, mine, status, error, fetchAll, book, cancel }
})