import { useEffect, useMemo, useRef, useState } from "react";
import { listClientes, type Cliente } from "../api/clients";

type Props = {
  value: number | null | undefined;           // id seleccionado
  onChange: (id: number | null) => void;      // devuelve id o null
  required?: boolean;
  initialCliente?: Cliente | null;            // para edición
};

export default function ClienteCombo({ value, onChange, required, initialCliente }: Props) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [options, setOptions] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(false);
  const [hi, setHi] = useState<number>(-1);
  const boxRef = useRef<HTMLDivElement>(null);

  // cargar opciones (con debounce)
  useEffect(() => {
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await listClientes({ search: search.trim() || undefined, take: 20 });
        // incluir initialCliente si no está en la búsqueda
        const exists = initialCliente && res.some(c => c.id === initialCliente.id);
        setOptions(initialCliente && !exists ? [initialCliente, ...res] : res);
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => clearTimeout(t);
  }, [search, initialCliente?.id]);

  // label del seleccionado
  const selected = useMemo(
    () => options.find(o => o.id === value) || initialCliente || null,
    [options, value, initialCliente]
  );
  const displayValue = open ? search : (selected ? `${selected.apellido}, ${selected.nombre}` : "");

  // cerrar al clickear fuera
  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const selectAt = (idx: number) => {
    const item = options[idx];
    if (!item) return;
    onChange(item.id);
    setSearch("");
    setOpen(false);
  };

  return (
    <div ref={boxRef}>
      <label className="block text-sm font-medium mb-1">Cliente {required ? "*" : ""}</label>

      <div className="relative">
        <input
          className="w-full rounded-md border px-3 py-2"
          placeholder="Buscar por apellido o nombre…"
          value={displayValue}
          onFocus={() => setOpen(true)}
          onChange={(e) => { setSearch(e.target.value); setOpen(true); setHi(-1); }}
          onKeyDown={(e) => {
            if (!open) return;
            if (e.key === "ArrowDown") { e.preventDefault(); setHi(h => Math.min(h + 1, options.length - 1)); }
            if (e.key === "ArrowUp")   { e.preventDefault(); setHi(h => Math.max(h - 1, 0)); }
            if (e.key === "Enter")     { e.preventDefault(); if (hi >= 0) selectAt(hi); }
            if (e.key === "Escape")    { setOpen(false); }
          }}
        />

        {selected && !open && (
          <p className="mt-1 text-xs text-gray-500">Seleccionado: {selected.apellido}, {selected.nombre}</p>
        )}

        {open && (
          <div className="absolute z-10 mt-1 w-full rounded-md border bg-white shadow">
            {loading ? (
              <div className="px-3 py-2 text-sm text-gray-500">Cargando…</div>
            ) : options.length === 0 ? (
              <div className="px-3 py-2 text-sm text-gray-500">Sin resultados</div>
            ) : (
              <ul className="max-h-56 overflow-auto py-1">
                {options.map((c, idx) => {
                  const active = idx === hi;
                  return (
                    <li
                      key={c.id}
                      className={`px-3 py-2 text-sm cursor-pointer ${active ? "bg-gray-100" : ""}`}
                      onMouseEnter={() => setHi(idx)}
                      onMouseDown={(e) => { e.preventDefault(); selectAt(idx); }}
                    >
                      {c.apellido}, {c.nombre}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
