// Unified flight domain types — the single source of truth shared by
// backend (provider normalization) and clients (rendering).

export type CabinClass = 'ECONOMY' | 'PREMIUM_ECONOMY' | 'BUSINESS' | 'FIRST';

export type SortOption =
  | 'cheapest'
  | 'fastest'
  | 'fewest_stops'
  | 'best_value'
  | 'depart_time'
  | 'arrive_time';

export interface FlightSegment {
  airlineIata: string;
  flightNumber: string;
  originIata: string;
  destinationIata: string;
  departAt: string;
  arriveAt: string;
  durationMinutes: number;
}

export interface FlightSlice {
  originIata: string;
  destinationIata: string;
  departAt: string;
  arriveAt: string;
  durationMinutes: number;
  stops: number;
  segments: FlightSegment[];
}

// "True cost" breakdown — comparison uses `total`, not base fare alone.
export interface FareBreakdown {
  baseFare: number;
  taxes: number;
  baggageFee: number;
  seatFee: number;
  otherFees: number;
  total: number;
  currency: string;
}

export interface NormalizedOffer {
  id: string;
  provider: string;
  airlineIata: string;
  airlineName: string;
  airlineLogoUrl?: string;
  cabinClass: CabinClass | string;
  slices: FlightSlice[];
  totalDurationMinutes: number;
  totalStops: number;
  fare: FareBreakdown;
  bookingUrl?: string;
  baggageIncluded: boolean;
}

export interface FlightSearchParams {
  originIata: string;
  destinationIata: string;
  departDate: string;
  returnDate?: string;
  passengers: number;
  cabinClass: CabinClass | string;
}

export interface FlightSearchResponse {
  count: number;
  currency: string;
  sort: SortOption | string;
  results: NormalizedOffer[];
}
