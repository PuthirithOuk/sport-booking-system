// src/stores/bookings.ts
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Booking } from '@/types'
import { bookingsApi } from '@/api/bookings'
import { slotsApi } from '@/api/slots'
import { useCourtsStore } from './courts'

export const useBookingsStore = defineStore('bookings', () => {
  const bookings = ref<Booking[]>([])
  const status = ref<'idle' | 'loading' | 'success' | 'error'>('idle')
  const error = ref<string | null>(null)

  const mine = computed(() => bookings.value.filter(b => b.userId === 1))

  async function fetchAll() {
    status.value = 'loading'
    error.value = null
    try {
      bookings.value = await bookingsApi.list()
      status.value = 'success'
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load bookings'
      status.value = 'error'
    }
  }

  async function book(slotId: number) {
    // 1. mark slot as booked on the server
    await slotsApi.update(slotId, { status: 'BOOKED' })
    // 2. create the booking
    const created = await bookingsApi.create({
      userId: 1,
      courtSlotId: slotId,
      status: 'CONFIRMED',
      createdAt: new Date().toISOString(),
    })
    bookings.value.unshift(created)
    return created
  }

  async function cancel(bookingId: number) {
    const b = bookings.value.find(x => x.id === bookingId)
    if (!b) return
    await bookingsApi.update(bookingId, { status: 'CANCELLED' })
    // free the slot
    const slot = await slotsApi.list().then(arr => arr.find(s => s.id === b.courtSlotId))
    if (slot) await slotsApi.update(slot.id, { status: 'AVAILABLE' })
    b.status = 'CANCELLED'
  }

  return { bookings, mine, status, error, fetchAll, book, cancel }
})