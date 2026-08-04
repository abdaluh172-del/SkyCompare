// API base is injected via app config (never hard-coded secrets).
const API_BASE = process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:3001/api';

export async function searchFlights(params: Record<string, string | number>) {
  const qs = new URLSearchParams(
    Object.fromEntries(Object.entries(params).map(([k, v]) => [k, String(v)])),
  );
  const res = await fetch(`${API_BASE}/flights/search?${qs}`);
  if (!res.ok) throw new Error(`Search failed: ${res.status}`);
  return res.json();
}
