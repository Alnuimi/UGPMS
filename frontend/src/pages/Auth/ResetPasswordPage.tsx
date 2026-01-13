import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { useTranslation } from '../../i18n/useTranslation'
import { translateErrorMessage } from '../../i18n/errorTranslations'
import { authService } from '../../auth/authService'
import LanguageSwitcher from '../../components/LanguageSwitcher'
import toast from 'react-hot-toast'
import { Lock, Eye, EyeOff, AlertCircle, ArrowLeft, ArrowRight } from 'lucide-react'
import Logo from '../../components/Logo'

export default function ResetPasswordPage() {
    const [searchParams] = useSearchParams()
    const token = searchParams.get('token')
    const navigate = useNavigate()
    const { t, dir } = useTranslation()
    const isRTL = dir === 'rtl'

    const [newPassword, setNewPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [errors, setErrors] = useState<{ newPassword?: string; confirmPassword?: string }>({})

    useEffect(() => {
        if (!token) {
            toast.error(t('auth.resetPasswordPage.invalidToken'))
            navigate('/login')
        }
    }, [token, navigate, t])

    const validateForm = () => {
        const newErrors: { newPassword?: string; confirmPassword?: string } = {}

        if (!newPassword) {
            newErrors.newPassword = t('auth.validation.passwordEmpty');
        } else if (newPassword.length < 8) {
            newErrors.newPassword = t('auth.validation.passwordMinLength');
        } else if (!/[A-Z]/.test(newPassword)) {
            newErrors.newPassword = t('auth.validation.passwordUppercase');
        } else if (!/[a-z]/.test(newPassword)) {
            newErrors.newPassword = t('auth.validation.passwordLowercase');
        } else if (!/[0-9]/.test(newPassword)) {
            newErrors.newPassword = t('auth.validation.passwordDigit');
        } else if (!/[\!\@\#\$\%\^\&\*\-_\+=]/.test(newPassword)) {
            newErrors.newPassword = t('auth.validation.passwordSpecialChar');
        }

        if (newPassword !== confirmPassword) {
            newErrors.confirmPassword = t('auth.resetPasswordPage.passwordsDoNotMatch')
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!validateForm() || !token) {
            return
        }

        setIsLoading(true)

        try {
            await authService.resetPassword({
                token,
                newPassword,
                confirmPassword
            })
            toast.success(t('auth.resetPasswordPage.success'))
            navigate('/login')
        } catch (error: any) {
            let errorMessage = t('common.error')

            if (error.response?.data) {
                const errorData = error.response.data
                const backendMessage = errorData.error?.message ||
                    errorData.message ||
                    errorData.title ||
                    ''
                errorMessage = translateErrorMessage(backendMessage, t) || t('common.error')
            } else if (error.message) {
                errorMessage = translateErrorMessage(error.message, t)
            }

            toast.error(errorMessage)
        } finally {
            setIsLoading(false)
        }
    }

    const handleInputChange = (field: 'newPassword' | 'confirmPassword', value: string) => {
        if (field === 'newPassword') setNewPassword(value)
        if (field === 'confirmPassword') setConfirmPassword(value)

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
                    <h2 className="text-2xl sm:text-3xl font-black tracking-tight" style={{ color: 'var(--color-text)' }}>
                        {t('auth.resetPasswordPage.title')}
                    </h2>
                    <p className="mt-2 text-sm sm:text-base font-medium" style={{ color: 'var(--color-muted)' }}>
                        {t('auth.resetPasswordPage.subtitle')}
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6" noValidate>

                    {/* New Password */}
                    <div>
                        <label htmlFor="newPassword" className="block text-sm font-medium mb-2" style={{ color: 'var(--color-text)' }}>
                            {t('auth.resetPasswordPage.newPassword')}
                        </label>
                        <div className="relative">
                            <Lock className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 transform -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5`} style={{ color: errors.newPassword ? '#ef4444' : 'var(--color-muted)' }} />
                            <input
                                id="newPassword"
                                type={showPassword ? 'text' : 'password'}
                                value={newPassword}
                                onChange={(e) => handleInputChange('newPassword', e.target.value)}
                                className={`w-full input-field ${isRTL ? 'pr-9 sm:pr-10 pl-10 sm:pl-12' : 'pl-9 sm:pl-10 pr-10 sm:pr-12'} py-2.5 sm:py-3 text-sm sm:text-base ${errors.newPassword ? 'border-red-500 focus:ring-red-500' : ''}`}
                                placeholder={t('auth.resetPasswordPage.newPassword')}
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
                        {errors.newPassword && (
                            <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                                <AlertCircle className="w-3 h-3" /> {errors.newPassword}
                            </p>
                        )}
                    </div>

                    {/* Confirm Password */}
                    <div>
                        <label htmlFor="confirmPassword" className="block text-sm font-medium mb-2" style={{ color: 'var(--color-text)' }}>
                            {t('auth.resetPasswordPage.confirmPassword')}
                        </label>
                        <div className="relative">
                            <Lock className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 transform -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5`} style={{ color: errors.confirmPassword ? '#ef4444' : 'var(--color-muted)' }} />
                            <input
                                id="confirmPassword"
                                type={showConfirmPassword ? 'text' : 'password'}
                                value={confirmPassword}
                                onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                                className={`w-full input-field ${isRTL ? 'pr-9 sm:pr-10 pl-10 sm:pl-12' : 'pl-9 sm:pl-10 pr-10 sm:pr-12'} py-2.5 sm:py-3 text-sm sm:text-base ${errors.confirmPassword ? 'border-red-500 focus:ring-red-500' : ''}`}
                                placeholder={t('auth.resetPasswordPage.confirmPassword')}
                                disabled={isLoading}
                                dir="auto"
                            />
                            <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className={`absolute ${isRTL ? 'left-3' : 'right-3'} top-1/2 transform -translate-y-1/2 transition-colors`}
                                style={{ color: 'var(--color-muted)' }}
                                disabled={isLoading}
                            >
                                {showConfirmPassword ? <EyeOff className="w-4 h-4 sm:w-5 sm:h-5" /> : <Eye className="w-4 h-4 sm:w-5 sm:h-5" />}
                            </button>
                        </div>
                        {errors.confirmPassword && (
                            <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                                <AlertCircle className="w-3 h-3" /> {errors.confirmPassword}
                            </p>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="btn-primary w-full flex items-center justify-center gap-2 py-2.5 sm:py-3 px-4 text-sm sm:text-base rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium"
                    >
                        {isLoading ? (
                            <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                            <span>{t('auth.resetPasswordPage.submit')}</span>
                        )}
                    </button>
                </form>

                <div className="flex justify-center">
                    <Link
                        to="/login"
                        className="flex items-center gap-2 text-sm font-medium transition-colors hover:underline"
                        style={{ color: 'var(--color-primary)' }}
                    >
                        {isRTL ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
                        {t('auth.resetPasswordPage.backToLogin')}
                    </Link>
                </div>
            </div>
        </div>
    )
}
