import type { Booking } from '@/types'
import { http } from './http'

export const bookingsApi = {
  list: () => http.get<Booking[]>('/bookings'),
  mine: () => http.get<Booking[]>('/bookings/mine'),
  create: (body: { courtSlotId: number }) => http.post<Booking>('/bookings', body),
  remove: (id: number) => http.delete(`/bookings/${id}`),
}