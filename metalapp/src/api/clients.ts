// src/api/clientes.ts
import { api } from "./client";

export interface Cliente {
  id: number;
  apellido: string;
  nombre: string;
}

export const listClientes = (q: { search?: string; take?: number; skip?: number } = {}) => {
  const qs = new URLSearchParams();
  if (q.search) qs.set("search", q.search);
  if (q.take)   qs.set("take", String(q.take));
  if (q.skip)   qs.set("skip", String(q.skip));
  const s = qs.toString() ? `?${qs}` : "";
  return api<Cliente[]>(`/clientes${s}`);
};
