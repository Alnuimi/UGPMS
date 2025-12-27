import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth'
import { useTranslation } from '../../i18n/useTranslation'
import { translateErrorMessage } from '../../i18n/errorTranslations'
import LanguageSwitcher from '../../components/LanguageSwitcher'
import toast from 'react-hot-toast'
import { LogIn, Mail, Lock, Eye, EyeOff } from 'lucide-react'

export default function LoginPage() {
  const [usernameOrEmail, setUsernameOrEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const { login } = useAuth()
  const { t, dir } = useTranslation()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!usernameOrEmail.trim()) {
      toast.error(t('auth.login.enterUsername'))
      return
    }

    if (!password.trim()) {
      toast.error(t('auth.login.enterPassword'))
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
        
        // ترجمة رسالة الخطأ
        errorMessage = translateErrorMessage(backendMessage, t) || t('auth.login.invalidCredentials')
      } else if (error.message && !error.message.includes('refresh token')) {
        // ترجمة رسالة الخطأ من error.message أيضاً
        errorMessage = translateErrorMessage(error.message, t)
      }
      
      toast.error(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  const isRTL = dir === 'rtl'

  return (
    <div 
      className="min-h-screen flex items-center justify-center py-8 px-4 sm:py-12 sm:px-6 lg:px-8"
      style={{ backgroundColor: 'var(--color-bg)' }}
    >
      {/* Language Switcher - Top Right */}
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
        <div className="text-center">
          <h2 className="text-2xl sm:text-3xl font-bold" style={{ color: 'var(--color-text)' }}>{t('auth.login.title')}</h2>
          <p className="mt-2 text-sm sm:text-base" style={{ color: 'var(--color-muted)' }}>{t('auth.login.welcome')}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
          <div>
            <label htmlFor="usernameOrEmail" className="block text-sm font-medium mb-2" style={{ color: 'var(--color-text)' }}>
              {t('auth.login.usernameOrEmail')}
            </label>
            <div className="relative">
              <Mail className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 transform -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5`} style={{ color: 'var(--color-muted)' }} />
              <input
                id="usernameOrEmail"
                type="text"
                value={usernameOrEmail}
                onChange={(e) => setUsernameOrEmail(e.target.value)}
                className={`w-full input-field ${isRTL ? 'pr-9 sm:pr-10 pl-4' : 'pl-9 sm:pl-10 pr-4'} py-2.5 sm:py-3 text-sm sm:text-base`}
                placeholder={t('auth.login.usernameOrEmail')}
                required
                disabled={isLoading}
                dir="auto"
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium mb-2" style={{ color: 'var(--color-text)' }}>
              {t('auth.login.password')}
            </label>
            <div className="relative">
              <Lock className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 transform -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5`} style={{ color: 'var(--color-muted)' }} />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`w-full input-field ${isRTL ? 'pr-9 sm:pr-10 pl-10 sm:pl-12' : 'pl-9 sm:pl-10 pr-10 sm:pr-12'} py-2.5 sm:py-3 text-sm sm:text-base`}
                placeholder={t('auth.login.password')}
                required
                disabled={isLoading}
                dir="auto"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className={`absolute ${isRTL ? 'left-3' : 'right-3'} top-1/2 transform -translate-y-1/2 transition-colors`}
                style={{ color: 'var(--color-muted)' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = 'var(--color-text)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = 'var(--color-muted)'
                }}
                disabled={isLoading}
                aria-label={showPassword ? t('common.close') : t('common.close')}
              >
                {showPassword ? <EyeOff className="w-4 h-4 sm:w-5 sm:h-5" /> : <Eye className="w-4 h-4 sm:w-5 sm:h-5" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <Link 
              to="/forgot-password" 
              className="text-xs sm:text-sm font-medium transition-colors"
              style={{ color: 'var(--color-primary)' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = 'var(--color-primary-dark)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = 'var(--color-primary)'
              }}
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
            onMouseEnter={(e) => {
              e.currentTarget.style.color = 'var(--color-primary-dark)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = 'var(--color-primary)'
            }}
          >
            {t('auth.login.signUp')}
          </Link>
        </p>
      </div>
    </div>
  )
}
