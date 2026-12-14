// src/api/sports.ts
import type { Sport } from '@/types'
import { http } from './http'

export const sportsApi = {
  list: () => http.get<Sport[]>('/sports'),
  get: (id: number) => http.get<Sport>(`/sports/${id}`),
}