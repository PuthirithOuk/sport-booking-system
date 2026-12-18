import { IsInt } from 'class-validator'

export class CreateBookingDto {
  @IsInt()
  courtSlotId: number
}