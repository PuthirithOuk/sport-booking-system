import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Delete,
  Param,
  ParseIntPipe,
  Query,
  UseGuards,
  BadRequestException,
} from '@nestjs/common'
import { CourtsService } from './courts.service'
import { CreateCourtDto } from './dto/create-court.dto'
import { UpdateCourtDto } from './dto/update-court.dto'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { RolesGuard } from '../auth/roles.guard'
import { Roles } from '../auth/roles.decorator'

@Controller('courts')
@UseGuards(JwtAuthGuard)
export class CourtsController {
  constructor(private readonly courtsService: CourtsService) {}

  @Get(':id/slots')
  slots(
    @Param('id', ParseIntPipe) id: number,
    @Query('date') date?: string,
  ) {
    if (!date) {
      throw new BadRequestException('date query parameter is required (YYYY-MM-DD)')
    }
    return this.courtsService.slotsForCourt(id, date)
  }

  @Post()
  @UseGuards(RolesGuard)
  @Roles('STAFF')
  create(@Body() dto: CreateCourtDto) {
    return this.courtsService.create(dto)
  }

  @Get()
  findAll(
    @Query('sportId') sportId?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    return this.courtsService.findAll(
      sportId ? Number(sportId) : undefined,
      page ? Number(page) : 1,
      pageSize ? Number(pageSize) : 10,
    )
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.courtsService.findOne(id)
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles('STAFF')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateCourtDto) {
    return this.courtsService.update(id, dto)
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles('STAFF')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.courtsService.remove(id)
  }
}