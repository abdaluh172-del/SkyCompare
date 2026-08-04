import { Module } from '@nestjs/common';
import { Controller, Get, Post, Delete, Body, Param, UseGuards, Injectable } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { PrismaService } from '../../prisma/prisma.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Injectable()
class FavoritesService {
  constructor(private prisma: PrismaService) {}
  list(userId: string) {
    return this.prisma.favorite.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
  }
  add(userId: string, offer: any) {
    return this.prisma.favorite.create({
      data: {
        userId,
        offerData: offer,
        originIata: offer.slices?.[0]?.originIata ?? offer.originIata,
        destinationIata: offer.slices?.[0]?.destinationIata ?? offer.destinationIata,
        price: offer.fare?.total ?? offer.price ?? 0,
        currency: offer.fare?.currency ?? 'SAR',
        airlineIata: offer.airlineIata ?? null,
      },
    });
  }
  remove(userId: string, id: string) {
    return this.prisma.favorite.deleteMany({ where: { id, userId } });
  }
}

@ApiTags('favorites')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('favorites')
class FavoritesController {
  constructor(private readonly service: FavoritesService) {}
  @Get() list(@CurrentUser() u: any) { return this.service.list(u.id); }
  @Post() add(@CurrentUser() u: any, @Body() body: any) { return this.service.add(u.id, body.offer); }
  @Delete(':id') remove(@CurrentUser() u: any, @Param('id') id: string) { return this.service.remove(u.id, id); }
}

@Module({ providers: [FavoritesService], controllers: [FavoritesController] })
export class FavoritesModule {}
