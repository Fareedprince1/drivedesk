import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppLayout } from './components/layout/AppLayout';
import { LandingPage } from './pages/LandingPage';
import { db } from './lib/storage';
import { supabase } from './lib/supabase';

const Login = lazy(() => import('./pages/Login').then((m) => ({ default: m.Login })));
const ResetPasswordPage = lazy(() =>
  import('./pages/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage }))
);
const LicenceRenewalPage = lazy(() =>
  import('./pages/LicenceRenewalPage').then((m) => ({ default: m.LicenceRenewalPage }))
);
const VideoGalleryPage = lazy(() =>
  import('./pages/VideoGalleryPage').then((m) => ({ default: m.VideoGalleryPage }))
);
const VideoPlayerPage = lazy(() =>
  import('./pages/VideoPlayerPage').then((m) => ({ default: m.VideoPlayerPage }))
);
const Dashboard = lazy(() => import('./pages/Dashboard').then((m) => ({ default: m.Dashboard })));
const CandidatesList = lazy(() =>
  import('./pages/candidates/CandidatesList').then((m) => ({ default: m.CandidatesList }))
);
const CandidateDetail = lazy(() =>
  import('./pages/candidates/CandidateDetail').then((m) => ({ default: m.CandidateDetail }))
);
const SettingsPage = lazy(() =>
  import('./pages/settings/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);
const AppointmentsPage = lazy(() =>
  import('./pages/appointments/AppointmentsPage').then((m) => ({ default: m.AppointmentsPage }))
);
const PaymentsPage = lazy(() =>
  import('./pages/payments/PaymentsPage').then((m) => ({ default: m.PaymentsPage }))
);
const PendingBalancePage = lazy(() =>
  import('./pages/pending-balance/PendingBalancePage').then((m) => ({ default: m.PendingBalancePage }))
);
const InstructorsPage = lazy(() =>
  import('./pages/instructors/InstructorsPage').then((m) => ({ default: m.InstructorsPage }))
);
const VehiclesPage = lazy(() =>
  import('./pages/vehicles/VehiclesPage').then((m) => ({ default: m.VehiclesPage }))
);
const DrivingTestsPage = lazy(() =>
  import('./pages/rto/DrivingTestsPage').then((m) => ({ default: m.DrivingTestsPage }))
);
const ExpensesPage = lazy(() =>
  import('./pages/expenses/ExpensesPage').then((m) => ({ default: m.ExpensesPage }))
);
const ReportsPage = lazy(() =>
  import('./pages/reports/ReportsPage').then((m) => ({ default: m.ReportsPage }))
);
const EnquiriesPage = lazy(() =>
  import('./pages/enquiries/EnquiriesPage').then((m) => ({ default: m.EnquiriesPage }))
);
const RenewalsPage = lazy(() =>
  import('./pages/renewals/RenewalsPage').then((m) => ({ default: m.RenewalsPage }))
);

// Multi-device Realtime Cloud Sync Watcher
const CloudSyncWatcher: React.FC = () => {
  const { isAuthenticated } = useAuth();

  React.useEffect(() => {
    if (!isAuthenticated) return;

    // 1. Initial sync on login / mount
    db.syncFromCloud();

    // 2. Sync on window focus (e.g. user switching between phone and laptop tabs)
    const handleFocus = () => {
      db.syncFromCloud();
    };
    window.addEventListener('focus', handleFocus);

    // 3. Supabase Realtime broadcast channel for instant multi-device sync
    const channel = supabase
      ?.channel('gem_realtime_sync')
      .on('postgres_changes', { event: '*', schema: 'public' }, () => {
        db.syncFromCloud();
      })
      .subscribe();

    return () => {
      window.removeEventListener('focus', handleFocus);
      if (channel && supabase) {
        supabase.removeChannel(channel);
      }
    };
  }, [isAuthenticated]);

  return null;
};

// Full Screen Loading Indicator while restoring Supabase session
const FullScreenLoader: React.FC = () => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-[#f4f7fc] dark:bg-slate-950 text-[#435878] dark:text-slate-300">
    <div className="w-10 h-10 border-4 border-[#042d65] border-t-transparent rounded-full animate-spin mb-4" />
    <div className="text-xs font-semibold uppercase tracking-wider text-[#042d65] dark:text-teal-300">
      Loading Gym Driving School...
    </div>
  </div>
);

// Protected Route Wrapper
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) {
    return <FullScreenLoader />;
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

// Admin Only Route Wrapper
const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  if (loading) {
    return <FullScreenLoader />;
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }
  return <>{children}</>;
};

// Public Login Route - Redirects to Dashboard if already authenticated
const PublicLoginRoute: React.FC = () => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) {
    return <FullScreenLoader />;
  }
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }
  return <Login />;
};

// Redirect automatically to /reset-password when Supabase delivers a PASSWORD_RECOVERY token
const RecoveryRedirectWatcher: React.FC = () => {
  const { isPasswordRecovery } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  React.useEffect(() => {
    if (isPasswordRecovery && location.pathname !== '/reset-password') {
      navigate('/reset-password', { replace: true });
    }
  }, [isPasswordRecovery, location.pathname, navigate]);

  return null;
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <CloudSyncWatcher />
      <BrowserRouter>
        <RecoveryRedirectWatcher />
        <Suspense fallback={<FullScreenLoader />}>
          <Routes>
          {/* Public Website Routes (Root / always takes visitors to Landing Page) */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/landing" element={<LandingPage />} />
          <Route path="/courses" element={<LandingPage />} />
          <Route path="/contact" element={<LandingPage />} />
          <Route path="/videos" element={<VideoGalleryPage />} />
          <Route path="/videos/:videoId" element={<VideoPlayerPage />} />
          <Route path="/licence-renewal" element={<LicenceRenewalPage />} />
          <Route path="/login" element={<PublicLoginRoute />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />

          {/* Protected Management Portal */}
          <Route
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            {/* Operational Management Routes */}
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/enquiries" element={<EnquiriesPage />} />
            <Route path="/renewals" element={<RenewalsPage />} />
            <Route path="/candidates" element={<CandidatesList />} />
            <Route path="/candidates/:id" element={<CandidateDetail />} />
            <Route path="/appointments" element={<AppointmentsPage />} />
            <Route path="/instructors" element={<InstructorsPage />} />
            <Route path="/vehicles" element={<VehiclesPage />} />
            <Route path="/driving-tests" element={<DrivingTestsPage />} />

            {/* Admin Financial & Configuration Routes */}
            <Route
              path="/payments"
              element={
                <AdminRoute>
                  <PaymentsPage />
                </AdminRoute>
              }
            />
            <Route
              path="/pending-balance"
              element={
                <AdminRoute>
                  <PendingBalancePage />
                </AdminRoute>
              }
            />
            <Route
              path="/expenses"
              element={
                <AdminRoute>
                  <ExpensesPage />
                </AdminRoute>
              }
            />
            <Route
              path="/reports"
              element={
                <AdminRoute>
                  <ReportsPage />
                </AdminRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <AdminRoute>
                  <SettingsPage />
                </AdminRoute>
              }
            />
          </Route>

          {/* Fallback to Public Landing Page */}
          <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
