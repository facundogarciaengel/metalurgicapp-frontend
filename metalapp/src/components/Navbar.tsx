import { useAuth } from "../hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);

  const apellido = (user as any)?.apellido ?? (user as any)?.lastName ?? "";
  const nombre   = (user as any)?.nombre   ?? (user as any)?.firstName ?? "";
  const nameLabel = [apellido, nombre].filter(Boolean).join(", ") || (user ? `Usuario #${user.id}` : "");

  const rawRole = (user as any)?.rol ?? (user as any)?.role ?? null;
  const role = typeof rawRole === "string" ? rawRole.toUpperCase() : null;

  const handleLogout = async () => {
    try {
      setSigningOut(true);
      await logout();
      navigate("/login");
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <header className="w-full border-b bg-white">
      <div className="max-w-5xl mx-auto flex items-center justify-between p-3">
        <div className="font-semibold">MetalApp</div>
        <div className="flex items-center gap-3 text-sm">
          {user && <span>{nameLabel}{role ? ` — ${role}` : ""}</span>}
          <button
            onClick={handleLogout}
            disabled={signingOut}
            className="rounded-md bg-gray-800 text-white px-3 py-1 hover:bg-gray-900 disabled:opacity-60"
          >
            {signingOut ? "Saliendo…" : "Salir"}
          </button>
        </div>
      </div>
    </header>
  );
}
