import { useTranslation } from '../i18n/useTranslation'
import { Globe } from 'lucide-react'

interface LanguageSwitcherProps {
  variant?: 'default' | 'light'
}

export default function LanguageSwitcher({ variant = 'default' }: LanguageSwitcherProps) {
  const { language, setLanguage, dir } = useTranslation()

  const toggleLanguage = () => {
    setLanguage(language === 'ar' ? 'en' : 'ar')
  }

  const isRTL = dir === 'rtl'
  const isLight = variant === 'light'

  return (
    <button
      onClick={toggleLanguage}
      className={`flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm font-medium rounded-lg transition-all duration-200 border ${
        isLight 
          ? 'text-gray-700 bg-white hover:bg-gray-50 border-gray-300 shadow-sm' 
          : 'text-white hover:bg-white/20 border-white/30'
      }`}
      title={language === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
    >
      <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
      <span className="hidden sm:inline">{language === 'ar' ? 'English' : 'العربية'}</span>
      <span className="sm:hidden font-bold">{language === 'ar' ? 'EN' : 'AR'}</span>
    </button>
  )
}

