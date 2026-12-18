import { Injectable, NotFoundException, ConflictException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { CreateSportDto } from './dto/create-sport.dto'
import { UpdateSportDto } from './dto/update-sport.dto'

@Injectable()
export class SportsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.sport.findMany({ orderBy: { id: 'asc' } })
  }

  async findOne(id: number) {
    const sport = await this.prisma.sport.findUnique({ where: { id } })
    if (!sport) throw new NotFoundException(`Sport ${id} not found`)
    return sport
  }

  async create(dto: CreateSportDto) {
    const existing = await this.prisma.sport.findUnique({ where: { name: dto.name } })
    if (existing) throw new ConflictException(`Sport "${dto.name}" already exists`)
    return this.prisma.sport.create({ data: dto })
  }

  async update(id: number, dto: UpdateSportDto) {
    await this.findOne(id)
    if (dto.name) {
      const duplicate = await this.prisma.sport.findUnique({ where: { name: dto.name } })
      if (duplicate && duplicate.id !== id) {
        throw new ConflictException(`Sport "${dto.name}" already exists`)
      }
    }
    return this.prisma.sport.update({ where: { id }, data: dto })
  }

  async remove(id: number) {
    await this.findOne(id)
    const courtsCount = await this.prisma.court.count({ where: { sportId: id } })
    if (courtsCount > 0) {
      throw new ConflictException(`Cannot delete sport: ${courtsCount} court(s) reference it`)
    }
    await this.prisma.sport.delete({ where: { id } })
  }
}