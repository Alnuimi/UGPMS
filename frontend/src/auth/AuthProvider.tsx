import { useState, useEffect, useCallback, ReactNode, useMemo } from 'react'
import { AuthContext } from './AuthContext'
import { AuthUser, RegisterRequest } from './types'
import { authService } from './authService'
import { tokenStorage } from './tokenStorage'
import { signalRService } from '../services/signalRService'

interface AuthProviderProps {
  children: ReactNode
}

export default function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [accessToken, setAccessToken] = useState<string | null>(null)

  // Load user on mount
  useEffect(() => {
    loadUser()
  }, [])

  const loadUser = async () => {
    try {
      const token = tokenStorage.getAccessToken()
      if (token && !tokenStorage.isTokenExpired()) {
        setAccessToken(token)
        const userData = await authService.getCurrentUser()
        setUser(userData)
        
        // Start SignalR connection
        try {
          await signalRService.start(token)
        } catch (err) {
          console.error('Failed to start SignalR:', err)
        }
      }
    } catch (error) {
      console.error('Failed to load user:', error)
      tokenStorage.clearTokens()
      setUser(null)
      setAccessToken(null)
    } finally {
      setIsLoading(false)
    }
  }

  const login = useCallback(async (usernameOrEmail: string, password: string) => {
    const response = await authService.login({ usernameOrEmail, password })
    setUser(response.user)
    
    // Get and store the new access token
    const token = tokenStorage.getAccessToken()
    setAccessToken(token)
    
    // Start SignalR connection after login
    if (token) {
      try {
        await signalRService.start(token)
      } catch (err) {
        console.error('Failed to start SignalR after login:', err)
      }
    }
  }, [])

  const register = useCallback(async (data: RegisterRequest) => {
    await authService.register(data)
    // Optionally auto-login after registration
  }, [])

  const logout = useCallback(async () => {
    // Stop SignalR connection before logout
    await signalRService.stop()
    
    await authService.logout()
    setUser(null)
    setAccessToken(null)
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
    accessToken,
    login,
    register,
    logout,
    refreshUser,
    hasPermission,
    hasRole,
    hasAnyPermission,
    hasAnyRole
  }), [user, isLoading, accessToken, login, register, logout, refreshUser, hasPermission, hasRole, hasAnyPermission, hasAnyRole])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

