import { useLanguage } from './LanguageContext'

export function useTranslation() {
  const { t, language, setLanguage, dir } = useLanguage()
  return { t, language, setLanguage, dir }
}

