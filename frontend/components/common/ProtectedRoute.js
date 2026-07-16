import React, { useContext, useEffect } from 'react';
import AuthContext from '../../context/AuthContext';
import { useRouter } from 'next/router';
import LoadingSpinner from './LoadingSpinner';

export default function ProtectedRoute({ allowedRoles = [], children }){
  const { user, loading } = useContext(AuthContext);
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) router.replace('/login');
      else if (allowedRoles.length && !allowedRoles.includes(user.role)) router.replace('/');
    }
  }, [user, loading, router]);

  if (loading) return <div className="d-flex justify-content-center py-5"><LoadingSpinner /></div>;
  if (!user || (allowedRoles.length && !allowedRoles.includes(user.role))) return null;
  return children;
}
