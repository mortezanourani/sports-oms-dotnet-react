import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { canAccessDashboardSection } from '../utils/dashboardAccess';

export default function ProtectedRoute({ permission }) {
    const { isAuthenticated, role, scopeLevel } = useAuth();
    if (!isAuthenticated) return <Navigate to="/login" replace />;
    if (permission && !canAccessDashboardSection(permission, role, scopeLevel)) {
        return <Navigate to="/dashboard" replace />;
    }
    return <Outlet />;
}
