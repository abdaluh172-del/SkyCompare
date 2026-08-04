import { Controller, Get, Query, Req, UseGuards, Optional } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { FlightsService } from './flights.service';
import { SearchFlightsDto } from './dto/search-flights.dto';
import { SearchHistoryService } from '../search-history/search-history.service';

@ApiTags('flights')
@Controller('flights')
export class FlightsController {
  constructor(
    private readonly flights: FlightsService,
    @Optional() private readonly history?: SearchHistoryService,
  ) {}

  @Get('search')
  @ApiOperation({ summary: 'Search flights across all providers (default sort: cheapest first)' })
  async search(@Query() dto: SearchFlightsDto, @Req() req: any) {
    const result = await this.flights.search(dto);
    // fire-and-forget log of the search (works for guests and users)
    this.history?.record(dto, req.user?.id).catch(() => undefined);
    return result;
  }
}
