import { useEffect, useMemo, useState } from "react";
import { listClientes, type Cliente } from "../api/clients";

type Props = {
  value?: number | null;
  onChange: (id: number) => void;
  required?: boolean;
  initialCliente?: Cliente | null; // útil en edición para mostrar el actual
};

export default function ClienteSelect({ value, onChange, required, initialCliente }: Props) {
  const [search, setSearch] = useState("");
  const [options, setOptions] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancel = false;
    (async () => {
      setLoading(true);
      try {
        const res = await listClientes({ search: search.trim() || undefined, take: 20 });
        if (cancel) return;
        const hasInitial = initialCliente && res.some(c => c.id === initialCliente.id);
        setOptions(initialCliente && !hasInitial ? [initialCliente, ...res] : res);
      } finally {
        if (!cancel) setLoading(false);
      }
    })();
    return () => { cancel = true; };
  }, [search, initialCliente?.id]);

  const selectedLabel = useMemo(() => {
    const sel = options.find(o => o.id === value) || initialCliente || null;
    return sel ? `${sel.apellido}, ${sel.nombre}` : "";
  }, [options, value, initialCliente]);

  return (
    <div>
      <label className="block text-sm font-medium mb-1">
        Cliente {required ? "*" : ""}
      </label>

      <div className="flex gap-2">
        <input
          className="w-full rounded-md border px-3 py-2"
          placeholder="Buscar por apellido o nombre…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {loading && <span className="text-sm text-gray-500 self-center">Cargando…</span>}
      </div>

      <select
        className="mt-2 w-full rounded-md border px-3 py-2"
        value={value ?? ""}
        onChange={(e) => onChange(Number(e.target.value || 0))}
      >
        <option value="" disabled>Elegí un cliente…</option>
        {options.map(c => (
          <option key={c.id} value={c.id}>
            {c.apellido}, {c.nombre}
          </option>
        ))}
      </select>

      {selectedLabel && (
        <p className="mt-1 text-xs text-gray-500">Seleccionado: {selectedLabel}</p>
      )}
    </div>
  );
}
