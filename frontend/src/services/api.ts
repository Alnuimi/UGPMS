import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios'
import { tokenStorage } from '../auth/tokenStorage'
import { authService } from '../auth/authService'
import { isJWTExpired } from '../utils/jwtUtils'

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Track refresh token state to prevent race conditions
let isRefreshing = false
let failedQueue: Array<{
  resolve: (value?: any) => void
  reject: (reason?: any) => void
}> = []

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error)
    } else {
      prom.resolve(token)
    }
  })
  failedQueue = []
}

// Request interceptor - add token to headers and check expiry
api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const token = tokenStorage.getAccessToken()
    const requestUrl = config.url || ''
    const isAuthEndpoint = requestUrl.includes('/Auth/login') || 
                          requestUrl.includes('/Auth/register') ||
                          requestUrl.includes('/Auth/refresh-token')
    
    // Check if token is expired before sending request (but not for auth endpoints)
    if (token && !isAuthEndpoint && isJWTExpired(token)) {
      // Token is expired, check if we're already refreshing
      if (isRefreshing) {
        // Queue this request to wait for refresh to complete
        return new Promise((resolve, reject) => {
          failedQueue.push({ 
            resolve: (newToken) => {
              if (newToken && config.headers) {
                config.headers.Authorization = `Bearer ${newToken}`
              }
              resolve(config)
            }, 
            reject 
          })
        })
      }

      // Start refresh process
      isRefreshing = true
      try {
        const response = await authService.refreshToken()
        processQueue(null, response.accessToken)
        if (config.headers) {
          config.headers.Authorization = `Bearer ${response.accessToken}`
        }
        isRefreshing = false
        return config
      } catch (refreshError) {
        processQueue(refreshError, null)
        isRefreshing = false
        tokenStorage.clearTokens()
        if (window.location.pathname !== '/login') {
          window.location.href = '/login'
        }
        return Promise.reject(refreshError)
      }
    }
    
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor - handle 401 and refresh token
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean }
    const requestUrl = originalRequest?.url || ''

    // استثناء endpoints التسجيل/الدخول من محاولة refresh token
    const isAuthEndpoint = requestUrl.includes('/Auth/login') || 
                          requestUrl.includes('/Auth/register') ||
                          requestUrl.includes('/Auth/refresh-token')

    // Handle 401 Unauthorized - try to refresh token (لكن ليس لـ auth endpoints)
    if (error.response?.status === 401 && !originalRequest._retry && !isAuthEndpoint) {
      originalRequest._retry = true

      // If already refreshing, queue this request
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ 
            resolve: (newToken) => {
              if (newToken && originalRequest.headers) {
                originalRequest.headers.Authorization = `Bearer ${newToken}`
              }
              resolve(api(originalRequest))
            }, 
            reject 
          })
        })
      }

      // Start refresh process
      isRefreshing = true
      try {
        const response = await authService.refreshToken()
        processQueue(null, response.accessToken)
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${response.accessToken}`
        }
        isRefreshing = false
        return api(originalRequest)
      } catch (refreshError) {
        processQueue(refreshError, null)
        isRefreshing = false
        tokenStorage.clearTokens()
        if (window.location.pathname !== '/login') {
          window.location.href = '/login'
        }
        return Promise.reject(refreshError)
      }
    }

    // Handle other errors
    if (error.response) {
      // Server responded with error
      const errorData = error.response.data as any
      const message = errorData?.error?.message || 
                     errorData?.message || 
                     errorData?.title || 
                     'حدث خطأ ما'
      
      // Create error object with response data
      const apiError = new Error(message) as any
      apiError.response = error.response
      apiError.response.data = errorData
      
      return Promise.reject(apiError)
    } else if (error.request) {
      // Request made but no response
      const networkError = new Error('خطأ في الاتصال بالخادم') as any
      networkError.request = error.request
      return Promise.reject(networkError)
    } else {
      // Something else happened
      return Promise.reject(error)
    }
  }
)

export default api

