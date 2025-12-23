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
  const variantStyles = {
    danger: {
      header: 'bg-gradient-to-r from-red-600 via-rose-600 to-red-600',
      button: 'bg-red-600 hover:bg-red-700 text-white'
    },
    warning: {
      header: 'bg-gradient-to-r from-yellow-600 via-orange-600 to-yellow-600',
      button: 'bg-yellow-600 hover:bg-yellow-700 text-white'
    },
    info: {
      header: 'bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-600',
      button: 'bg-blue-600 hover:bg-blue-700 text-white'
    }
  }

  const style = variantStyles[variant]

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md transform transition-all border border-gray-100">
        <div className={`${style.header} px-6 py-4 rounded-t-2xl relative overflow-hidden`}>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          <div className="flex justify-between items-center relative z-10">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-white" />
              <h3 className="text-xl font-bold text-white drop-shadow-lg">{title}</h3>
            </div>
            <button 
              onClick={onCancel} 
              className="text-white hover:bg-white/20 rounded-xl p-2 transition-all duration-200 hover:scale-110 backdrop-blur-sm border border-white/30"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <p className="text-gray-700">{message}</p>

          <div className="flex justify-end space-x-2 space-x-reverse pt-4 border-t border-gray-200">
            <button 
              onClick={onCancel}
              className="btn-secondary px-6"
            >
              {cancelText}
            </button>
            <button
              onClick={onConfirm}
              className={`${style.button} px-6 py-2 rounded-lg font-semibold transition-colors shadow-lg hover:shadow-xl`}
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

