// src/api/slots.ts
import type { CourtSlot } from '@/types'
import { http } from './http'

export const slotsApi = {
  list: () => http.get<CourtSlot[]>('/slots'),
  byCourt: (courtId: number) =>
    http.get<CourtSlot[]>(`/slots?courtId=${courtId}`),
  byCourtOnDate: (courtId: number, date: string) => {
    // ISO bounds for the Phnom Penh day
    const start = new Date(`${date}T00:00:00+07:00`).toISOString()
    const end = new Date(`${date}T23:59:59+07:00`).toISOString()
    return http.get<CourtSlot[]>(
      `/slots?courtId=${courtId}&startAt_gte=${encodeURIComponent(start)}&startAt_lte=${encodeURIComponent(end)}`,
    )
  },
  update: (id: number, body: Partial<CourtSlot>) =>
    http.patch<CourtSlot>(`/slots/${id}`, body),
}