"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SportsService = void 0;
const common_1 = require("@nestjs/common");
let SportsService = class SportsService {
    sports = [
        { id: 1, name: 'Badminton', description: 'Indoor courts' },
        { id: 2, name: 'Basketball', description: 'Outdoor full court' },
        { id: 3, name: 'Futsal', description: 'Indoor 5-a-side' },
    ];
    nextId = 4;
    findAll() {
        return this.sports;
    }
    findOne(id) {
        const sport = this.sports.find((s) => s.id === id);
        if (!sport)
            throw new common_1.NotFoundException(`Sport ${id} not found`);
        return sport;
    }
    create(dto) {
        const exists = this.sports.some((s) => s.name.toLowerCase() === dto.name.toLowerCase());
        if (exists)
            throw new common_1.ConflictException(`Sport "${dto.name}" already exists`);
        const sport = { id: this.nextId++, ...dto };
        this.sports.push(sport);
        return sport;
    }
    update(id, dto) {
        const sport = this.findOne(id);
        if (dto.name) {
            const duplicate = this.sports.some((s) => s.id !== id && s.name.toLowerCase() === dto.name.toLowerCase());
            if (duplicate) {
                throw new common_1.ConflictException(`Sport "${dto.name}" already exists`);
            }
        }
        Object.assign(sport, dto);
        return sport;
    }
    remove(id) {
        const idx = this.sports.findIndex((s) => s.id === id);
        if (idx < 0)
            throw new common_1.NotFoundException(`Sport ${id} not found`);
        this.sports.splice(idx, 1);
    }
};
exports.SportsService = SportsService;
exports.SportsService = SportsService = __decorate([
    (0, common_1.Injectable)()
], SportsService);
//# sourceMappingURL=sports.service.js.map