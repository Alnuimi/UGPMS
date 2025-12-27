import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth'
import { useTranslation } from '../../i18n/useTranslation'
import { translateErrorMessage } from '../../i18n/errorTranslations'
import LanguageSwitcher from '../../components/LanguageSwitcher'
import toast from 'react-hot-toast'
import { UserPlus, Mail, Lock, Phone, Eye, EyeOff, User, Hash } from 'lucide-react'

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    phoneNumber: '',
    userType: 'Student' as 'Student' | 'Staff',
    verificationMethod: 'Email' as 'Email' | 'WhatsApp',
    studentNumber: '',
    staffNumber: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const { register } = useAuth()
  const { t, dir } = useTranslation()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (formData.password !== formData.confirmPassword) {
      toast.error(t('auth.register.passwordMismatch'))
      return
    }

    if (formData.password.length < 8) {
      toast.error(t('auth.register.passwordMinLength'))
      return
    }

    if (formData.userType === 'Student' && !formData.studentNumber) {
      toast.error(t('auth.register.enterStudentNumber'))
      return
    }

    if (formData.userType === 'Staff' && !formData.staffNumber) {
      toast.error(t('auth.register.enterStaffNumber'))
      return
    }

    if (formData.verificationMethod === 'WhatsApp' && !formData.phoneNumber) {
      toast.error(t('auth.register.phoneRequired'))
      return
    }

    setIsLoading(true)

    try {
      await register(formData)
      toast.success(t('auth.register.success'))
      navigate('/login')
    } catch (error: any) {
      const backendMessage = error.response?.data?.error?.message || 
                            error.response?.data?.message || 
                            error.message || 
                            ''
      
      const errorMessage = translateErrorMessage(backendMessage, t) || t('auth.register.error')
      toast.error(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const isRTL = dir === 'rtl'

  return (
    <div 
      className="min-h-screen flex items-center justify-center py-4 px-4 sm:py-6 sm:px-6 lg:px-8"
      style={{ backgroundColor: 'var(--color-bg)' }}
    >
      {/* Language Switcher */}
      <div className={`fixed top-4 ${isRTL ? 'left-4' : 'right-4'} z-50`}>
        <LanguageSwitcher variant="light" />
      </div>

      <div 
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl sm:rounded-2xl shadow-xl border"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)'
        }}
      >
        <div className="p-4 sm:p-6">
          <div className="text-center mb-4">
            <h2 className="text-xl sm:text-2xl font-bold" style={{ color: 'var(--color-text)' }}>{t('auth.register.title')}</h2>
            <p className="mt-1 text-xs sm:text-sm" style={{ color: 'var(--color-muted)' }}>{t('auth.register.subtitle')}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            {/* User Type & Verification Method - Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="userType" className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                  {t('auth.register.userType')}
                </label>
                <select
                  id="userType"
                  name="userType"
                  value={formData.userType}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-sm input-field transition-all"
                  required
                  disabled={isLoading}
                >
                  <option value="Student">{t('auth.register.student')}</option>
                  <option value="Staff">{t('auth.register.staff')}</option>
                </select>
              </div>

              <div>
                <label htmlFor="verificationMethod" className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                  {t('auth.register.verificationMethod')} <span className="text-red-500">*</span>
                </label>
                <select
                  id="verificationMethod"
                  name="verificationMethod"
                  value={formData.verificationMethod}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-sm input-field transition-all"
                  required
                  disabled={isLoading}
                >
                  <option value="Email">{t('auth.register.emailVerification')}</option>
                  <option value="WhatsApp">{t('auth.register.whatsappVerification')}</option>
                </select>
              </div>
            </div>

            {/* Student/Staff Number */}
            {formData.userType === 'Student' && (
              <div>
                <label htmlFor="studentNumber" className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                  {t('auth.register.studentNumber')} <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Hash className={`absolute ${isRTL ? 'right-2.5' : 'left-2.5'} top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4`} />
                  <input
                    id="studentNumber"
                    name="studentNumber"
                    type="text"
                    value={formData.studentNumber}
                    onChange={handleChange}
                    className={`w-full input-field ${isRTL ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2 text-sm transition-all`}
                    placeholder={t('auth.register.studentNumber')}
                    required
                    disabled={isLoading}
                    dir="auto"
                  />
                </div>
              </div>
            )}

            {formData.userType === 'Staff' && (
              <div>
                <label htmlFor="staffNumber" className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                  {t('auth.register.staffNumber')} <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Hash className={`absolute ${isRTL ? 'right-2.5' : 'left-2.5'} top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4`} />
                  <input
                    id="staffNumber"
                    name="staffNumber"
                    type="text"
                    value={formData.staffNumber}
                    onChange={handleChange}
                    className={`w-full input-field ${isRTL ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2 text-sm transition-all`}
                    placeholder={t('auth.register.staffNumber')}
                    required
                    disabled={isLoading}
                    dir="auto"
                  />
                </div>
              </div>
            )}

            {/* Username & Email - Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="username" className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                  {t('auth.register.username')}
                </label>
                <div className="relative">
                  <User className={`absolute ${isRTL ? 'right-2.5' : 'left-2.5'} top-1/2 transform -translate-y-1/2 w-4 h-4`} style={{ color: 'var(--color-muted)' }} />
                  <input
                    id="username"
                    name="username"
                    type="text"
                    value={formData.username}
                    onChange={handleChange}
                    className={`w-full input-field ${isRTL ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2 text-sm transition-all`}
                    placeholder={t('auth.register.username')}
                    required
                    disabled={isLoading}
                    dir="auto"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="email" className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                  {t('auth.register.email')}
                </label>
                <div className="relative">
                  <Mail className={`absolute ${isRTL ? 'right-2.5' : 'left-2.5'} top-1/2 transform -translate-y-1/2 w-4 h-4`} style={{ color: 'var(--color-muted)' }} />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={`w-full input-field ${isRTL ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2 text-sm transition-all`}
                    placeholder={t('auth.register.email')}
                    required
                    disabled={isLoading}
                    dir="auto"
                  />
                </div>
              </div>
            </div>

            {/* Phone Number */}
            <div>
              <label htmlFor="phoneNumber" className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                {t('auth.register.phoneNumber')} {formData.verificationMethod === 'WhatsApp' && <span className="text-red-500">*</span>}
                {formData.verificationMethod === 'Email' && <span className="text-gray-400 text-xs">({t('auth.register.optional')})</span>}
              </label>
              <div className="relative">
                <Phone className={`absolute ${isRTL ? 'right-2.5' : 'left-2.5'} top-1/2 transform -translate-y-1/2 w-4 h-4`} style={{ color: 'var(--color-muted)' }} />
                <input
                  id="phoneNumber"
                  name="phoneNumber"
                  type="tel"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  className={`w-full ${isRTL ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all`}
                  placeholder={t('auth.register.phoneNumber')}
                  required={formData.verificationMethod === 'WhatsApp'}
                  disabled={isLoading}
                  dir="auto"
                />
              </div>
            </div>

            {/* Password & Confirm Password - Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="password" className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                  {t('auth.register.password')}
                </label>
                <div className="relative">
                  <Lock className={`absolute ${isRTL ? 'right-2.5' : 'left-2.5'} top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4`} />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={handleChange}
                    className={`w-full ${isRTL ? 'pr-9 pl-10' : 'pl-9 pr-10'} py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all`}
                    placeholder={t('auth.register.password')}
                    required
                    disabled={isLoading}
                    dir="auto"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className={`absolute ${isRTL ? 'left-2.5' : 'right-2.5'} top-1/2 transform -translate-y-1/2 transition-colors`}
                    style={{ color: 'var(--color-muted)' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = 'var(--color-text)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = 'var(--color-muted)'
                    }}
                    disabled={isLoading}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                  {t('auth.register.confirmPassword')}
                </label>
                <div className="relative">
                  <Lock className={`absolute ${isRTL ? 'right-2.5' : 'left-2.5'} top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4`} />
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className={`w-full ${isRTL ? 'pr-9 pl-10' : 'pl-9 pr-10'} py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all`}
                    placeholder={t('auth.register.confirmPassword')}
                    required
                    disabled={isLoading}
                    dir="auto"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className={`absolute ${isRTL ? 'left-2.5' : 'right-2.5'} top-1/2 transform -translate-y-1/2 transition-colors`}
                    style={{ color: 'var(--color-muted)' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = 'var(--color-text)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = 'var(--color-muted)'
                    }}
                    disabled={isLoading}
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium mt-4"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>{t('auth.register.registering')}</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>{t('auth.register.createAccount')}</span>
                </>
              )}
            </button>
          </form>

          <p className="text-center text-xs mt-4" style={{ color: 'var(--color-muted)' }}>
            {t('auth.register.hasAccount')}{' '}
            <Link 
              to="/login" 
              className="font-medium transition-colors"
              style={{ color: 'var(--color-primary)' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = 'var(--color-primary-dark)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = 'var(--color-primary)'
              }}
            >
              {t('auth.register.signIn')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
