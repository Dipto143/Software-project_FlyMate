import { Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Layout from './components/Layout.jsx';
import FlightSearchPage from './pages/FlightSearchPage.jsx';
import ComparePage from './pages/ComparePage.jsx';
import SavedFlightsPage from './pages/SavedFlightsPage.jsx';
import TripsPage from './pages/TripsPage.jsx';
import ExpensesPage from './pages/ExpensesPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import TravelerHomePage from './pages/TravelerHomePage.jsx';
import AssistantPage from './pages/AssistantPage.jsx';
import BookingPage from './pages/BookingPage.jsx';
import MyBookingsPage from './pages/MyBookingsPage.jsx';
import ChangeFlightPage from './pages/ChangeFlightPage.jsx';
import PoliciesPage from './pages/PoliciesPage.jsx';
import AdminDashboardPage from './pages/AdminDashboardPage.jsx';
import AdminFlightsPage from './pages/AdminFlightsPage.jsx';
import AdminCataloguePage from './pages/AdminCataloguePage.jsx';
import AdminUsersPage from './pages/AdminUsersPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LandingPage />} />
      <Route path="/register" element={<LandingPage />} />
      <Route path="/policies" element={<PoliciesPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/home" element={<TravelerHomePage />} />
          <Route path="/assistant" element={<AssistantPage />} />
          <Route path="/flights" element={<FlightSearchPage />} />
          <Route path="/flights/compare" element={<ComparePage />} />
          <Route path="/saved" element={<SavedFlightsPage />} />
          <Route path="/bookings" element={<MyBookingsPage />} />
          <Route path="/bookings/new" element={<BookingPage />} />
          <Route path="/bookings/:id/pay" element={<BookingPage />} />
          <Route path="/bookings/:id/change" element={<ChangeFlightPage />} />
          <Route path="/trips" element={<TripsPage />} />
          <Route path="/trips/:id/expenses" element={<ExpensesPage />} />
          <Route path="/profile" element={<ProfilePage />} />

          <Route element={<ProtectedRoute adminOnly />}>
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/admin/flights" element={<AdminFlightsPage />} />
            <Route path="/admin/catalogue" element={<AdminCataloguePage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
