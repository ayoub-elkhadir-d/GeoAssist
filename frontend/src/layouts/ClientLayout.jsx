import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { SquareArrowRightExit } from "lucide-react";

export default function ClientLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="app-layout">
      <header className="topbar">
        <NavLink className="brand" to="/client">
          <span className="brand-mark">G</span>
          <span>GeoAssist</span>
        </NavLink>

        <nav className="main-nav" aria-label="Navigation client">
          <NavLink to="/client">Tableau de bord</NavLink>
          <NavLink to="/client/sites">Sites</NavLink>
          <NavLink to="/client/interventions">Interventions</NavLink>
          <NavLink to="/client/statistiques">Statistiques</NavLink>
        </nav>

        <div className="user-menu">
          <span>{user.email}</span>
          <button type="button" className="text-button" onClick={handleLogout}>
           Déconnexion <SquareArrowRightExit size={15}/>
          </button>
        </div>
      </header>
      <Outlet />
    </div>
  );
}