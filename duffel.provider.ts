import { Injectable } from '@nestjs/common';
import {
  IFlightProvider,
  FlightSearchParams,
  NormalizedOffer,
} from './flight-provider.interface';

// Skeleton for a real provider. Fill in the HTTP calls + mapping to
// NormalizedOffer. Enabled only when a token is configured. This shows
// the pattern: new providers plug in without touching the aggregator.
@Injectable()
export class DuffelFlightProvider implements IFlightProvider {
  readonly name = 'duffel';
  private token = process.env.DUFFEL_API_TOKEN;

  isEnabled() {
    return !!this.token;
  }

  async search(_params: FlightSearchParams): Promise<NormalizedOffer[]> {
    if (!this.isEnabled()) return [];
    // 1) POST offer_requests to Duffel with slices/passengers/cabin
    // 2) GET offers
    // 3) map each raw offer -> NormalizedOffer (including baggage/seat fees
    //    so the true-cost comparison stays accurate)
    // Return [] until implemented so aggregation still works.
    return [];
  }
}
