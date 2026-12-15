import { IsString, Length, IsOptional } from 'class-validator'

export class CreateSportDto {
  @IsString()
  @Length(2, 60)
  name: string

  @IsOptional()
  @IsString()
  @Length(0, 300)
  description?: string
}