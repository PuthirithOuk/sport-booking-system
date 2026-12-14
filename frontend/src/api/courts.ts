// src/api/courts.ts
import type { Court } from '@/types'
import { http } from './http'

export const courtsApi = {
  list: () => http.get<Court[]>('/courts'),
  get:  (id: number) => http.get<Court>(`/courts/${id}`),
  create: (body: Omit<Court, 'id'>) => http.post<Court>('/courts', body),
  update: (id: number, body: Partial<Court>) => http.patch<Court>(`/courts/${id}`, body),
  remove: (id: number) => http.delete(`/courts/${id}`),
}