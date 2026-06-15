import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Loader2 } from 'lucide-react'

export const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, role, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-300">
        <Loader2 className="w-12 h-12 text-purple-500 animate-spin mb-4" />
        <p className="text-sm tracking-wider uppercase font-medium text-purple-400/80">Verifying session...</p>
      </div>
    )
  }

  if (!isAuthenticated) {
    // Redirect to login but save current location
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    // Role not authorized, redirect to their home portal
    if (role === 'hr') {
      return <Navigate to="/admin" replace />
    } else if (role === 'interviewer') {
      return <Navigate to="/interviewer" replace />
    } else {
      return <Navigate to="/" replace />
    }
  }

  return children
}
