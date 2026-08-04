import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class SearchHistoryService {
  constructor(private prisma: PrismaService) {}

  record(dto: any, userId?: string) {
    return this.prisma.searchHistory.create({
      data: {
        userId: userId ?? null,
        originIata: dto.originIata,
        destinationIata: dto.destinationIata,
        departDate: new Date(dto.departDate),
        returnDate: dto.returnDate ? new Date(dto.returnDate) : null,
        passengers: dto.passengers ?? 1,
        cabinClass: dto.cabinClass ?? 'ECONOMY',
      },
    });
  }

  listForUser(userId: string) {
    return this.prisma.searchHistory.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }
}
