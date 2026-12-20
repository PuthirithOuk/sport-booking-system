import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { Request } from 'express'

interface JwtPayload {
  sub: number
  email: string
  role: 'CUSTOMER' | 'STAFF'
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private jwt: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request & { user?: any }>()
    const auth = req.headers.authorization
    if (!auth || !auth.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing token')
    }
    const token = auth.slice('Bearer '.length)
    try {
      const payload = await this.jwt.verifyAsync<JwtPayload>(token)
      req.user = { id: payload.sub, email: payload.email, role: payload.role }
      return true
    } catch {
      throw new UnauthorizedException('Invalid or expired token')
    }
  }
}