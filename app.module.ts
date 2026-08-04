import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { ScheduleModule } from '@nestjs/schedule';
import { APP_GUARD } from '@nestjs/core';

import { PrismaModule } from './prisma/prisma.module';
import { CacheModule } from './config/cache.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { FlightsModule } from './modules/flights/flights.module';
import { FavoritesModule } from './modules/favorites/favorites.module';
import { SearchHistoryModule } from './modules/search-history/search-history.module';
import { PriceAlertsModule } from './modules/price-alerts/price-alerts.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { AiAssistantModule } from './modules/ai-assistant/ai-assistant.module';
import { AdminModule } from './modules/admin/admin.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]),
    ScheduleModule.forRoot(),
    PrismaModule,
    CacheModule,
    AuthModule,
    UsersModule,
    FlightsModule,
    FavoritesModule,
    SearchHistoryModule,
    PriceAlertsModule,
    NotificationsModule,
    AiAssistantModule,
    AdminModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
