import { Navigate, useLocation } from "react-router-dom";

import LoadingSpinner from "./LoadingSpinner.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { getDashboardRoute } from "../utils/auth.js";

const ProtectedRoute = ({ children, adminOnly = false, roles = [] }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="panel mx-auto mt-12 max-w-md">
        <LoadingSpinner label="Checking your session..." />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  const allowedRoles = adminOnly ? ["admin"] : roles;
  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to={getDashboardRoute(user.role)} replace />;
  }

  return children;
};

export default ProtectedRoute;
