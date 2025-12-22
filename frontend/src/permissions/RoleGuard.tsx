import { ReactNode } from 'react'
import { useAuth } from '../auth/useAuth'

interface RoleGuardProps {
  children: ReactNode
  role: string
  fallback?: ReactNode
}

export default function RoleGuard({ children, role, fallback = null }: RoleGuardProps) {
  const { hasRole } = useAuth()

  if (!hasRole(role)) {
    return <>{fallback}</>
  }

  return <>{children}</>
}

