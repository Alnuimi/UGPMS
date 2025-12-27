import { X, AlertTriangle } from 'lucide-react'

interface ConfirmModalProps {
  title: string
  message: string
  confirmText?: string
  cancelText?: string
  onConfirm: () => void
  onCancel: () => void
  variant?: 'danger' | 'warning' | 'info'
}

export default function ConfirmModal({
  title,
  message,
  confirmText = 'تأكيد',
  cancelText = 'إلغاء',
  onConfirm,
  onCancel,
  variant = 'warning'
}: ConfirmModalProps) {
  const getVariantStyles = (variant: 'danger' | 'warning' | 'info') => {
    const styles = {
      danger: {
        header: { backgroundColor: 'var(--color-danger)' },
        button: { backgroundColor: 'var(--color-danger)', color: 'white' }
      },
      warning: {
        header: { backgroundColor: 'var(--color-warning)' },
        button: { backgroundColor: 'var(--color-warning)', color: 'white' }
      },
      info: {
        header: { backgroundColor: 'var(--color-primary)' },
        button: { backgroundColor: 'var(--color-primary)', color: 'white' }
      }
    }
    return styles[variant]
  }

  const style = getVariantStyles(variant)

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="card rounded-2xl shadow-2xl w-full max-w-md transform transition-all border" style={{ borderColor: 'var(--color-border)' }}>
        <div className={`${style.header} px-6 py-4 rounded-t-2xl relative overflow-hidden`}>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          <div className="flex justify-between items-center relative z-10">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-white" />
              <h3 className="text-xl font-bold text-white drop-shadow-lg">{title}</h3>
            </div>
            <button 
              onClick={onCancel} 
              className="text-white rounded-xl p-2 transition-all duration-200 hover:scale-110 backdrop-blur-sm border"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                borderColor: 'rgba(255, 255, 255, 0.3)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.3)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.2)'
              }}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <p style={{ color: 'var(--color-text)' }}>{message}</p>

          <div className="flex justify-end space-x-2 space-x-reverse pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
            <button 
              onClick={onCancel}
              className="btn-secondary px-6"
            >
              {cancelText}
            </button>
            <button
              onClick={onConfirm}
              className="px-6 py-2 rounded-lg font-semibold transition-colors shadow-lg hover:shadow-xl"
              style={style.button}
              onMouseEnter={(e) => {
                e.currentTarget.style.opacity = '0.9'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.opacity = '1'
              }}
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

