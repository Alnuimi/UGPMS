import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth'
import { useTranslation } from '../../i18n/useTranslation'
import { translateErrorMessage } from '../../i18n/errorTranslations'
import LanguageSwitcher from '../../components/LanguageSwitcher'
import toast from 'react-hot-toast'
import { UserPlus, Mail, Lock, Phone, Eye, EyeOff, User, Hash, AlertCircle } from 'lucide-react'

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

  const messagesSystemCommand = 'messagesSystem.auth.command.Register.'
  const messagesSystemQuery = 'messagesSystem.auth.query.Register'

  // حالة لتخزين أخطاء التحقق لكل حقل
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const { register } = useAuth()
  const { t, dir } = useTranslation()
  const navigate = useNavigate()

  const isRTL = dir === 'rtl'

  // دالة التحقق الشاملة
  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    // 1. اسم المستخدم
    if (!formData.username.trim()) {
      newErrors.username = t('auth.validation.required')
    }
    else if(!/[A-Z]/.test(formData.username) 
      && !/[a-z]/.test(formData.username)
    && !/[a-zA-Z0-9_]/.test(formData.username)

    ){
      newErrors.username =  t('auth.validation.usernameValidation')
    }
    else if(!/[a-zA-Z0-9_]/.test(formData.username)){
       newErrors.username =  t('auth.validation.usernameValidation')
    }
    // 2. البريد الإلكتروني
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!formData.email) {
      newErrors.email = t('auth.validation.required')
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = t('auth.validation.invalidEmail')
    }

    // 3. قواعد كلمة المرور (FluentValidation Rules)
    if (!formData.password) {
      newErrors.password = t('auth.validation.passwordEmpty')
    } else if (formData.password.length < 8) {
      newErrors.password = t('auth.validation.passwordMinLength')
    } else if (!/[A-Z]/.test(formData.password)) {
      newErrors.password = t('auth.validation.passwordUppercase')
    } else if (!/[a-z]/.test(formData.password)) {
      newErrors.password = t('auth.validation.passwordLowercase')
    } else if (!/[0-9]/.test(formData.password)) {
      newErrors.password = t('auth.validation.passwordDigit')
    } else if (!/[\!\@\#\$\%\^\&\*\-_\+=]/.test(formData.password)) {
      newErrors.password = t('auth.validation.passwordSpecialChar')
    }

    // 4. تأكيد كلمة المرور
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = t('auth.register.passwordMismatch')
    }

    // 5. رقم الطالب أو الموظف
    if (formData.userType === 'Student' && !formData.studentNumber) {
      newErrors.studentNumber = t('auth.register.enterStudentNumber')
    }
    if (formData.userType === 'Staff' && !formData.staffNumber) {
      newErrors.staffNumber = t('auth.register.enterStaffNumber')
    }

    // 6. رقم الهاتف (إذا كانت الطريقة واتساب)
    if (formData.verificationMethod === 'WhatsApp' && !formData.phoneNumber) {
      newErrors.phoneNumber = t('auth.register.phoneRequired')
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      toast.error(t('auth.validation.fixErrors'))
      return
    }

    setIsLoading(true)
    try {
      await register(formData)
      toast.success(t('auth.register.success'))
      navigate('/verify-email', { state: { email: formData.email } });
      // navigate('/login')
    } catch (error: any) {
      if(error?.response?.data?.status === 400){
        
      }
       const errSystem = `${messagesSystemCommand}${error?.response?.data?.error?.code}`
        const translated = t(errSystem)

const errorMessage =
  translated !== errSystem
    ? translated
    : error?.response?.data?.error?.message ||
      error?.response?.data?.message ||
      t('auth.register.error')
//       const backendMessage = error.response?.data?.error?.message || 
//                             error.response?.data?.message || 
//                             error.message || ''
      
//       const errorMessage = translateErrorMessage(backendMessage, t) || t('auth.register.error')
      toast.error(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    
    // مسح الخطأ الخاص بالحقل عند البدء بالكتابة
    if (errors[name]) {
      setErrors(prev => {
        const newErrs = { ...prev }
        delete newErrs[name]
        return newErrs
      })
    }
  }

  return (
    <div 
      className="min-h-screen flex items-center justify-center py-4 px-4 sm:py-6 sm:px-6 lg:px-8"
      style={{ backgroundColor: 'var(--color-bg)' }}
    >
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

          <form onSubmit={handleSubmit} className="space-y-3" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">{t('auth.register.userType')}</label>
                <select
                  name="userType"
                  value={formData.userType}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-sm input-field transition-all"
                  disabled={isLoading}
                >
                  <option value="Student">{t('auth.register.student')}</option>
                  <option value="Staff">{t('auth.register.staff')}</option>
                </select>
              </div>

              {/* <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                  {t('auth.register.verificationMethod')} <span className="text-red-500">*</span>
                </label>
                <select
                  name="verificationMethod"
                  value={formData.verificationMethod}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-sm input-field transition-all"
                  disabled={isLoading}
                >
                  <option value="Email">{t('auth.register.emailVerification')}</option>
                  <option value="WhatsApp">{t('auth.register.whatsappVerification')}</option>
                </select>
              </div> */}
                    {formData.userType === 'Student' ? (
              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">{t('auth.register.studentNumber')} *</label>
                <div className="relative">
                  <Hash className={`absolute ${isRTL ? 'right-2.5' : 'left-2.5'} top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4`} />
                  <input
                    name="studentNumber"
                    type="text"
                    value={formData.studentNumber}
                    onChange={handleChange}
                    className={`w-full input-field ${isRTL ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2 text-sm ${errors.studentNumber ? 'border-red-500' : ''}`}
                    disabled={isLoading}
                  />
                </div>
                {errors.studentNumber && <p className="text-red-500 text-[10px] mt-1 flex items-center gap-1"><AlertCircle size={12}/> {errors.studentNumber}</p>}
              </div>
            ) : (
              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">{t('auth.register.staffNumber')} *</label>
                <div className="relative">
                  <Hash className={`absolute ${isRTL ? 'right-2.5' : 'left-2.5'} top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4`} />
                  <input
                    name="staffNumber"
                    type="text"
                    value={formData.staffNumber}
                    onChange={handleChange}
                    className={`w-full input-field ${isRTL ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2 text-sm ${errors.staffNumber ? 'border-red-500' : ''}`}
                    disabled={isLoading}
                  />
                </div>
                {errors.staffNumber && <p className="text-red-500 text-[10px] mt-1 flex items-center gap-1"><AlertCircle size={12}/> {errors.staffNumber}</p>}
              </div>
            )}
            </div>

            {/* الرقم الجامعي / الوظيفي مع الخطأ */}
      

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">{t('auth.register.username')}</label>
                <div className="relative">
                  <User className={`absolute ${isRTL ? 'right-2.5' : 'left-2.5'} top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400`} />
                  <input
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    className={`w-full input-field ${isRTL ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2 text-sm ${errors.username ? 'border-red-500' : ''}`}
                    disabled={isLoading}
                  />
                </div>
                {errors.username && <p className="text-red-500 text-[10px] mt-1 flex items-center gap-1"><AlertCircle size={12}/> {errors.username}</p>}
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">{t('auth.register.email')}</label>
                <div className="relative">
                  <Mail className={`absolute ${isRTL ? 'right-2.5' : 'left-2.5'} top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400`} />
                  <input
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={`w-full input-field ${isRTL ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2 text-sm ${errors.email ? 'border-red-500' : ''}`}
                    disabled={isLoading}
                  />
                </div>
                {errors.email && <p className="text-red-500 text-[10px] mt-1 flex items-center gap-1"><AlertCircle size={12}/> {errors.email}</p>}
              </div>
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">{t('auth.register.phoneNumber')}</label>
              <div className="relative">
                <Phone className={`absolute ${isRTL ? 'right-2.5' : 'left-2.5'} top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400`} />
                <input
                  name="phoneNumber"
                  type="tel"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  className={`w-full input-field ${isRTL ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2 text-sm ${errors.phoneNumber ? 'border-red-500' : ''}`}
                  disabled={isLoading}
                />
              </div>
              {errors.phoneNumber && <p className="text-red-500 text-[10px] mt-1 flex items-center gap-1"><AlertCircle size={12}/> {errors.phoneNumber}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">{t('auth.register.password')}</label>
                <div className="relative">
                  <Lock className={`absolute ${isRTL ? 'right-2.5' : 'left-2.5'} top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4`} />
                  <input
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={handleChange}
                    className={`w-full input-field ${isRTL ? 'pr-9 pl-10' : 'pl-9 pr-10'} py-2 text-sm ${errors.password ? 'border-red-500' : ''}`}
                    disabled={isLoading}
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className={`absolute ${isRTL ? 'left-2.5' : 'right-2.5'} top-1/2 -translate-y-1/2 text-gray-400`}>
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.password && <p className="text-red-500 text-[10px] mt-1 flex items-center gap-1 leading-tight"><AlertCircle size={12}/> {errors.password}</p>}
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">{t('auth.register.confirmPassword')}</label>
                <div className="relative">
                  <Lock className={`absolute ${isRTL ? 'right-2.5' : 'left-2.5'} top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4`} />
                  <input
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className={`w-full input-field ${isRTL ? 'pr-9 pl-10' : 'pl-9 pr-10'} py-2 text-sm ${errors.confirmPassword ? 'border-red-500' : ''}`}
                    disabled={isLoading}
                  />
                  <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className={`absolute ${isRTL ? 'left-2.5' : 'right-2.5'} top-1/2 -translate-y-1/2 text-gray-400`}>
                    {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.confirmPassword && <p className="text-red-500 text-[10px] mt-1 flex items-center gap-1"><AlertCircle size={12}/> {errors.confirmPassword}</p>}
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-all font-medium mt-4"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <><UserPlus size={18} /> {t('auth.register.createAccount')}</>
              )}
            </button>
          </form>

          <p className="text-center text-xs mt-4 text-gray-500">
            {t('auth.register.hasAccount')}{' '}
            <Link to="/login" className="font-medium text-indigo-600 hover:text-indigo-500">{t('auth.register.signIn')}</Link>
          </p>
        </div>
      </div>
    </div>
  )
}