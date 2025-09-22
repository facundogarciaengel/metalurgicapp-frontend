import { useForm, Controller } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { createTrabajo } from "../api/trabajos";
import { useAuth } from "../hooks/useAuth";
import { useEffect, useState } from "react";
import ClienteCombo from "../components/ClienteCombo";

type FormData = {
  titulo: string;
  clienteId: number | null;
  descripcion?: string;
  presupuestoNro?: string;
};

export default function TrabajoForm() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);

  // seguridad mínima por rol (además de la guarda de ruta)
  useEffect(() => {
    if (user && user.rol !== "ADMIN") navigate("/");
  }, [user, navigate]);

  const {
    register,
    handleSubmit,
    control, // 👈 necesario para Controller
    formState: { isSubmitting, errors },
  } = useForm<FormData>({
    defaultValues: {
      titulo: "",
      clienteId: null,          // 👈 arranca sin selección
      descripcion: "",
      presupuestoNro: "",
    },
  });

  const onSubmit = async (values: FormData) => {
    setServerError(null);
    try {
      // por validación (required) clienteId no debería ser null aquí
      const payload = { ...values, clienteId: Number(values.clienteId) };
      await createTrabajo(payload);
      navigate("/"); // volver a la lista
    } catch (e: any) {
      setServerError(e?.message ?? "Error al guardar.");
    }
  };

  return (
    <div className="max-w-lg mx-auto p-6">
      <h1 className="text-xl font-semibold mb-4">Nuevo trabajo</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 bg-white p-4 rounded-lg border">
        <div>
          <label className="block text-sm font-medium mb-1">Título *</label>
          <input
            className="w-full rounded-md border px-3 py-2"
            {...register("titulo", { required: "Campo requerido" })}
          />
          {errors.titulo && <p className="text-sm text-red-600 mt-1">{errors.titulo.message}</p>}
        </div>

       <Controller
  name="clienteId"
  control={control}
  rules={{ required: "Campo requerido" }}
  render={({ field, fieldState }) => (
    <div>
      <ClienteCombo
        value={field.value ?? null}
        onChange={(id) => field.onChange(id)}
        required
      />
      {fieldState.error && <p className="text-sm text-red-600 mt-1">{fieldState.error.message}</p>}
    </div>
  )}
/>

        <div>
          <label className="block text-sm font-medium mb-1">Presupuesto Nro</label>
          <input className="w-full rounded-md border px-3 py-2" {...register("presupuestoNro")} />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Descripción</label>
          <textarea className="w-full rounded-md border px-3 py-2" rows={3} {...register("descripcion")} />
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
          <button
            type="button"
            onClick={() => navigate("/")}
            className="rounded-md border px-4 py-2"
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}
