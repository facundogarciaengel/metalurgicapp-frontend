// src/pages/Trabajos.tsx
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  listTrabajos,
  type Trabajo,
  type Estado,
  tomarTrabajo,
  finalizarTrabajo,
  liberarTrabajo,
} from "../api/trabajos";
import EstadoBadge from "../components/EstadoBadge";
import { useAuth } from "../hooks/useAuth";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useState } from "react";

const fmt = (iso?: string) => {
  if (!iso) return "-";
  const d = new Date(iso);
  return isNaN(d.getTime())
    ? "-"
    : new Intl.DateTimeFormat("es-AR", { dateStyle: "short", timeStyle: "short" }).format(d);
};

export default function Trabajos() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const role = (user?.rol ?? (user as any)?.role) as "ADMIN" | "OPERARIO" | undefined;
  const isAdmin = role === "ADMIN";
  const myId = user?.id;

  // --- Filtros via URL (?estado=...&mios=1)
  const [searchParams, setSearchParams] = useSearchParams();
  const estadoParam = (searchParams.get("estado") as Estado | null) ?? null;
  const miosParam = searchParams.get("mios") === "1";

  const setEstado = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const v = e.target.value; // "" | PENDIENTE | EN_CURSO | FINALIZADO
    const next = new URLSearchParams(searchParams);
    if (v) next.set("estado", v);
    else next.delete("estado");
    setSearchParams(next, { replace: true });
  };
  const setMios = (e: React.ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;
    const next = new URLSearchParams(searchParams);
    if (checked) next.set("mios", "1");
    else next.delete("mios");
    setSearchParams(next, { replace: true });
  };

  // --- Datos
  const {
    data = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery<Trabajo[]>({
    queryKey: ["trabajos", { estado: estadoParam ?? "", mios: miosParam }],
    queryFn: () => listTrabajos({ estado: estadoParam ?? undefined, mios: miosParam, take: 50 }),
    staleTime: 5000,
  });

  // --- Acciones Sprint 2
  const [busyId, setBusyId] = useState<number | null>(null);

  const mTomar = useMutation({
    mutationFn: (id: number) => tomarTrabajo(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["trabajos"] }),
    onSettled: () => setBusyId(null),
    onError: (e: any) => alert(e?.message ?? "No se pudo tomar el trabajo"),
  });
  const mFinalizar = useMutation({
    mutationFn: (id: number) => finalizarTrabajo(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["trabajos"] }),
    onSettled: () => setBusyId(null),
    onError: (e: any) => alert(e?.message ?? "No se pudo finalizar"),
  });
  const mLiberar = useMutation({
    mutationFn: (id: number) => liberarTrabajo(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["trabajos"] }),
    onSettled: () => setBusyId(null),
    onError: (e: any) => alert(e?.message ?? "No se pudo liberar"),
  });

  if (isLoading) return <div className="p-6">Cargando trabajos…</div>;
  if (isError) {
    return (
      <div className="p-6 text-red-600">
        No se pudo cargar la lista{(error as Error)?.message ? `: ${(error as Error).message}` : "."}
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-semibold">Trabajos</h1>
        {isAdmin && (
          <button
            onClick={() => navigate("/trabajos/nuevo")}
            className="rounded-md bg-blue-600 text-white px-3 py-1.5 hover:bg-blue-700"
          >
            Nuevo
          </button>
        )}
      </div>

      {/* Filtros */}
      <div className="flex items-center gap-3 mb-3">
        <label className="text-sm">
          Estado:{" "}
          <select value={estadoParam ?? ""} onChange={setEstado} className="border rounded px-2 py-1 text-sm">
            <option value="">Todos</option>
            <option value="PENDIENTE">PENDIENTE</option>
            <option value="EN_CURSO">EN_CURSO</option>
            <option value="FINALIZADO">FINALIZADO</option>
          </select>
        </label>

        <label className="text-sm inline-flex items-center gap-2">
          <input type="checkbox" checked={miosParam} onChange={setMios} />
          Mis trabajos
        </label>

        <button onClick={() => refetch()} className="text-sm text-blue-700 hover:underline ml-auto">
          Refrescar
        </button>
      </div>

      {data.length === 0 ? (
        <div className="rounded-lg border bg-white p-6 text-sm text-gray-600">
          No hay trabajos con ese filtro.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border bg-white">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-left">
              <tr>
                <th className="px-3 py-2">Fecha</th>
                <th className="px-3 py-2">Presupuesto</th>
                <th className="px-3 py-2">Título</th>
                <th className="px-3 py-2">Cliente</th>
                <th className="px-3 py-2">Estado</th>
                <th className="px-3 py-2">Asignado a</th>
                <th className="px-3 py-2 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {data.map((t) => {
                const isMine = t.asignadoA?.id === myId;

                // Reglas Sprint 2 (UI)
                const canTomar = role === "OPERARIO" && t.estado === "PENDIENTE" && !t.asignadoA;
                const canFinalizar = (isAdmin || (role === "OPERARIO" && isMine)) && t.estado === "EN_CURSO";
                const canLiberar =
                  (isAdmin || (role === "OPERARIO" && isMine)) &&
                  (t.estado === "PENDIENTE" || t.estado === "EN_CURSO") &&
                  !!t.asignadoA;

                const locked = busyId === t.id;

                return (
                  <tr key={t.id} className="border-t">
                    <td className="px-3 py-2">{fmt(t.fechaCreacion)}</td>
                    <td className="px-3 py-2">{t.presupuestoNro || "-"}</td>
                    <td className="px-3 py-2">{t.titulo}</td>
                    <td className="px-3 py-2">
                      {t.cliente ? `${t.cliente.apellido}, ${t.cliente.nombre}` : "-"}
                    </td>
                    <td className="px-3 py-2">
                      <EstadoBadge estado={t.estado} />
                    </td>
                    <td className="px-3 py-2">{t.asignadoA?.nombre ?? "-"}</td>
                    <td className="px-3 py-2">
                      <div className="flex justify-end gap-2">
                        {isAdmin && (
                          <button
                            onClick={() => navigate(`/trabajos/${t.id}/editar`)}
                            className="rounded border px-2 py-1 hover:bg-gray-50"
                          >
                            Editar
                          </button>
                        )}

                        {canTomar && (
                          <button
                            disabled={locked || mTomar.isPending}
                            onClick={() => {
                              setBusyId(t.id);
                              mTomar.mutate(t.id);
                            }}
                            className="rounded bg-amber-600 text-white px-2 py-1 disabled:opacity-60"
                          >
                            {locked ? "Tomando…" : "Tomar"}
                          </button>
                        )}

                        {canFinalizar && (
                          <button
                            disabled={locked || mFinalizar.isPending}
                            onClick={() => {
                              setBusyId(t.id);
                              mFinalizar.mutate(t.id);
                            }}
                            className="rounded bg-green-600 text-white px-2 py-1 disabled:opacity-60"
                          >
                            {locked ? "Finalizando…" : "Finalizar"}
                          </button>
                        )}

                        {canLiberar && (
                          <button
                            disabled={locked || mLiberar.isPending}
                            onClick={() => {
                              setBusyId(t.id);
                              mLiberar.mutate(t.id);
                            }}
                            className="rounded bg-gray-700 text-white px-2 py-1 disabled:opacity-60"
                          >
                            {locked ? "Liberando…" : "Liberar"}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
