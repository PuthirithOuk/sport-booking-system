import { Sport } from './entities/sport.entity';
import { CreateSportDto } from './dto/create-sport.dto';
import { UpdateSportDto } from './dto/update-sport.dto';
export declare class SportsService {
    private sports;
    private nextId;
    findAll(): Sport[];
    findOne(id: number): Sport;
    create(dto: CreateSportDto): Sport;
    update(id: number, dto: UpdateSportDto): Sport;
    remove(id: number): void;
}
