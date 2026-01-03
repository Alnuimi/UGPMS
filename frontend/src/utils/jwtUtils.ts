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

