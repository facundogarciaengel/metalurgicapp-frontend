import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

type FormData = { dni: string; password: string };

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { isSubmitting, errors } } =
    useForm<FormData>({ defaultValues: { dni: "", password: "" } });
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    if (user) navigate("/");
  }, [user, navigate]);

  const onSubmit = async (values: FormData) => {
    setServerError(null);
    try {
      await login(values.dni, values.password);
      navigate("/");
    } catch {
      setServerError("Credenciales inválidas o servidor no disponible.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-sm bg-white shadow rounded-xl p-6 space-y-4">
        <h1 className="text-xl font-semibold text-gray-800">Ingresar</h1>

        <div>
          <label className="block text-sm font-medium mb-1">DNI</label>
          <input
            className="w-full rounded-md border px-3 py-2 outline-none focus:ring focus:ring-blue-200"
            {...register("dni", { required: "Ingresá tu DNI" })}
            placeholder="Ej: 30111222"
            inputMode="numeric"
          />
          {errors.dni && <p className="text-sm text-red-600 mt-1">{errors.dni.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Password</label>
          <input
            type="password"
            className="w-full rounded-md border px-3 py-2 outline-none focus:ring focus:ring-blue-200"
            {...register("password", { required: "Ingresá tu contraseña" })}
            placeholder="••••••••"
          />
          {errors.password && <p className="text-sm text-red-600 mt-1">{errors.password.message}</p>}
        </div>

        {serverError && <p className="text-sm text-red-600">{serverError}</p>}

        <button type="submit" disabled={isSubmitting}
          className="w-full rounded-md bg-blue-600 text-white py-2 font-medium hover:bg-blue-700 disabled:opacity-60">
          {isSubmitting ? "Ingresando…" : "Ingresar"}
        </button>
      </form>
    </div>
  );
}
