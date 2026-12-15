import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common'
import { Sport } from './entities/sport.entity'
import { CreateSportDto } from './dto/create-sport.dto'
import { UpdateSportDto } from './dto/update-sport.dto'

@Injectable()
export class SportsService {
  private sports: Sport[] = [
    { id: 1, name: 'Badminton', description: 'Indoor courts' },
    { id: 2, name: 'Basketball', description: 'Outdoor full court' },
    { id: 3, name: 'Futsal', description: 'Indoor 5-a-side' },
  ]
  private nextId = 4

  findAll(): Sport[] {
    return this.sports
  }

  findOne(id: number): Sport {
    const sport = this.sports.find((s) => s.id === id)
    if (!sport) throw new NotFoundException(`Sport ${id} not found`)
    return sport
  }

  create(dto: CreateSportDto): Sport {
    const exists = this.sports.some(
      (s) => s.name.toLowerCase() === dto.name.toLowerCase(),
    )
    if (exists) throw new ConflictException(`Sport "${dto.name}" already exists`)
    const sport: Sport = { id: this.nextId++, ...dto }
    this.sports.push(sport)
    return sport
  }

  update(id: number, dto: UpdateSportDto): Sport {
    const sport = this.findOne(id)
    if (dto.name) {
      const duplicate = this.sports.some(
        (s) => s.id !== id && s.name.toLowerCase() === dto.name!.toLowerCase(),
      )
      if (duplicate) {
        throw new ConflictException(`Sport "${dto.name}" already exists`)
      }
    }
    Object.assign(sport, dto)
    return sport
  }

  remove(id: number): void {
    const idx = this.sports.findIndex((s) => s.id === id)
    if (idx < 0) throw new NotFoundException(`Sport ${id} not found`)
    this.sports.splice(idx, 1)
  }
}