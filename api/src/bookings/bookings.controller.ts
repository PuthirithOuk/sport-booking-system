import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  HttpCode,
  UseGuards,
} from '@nestjs/common'
import { BookingsService } from './bookings.service'
import { CreateBookingDto } from './dto/create-booking.dto'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { RolesGuard } from '../auth/roles.guard'
import { Roles } from '../auth/roles.decorator'
import { CurrentUser, type AuthUser } from '../auth/current-user.decorator'

@Controller('bookings')
@UseGuards(JwtAuthGuard)
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles('CUSTOMER')
  create(@Body() dto: CreateBookingDto) {
    // M3: userId from JWT
    return this.bookingsService.create(2, dto)
  }

  @Get('mine')
  @UseGuards(RolesGuard)
  @Roles('CUSTOMER')
  mine() {
    // M3: userId from JWT
    return this.bookingsService.mine(2)
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,) {
    // Both CUSTOMER (own bookings) and STAFF (any booking) allowed.
    // The ownership check happens inside bookingsService.cancel().
  await this.bookingsService.cancel(id, 2, 'CUSTOMER')
  }
}