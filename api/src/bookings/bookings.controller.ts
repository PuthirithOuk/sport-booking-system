import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  HttpCode,
} from '@nestjs/common'
import { BookingsService } from './bookings.service'
import { CreateBookingDto } from './dto/create-booking.dto'

@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  create(@Body() dto: CreateBookingDto) {
    // M3: userId from JWT
    return this.bookingsService.create(2, dto)
  }

  @Get('mine')
  mine() {
    // M3: userId from JWT
    return this.bookingsService.mine(2)
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', ParseIntPipe) id: number) {
  await this.bookingsService.cancel(id, 2, 'CUSTOMER')
  }
}