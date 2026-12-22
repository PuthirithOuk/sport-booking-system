import type { CourtSlot } from '@/types'
import { http } from './http'

export const slotsApi = {
  byCourtOnDate: (courtId: number, date: string) =>
    http.get<CourtSlot[]>(`/courts/${courtId}/slots?date=${date}`),
}