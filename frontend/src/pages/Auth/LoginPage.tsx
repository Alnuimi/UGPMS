import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth'
import { useTranslation } from '../../i18n/useTranslation'
import { translateErrorMessage } from '../../i18n/errorTranslations'
import LanguageSwitcher from '../../components/LanguageSwitcher'
import toast from 'react-hot-toast'
import { LogIn, Mail, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react'
import Logo from '../../components/Logo'

export default function LoginPage() {
  const [usernameOrEmail, setUsernameOrEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  // الحالة الخاصة بالأخطاء
  const [errors, setErrors] = useState<{ usernameOrEmail?: string; password?: string }>({})

  const { login } = useAuth()
  const { t, dir } = useTranslation()
  const navigate = useNavigate()

  const isRTL = dir === 'rtl'

  // دالة التحقق من المدخلات
  const validateForm = () => {
    const newErrors: { usernameOrEmail?: string; password?: string } = {}

    if (!usernameOrEmail.trim()) {
      newErrors.usernameOrEmail = t('auth.validation.required')
    } else if (usernameOrEmail.length < 3) {
      newErrors.usernameOrEmail = t('auth.validation.tooShort')
    }

    if (!password) {
      newErrors.password = t('auth.validation.passwordEmpty');
    } else if (password.length < 8) {
      newErrors.password = t('auth.validation.passwordMinLength');
    } else if (!/[A-Z]/.test(password)) {
      newErrors.password = t('auth.validation.passwordUppercase');
    } else if (!/[a-z]/.test(password)) {
      newErrors.password = t('auth.validation.passwordLowercase');
    } else if (!/[0-9]/.test(password)) {
      newErrors.password = t('auth.validation.passwordDigit');
    } else if (!/[\!\@\#\$\%\^\&\*\-_\+=]/.test(password)) {
      newErrors.password = t('auth.validation.passwordSpecialChar');
    }

    setErrors(newErrors)
    // إذا كان الكائن فارغاً، فهذا يعني لا توجد أخطاء
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // تشغيل التحقق
    if (!validateForm()) {
      toast.error(t('auth.validation.fixErrors'))
      return
    }

    setIsLoading(true)

    try {
      await login(usernameOrEmail, password)
      toast.success(t('auth.login.success'))
      navigate('/dashboard')
    } catch (error: any) {
      let errorMessage = t('auth.login.error')

      if (error.response?.data) {
        const errorData = error.response.data
        const backendMessage = errorData.error?.message ||
          errorData.message ||
          errorData.title ||
          ''

        errorMessage = translateErrorMessage(backendMessage, t) || t('auth.login.invalidCredentials')
      } else if (error.message && !error.message.includes('refresh token')) {
        errorMessage = translateErrorMessage(error.message, t)
      }

      toast.error(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  // دالة لمسح الخطأ عند الكتابة
  const handleInputChange = (field: 'usernameOrEmail' | 'password', value: string) => {
    if (field === 'usernameOrEmail') setUsernameOrEmail(value)
    if (field === 'password') setPassword(value)

    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }))
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center py-8 px-4 sm:py-12 sm:px-6 lg:px-8"
      style={{ backgroundColor: 'var(--color-bg)' }}
    >
      <div className={`fixed top-4 ${isRTL ? 'left-4' : 'right-4'} z-50`}>
        <LanguageSwitcher variant="light" />
      </div>

      <div
        className="w-full max-w-md space-y-6 sm:space-y-8 p-6 sm:p-8 rounded-xl sm:rounded-2xl shadow-xl border"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)'
        }}
      >
        <div className="flex flex-col items-center text-center">
          <Logo size="xl" variant="full" className="mb-6" />
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight" style={{ color: 'var(--color-text)' }}>{t('auth.login.title')}</h2>
          <p className="mt-2 text-sm sm:text-base font-medium" style={{ color: 'var(--color-muted)' }}>{t('auth.login.welcome')}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6" noValidate>
          {/* حقل اسم المستخدم أو الإيميل */}
          <div>
            <label htmlFor="usernameOrEmail" className="block text-sm font-medium mb-2" style={{ color: 'var(--color-text)' }}>
              {t('auth.login.usernameOrEmail')}
            </label>
            <div className="relative">
              <Mail className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 transform -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5`} style={{ color: errors.usernameOrEmail ? '#ef4444' : 'var(--color-muted)' }} />
              <input
                id="usernameOrEmail"
                type="text"
                value={usernameOrEmail}
                onChange={(e) => handleInputChange('usernameOrEmail', e.target.value)}
                className={`w-full input-field ${isRTL ? 'pr-9 sm:pr-10 pl-4' : 'pl-9 sm:pl-10 pr-4'} py-2.5 sm:py-3 text-sm sm:text-base ${errors.usernameOrEmail ? 'border-red-500 focus:ring-red-500' : ''}`}
                placeholder={t('auth.login.usernameOrEmail')}
                disabled={isLoading}
                dir="auto"
              />
            </div>
            {errors.usernameOrEmail && (
              <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {errors.usernameOrEmail}
              </p>
            )}
          </div>

          {/* حقل كلمة المرور */}
          <div>
            <label htmlFor="password" className="block text-sm font-medium mb-2" style={{ color: 'var(--color-text)' }}>
              {t('auth.login.password')}
            </label>
            <div className="relative">
              <Lock className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 transform -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5`} style={{ color: errors.password ? '#ef4444' : 'var(--color-muted)' }} />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                className={`w-full input-field ${isRTL ? 'pr-9 sm:pr-10 pl-10 sm:pl-12' : 'pl-9 sm:pl-10 pr-10 sm:pr-12'} py-2.5 sm:py-3 text-sm sm:text-base ${errors.password ? 'border-red-500 focus:ring-red-500' : ''}`}
                placeholder={t('auth.login.password')}
                disabled={isLoading}
                dir="auto"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className={`absolute ${isRTL ? 'left-3' : 'right-3'} top-1/2 transform -translate-y-1/2 transition-colors`}
                style={{ color: 'var(--color-muted)' }}
                disabled={isLoading}
              >
                {showPassword ? <EyeOff className="w-4 h-4 sm:w-5 sm:h-5" /> : <Eye className="w-4 h-4 sm:w-5 sm:h-5" />}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {errors.password}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between">
            <Link
              to="/forgot-password"
              className="text-xs sm:text-sm font-medium transition-colors"
              style={{ color: 'var(--color-primary)' }}
            >
              {t('auth.login.forgotPassword')}
            </Link>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn-primary w-full flex items-center justify-center gap-2 py-2.5 sm:py-3 px-4 text-sm sm:text-base rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>{t('auth.login.loggingIn')}</span>
              </>
            ) : (
              <>
                <LogIn className="w-4 h-4 sm:w-5 sm:h-5" />
                <span>{t('auth.login.loginButton')}</span>
              </>
            )}
          </button>
        </form>

        <p className="text-center text-xs sm:text-sm" style={{ color: 'var(--color-muted)' }}>
          {t('auth.login.noAccount')}{' '}
          <Link
            to="/register"
            className="font-medium transition-colors"
            style={{ color: 'var(--color-primary)' }}
          >
            {t('auth.login.signUp')}
          </Link>
        </p>
      </div>
    </div>
  )
}