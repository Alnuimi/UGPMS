import { useState, useEffect, useCallback, ReactNode, useMemo } from 'react'
import { AuthContext } from './AuthContext'
import { AuthUser, RegisterRequest } from './types'
import { authService } from './authService'
import { tokenStorage } from './tokenStorage'

interface AuthProviderProps {
  children: ReactNode
}

export default function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Load user on mount
  useEffect(() => {
    loadUser()
  }, [])

  const loadUser = async () => {
    try {
      if (tokenStorage.hasToken() && !tokenStorage.isTokenExpired()) {
        const userData = await authService.getCurrentUser()
        setUser(userData)
      }
    } catch (error) {
      console.error('Failed to load user:', error)
      tokenStorage.clearTokens()
      setUser(null)
    } finally {
      setIsLoading(false)
    }
  }

  const login = useCallback(async (usernameOrEmail: string, password: string) => {
    const response = await authService.login({ usernameOrEmail, password })
    setUser(response.user)
  }, [])

  const register = useCallback(async (data: RegisterRequest) => {
    await authService.register(data)
    // Optionally auto-login after registration
  }, [])

  const logout = useCallback(async () => {
    await authService.logout()
    setUser(null)
  }, [])

  const refreshUser = useCallback(async () => {
    try {
      const userData = await authService.getCurrentUser()
      setUser(userData)
    } catch (error) {
      console.error('Failed to refresh user:', error)
      // If refresh fails, clear user state
      setUser(null)
      tokenStorage.clearTokens()
    }
  }, [])

  const hasPermission = useCallback((permission: string): boolean => {
    return user?.permissions.includes(permission) ?? false
  }, [user])

  const hasRole = useCallback((role: string): boolean => {
    return user?.roles.includes(role) ?? false
  }, [user])

  const hasAnyPermission = useCallback((permissions: string[]): boolean => {
    if (!user) return false
    return permissions.some(permission => user.permissions.includes(permission))
  }, [user])

  const hasAnyRole = useCallback((roles: string[]): boolean => {
    if (!user) return false
    return roles.some(role => user.roles.includes(role))
  }, [user])

  const value = useMemo(() => ({
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    refreshUser,
    hasPermission,
    hasRole,
    hasAnyPermission,
    hasAnyRole
  }), [user, isLoading, login, register, logout, refreshUser, hasPermission, hasRole, hasAnyPermission, hasAnyRole])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

