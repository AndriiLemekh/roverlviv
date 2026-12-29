import { Route, Routes } from 'react-router';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import MainLayout from './layouts/MainLayout.jsx';
import AccountPage from './pages/AccountPage.jsx';
import CalculatorPage from './pages/CalculatorPage.jsx';
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import MapPage from './pages/MapPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import PricingPage from './pages/PricingPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import ReportPage from './pages/ReportPage.jsx';
import StationPage from './pages/StationPage.jsx';
import TripsPage from './pages/TripsPage.jsx';
import AdminBikesPage from './pages/admin/AdminBikesPage.jsx';
import AdminReportsPage from './pages/admin/AdminReportsPage.jsx';
import AdminStationsPage from './pages/admin/AdminStationsPage.jsx';
import AdminStatsPage from './pages/admin/AdminStatsPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/stations/:id" element={<StationPage />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/calculator" element={<CalculatorPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/account" element={<AccountPage />} />
          <Route path="/trips" element={<TripsPage />} />
          <Route path="/report" element={<ReportPage />} />
        </Route>

        <Route element={<ProtectedRoute role="admin" />}>
          <Route path="/admin" element={<AdminStatsPage />} />
          <Route path="/admin/stations" element={<AdminStationsPage />} />
          <Route path="/admin/bikes" element={<AdminBikesPage />} />
          <Route path="/admin/reports" element={<AdminReportsPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
