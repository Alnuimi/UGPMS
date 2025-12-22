import { Link } from 'react-router-dom'
import { ShieldX, Home } from 'lucide-react'
import { useTranslation } from '../i18n/useTranslation'

export default function UnauthorizedPage() {
  const { t, dir } = useTranslation()
  const isRTL = dir === 'rtl'

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50 p-4 sm:p-6">
      <div className="max-w-md w-full text-center p-6 sm:p-8 bg-white rounded-xl sm:rounded-2xl shadow-xl border border-gray-100">
        <div className="mb-4 sm:mb-6">
          <div className="mx-auto w-16 h-16 sm:w-20 sm:h-20 bg-red-100 rounded-full flex items-center justify-center mb-3 sm:mb-4">
            <ShieldX className="w-8 h-8 sm:w-10 sm:h-10 text-red-600" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">{t('unauthorized.title')}</h1>
          <p className="text-sm sm:text-base text-gray-600">
            {t('unauthorized.message')}
          </p>
        </div>

        <div className="space-y-3 sm:space-y-4">
          <p className="text-xs sm:text-sm text-gray-500">
            {t('unauthorized.contactAdmin')}
          </p>

          <div className="flex gap-3 sm:gap-4 justify-center">
            <Link
              to="/dashboard"
              className={`inline-flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium text-sm sm:text-base ${isRTL ? 'flex-row-reverse' : ''}`}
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
