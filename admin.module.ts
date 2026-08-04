import { Module, Injectable, Controller, Get, Post, Patch, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { PrismaService } from '../../prisma/prisma.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@Injectable()
class AdminService {
  constructor(private prisma: PrismaService) {}

  async stats() {
    const [users, searches, alerts, favorites] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.searchHistory.count(),
      this.prisma.priceAlert.count(),
      this.prisma.favorite.count(),
    ]);
    const topRoutes = await this.prisma.searchHistory.groupBy({
      by: ['originIata', 'destinationIata'],
      _count: { _all: true },
      orderBy: { _count: { originIata: 'desc' } },
      take: 10,
    });
    return { users, searches, alerts, favorites, topRoutes };
  }

  listUsers() {
    return this.prisma.user.findMany({
      select: { id: true, email: true, fullName: true, role: true, isActive: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
  }
  setUserActive(id: string, isActive: boolean) {
    return this.prisma.user.update({ where: { id }, data: { isActive } });
  }

  listProviders() {
    return this.prisma.provider.findMany({ orderBy: { priority: 'asc' } });
  }
  upsertProvider(body: any) {
    return this.prisma.provider.upsert({
      where: { name: body.name },
      create: body,
      update: body,
    });
  }
}

@ApiTags('admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'SUPER_ADMIN')
@Controller('admin')
class AdminController {
  constructor(private readonly service: AdminService) {}

  @Get('stats') stats() { return this.service.stats(); }
  @Get('users') users() { return this.service.listUsers(); }
  @Patch('users/:id/active') setActive(@Param('id') id: string, @Body() b: { isActive: boolean }) {
    return this.service.setUserActive(id, b.isActive);
  }
  @Get('providers') providers() { return this.service.listProviders(); }
  @Post('providers') upsert(@Body() body: any) { return this.service.upsertProvider(body); }
}

@Module({ providers: [AdminService], controllers: [AdminController] })
export class AdminModule {}
