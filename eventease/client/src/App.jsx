import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { CurrencyProvider } from './context/CurrencyContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedLayout from './components/ProtectedLayout';
import ProtectedRoute from './components/ProtectedRoute';
import GuestRoute from './components/GuestRoute';
import Home from './pages/Home';
import Events from './pages/Events';
import EventDetail from './pages/EventDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import Bookings from './pages/Bookings';
import BookingDetail from './pages/BookingDetail';
import OrganizerDashboard from './pages/OrganizerDashboard';
import CreateEvent from './pages/CreateEvent';
import Rewards from './pages/Rewards';
import FraudDashboard from './pages/FraudDashboard';
import EventFeedback from './pages/EventFeedback';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import ChangePassword from './pages/ChangePassword';
import ManageAccounts from './pages/ManageAccounts';
import { useEffect } from 'react';
import api from './api/axios';
import { syncPendingActions } from './utils/offlineStorage';

function AppContent() {
  useEffect(() => {
    const sync = () => syncPendingActions(api);
    window.addEventListener('online', sync);
    sync();
    return () => window.removeEventListener('online', sync);
  }, []);

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          className: 'ee-text',
          style: { background: 'var(--ee-surface)', color: 'var(--ee-text)', border: '1px solid var(--ee-border)' },
        }}
      />
      <Routes>
        <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
        <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />

        <Route element={<ProtectedLayout />}>
          <Route index element={<Navigate to="/events" replace />} />
          <Route path="/events" element={<Events />} />
          <Route path="/home" element={<Home />} />
          <Route path="/events/:id" element={<EventDetail />} />
          <Route path="/events/:id/reviews" element={<EventFeedback />} />
          <Route path="/bookings" element={<Bookings />} />
          <Route path="/bookings/:id" element={<BookingDetail />} />
          <Route path="/rewards" element={<Rewards />} />
          <Route path="/organizer" element={<ProtectedRoute roles={['organizer', 'admin']}><OrganizerDashboard /></ProtectedRoute>} />
          <Route path="/organizer/create" element={<ProtectedRoute roles={['organizer', 'admin']}><CreateEvent /></ProtectedRoute>} />
          <Route path="/admin/fraud" element={<ProtectedRoute roles={['admin']}><FraudDashboard /></ProtectedRoute>} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/change-password" element={<ChangePassword />} />
          <Route path="/manage-accounts" element={<ManageAccounts />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CurrencyProvider>
          <SocketProvider>
            <AppContent />
          </SocketProvider>
        </CurrencyProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
