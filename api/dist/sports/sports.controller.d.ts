import { SportsService } from './sports.service';
import { CreateSportDto } from './dto/create-sport.dto';
import { UpdateSportDto } from './dto/update-sport.dto';
export declare class SportsController {
    private readonly sportsService;
    constructor(sportsService: SportsService);
    create(createSportDto: CreateSportDto): import("./entities/sport.entity").Sport;
    findAll(): import("./entities/sport.entity").Sport[];
    findOne(id: number): import("./entities/sport.entity").Sport;
    update(id: number, updateSportDto: UpdateSportDto): import("./entities/sport.entity").Sport;
    remove(id: number): void;
}
