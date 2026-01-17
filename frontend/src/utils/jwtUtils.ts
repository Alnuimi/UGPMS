import { tokenStorage } from '../auth/tokenStorage'

/**
 * Decode JWT token and extract claims
 */
export function decodeJWT(token: string): any {
  try {
    const base64Url = token.split('.')[1]
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    )
    return JSON.parse(jsonPayload)
  } catch (error) {
    console.error('Error decoding JWT:', error)
    return null
  }
}

/**
 * Get StudentId from JWT token
 */
export function getStudentIdFromToken(): string | null {
  const token = tokenStorage.getAccessToken()
 
  if (!token) return null

  try {
    const decoded = decodeJWT(token)
    //  console.log('Token in getStudentIdFromToken:', decoded)
    return decoded?.StudentId || decoded?.studentId || null
  } catch (error) {
    console.error('Error getting StudentId from token:', error)
    return null
  }
}

/**
 * Get StaffId from JWT token
 */
export function getStaffIdFromToken(): string | null {
  const token = tokenStorage.getAccessToken()
  if (!token) return null

  try {
    const decoded = decodeJWT(token)
    return decoded?.StaffId || decoded?.staffId || null
  } catch (error) {
    console.error('Error getting StaffId from token:', error)
    return null
  }
}

/**
 * Check if JWT token is expired by checking the 'exp' claim
 */
export function isJWTExpired(token: string): boolean {
  try {
    const decoded = decodeJWT(token)
    if (!decoded || !decoded.exp) {
      return true // If no exp claim, consider expired
    }
    
    // exp is in seconds, convert to milliseconds
    const expiryTime = decoded.exp * 1000
    const currentTime = Date.now()
    
    // Add 30 seconds buffer to account for clock skew and network latency
    // This ensures we refresh before the token actually expires
    return currentTime >= (expiryTime - 30000)
  } catch (error) {
    console.error('Error checking JWT expiry:', error)
    return true // If error decoding, consider expired
  }
}

/**
 * Get expiry date from JWT token
 */
export function getJWTExpiry(token: string): Date | null {
  try {
    const decoded = decodeJWT(token)
    if (!decoded || !decoded.exp) {
      return null
    }
    
    // exp is in seconds, convert to milliseconds
    const expiryTime = decoded.exp * 1000
    return new Date(expiryTime)
  } catch (error) {
    console.error('Error getting JWT expiry:', error)
    return null
  }
}

