import type { FlightSearchParams, FlightSearchResponse } from '@skycompare/shared';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:3001/api';

export async function searchFlights(
  params: FlightSearchParams & { sort?: string },
): Promise<FlightSearchResponse> {
  const qs = new URLSearchParams(
    Object.entries(params).reduce<Record<string, string>>((acc, [k, v]) => {
      if (v !== undefined && v !== null) acc[k] = String(v);
      return acc;
    }, {}),
  );
  const res = await fetch(`${API_BASE}/flights/search?${qs.toString()}`, {
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`Search failed: ${res.status}`);
  return res.json();
}
