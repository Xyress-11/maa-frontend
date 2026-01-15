import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import HistoryJobs from './pages/HistoryJobs';
import CreateHistoryJob from './pages/CreateHistoryJob';
import EditHistoryJob from './pages/EditHistoryJob';
import HistoryJobDetail from './pages/HistoryJobDetail';
import Tools from './pages/Tools';
import CreateTool from './pages/CreateTool';
import EditTool from './pages/EditTool';
import ToolDetail from './pages/ToolDetail';
import GDriveDashboardPage from './pages/GDriveDashboard';
import Profile from './pages/Profile';

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to="/dashboard" replace /> : <Login />}
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute requireAdmin>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/history-jobs"
        element={
          <ProtectedRoute requireAdmin>
            <HistoryJobs />
          </ProtectedRoute>
        }
      />
      <Route
        path="/history-jobs/new"
        element={
          <ProtectedRoute requireAdmin>
            <CreateHistoryJob />
          </ProtectedRoute>
        }
      />
      <Route
        path="/history-jobs/:id"
        element={
          <ProtectedRoute requireAdmin>
            <HistoryJobDetail />
          </ProtectedRoute>
        }
      />
      <Route
        path="/history-jobs/:id/edit"
        element={
          <ProtectedRoute requireAdmin>
            <EditHistoryJob />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tools"
        element={
          <ProtectedRoute requireAdmin>
            <Tools />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tools/:id"
        element={
          <ProtectedRoute requireAdmin>
            <ToolDetail />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tools/new"
        element={
          <ProtectedRoute requireAdmin>
            <CreateTool />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tools/:id/edit"
        element={
          <ProtectedRoute requireAdmin>
            <EditTool />
          </ProtectedRoute>
        }
      />
      <Route
        path="/gdrive-dashboard"
        element={
          <ProtectedRoute requireAdmin>
            <GDriveDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
