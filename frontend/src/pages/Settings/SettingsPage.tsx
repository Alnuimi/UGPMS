import { useState, useEffect } from 'react'
import { useTranslation } from '../../i18n/useTranslation'
import { Palette, Moon, Sun, Sparkles, Save, Check } from 'lucide-react'
import toast from 'react-hot-toast'

type Theme = 'themeH' | 'light' | 'dark'

interface ThemeOption {
  value: Theme
  label: string
  description: string
  icon: React.ElementType
  preview: {
    primary: string
    bg: string
    surface: string
  }
}

const themeOptions: ThemeOption[] = [
  {
    value: 'themeH',
    label: 'Theme H',
    description: 'Neo Pastel - الثيم الافتراضي',
    icon: Sparkles,
    preview: {
      primary: '#3B82F6',
      bg: '#F3F4F6',
      surface: '#FFFFFF'
    }
  },
  {
    value: 'light',
    label: 'فاتح',
    description: 'Light Theme - ثيم فاتح',
    icon: Sun,
    preview: {
      primary: '#2563EB',
      bg: '#FFFFFF',
      surface: '#F9FAFB'
    }
  },
  {
    value: 'dark',
    label: 'داكن',
    description: 'Dark Theme - ثيم داكن',
    icon: Moon,
    preview: {
      primary: '#60A5FA',
      bg: '#0F172A',
      surface: '#1E293B'
    }
  }
]

export default function SettingsPage() {
  const { t, dir } = useTranslation()
  const isRTL = dir === 'rtl'
  const [currentTheme, setCurrentTheme] = useState<Theme>('themeH')
  const [isSaving, setIsSaving] = useState(false)

  // Load theme from localStorage on mount
  useEffect(() => {
    const savedTheme = (localStorage.getItem('app-theme') || 'themeH') as Theme
    setCurrentTheme(savedTheme)
    document.documentElement.setAttribute('data-theme', savedTheme)
  }, [])

  const handleThemeChange = (theme: Theme) => {
    setCurrentTheme(theme)
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('app-theme', theme)
    toast.success('تم تغيير الثيم بنجاح', {
      icon: '🎨',
      style: {
        backgroundColor: 'var(--color-surface)',
        color: 'var(--color-text)',
        border: '1px solid var(--color-border)'
      }
    })
  }

  return (
    <div className="min-h-screen py-8" style={{ backgroundColor: 'var(--color-bg)' }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-2">
            <div className="p-3 rounded-xl" style={{ backgroundColor: 'var(--color-primary)' }}>
              <Palette className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold" style={{ color: 'var(--color-text)' }}>
                إعدادات الثيم
              </h1>
              <p className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>
                اختر الثيم المناسب لك وخصص مظهر التطبيق
              </p>
            </div>
          </div>
        </div>

        {/* Theme Selection */}
        <div className="card mb-6">
          <div className="mb-6">
            <h2 className="text-xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>
              اختر الثيم
            </h2>
            <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
              الثيم الحالي: <span className="font-semibold" style={{ color: 'var(--color-primary)' }}>
                {themeOptions.find(t => t.value === currentTheme)?.label}
              </span>
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {themeOptions.map((theme) => {
              const Icon = theme.icon
              const isActive = currentTheme === theme.value
              
              return (
                <button
                  key={theme.value}
                  type="button"
                  onClick={() => handleThemeChange(theme.value)}
                  className="relative p-6 rounded-xl border-2 transition-all text-left group"
                  style={{
                    borderColor: isActive ? 'var(--color-primary)' : 'var(--color-border)',
                    backgroundColor: isActive ? 'var(--color-primary-soft)' : 'var(--color-surface)',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.borderColor = 'var(--color-primary)'
                      e.currentTarget.style.backgroundColor = 'var(--color-primary-soft)'
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.borderColor = 'var(--color-border)'
                      e.currentTarget.style.backgroundColor = 'var(--color-surface)'
                    }
                  }}
                >
                  {/* Active Indicator */}
                  {isActive && (
                    <div className="absolute top-3 right-3 p-1.5 rounded-full" style={{ backgroundColor: 'var(--color-primary)' }}>
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  )}

                  {/* Icon */}
                  <div className="mb-4">
                    <div 
                      className="p-3 rounded-lg inline-flex"
                      style={{ backgroundColor: theme.preview.primary }}
                    >
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                  </div>

                  {/* Theme Name */}
                  <h3 className="text-lg font-bold mb-1" style={{ color: 'var(--color-text)' }}>
                    {theme.label}
                  </h3>

                  {/* Description */}
                  <p className="text-sm mb-4" style={{ color: 'var(--color-muted)' }}>
                    {theme.description}
                  </p>

                  {/* Preview Colors */}
                  <div className="flex gap-2">
                    <div
                      className="w-8 h-8 rounded border"
                      style={{ backgroundColor: theme.preview.primary }}
                    />
                    <div
                      className="w-8 h-8 rounded border"
                      style={{ backgroundColor: theme.preview.bg }}
                    />
                    <div
                      className="w-8 h-8 rounded border"
                      style={{ backgroundColor: theme.preview.surface, borderColor: 'var(--color-border)' }}
                    />
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Theme Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Current Theme Details */}
          <div className="card">
            <h3 className="text-lg font-bold mb-4" style={{ color: 'var(--color-text)' }}>
              تفاصيل الثيم الحالي
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: 'var(--color-surface-2)' }}>
                <span className="text-sm font-medium" style={{ color: 'var(--color-muted)' }}>اللون الأساسي</span>
                <div className="flex items-center gap-2">
                  <div
                    className="w-6 h-6 rounded border"
                    style={{ backgroundColor: 'var(--color-primary)', borderColor: 'var(--color-border)' }}
                  />
                  <code className="text-xs" style={{ color: 'var(--color-text)' }}>
                    var(--color-primary)
                  </code>
                </div>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: 'var(--color-surface-2)' }}>
                <span className="text-sm font-medium" style={{ color: 'var(--color-muted)' }}>الخلفية</span>
                <div className="flex items-center gap-2">
                  <div
                    className="w-6 h-6 rounded border"
                    style={{ backgroundColor: 'var(--color-bg)', borderColor: 'var(--color-border)' }}
                  />
                  <code className="text-xs" style={{ color: 'var(--color-text)' }}>
                    var(--color-bg)
                  </code>
                </div>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: 'var(--color-surface-2)' }}>
                <span className="text-sm font-medium" style={{ color: 'var(--color-muted)' }}>السطح</span>
                <div className="flex items-center gap-2">
                  <div
                    className="w-6 h-6 rounded border"
                    style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }}
                  />
                  <code className="text-xs" style={{ color: 'var(--color-text)' }}>
                    var(--color-surface)
                  </code>
                </div>
              </div>
            </div>
          </div>

          {/* Theme Features */}
          <div className="card">
            <h3 className="text-lg font-bold mb-4" style={{ color: 'var(--color-text)' }}>
              ميزات الثيم
            </h3>
            <ul className="space-y-2">
              {[
                'دعم RTL كامل',
                'تصميم Responsive',
                'ألوان متسقة عبر التطبيق',
                'حفظ التفضيلات تلقائياً',
                'تبديل سريع بين الثيمات'
              ].map((feature, index) => (
                <li key={index} className="flex items-center gap-2">
                  <Check className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--color-success)' }} />
                  <span className="text-sm" style={{ color: 'var(--color-text)' }}>{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Note */}
        <div className="mt-6 p-4 rounded-lg" style={{ backgroundColor: 'var(--color-primary-soft)', border: '1px solid var(--color-primary)' }}>
          <p className="text-sm" style={{ color: 'var(--color-primary-dark)' }}>
            <strong>ملاحظة:</strong> يتم حفظ تفضيلات الثيم تلقائياً في المتصفح. سيتم تطبيق الثيم المختار على جميع صفحات التطبيق.
          </p>
        </div>
      </div>
    </div>
  )
}




