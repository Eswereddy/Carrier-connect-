import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Spinner from './Spinner';

/**
 * Guards nested routes behind authentication, and optionally behind a
 * specific set of roles.
 *
 * Usage:
 *   <Route element={<ProtectedRoute />}>...</Route>                      -> any logged-in user
 *   <Route element={<ProtectedRoute allowedRoles={['admin']} />}>...</Route> -> admins only
 */
const ProtectedRoute = ({ allowedRoles }) => {
  const { user, isAuthenticated, status } = useSelector((state) => state.auth);
  const location = useLocation();

  // Still resolving whether a stored token belongs to a valid session.
  if (status === 'checking') {
    return (
      <div className="flex h-screen items-center justify-center">
        <Spinner size={40} />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
