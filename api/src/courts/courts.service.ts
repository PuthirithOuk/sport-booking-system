import { Injectable, NotFoundException, ConflictException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { CreateCourtDto } from './dto/create-court.dto'
import { UpdateCourtDto } from './dto/update-court.dto'

@Injectable()
export class CourtsService {
  constructor(private prisma: PrismaService) {}

  async findAll(sportId?: number, page = 1, pageSize = 10) {
    const take = Math.min(pageSize, 100)
    const skip = (page - 1) * take
    const where: { isActive: boolean; sportId?: number } = { isActive: true }
    if (sportId) where.sportId = sportId

    const [items, total] = await Promise.all([
      this.prisma.court.findMany({
        where,
        skip,
        take,
        orderBy: { id: 'asc' },
        include: { sport: true },
      }),
      this.prisma.court.count({ where }),
    ])
    return { items, total, page, pageSize: take }
  }

  async findOne(id: number) {
    const court = await this.prisma.court.findUnique({
      where: { id },
      include: { sport: true },
    })
    if (!court) throw new NotFoundException(`Court ${id} not found`)
    return court
  }

  async create(dto: CreateCourtDto) {
    const sport = await this.prisma.sport.findUnique({ where: { id: dto.sportId } })
    if (!sport) throw new NotFoundException(`Sport ${dto.sportId} not found`)
    return this.prisma.court.create({ data: dto, include: { sport: true } })
  }

  async update(id: number, dto: UpdateCourtDto) {
    await this.findOne(id)

    // FR-17: cannot deactivate a court with future confirmed bookings
    if (dto.isActive === false) {
      const futureBookings = await this.prisma.booking.count({
        where: {
          status: 'CONFIRMED',
          courtSlot: { courtId: id, startAt: { gt: new Date() } },
        },
      })
      if (futureBookings > 0) {
        throw new ConflictException(
          `Cannot deactivate court: ${futureBookings} future confirmed booking(s) exist. Cancel them first.`,
        )
      }
    }

    return this.prisma.court.update({
      where: { id },
      data: dto,
      include: { sport: true },
    })
  }

  async remove(_id: number) {
    // Contract: courts are never deleted, only deactivated
    throw new ConflictException('Courts cannot be deleted; set isActive to false instead')
  }
}