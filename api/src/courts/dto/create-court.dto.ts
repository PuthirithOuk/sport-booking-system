import { IsString, Length, IsNumber, Min, Max, IsInt } from 'class-validator'

export class CreateCourtDto {
  @IsInt()
  @Min(1)
  sportId: number

  @IsString()
  @Length(2, 100)
  name: string

  @IsNumber()
  @Min(1)
  @Max(10000)
  pricePerSlot: number
}