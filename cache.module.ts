import { Global, Module } from '@nestjs/common';
import { CacheModule as NestCacheModule } from '@nestjs/cache-manager';
import { redisStore } from 'cache-manager-redis-yet';

@Global()
@Module({
  imports: [
    NestCacheModule.registerAsync({
      isGlobal: true,
      useFactory: async () => ({
        store: await redisStore({
          url: process.env.REDIS_URL || 'redis://localhost:6379',
        }),
        ttl: (Number(process.env.FLIGHT_CACHE_TTL_SECONDS) || 300) * 1000,
      }),
    }),
  ],
  exports: [NestCacheModule],
})
export class CacheModule {}
