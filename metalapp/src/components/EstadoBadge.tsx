import type { Estado } from "../api/trabajos";

export default function EstadoBadge({ estado }: { estado: Estado }) {
  const map = {
    PENDIENTE: "bg-yellow-100 text-yellow-800",
    EN_CURSO: "bg-blue-100 text-blue-800",
    FINALIZADO: "bg-green-100 text-green-800",
  } as const;
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-medium ${map[estado]}`}>
      {estado.replace("_", " ")}
    </span>
  );
}
