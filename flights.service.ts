import { Inject, Injectable, Logger } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import {
  FLIGHT_PROVIDERS,
  IFlightProvider,
  NormalizedOffer,
} from './providers/flight-provider.interface';
import { SearchFlightsDto, SortOption } from './dto/search-flights.dto';

@Injectable()
export class FlightsService {
  private readonly logger = new Logger('FlightsService');

  constructor(
    @Inject(FLIGHT_PROVIDERS) private readonly providers: IFlightProvider[],
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
  ) {}

  private cacheKey(dto: SearchFlightsDto) {
    return `flights:${dto.originIata}:${dto.destinationIata}:${dto.departDate}:${dto.returnDate ?? 'ow'}:${dto.passengers}:${dto.cabinClass}`;
  }

  async search(dto: SearchFlightsDto) {
    const key = this.cacheKey(dto);
    let offers = await this.cache.get<NormalizedOffer[]>(key);

    if (!offers) {
      offers = await this.fetchFromProviders(dto);
      offers = this.dedupe(offers);
      await this.cache.set(key, offers); // TTL from cache module
    }

    const filtered = this.applyFilters(offers, dto);
    const sorted = this.applySort(filtered, dto.sort);

    return {
      count: sorted.length,
      currency: sorted[0]?.fare.currency ?? 'SAR',
      sort: dto.sort,
      results: sorted,
    };
  }

  // Fan-out to all enabled providers in parallel; a failing provider
  // never breaks the whole search.
  private async fetchFromProviders(dto: SearchFlightsDto): Promise<NormalizedOffer[]> {
    const enabled = this.providers.filter((p) => p.isEnabled());
    const settled = await Promise.allSettled(
      enabled.map((p) =>
        p.search({
          originIata: dto.originIata,
          destinationIata: dto.destinationIata,
          departDate: dto.departDate,
          returnDate: dto.returnDate,
          passengers: dto.passengers,
          cabinClass: dto.cabinClass,
        }),
      ),
    );
    const all: NormalizedOffer[] = [];
    settled.forEach((r, i) => {
      if (r.status === 'fulfilled') all.push(...r.value);
      else this.logger.warn(`Provider ${enabled[i].name} failed: ${r.reason}`);
    });
    return all;
  }

  // Same airline + times + price from different providers => keep cheapest.
  private dedupe(offers: NormalizedOffer[]): NormalizedOffer[] {
    const map = new Map<string, NormalizedOffer>();
    for (const o of offers) {
      const k = `${o.airlineIata}-${o.slices[0]?.departAt}-${o.totalStops}`;
      const existing = map.get(k);
      if (!existing || o.fare.total < existing.fare.total) map.set(k, o);
    }
    return [...map.values()];
  }

  private applyFilters(offers: NormalizedOffer[], dto: SearchFlightsDto): NormalizedOffer[] {
    const airlineSet = dto.airlines
      ? new Set(dto.airlines.split(',').map((s) => s.trim().toUpperCase()))
      : null;

    return offers.filter((o) => {
      if (dto.maxPrice != null && o.fare.total > dto.maxPrice) return false;
      if (airlineSet && !airlineSet.has(o.airlineIata)) return false;
      if (dto.directOnly && o.totalStops > 0) return false;
      if (dto.maxStops != null && o.totalStops > dto.maxStops) return false;
      if (dto.maxDurationMinutes != null && o.totalDurationMinutes > dto.maxDurationMinutes)
        return false;
      return true;
    });
  }

  private applySort(offers: NormalizedOffer[], sort: SortOption): NormalizedOffer[] {
    const arr = [...offers];
    switch (sort) {
      case SortOption.FASTEST:
        return arr.sort((a, b) => a.totalDurationMinutes - b.totalDurationMinutes);
      case SortOption.FEWEST_STOPS:
        return arr.sort(
          (a, b) => a.totalStops - b.totalStops || a.fare.total - b.fare.total,
        );
      case SortOption.DEPART_TIME:
        return arr.sort((a, b) => a.slices[0].departAt.localeCompare(b.slices[0].departAt));
      case SortOption.ARRIVE_TIME:
        return arr.sort((a, b) => a.slices[0].arriveAt.localeCompare(b.slices[0].arriveAt));
      case SortOption.BEST_VALUE:
        // simple score: normalize price + duration + stops
        return arr.sort((a, b) => this.valueScore(a) - this.valueScore(b));
      case SortOption.CHEAPEST:
      default:
        // DEFAULT: الأرخص → الأغلى (uses true all-in total)
        return arr.sort((a, b) => a.fare.total - b.fare.total);
    }
  }

  private valueScore(o: NormalizedOffer): number {
    return o.fare.total + o.totalDurationMinutes * 2 + o.totalStops * 200;
  }
}
