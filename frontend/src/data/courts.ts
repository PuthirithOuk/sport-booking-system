// src/data/courts.ts
import type { Court } from '@/types'

export const courts: Court[] = [
  { id: 1, sportId: 1, name: 'Badminton Court A', pricePerSlot: 10, isActive: true },
  { id: 2, sportId: 1, name: 'Badminton Court B', pricePerSlot: 10, isActive: true },
  { id: 3, sportId: 1, name: 'Badminton Court C', pricePerSlot: 12, isActive: true },
  { id: 4, sportId: 2, name: 'Basketball Court 1', pricePerSlot: 15, isActive: true },
  { id: 5, sportId: 3, name: 'Futsal Pitch 1', pricePerSlot: 20, isActive: true },
]