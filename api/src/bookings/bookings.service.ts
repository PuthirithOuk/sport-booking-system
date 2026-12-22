import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { CreateBookingDto } from './dto/create-booking.dto'

const TWO_HOURS_MS = 2 * 60 * 60 * 1000

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, dto: CreateBookingDto) {
    return this.prisma.$transaction(async (tx) => {
      const slot = await tx.courtSlot.findUnique({ where: { id: dto.courtSlotId } })
      if (!slot) throw new NotFoundException(`Slot ${dto.courtSlotId} not found`)

      if (slot.startAt <= new Date()) {
        throw new BadRequestException('Cannot book a slot that has already started')
      }

      // Atomic conditional update — only one concurrent request can flip AVAILABLE → BOOKED
      const result = await tx.courtSlot.updateMany({
        where: { id: dto.courtSlotId, status: 'AVAILABLE' },
        data: { status: 'BOOKED' },
      })
      if (result.count === 0) {
        throw new ConflictException('This slot is already booked')
      }

      return tx.booking.create({
        data: { userId, courtSlotId: dto.courtSlotId, status: 'CONFIRMED' },
      })
    })
  }

  async mine(userId: number) {
    return this.prisma.booking.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        courtSlot: { include: { court: { include: { sport: true } } } },
      },
    })
  }

  async cancel(id: number, userId: number, role: 'CUSTOMER' | 'STAFF') {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: { courtSlot: true },
    })
    if (!booking) throw new NotFoundException(`Booking ${id} not found`)

    if (role !== 'STAFF' && booking.userId !== userId) {
      throw new ForbiddenException('You can only cancel your own bookings')
    }
    if (booking.status === 'CANCELLED') {
      throw new BadRequestException('Booking is already cancelled')
    }
    if (role !== 'STAFF') {
      const msUntilStart = booking.courtSlot.startAt.getTime() - Date.now()
      if (msUntilStart <= TWO_HOURS_MS) {
        throw new BadRequestException('Cannot cancel within 2 hours of start time')
      }
    }

    await this.prisma.$transaction([
      this.prisma.booking.update({ where: { id }, data: { status: 'CANCELLED' } }),
      this.prisma.courtSlot.update({
        where: { id: booking.courtSlotId },
        data: { status: 'AVAILABLE' },
      }),
    ])
    return { statusCode: 204 }
  }
  
  async findAll() {
  return this.prisma.booking.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      user: { select: { id: true, name: true, email: true } },
      courtSlot: { include: { court: { include: { sport: true } } } },
    },
  })
}
}