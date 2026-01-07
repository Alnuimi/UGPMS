import { Navigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'

interface ProtectedRouteProps {
  children: React.ReactNode
  requiredPermission?: string
  requiredRole?: string
  requiredAnyPermission?: string[]
  requiredAnyRole?: string[]
}

export default function ProtectedRoute({
  children,
  requiredPermission,
  requiredRole,
  requiredAnyPermission,
  requiredAnyRole
}: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, hasPermission, hasRole, hasAnyPermission, hasAnyRole } = useAuth()
// console.log('Required role not found:', requiredRole, requiredAnyPermission, requiredAnyRole)
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  // Check permission
  if (requiredPermission && !hasPermission(requiredPermission)) {
    return <Navigate to="/unauthorized" replace />
  }

  // Check role
  if (requiredRole && !hasRole(requiredRole)) {
    
    return <Navigate to="/unauthorized" replace />
  }

  // Check any permission
  if (requiredAnyPermission && requiredAnyPermission.length > 0 && !hasAnyPermission(requiredAnyPermission)) {
    return <Navigate to="/unauthorized" replace />
  }

  // Check any role
  if (requiredAnyRole && requiredAnyRole.length > 0 && !hasAnyRole(requiredAnyRole)) {
    return <Navigate to="/unauthorized" replace />
  }

  return <>{children}</>
}

