import { api } from "./client";

export type Estado = "PENDIENTE" | "EN_CURSO" | "FINALIZADO";

export interface Trabajo {
  id: number;
  // Sprint 2: campos de tiempo y asignación
  fechaCreacion: string;
  inicio?: string | null;
  fin?: string | null;

  presupuestoNro?: string; // puede venir vacío
  titulo: string;
  descripcion?: string;
  estado: Estado;

  cliente: { id: number; apellido: string; nombre: string; codigo?: string };
  asignadoA?: { id: number; nombre: string; dni?: string } | null;
}

// GET /trabajos con filtros ?estado=&mios=1&take=50
export const listTrabajos = (q: { estado?: Estado; mios?: boolean; take?: number } = {}) => {
  const qs = new URLSearchParams();
  if (q.estado) qs.set("estado", q.estado);
  if (q.mios) qs.set("mios", "1");
  if (q.take) qs.set("take", String(q.take));
  const s = qs.toString() ? `?${qs}` : "";
  return api<Trabajo[]>(`/trabajos${s}`);
};

// GET /trabajos/:id  (si lo agregaste en el back)
export const getTrabajo = (id: number) => api<Trabajo>(`/trabajos/${id}`);

// POST /trabajos (ADMIN)
export const createTrabajo = (payload: {
  titulo: string;
  clienteId: number;
  descripcion?: string;
  presupuestoNro?: string;
}) => api<Trabajo>("/trabajos", {
  method: "POST",
  body: JSON.stringify(payload),
});

// PATCH /trabajos/:id (ADMIN)
export const updateTrabajo = (id: number, payload: Partial<{
  titulo: string;
  clienteId: number;
  descripcion?: string;
  presupuestoNro?: string | null;
  estado: Estado;
}>) => api<Trabajo>(`/trabajos/${id}`, {
  method: "PATCH",
  body: JSON.stringify(payload),
});

// Sprint 2 — acciones de asignación
export const tomarTrabajo     = (id: number) => api<Trabajo>(`/trabajos/${id}/tomar`,     { method: "PATCH" });
export const finalizarTrabajo = (id: number) => api<Trabajo>(`/trabajos/${id}/finalizar`, { method: "PATCH" });
export const liberarTrabajo   = (id: number) => api<Trabajo>(`/trabajos/${id}/liberar`,   { method: "PATCH" });
