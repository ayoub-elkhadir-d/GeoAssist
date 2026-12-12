import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function ProtectedRoute({ role }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (role && user.role !== role) {
    if (user.role === "client") {
      return <Navigate to="/client" replace />;
    }

    if (user.role === "technician") {
      return <Navigate to="/technician" replace />;
    }

    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}