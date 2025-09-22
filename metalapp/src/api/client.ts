// src/api/client.ts
const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001";

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    ...init,
  });

  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    try {
      const text = await res.text();
      if (text) {
        try {
          const json = JSON.parse(text);
          msg = json?.error || json?.message || text || msg;
        } catch {
          msg = text || msg;
        }
      }
    } catch {}
    throw new Error(msg);
  }

  return res.json() as Promise<T>;
}
