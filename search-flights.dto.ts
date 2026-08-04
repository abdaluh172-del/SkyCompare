import {
  IsString,
  IsOptional,
  IsInt,
  Min,
  IsEnum,
  IsDateString,
  IsBoolean,
  IsNumber,
} from 'class-validator';
import { Type } from 'class-transformer';
import { CabinClass } from '@skycompare/database';

export enum SortOption {
  CHEAPEST = 'cheapest',
  FASTEST = 'fastest',
  FEWEST_STOPS = 'fewest_stops',
  BEST_VALUE = 'best_value',
  DEPART_TIME = 'depart_time',
  ARRIVE_TIME = 'arrive_time',
}

export class SearchFlightsDto {
  @IsString() originIata: string;
  @IsString() destinationIata: string;
  @IsDateString() departDate: string;

  @IsOptional() @IsDateString() returnDate?: string;

  @IsOptional() @Type(() => Number) @IsInt() @Min(1)
  passengers = 1;

  @IsOptional() @IsEnum(CabinClass)
  cabinClass: CabinClass = CabinClass.ECONOMY;

  // sorting — default is cheapest (الأرخص → الأغلى)
  @IsOptional() @IsEnum(SortOption)
  sort: SortOption = SortOption.CHEAPEST;

  // filters
  @IsOptional() @Type(() => Number) @IsNumber() maxPrice?: number;
  @IsOptional() @IsString() airlines?: string; // comma-separated IATA
  @IsOptional() @Type(() => Boolean) @IsBoolean() directOnly?: boolean;
  @IsOptional() @Type(() => Number) @IsInt() maxStops?: number;
  @IsOptional() @Type(() => Number) @IsInt() maxDurationMinutes?: number;
}
