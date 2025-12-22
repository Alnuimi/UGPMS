import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios'
import { tokenStorage } from '../auth/tokenStorage'
import { authService } from '../auth/authService'

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor - add token to headers
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = tokenStorage.getAccessToken()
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

      try {
        const response = await authService.refreshToken()
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${response.accessToken}`
        }
        return api(originalRequest)
      } catch (refreshError) {
        // Refresh failed - clear tokens and redirect to login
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

