import { Link } from 'react-router-dom'
import { ShieldX, Home } from 'lucide-react'
import { useTranslation } from '../i18n/useTranslation'

export default function UnauthorizedPage() {
  const { t, dir } = useTranslation()
  const isRTL = dir === 'rtl'

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6" style={{ backgroundColor: 'var(--color-bg)' }}>
      <div className="max-w-md w-full text-center p-6 sm:p-8 card rounded-xl sm:rounded-2xl shadow-xl border" style={{ borderColor: 'var(--color-border)' }}>
        <div className="mb-4 sm:mb-6">
          <div className="mx-auto w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center mb-3 sm:mb-4" style={{ backgroundColor: 'var(--color-danger)', opacity: 0.1 }}>
            <ShieldX className="w-8 h-8 sm:w-10 sm:h-10" style={{ color: 'var(--color-danger)' }} />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>{t('unauthorized.title')}</h1>
          <p className="text-sm sm:text-base" style={{ color: 'var(--color-muted)' }}>
            {t('unauthorized.message')}
          </p>
        </div>

        <div className="space-y-3 sm:space-y-4">
          <p className="text-xs sm:text-sm" style={{ color: 'var(--color-muted)' }}>
            {t('unauthorized.contactAdmin')}
          </p>

          <div className="flex gap-3 sm:gap-4 justify-center">
            <Link
              to="/dashboard"
              className={`btn-primary inline-flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg transition-colors font-medium text-sm sm:text-base ${isRTL ? 'flex-row-reverse' : ''}`}
            >
              <Home className="w-4 h-4 sm:w-5 sm:h-5" />
              {t('unauthorized.backToDashboard')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
