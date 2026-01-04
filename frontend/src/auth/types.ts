export interface AuthUser {
  id: string
  username: string
  email: string
  userType: string
  isEmailVerified: boolean
  isWhatsAppVerified: boolean
  roles: string[]
  permissions: string[],
  phoneNumber?: string,
  studentId?: string
  staffId?: string
}

export interface LoginRequest {
  usernameOrEmail: string
  password: string
}

export interface LoginResponse {
  accessToken: string
  refreshToken: string
  accessTokenExpiry: string
  refreshTokenExpiry: string
  user: AuthUser
}

export interface RegisterRequest {
  username: string
  email: string
  password: string
  confirmPassword: string
  phoneNumber?: string
  userType: 'Student' | 'Staff' | 'Admin'
  verificationMethod: 'Email' | 'WhatsApp'
  studentNumber?: string  // Changed from studentId
  staffNumber?: string     // Changed from staffId
}

export interface RegisterResponse {
  userId: string
  message: string
}

export interface RefreshTokenRequest {
  refreshToken: string
}

export interface RefreshTokenResponse {
  accessToken: string
  refreshToken: string
  accessTokenExpiry: string
  refreshTokenExpiry: string
}

export interface VerifyEmailRequest {
  token: string
}

export interface VerifyWhatsAppRequest {
  code: string
}

export interface ForgotPasswordRequest {
  email: string
}

export interface ResetPasswordRequest {
  token: string
  newPassword: string
  confirmPassword: string
}

export interface ChangePasswordRequest {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

