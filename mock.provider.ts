import { Injectable } from '@nestjs/common';
import { createHash } from 'crypto';
import {
  IFlightProvider,
  FlightSearchParams,
  NormalizedOffer,
} from './flight-provider.interface';

// Generates realistic sample offers so the whole pipeline (search →
// aggregate → sort → filter → true-cost) works before real provider keys
// are added. Replace/supplement with DuffelProvider, AmadeusProvider, etc.
@Injectable()
export class MockFlightProvider implements IFlightProvider {
  readonly name = 'mock';
  isEnabled() {
    return true;
  }

  async search(p: FlightSearchParams): Promise<NormalizedOffer[]> {
    const airlines = [
      { iata: 'SV', name: 'Saudia' },
      { iata: 'XY', name: 'flynas' },
      { iata: 'EK', name: 'Emirates' },
      { iata: 'QR', name: 'Qatar Airways' },
      { iata: 'TK', name: 'Turkish Airlines' },
    ];

    return airlines.flatMap((a, i) => {
      const stops = i % 3; // 0,1,2
      const base = 700 + i * 180 + stops * 120;
      const baggageFee = a.iata === 'XY' ? 90 : 0; // low-cost charges bags
      const duration = 360 + stops * 150 + i * 20;
      const departHour = 6 + i * 3;

      const slice = {
        originIata: p.originIata,
        destinationIata: p.destinationIata,
        departAt: `${p.departDate}T${String(departHour).padStart(2, '0')}:00:00`,
        arriveAt: `${p.departDate}T${String((departHour + Math.floor(duration / 60)) % 24).padStart(2, '0')}:30:00`,
        durationMinutes: duration,
        stops,
        segments: [],
      };

      const fare = {
        baseFare: base,
        taxes: Math.round(base * 0.15),
        baggageFee,
        seatFee: i % 2 === 0 ? 45 : 0,
        otherFees: 25,
        total: 0,
        currency: 'SAR',
      };
      fare.total = fare.baseFare + fare.taxes + fare.baggageFee + fare.seatFee + fare.otherFees;

      const id = createHash('sha1')
        .update(`${this.name}-${a.iata}-${slice.departAt}-${fare.total}`)
        .digest('hex')
        .slice(0, 16);

      const offer: NormalizedOffer = {
        id,
        provider: this.name,
        airlineIata: a.iata,
        airlineName: a.name,
        airlineLogoUrl: `https://pics.avs.io/60/60/${a.iata}.png`,
        cabinClass: p.cabinClass,
        slices: [slice],
        totalDurationMinutes: duration,
        totalStops: stops,
        fare,
        baggageIncluded: baggageFee === 0,
        bookingUrl: 'https://example.com/book',
      };
      return [offer];
    });
  }
}
