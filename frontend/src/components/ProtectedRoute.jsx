import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-stage flex items-center justify-center">
        <div className="relative w-20 h-20">
          {/* Neon spinning ring */}
          <div className="absolute inset-0 border-4 border-neon-purple/20 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-t-neon-orange border-r-neon-cyan rounded-full animate-spin"></div>
          <div className="absolute inset-4 flex items-center justify-center font-bebas text-lg tracking-wider text-white">
            GVX
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    // Redirect to login page and save target route in location state
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Role not authorized - redirect to homepage
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
