import { AlertTriangle, X, Trash2 } from 'lucide-react'

interface DeleteConfirmModalProps {
  isOpen: boolean
  title: string
  message: string
  itemName?: string
  onConfirm: () => void
  onCancel: () => void
  isLoading?: boolean
}

export default function DeleteConfirmModal({
  isOpen,
  title,
  message,
  itemName,
  onConfirm,
  onCancel,
  isLoading = false,
}: DeleteConfirmModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md transform transition-all scale-100 animate-in fade-in zoom-in-95">
        {/* Header with warning icon */}
        <div className="bg-gradient-to-r from-red-500 via-rose-500 to-pink-500 px-6 py-5 rounded-t-2xl relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          <div className="flex items-start justify-between relative z-10">
            <div className="flex items-center space-x-3 space-x-reverse">
              <div className="bg-white/20 backdrop-blur-md rounded-full p-3 border-2 border-white/30 shadow-lg">
                <AlertTriangle className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white drop-shadow-lg">{title}</h3>
                <p className="text-sm text-red-50 mt-1 font-medium">{message}</p>
              </div>
            </div>
            <button
              onClick={onCancel}
              disabled={isLoading}
              className="text-white hover:bg-white/20 transition-all disabled:opacity-50 p-2 rounded-xl backdrop-blur-sm border border-white/30 hover:scale-110"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-6">
          {itemName && (
            <div className="bg-gray-50 rounded-xl p-4 mb-4 border border-gray-200">
              <p className="text-sm text-gray-600 mb-1">سيتم حذف:</p>
              <p className="text-base font-semibold text-gray-900">{itemName}</p>
            </div>
          )}
          
          <div className="bg-gradient-to-r from-red-50 via-rose-50 to-pink-50 border-r-4 border-red-400 rounded-xl p-4 shadow-sm">
            <div className="flex items-start space-x-2 space-x-reverse">
              <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-red-800 leading-relaxed">
                <strong className="font-bold">تحذير:</strong> هذا الإجراء لا يمكن التراجع عنه. سيتم حذف جميع البيانات المرتبطة بشكل دائم.
              </p>
            </div>
          </div>
        </div>

        {/* Footer with actions */}
        <div className="px-6 py-4 bg-gray-50 rounded-b-2xl border-t border-gray-200">
          <div className="flex justify-end space-x-3 space-x-reverse">
            <button
              onClick={onCancel}
              disabled={isLoading}
              className="px-6 py-2.5 bg-white text-gray-700 rounded-xl hover:bg-gray-100 transition-all duration-200 font-medium border border-gray-300 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
            >
              إلغاء
            </button>
            <button
              onClick={onConfirm}
              disabled={isLoading}
              className="px-6 py-2.5 bg-gradient-to-r from-red-500 via-rose-500 to-pink-500 text-white rounded-xl hover:from-red-600 hover:via-rose-600 hover:to-pink-600 transition-all duration-300 font-bold shadow-xl hover:shadow-2xl transform hover:-translate-y-1 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center space-x-2 space-x-reverse border-2 border-white/20"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>جاري الحذف...</span>
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4" />
                  <span>حذف</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

