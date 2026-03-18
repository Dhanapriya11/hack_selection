import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import LoginPage from './pages/auth/LoginPage';
import SignupPage from './pages/auth/SignupPage';
import OnboardingPage from './pages/common/OnboardingPage';
import PublicCheckInPage from './pages/common/PublicCheckInPage';
import EventListPage from './pages/user/EventListPage';
import EventDetailsPage from './pages/user/EventDetailsPage';
import MyTicketsPage from './pages/user/MyTicketsPage';
import ProfilePage from './pages/user/ProfilePage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import CreateEventPage from './pages/admin/CreateEventPage';
import ManageEventsPage from './pages/admin/ManageEventsPage';
import QrScannerPage from './pages/admin/QrScannerPage';
import AnalyticsPage from './pages/admin/AnalyticsPage';
import AttendeesPage from './pages/admin/AttendeesPage';
import ProtectedRoute from './components/ui/ProtectedRoute';
import DashboardLayout from './components/layout/DashboardLayout';

const userLinks = [
  { to: '/app', label: 'Events', icon: 'events' },
  { to: '/app/tickets', label: 'My Tickets', icon: 'tickets' },
  { to: '/app/profile', label: 'Profile', icon: 'profile' }
];

const adminLinks = [
  { to: '/admin', label: 'Dashboard', icon: 'dashboard' },
  { to: '/admin/create-event', label: 'Create Event', icon: 'create' },
  { to: '/admin/manage-events', label: 'Manage Events', icon: 'events' },
  { to: '/admin/attendees', label: 'Attendees', icon: 'users' },
  { to: '/admin/scanner', label: 'QR Scanner', icon: 'scanner' },
  { to: '/admin/analytics', label: 'Analytics', icon: 'analytics' }
];

const App = () => {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/" element={<OnboardingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/check-in/:ticketId" element={<PublicCheckInPage />} />

      <Route
        path="/app"
        element={
          <ProtectedRoute role="user">
            <DashboardLayout links={userLinks}>
              <EventListPage />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/app/events/:id"
        element={
          <ProtectedRoute role="user">
            <DashboardLayout links={userLinks}>
              <EventDetailsPage />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/app/tickets"
        element={
          <ProtectedRoute role="user">
            <DashboardLayout links={userLinks}>
              <MyTicketsPage />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/app/profile"
        element={
          <ProtectedRoute role="user">
            <DashboardLayout links={userLinks}>
              <ProfilePage />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <ProtectedRoute role="admin">
            <DashboardLayout links={adminLinks}>
              <AdminDashboardPage />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/create-event"
        element={
          <ProtectedRoute role="admin">
            <DashboardLayout links={adminLinks}>
              <CreateEventPage />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/manage-events"
        element={
          <ProtectedRoute role="admin">
            <DashboardLayout links={adminLinks}>
              <ManageEventsPage />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/attendees"
        element={
          <ProtectedRoute role="admin">
            <DashboardLayout links={adminLinks}>
              <AttendeesPage />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/scanner"
        element={
          <ProtectedRoute role="admin">
            <DashboardLayout links={adminLinks}>
              <QrScannerPage />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/analytics"
        element={
          <ProtectedRoute role="admin">
            <DashboardLayout links={adminLinks}>
              <AnalyticsPage />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="*"
        element={<Navigate to={user ? (user.role === 'admin' ? '/admin' : '/app') : '/'} replace />}
      />
    </Routes>
  );
};

export default App;
