import { Module, Injectable, Controller, Get, Post, Delete, Body, Param, UseGuards, Logger } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { Cron, CronExpression } from '@nestjs/schedule';
import { IsString, IsOptional, IsNumber, IsDateString } from 'class-validator';
import { PrismaService } from '../../prisma/prisma.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { FlightsService } from '../flights/flights.service';
import { NotificationsService, NotificationsModule } from '../notifications/notifications.module';
import { FlightsModule } from '../flights/flights.module';

class CreateAlertDto {
  @IsString() originIata: string;
  @IsString() destinationIata: string;
  @IsNumber() targetPrice: number;
  @IsOptional() @IsDateString() departDate?: string;
  @IsOptional() @IsDateString() returnDate?: string;
}

@Injectable()
export class PriceAlertsService {
  private readonly logger = new Logger('PriceAlerts');
  constructor(
    private prisma: PrismaService,
    private flights: FlightsService,
    private notifications: NotificationsService,
  ) {}

  create(userId: string, dto: CreateAlertDto) {
    return this.prisma.priceAlert.create({
      data: {
        userId,
        originIata: dto.originIata,
        destinationIata: dto.destinationIata,
        targetPrice: dto.targetPrice,
        departDate: dto.departDate ? new Date(dto.departDate) : null,
        returnDate: dto.returnDate ? new Date(dto.returnDate) : null,
      },
    });
  }
  list(userId: string) {
    return this.prisma.priceAlert.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
  }
  remove(userId: string, id: string) {
    return this.prisma.priceAlert.deleteMany({ where: { id, userId } });
  }

  // Runs periodically: re-checks each active alert and notifies on match.
  @Cron(CronExpression.EVERY_30_MINUTES)
  async checkAlerts() {
    const alerts = await this.prisma.priceAlert.findMany({ where: { status: 'ACTIVE' } });
    for (const alert of alerts) {
      try {
        const res = await this.flights.search({
          originIata: alert.originIata,
          destinationIata: alert.destinationIata,
          departDate: alert.departDate?.toISOString().slice(0, 10) ?? new Date().toISOString().slice(0, 10),
          returnDate: alert.returnDate?.toISOString().slice(0, 10),
          passengers: 1,
          cabinClass: alert.cabinClass,
          sort: 'cheapest' as any,
        });
        const cheapest = res.results[0]?.fare.total;
        if (cheapest == null) continue;
        await this.prisma.priceAlert.update({
          where: { id: alert.id },
          data: { lastCheckedAt: new Date(), lastSeenPrice: cheapest },
        });
        if (cheapest <= Number(alert.targetPrice)) {
          await this.notifications.create(
            alert.userId,
            'PRICE_ALERT',
            'انخفض السعر ✈️',
            `أصبح سعر ${alert.originIata} → ${alert.destinationIata} الآن ${cheapest} ${res.currency}`,
            { alertId: alert.id, price: cheapest },
          );
          await this.prisma.priceAlert.update({
            where: { id: alert.id },
            data: { status: 'TRIGGERED', triggeredAt: new Date() },
          });
        }
      } catch (e) {
        this.logger.warn(`Alert ${alert.id} check failed: ${e}`);
      }
    }
  }
}

@ApiTags('price-alerts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('price-alerts')
class PriceAlertsController {
  constructor(private readonly service: PriceAlertsService) {}
  @Get() list(@CurrentUser() u: any) { return this.service.list(u.id); }
  @Post() create(@CurrentUser() u: any, @Body() dto: CreateAlertDto) { return this.service.create(u.id, dto); }
  @Delete(':id') remove(@CurrentUser() u: any, @Param('id') id: string) { return this.service.remove(u.id, id); }
}

@Module({
  imports: [FlightsModule, NotificationsModule],
  providers: [PriceAlertsService],
  controllers: [PriceAlertsController],
})
export class PriceAlertsModule {}
