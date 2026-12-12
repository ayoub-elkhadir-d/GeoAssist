import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "../components/ProtectedRoute";
import LoginPage from "../pages/LoginPage";
import ClientDashboardPage from "../pages/client/ClientDashboardPage";
import SitesPage from "../pages/client/SitesPage";
import InterventionsPage from "../pages/client/InterventionsPage";
import InterventionDetailPage from "../pages/client/InterventionDetailPage";
import ClientLayout from "../layouts/ClientLayout";
import TechnicianDashboardPage from "../pages/technician/TechnicianDashboardPage";
import NearbyInterventionsPage from "../pages/technician/NearbyInterventionsPage";
import MissionsPage from "../pages/technician/MissionsPage";
import TechnicianInterventionDetailPage from "../pages/technician/InterventionDetailPage";
import StatisticsPage from "../pages/client/StatisticsPage";
import TechnicianLayout from "../layouts/TechnicianLayout";
import NotFoundPage from "../pages/NotFoundPage";

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route element={<ProtectedRoute role="client" />}>
          <Route element={<ClientLayout />}>
            <Route path="/client" element={<ClientDashboardPage />} />
            <Route path="/client/sites" element={<SitesPage />} />
            <Route path="/client/interventions" element={<InterventionsPage />} />
            <Route
              path="/client/interventions/:id"
              element={<InterventionDetailPage />}
            />
            <Route path="/client/statistiques" element={<StatisticsPage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute role="technician" />}>
          <Route element={<TechnicianLayout />}>
            <Route path="/technician" element={<TechnicianDashboardPage />} />
            <Route path="/technician/proches" element={<NearbyInterventionsPage />} />
            <Route path="/technician/missions" element={<MissionsPage />} />
            <Route
              path="/technician/interventions/:id"
              element={<TechnicianInterventionDetailPage />}
            />
          </Route>
        </Route>

        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}