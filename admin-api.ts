const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:3001/api';

async function authed(path: string, token: string, init?: RequestInit) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: { ...(init?.headers ?? {}), Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`${res.status}`);
  return res.json();
}

export const AdminApi = {
  stats: (token: string) => authed('/admin/stats', token),
  users: (token: string) => authed('/admin/users', token),
  providers: (token: string) => authed('/admin/providers', token),
};
