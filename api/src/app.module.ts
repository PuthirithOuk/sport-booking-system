import { Module } from '@nestjs/common'
import { AppController } from './app.controller'
import { AppService } from './app.service'
import { PrismaModule } from './prisma/prisma.module'
import { SportsModule } from './sports/sports.module'
import { CourtsModule } from './courts/courts.module'
import { BookingsModule } from './bookings/bookings.module'
import { AuthModule } from './auth/auth.module'

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    SportsModule,
    CourtsModule,
    BookingsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}