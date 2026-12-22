// frontend/src/types.ts
export type Role = 'CUSTOMER' | 'STAFF'

export interface User {
  id: number
  name: string
  email: string
  role: Role
}

export interface Sport {
  id: number
  name: string
  description?: string
}

export interface Court {
  id: number
  sportId: number
  name: string
  pricePerSlot: number
  isActive: boolean
  sport?: Sport          // present when API includes it
}

export type SlotStatus = 'AVAILABLE' | 'BOOKED'

export interface CourtSlot {
  id: number
  courtId: number
  startAt: string
  endAt: string
  status: SlotStatus
  court?: Court          // present when API includes it
}

export type BookingStatus = 'CONFIRMED' | 'CANCELLED'

export interface Booking {
  id: number
  userId: number
  courtSlotId: number
  status: BookingStatus
  createdAt: string
  courtSlot?: CourtSlot  // populated by GET /bookings/mine
}