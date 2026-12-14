// src/api/bookings.ts
import type { Booking } from '@/types'
import { http } from './http'

export const bookingsApi = {
  list: () => http.get<Booking[]>('/bookings'),
  mine: (userId: number) => http.get<Booking[]>(`/bookings?userId=${userId}`),
  create: (body: Omit<Booking, 'id'>) => http.post<Booking>('/bookings', body),
  update: (id: number, body: Partial<Booking>) =>
    http.patch<Booking>(`/bookings/${id}`, body),
  remove: (id: number) => http.delete(`/bookings/${id}`),
}