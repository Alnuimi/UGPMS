import { useAuth } from '../auth/useAuth'

export function usePermissions() {
  const { hasPermission, hasRole, hasAnyPermission, hasAnyRole, user } = useAuth()

  return {
    hasPermission,
    hasRole,
    hasAnyPermission,
    hasAnyRole,
    permissions: user?.permissions || [],
    roles: user?.roles || []
  }
}

