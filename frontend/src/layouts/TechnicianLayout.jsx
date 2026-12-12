import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function TechnicianLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="app-layout">
      <header className="topbar">
        <NavLink className="brand" to="/technician">
          <span className="brand-mark">G</span>
          <span>GeoAssist</span>
        </NavLink>

        <nav className="main-nav" aria-label="Navigation technicien">
          <NavLink to="/technician">Tableau de bord</NavLink>
          <NavLink to="/technician/proches">Interventions proches</NavLink>
          <NavLink to="/technician/missions">Mes missions</NavLink>
        </nav>

        <div className="user-menu">
          <span>{user.email}</span>
          <button type="button" className="text-button" onClick={handleLogout}>
            Déconnexion
          </button>
        </div>
      </header>
      <Outlet />
    </div>
  );
}