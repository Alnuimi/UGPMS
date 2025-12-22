import api from '../services/api'
import {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  RefreshTokenRequest,
  RefreshTokenResponse,
  AuthUser,
  VerifyEmailRequest,
  VerifyWhatsAppRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  ChangePasswordRequest
} from './types'
import { tokenStorage } from './tokenStorage'

export const authService = {
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>('/Auth/login', data)
    const { accessToken, refreshToken, accessTokenExpiry } = response.data
    tokenStorage.setTokens(accessToken, refreshToken, accessTokenExpiry)
    return response.data
  },

  register: async (data: RegisterRequest): Promise<RegisterResponse> => {
    // Transform data to match backend expectations
    const payload: any = {
      username: data.username,
      email: data.email,
      password: data.password,
      confirmPassword: data.confirmPassword,
      userType: data.userType, // 'Student' or 'Staff'
      verificationMethod: data.verificationMethod,
    }
    
    // Add phoneNumber if provided or if WhatsApp verification
    if (data.phoneNumber) {
      payload.phoneNumber = data.phoneNumber
    } else if (data.verificationMethod === 'WhatsApp') {
      payload.phoneNumber = null // Required for WhatsApp
    }
    
    // Add studentNumber or staffNumber based on userType
    if (data.userType === 'Student') {
      payload.studentNumber = data.studentNumber || null
    } else if (data.userType === 'Staff') {
      payload.staffNumber = data.staffNumber || null
    }
    
    const response = await api.post<RegisterResponse>('/Auth/register', payload)
    return response.data
  },

  logout: async (): Promise<void> => {
    const refreshToken = tokenStorage.getRefreshToken()
    if (refreshToken) {
      try {
        await api.post('/Auth/logout', { refreshToken })
      } catch (error) {
        console.error('Logout error:', error)
      }
    }
    tokenStorage.clearTokens()
  },

  getCurrentUser: async (): Promise<AuthUser> => {
    const response = await api.get<AuthUser>('/Auth/me')
    return response.data
  },

  refreshToken: async (): Promise<RefreshTokenResponse> => {
    const refreshToken = tokenStorage.getRefreshToken()
    if (!refreshToken) {
      throw new Error('انتهت صلاحية الجلسة، يرجى تسجيل الدخول مرة أخرى')
    }
    const response = await api.post<RefreshTokenResponse>('/Auth/refresh-token', { refreshToken } as RefreshTokenRequest)
    const { accessToken, refreshToken: newRefreshToken, accessTokenExpiry } = response.data
    tokenStorage.setTokens(accessToken, newRefreshToken, accessTokenExpiry)
    return response.data
  },

  verifyEmail: async (data: VerifyEmailRequest): Promise<void> => {
    await api.post('/Auth/verify-email', data)
  },

  verifyWhatsApp: async (data: VerifyWhatsAppRequest): Promise<void> => {
    await api.post('/Auth/verify-whatsapp', data)
  },

  forgotPassword: async (data: ForgotPasswordRequest): Promise<void> => {
    await api.post('/Auth/forgot-password', data)
  },

  resetPassword: async (data: ResetPasswordRequest): Promise<void> => {
    await api.post('/Auth/reset-password', data)
  },

  changePassword: async (data: ChangePasswordRequest): Promise<void> => {
    await api.post('/Auth/change-password', data)
  }
}

