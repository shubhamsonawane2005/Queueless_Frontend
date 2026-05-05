import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/UseAuth';

const ProtectedRoute = ({ children, allowedRoles }) => {
    const { user, loading, isAuthenticated, mustChangePassword } = useAuth();
    const location = useLocation();

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen bg-white">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    if (mustChangePassword && location.pathname !== '/change-password') {
        return <Navigate to="/change-password" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        return <Navigate to="/403" replace />;
    }

    return children;
};

export default ProtectedRoute;
