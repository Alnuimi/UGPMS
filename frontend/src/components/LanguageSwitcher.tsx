import { useTranslation } from '../i18n/useTranslation'
import { Globe } from 'lucide-react'
import { useState, useEffect } from 'react'

interface LanguageSwitcherProps {
  variant?: 'default' | 'light'
}

export default function LanguageSwitcher({ variant = 'default' }: LanguageSwitcherProps) {
  const { language, setLanguage, dir } = useTranslation()
  const [currentTheme, setCurrentTheme] = useState<string>('themeH')

  // Monitor theme changes
  useEffect(() => {
    const updateTheme = () => {
      const theme = document.documentElement.getAttribute('data-theme') || 'themeH'
      setCurrentTheme(theme)
    }
    
    // Initial theme
    updateTheme()
    
    // Watch for theme changes
    const observer = new MutationObserver(updateTheme)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    })
    
    return () => observer.disconnect()
  }, [])

  const toggleLanguage = () => {
    setLanguage(language === 'ar' ? 'en' : 'ar')
  }

  const isRTL = dir === 'rtl'
  const isLight = variant === 'light'
  const isDarkTheme = currentTheme === 'dark'

  return (
    <button
      onClick={toggleLanguage}
      className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm font-medium rounded-lg transition-all duration-200 border"
      style={{
        color: 'var(--color-text)',
        backgroundColor: 'transparent',
        borderColor: 'var(--color-border)',
        boxShadow: isDarkTheme ? 'var(--shadow-md)' : 'var(--shadow-sm)'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
        e.currentTarget.style.boxShadow = 'var(--shadow-md)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = 'transparent'
        e.currentTarget.style.boxShadow = isDarkTheme ? 'var(--shadow-md)' : 'var(--shadow-sm)'
      }}
      title={language === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
    >
      <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4" style={{ color: 'var(--color-text)' }} />
      <span className="hidden sm:inline">{language === 'ar' ? 'English' : 'العربية'}</span>
      <span className="sm:hidden font-bold">{language === 'ar' ? 'EN' : 'AR'}</span>
    </button>
  )
}

