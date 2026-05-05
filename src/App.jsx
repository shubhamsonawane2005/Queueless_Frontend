import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { SocketProvider } from './context/SocketContext';
import { AuthProvider } from './context/AuthContext';
import { AlertProvider } from './context/AlertContext';
import ProtectedRoute from './components/ProtectedRoute';

import UserMobile from './pages/UserMobile';
import TellerDashboard from './pages/TellerDashboard';
import PublicDisplay from './pages/PublicDisplay';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import Forbidden from './pages/Forbidden';
import Profile from './pages/Profile';
import AdminLayout from './components/AdminLayout';
import AdminDashboard from './pages/AdminDashboard';
import AdminUserManagement from './pages/AdminUserManagement';
import AdminAnalytics from './pages/AdminAnalytics';
import AdminCounterManagement from './pages/AdminCounterManagement';
import AdminSettings from './pages/AdminSettings';
import ChangePassword from './pages/ChangePassword';

function App() {
  return (
    <AuthProvider>
      <AlertProvider>
        <SocketProvider>
          <Router>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
            <Route path="/display" element={<PublicDisplay />} />
            <Route path="/403" element={<Forbidden />} />
            <Route path="/change-password" element={<ChangePassword />} />
            <Route 
              path="/profile" 
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              } 
            />

            {/* User Routes */}
            <Route 
              path="/user" 
              element={
                <ProtectedRoute allowedRoles={['user']}>
                  <UserMobile />
                </ProtectedRoute>
              } 
            />

            {/* Admin Routes */}
            <Route 
              path="/admin" 
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboard />} />
              <Route path="users" element={<AdminUserManagement />} />
              <Route path="analytics" element={<AdminAnalytics />} />
              <Route path="counters" element={<AdminCounterManagement />} />
              <Route path="settings" element={<AdminSettings />} />
            </Route>

            {/* Teller/Manager Routes */}
            <Route 
              path="/teller" 
              element={
                <ProtectedRoute allowedRoles={['manager', 'admin']}>
                  <Outlet />
                </ProtectedRoute>
              } 
            >
              <Route index element={<Navigate to="/teller/select-counter" replace />} />
              <Route path="select-counter" element={<TellerDashboard selectionMode={true} />} />
              <Route path="dashboard" element={<TellerDashboard />} />
            </Route>
          </Routes>
        </Router>
      </SocketProvider>
      </AlertProvider>
    </AuthProvider>
  );
}

export default App;
