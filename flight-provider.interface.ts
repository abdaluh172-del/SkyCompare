// Backend-side provider contract. The pure domain types live in
// @skycompare/shared (reused by web/mobile); this file adds the
// backend-only provider abstraction on top of them.
import type {
  NormalizedOffer,
  FlightSearchParams,
} from '@skycompare/shared';

export type {
  NormalizedOffer,
  FlightSearchParams,
  FlightSlice,
  FlightSegment,
  FareBreakdown,
} from '@skycompare/shared';

// Every provider (Duffel, Amadeus, direct airline APIs...) implements this.
export interface IFlightProvider {
  readonly name: string;
  isEnabled(): boolean;
  search(params: FlightSearchParams): Promise<NormalizedOffer[]>;
}

export const FLIGHT_PROVIDERS = Symbol('FLIGHT_PROVIDERS');
