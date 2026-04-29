import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import Swal from 'sweetalert2';

/**
 * ProtectedRoute: Guard that checks if the user is authenticated
 */
const Protected = () => {
  const isAuthenticated = localStorage.getItem('login_token');

  if (!isAuthenticated) {
     Swal.fire("Error","You Are Not Logged In", "error");
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default Protected;