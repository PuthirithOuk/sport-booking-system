import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common'
import { SportsService } from './sports.service'
import { CreateSportDto } from './dto/create-sport.dto'
import { UpdateSportDto } from './dto/update-sport.dto'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { RolesGuard } from '../auth/roles.guard'
import { Roles } from '../auth/roles.decorator'

@Controller('sports')
@UseGuards(JwtAuthGuard)
export class SportsController {
  constructor(private readonly sportsService: SportsService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles('STAFF')
  create(@Body() createSportDto: CreateSportDto) {
    return this.sportsService.create(createSportDto)
  }

  @Get()
  findAll() {
    return this.sportsService.findAll()
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.sportsService.findOne(id)
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles('STAFF')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateSportDto: UpdateSportDto,
  ) {
    return this.sportsService.update(id, updateSportDto)
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles('STAFF')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.sportsService.remove(id)
  }
}