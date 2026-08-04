import { Module } from '@nestjs/common';
import { FlightsController } from './flights.controller';
import { FlightsService } from './flights.service';
import { MockFlightProvider } from './providers/mock.provider';
import { DuffelFlightProvider } from './providers/duffel.provider';
import { FLIGHT_PROVIDERS } from './providers/flight-provider.interface';
import { SearchHistoryModule } from '../search-history/search-history.module';

@Module({
  imports: [SearchHistoryModule],
  controllers: [FlightsController],
  providers: [
    FlightsService,
    MockFlightProvider,
    DuffelFlightProvider,
    {
      // Register all providers as an injectable array.
      // Add AmadeusProvider, airline-direct providers, etc. here.
      provide: FLIGHT_PROVIDERS,
      useFactory: (mock: MockFlightProvider, duffel: DuffelFlightProvider) => [mock, duffel],
      inject: [MockFlightProvider, DuffelFlightProvider],
    },
  ],
  exports: [FlightsService],
})
export class FlightsModule {}
