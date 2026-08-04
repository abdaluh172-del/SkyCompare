import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { SearchHistoryService } from './search-history.service';

@ApiTags('search-history')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('search-history')
export class SearchHistoryController {
  constructor(private readonly service: SearchHistoryService) {}

  @Get()
  list(@CurrentUser() user: any) {
    return this.service.listForUser(user.id);
  }
}
