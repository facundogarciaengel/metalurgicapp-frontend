import { createBrowserRouter, Navigate, RouterProvider } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import Login from "../pages/Login";
import Trabajos from "../pages/Trabajos";
import TrabajoForm from "../pages/TrabajoForm";
import Navbar from "../components/Navbar";
import type { ReactNode } from "react";
import TrabajoEdit from "../pages/TrabajoEdit";


function PrivateRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-6">Cargando…</div>;
  return user ? (<div><Navbar />{children}</div>) : <Navigate to="/login" replace />;
}

function AdminRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-6">Cargando…</div>;
  return user?.rol === "ADMIN" ? <>{children}</> : <Navigate to="/" replace />;
}

const router = createBrowserRouter([
  { path: "/login", element: <Login /> },
  { path: "/", element: <PrivateRoute><Trabajos /></PrivateRoute> },
   { path: "/trabajos/nuevo", element: <PrivateRoute><AdminRoute><TrabajoForm /></AdminRoute></PrivateRoute> },
   { path: "/trabajos/:id/editar", element: <PrivateRoute><AdminRoute><TrabajoEdit /></AdminRoute></PrivateRoute> },
]);

export default function AppRouter() {
  return <RouterProvider router={router} />;
}
