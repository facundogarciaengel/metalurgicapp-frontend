import { api } from "./client";

export type Rol = "ADMIN" | "OPERARIO";
export interface Usuario {
  id: number;
  rol: Rol;
  dni?: string;
  apellido?: string;
  nombre?: string;
}

export const login = (dni: string, password: string) =>
  api<void>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ dni, password }),
  });

export const logout = () =>
  api<void>("/auth/logout", { method: "POST" });

export const me = async (): Promise<Usuario> => {
  const res = await api<any>("/auth/me");
  const u = res?.user ?? res ?? {};
  return {
    id: u.id,
    rol: (u.rol ?? u.role) as Usuario["rol"],
    dni: u.dni,
    apellido: u.apellido,
    nombre: u.nombre,
  };
};
