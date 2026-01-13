import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useTranslation } from '../../i18n/useTranslation'
import { translateErrorMessage } from '../../i18n/errorTranslations'
import { authService } from '../../auth/authService'
import LanguageSwitcher from '../../components/LanguageSwitcher'
import toast from 'react-hot-toast'
import { Mail, ArrowRight, ArrowLeft, AlertCircle } from 'lucide-react'
import Logo from '../../components/Logo'

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | undefined>(undefined)

    const { t, dir } = useTranslation()
    const navigate = useNavigate()

    const isRTL = dir === 'rtl'

    const validateForm = () => {
        let isValid = true
        let errorMessage = undefined

        if (!email.trim()) {
            errorMessage = t('auth.validation.required')
            isValid = false
        } else if (!/\S+@\S+\.\S+/.test(email)) {
            errorMessage = t('auth.validation.invalidEmail')
            isValid = false
        }

        setError(errorMessage)
        return isValid
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!validateForm()) {
            return
        }

        setIsLoading(true)

        try {
            await authService.forgotPassword({ email })
            toast.success(t('auth.forgotPasswordPage.success'))
            // Optionally navigate back to login after delay, or show a success state UI
            // For now, let's keep them here or maybe clear the form
            setEmail('')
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

    const handleInputChange = (value: string) => {
        setEmail(value)
        if (error) {
            setError(undefined)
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
                        {t('auth.forgotPasswordPage.title')}
                    </h2>
                    <p className="mt-2 text-sm sm:text-base font-medium" style={{ color: 'var(--color-muted)' }}>
                        {t('auth.forgotPasswordPage.subtitle')}
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6" noValidate>
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium mb-2" style={{ color: 'var(--color-text)' }}>
                            {t('auth.forgotPasswordPage.enterEmail')}
                        </label>
                        <div className="relative">
                            <Mail className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 transform -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5`} style={{ color: error ? '#ef4444' : 'var(--color-muted)' }} />
                            <input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => handleInputChange(e.target.value)}
                                className={`w-full input-field ${isRTL ? 'pr-9 sm:pr-10 pl-4' : 'pl-9 sm:pl-10 pr-4'} py-2.5 sm:py-3 text-sm sm:text-base ${error ? 'border-red-500 focus:ring-red-500' : ''}`}
                                placeholder={t('auth.forgotPasswordPage.enterEmail')}
                                disabled={isLoading}
                                dir="auto"
                            />
                        </div>
                        {error && (
                            <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                                <AlertCircle className="w-3 h-3" /> {error}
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
                            <span>{t('auth.forgotPasswordPage.submit')}</span>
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
                        {t('auth.forgotPasswordPage.backToLogin')}
                    </Link>
                </div>
            </div>
        </div>
    )
}
