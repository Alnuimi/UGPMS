import { useState } from 'react'
import { useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { teamsService } from '../../services/teamsService'
import { X } from 'lucide-react'

interface TeamModalProps {
  onClose: () => void
}

export default function TeamModal({ onClose }: TeamModalProps) {
  const queryClient = useQueryClient()

  const createMutation = useMutation(teamsService.create, {
    onSuccess: () => {
      queryClient.invalidateQueries('myTeams')
      toast.success('تم إنشاء الفريق بنجاح. يمكنك إضافة الأعضاء لاحقاً وتعيين قائد')
      onClose()
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || error?.response?.data?.title || 'حدث خطأ أثناء إنشاء الفريق'
      toast.error(errorMessage)
    },
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await createMutation.mutateAsync()
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="card rounded-2xl shadow-2xl w-full max-w-md transform transition-all border" style={{ borderColor: 'var(--color-border)' }}>
        <div className="px-6 py-4 rounded-t-2xl relative overflow-hidden" style={{ backgroundColor: 'var(--color-primary)' }}>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          <div className="flex justify-between items-center relative z-10">
            <h3 className="text-xl font-bold text-white drop-shadow-lg">إنشاء فريق جديد</h3>
            <button 
              onClick={onClose} 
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

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="rounded-lg p-4 border" style={{ backgroundColor: 'var(--color-primary-soft)', borderColor: 'var(--color-primary)' }}>
            <p className="text-sm" style={{ color: 'var(--color-primary-dark)' }}>
              <strong>ملاحظة:</strong> سيتم إنشاء فريق فارغ بدون أعضاء. يمكنك إضافة الأعضاء لاحقاً عبر دعوة أو طلب انضمام، ثم تعيين قائد من الأعضاء الموجودين.
            </p>
            <p className="text-xs mt-2" style={{ color: 'var(--color-primary-dark)' }}>سيتم إنشاء رابط انضمام تلقائياً</p>
          </div>

          <div className="flex justify-end space-x-2 space-x-reverse pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
            <button 
              type="button" 
              onClick={onClose} 
              className="btn-secondary px-6"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="btn-primary px-6 shadow-lg hover:shadow-xl transition-shadow"
              disabled={createMutation.isLoading}
            >
              {createMutation.isLoading ? 'جاري الإنشاء...' : 'إنشاء'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
