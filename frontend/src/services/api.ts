import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor
api.interceptors.request.use(
  (config) => {
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Server responded with error
      const errorData = error.response.data
      const message = errorData?.message || errorData?.title || 'حدث خطأ ما'
      const details = errorData?.details || errorData?.stackTrace || null
      
      // Create error object with response data
      const apiError = new Error(message) as any
      apiError.response = error.response
      apiError.response.data = errorData
      
      console.error('API Error:', {
        message,
        details,
        status: error.response.status,
        data: errorData
      })
      
      // In development, show more details
      if (import.meta.env.DEV && details) {
        console.error('Error Details:', details)
      }
      
      return Promise.reject(apiError)
    } else if (error.request) {
      // Request made but no response
      console.error('Network Error:', error.request)
      const networkError = new Error('خطأ في الاتصال بالخادم') as any
      networkError.request = error.request
      return Promise.reject(networkError)
    } else {
      // Something else happened
      console.error('Error:', error.message)
      return Promise.reject(error)
    }
  }
)

export default api

