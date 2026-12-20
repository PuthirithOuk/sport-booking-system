import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import * as argon2 from 'argon2'
import { PrismaService } from '../prisma/prisma.service'
import { RegisterDto } from './dto/register.dto'
import { LoginDto } from './dto/login.dto'

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
  ) {}

  private toPublicUser(user: {
    id: number
    name: string
    email: string
    role: string
  }) {
    return { id: user.id, name: user.name, email: user.email, role: user.role }
  }

  async register(dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase()
    const existing = await this.prisma.user.findUnique({ where: { email } })
    if (existing) throw new ConflictException('Email already registered')

    const passwordHash = await argon2.hash(dto.password)
    const user = await this.prisma.user.create({
      data: {
        name: dto.name.trim(),
        email,
        passwordHash,
        role: 'CUSTOMER', // always CUSTOMER on public register
      },
    })
    return this.toPublicUser(user)
  }

  async login(dto: LoginDto) {
    const email = dto.email.trim().toLowerCase()
    const user = await this.prisma.user.findUnique({ where: { email } })
    const valid = user ? await argon2.verify(user.passwordHash, dto.password) : false
    if (!user || !valid) {
      throw new UnauthorizedException('Invalid email or password')
    }
    const payload = { sub: user.id, email: user.email, role: user.role }
    const accessToken = await this.jwt.signAsync(payload)
    return { accessToken, user: this.toPublicUser(user) }
  }
}