import type { Court } from '@/types'
import { http } from './http'

export interface CourtPage {
  items: Court[]
  total: number
  page: number
  pageSize: number
}

export const courtsApi = {
  list: () => http.get<CourtPage>('/courts'),
}