// src/pages/TrabajoEdit.tsx
import { useForm, Controller } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { getTrabajo, updateTrabajo, type Estado } from "../api/trabajos";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import ClienteCombo from "../components/ClienteCombo";

type FormData = {
  titulo: string;
  clienteId: number | null;
  presupuestoNro?: string;
  descripcion?: string;
  estado: Estado;
};

export default function TrabajoEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const trabajoId = Number(id);
  const [serverError, setServerError] = useState<string | null>(null);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["trabajo", trabajoId],
    queryFn: () => getTrabajo(trabajoId),
    enabled: Number.isFinite(trabajoId),
  });

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { isSubmitting, errors },
  } = useForm<FormData>({
    defaultValues: {
      titulo: "",
      clienteId: null,
      presupuestoNro: "",
      descripcion: "",
      estado: "PENDIENTE",
    },
  });

  useEffect(() => {
    if (data) {
      reset({
        titulo: data.titulo,
        clienteId: data.cliente?.id ?? null,
        presupuestoNro: data.presupuestoNro,
        descripcion: data.descripcion,
        estado: data.estado,
      });
    }
  }, [data, reset]);

  const onSubmit = async (values: FormData) => {
    setServerError(null);
    try {
      await updateTrabajo(trabajoId, {
        ...values,
        clienteId: Number(values.clienteId),
      });
      await qc.invalidateQueries({ queryKey: ["trabajos"] });
      await qc.invalidateQueries({ queryKey: ["trabajo", trabajoId] });
      navigate("/");
    } catch (e: any) {
      setServerError(e?.message ?? "Error al guardar.");
    }
  };

  if (isLoading) return <div className="p-6">Cargando…</div>;
  if (isError || !data) return <div className="p-6 text-red-600">No se pudo cargar el trabajo.</div>;

  return (
    <div className="max-w-lg mx-auto p-6">
      <h1 className="text-xl font-semibold mb-4">Editar trabajo #{trabajoId}</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 bg-white p-4 rounded-lg border">
        <div>
          <label className="block text-sm font-medium mb-1">Título *</label>
          <input
            className="w-full rounded-md border px-3 py-2"
            {...register("titulo", { required: "Requerido" })}
          />
          {errors.titulo && <p className="text-sm text-red-600 mt-1">{errors.titulo.message}</p>}
        </div>

        <Controller
          name="clienteId"
          control={control}
          rules={{ required: "Requerido" }}
          render={({ field, fieldState }) => (
            <div>
              <ClienteCombo
                value={field.value ?? null}
                onChange={(id) => field.onChange(id)}
                required
                initialCliente={
                  data?.cliente
                    ? { id: data.cliente.id, apellido: data.cliente.apellido, nombre: data.cliente.nombre }
                    : null
                }
              />
              {fieldState.error && (
                <p className="text-sm text-red-600 mt-1">{fieldState.error.message}</p>
              )}
            </div>
          )}
        />

        <div>
          <label className="block text-sm font-medium mb-1">Presupuesto Nro</label>
          <input className="w-full rounded-md border px-3 py-2" {...register("presupuestoNro")} />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Descripción</label>
          <textarea rows={3} className="w-full rounded-md border px-3 py-2" {...register("descripcion")} />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Estado</label>
          <select className="w-full rounded-md border px-3 py-2" {...register("estado", { required: true })}>
            <option value="PENDIENTE">PENDIENTE</option>
            <option value="EN_CURSO">EN_CURSO</option>
            <option value="FINALIZADO">FINALIZADO</option>
          </select>
        </div>

        {serverError && <p className="text-sm text-red-600">{serverError}</p>}

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-md bg-blue-600 text-white px-4 py-2 disabled:opacity-60"
          >
            {isSubmitting ? "Guardando…" : "Guardar"}
          </button>
          <button type="button" onClick={() => navigate("/")} className="rounded-md border px-4 py-2">
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}
