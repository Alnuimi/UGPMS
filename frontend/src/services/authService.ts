import axios from 'axios';
import api from './api'
import {VerifyEmailRequest} from '../types/auth'
const API_URL = 'https://api.yourdomain.com/auth';

export const authService = {
  // إرسال كود التحقق للباكند

  verifyEmail: async (data: VerifyEmailRequest): Promise<void> => {
    await api.post(`/Auth/verify-email`, data)
  },
  // إعادة إرسال الكود في حال لم يصل
  resendCode: async (email: string) => {
    await api.post(`/Auth/resend-code`, { email })
  }
};