import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import arTranslations from './translations/ar.json'
import enTranslations from './translations/en.json'

type Language = 'ar' | 'en'
// type Translations = typeof arTranslations

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string, params?: Record<string, string | number>) => string
  dir: 'rtl' | 'ltr'
}
type Translations = {
  [key: string]: string | Translations
}
const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

const translations: Record<Language, Translations> = {
  ar: arTranslations,
  en: enTranslations,
}

// Detect browser language
const detectLanguage = (): Language => {
  const stored = localStorage.getItem('language') as Language
  if (stored && (stored === 'ar' || stored === 'en')) {
    return stored
  }
  
  const browserLang = navigator.language.toLowerCase()
  if (browserLang.startsWith('ar')) return 'ar'
  if (browserLang.startsWith('en')) return 'en'
  
  return 'ar' // Default to Arabic
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(detectLanguage)

  useEffect(() => {
    localStorage.setItem('language', language)
    document.documentElement.lang = language
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr'
  }, [language])

  const setLanguage = (lang: Language) => {
    setLanguageState(lang)
  }

  const t = (key: string, params?: Record<string, string | number>): string => {
    const keys = key.split('.')
    let value: any = translations[language]
    
    for (const k of keys) {
      value = value?.[k]
    }
    
    if (typeof value !== 'string') {
      console.warn(typeof value)
      console.warn(`Translation missing for key: ${key}`)
      return key
    }
    
    // Replace parameters
    if (params) {
      return value.replace(/\{\{(\w+)\}\}/g, (match, paramKey) => {
        return params[paramKey]?.toString() || match
      })
    }
    
    return value
  }

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t,
        dir: language === 'ar' ? 'rtl' : 'ltr',
      }}
    >
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider')
  }
  return context
}

