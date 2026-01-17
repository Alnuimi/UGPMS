import { isJWTExpired } from '../utils/jwtUtils'

const ACCESS_TOKEN_KEY = 'sila_access_token'
const REFRESH_TOKEN_KEY = 'sila_refresh_token'
const TOKEN_EXPIRY_KEY = 'sila_token_expiry'

export const tokenStorage = {
  getAccessToken: (): string | null => {
    return localStorage.getItem(ACCESS_TOKEN_KEY)
  },

  getRefreshToken: (): string | null => {
    return localStorage.getItem(REFRESH_TOKEN_KEY)
  },

  getTokenExpiry: (): string | null => {
    return localStorage.getItem(TOKEN_EXPIRY_KEY)
  },

  setTokens: (accessToken: string, refreshToken: string, expiry: string): void => {
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken)
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken)
    localStorage.setItem(TOKEN_EXPIRY_KEY, expiry)
  },

  clearTokens: (): void => {
    localStorage.removeItem(ACCESS_TOKEN_KEY)
    localStorage.removeItem(REFRESH_TOKEN_KEY)
    localStorage.removeItem(TOKEN_EXPIRY_KEY)
  },

  isTokenExpired: (): boolean => {
    const token = tokenStorage.getAccessToken()
    if (!token) return true
    
    // First check JWT exp claim (source of truth)
    if (isJWTExpired(token)) {
      return true
    }
    
    // Also check stored expiry as fallback
    const expiry = localStorage.getItem(TOKEN_EXPIRY_KEY)
    if (!expiry) return false // If JWT is valid but no stored expiry, trust JWT
    
    try {
      const expiryDate = new Date(expiry)
      return expiryDate < new Date()
    } catch {
      return false // If stored expiry is invalid but JWT is valid, trust JWT
    }
  },

  hasToken: (): boolean => {
    return !!localStorage.getItem(ACCESS_TOKEN_KEY)
  }
}

