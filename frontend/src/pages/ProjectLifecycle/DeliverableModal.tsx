import { useState } from 'react'
import { useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { deliverablesService } from '../../services/deliverablesService'
import { DELIVERABLE_TYPES } from '../../types/deliverable'
import { X } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'

interface DeliverableModalProps {
  projectId: string
  onClose: () => void
}

export default function DeliverableModal({ projectId, onClose }: DeliverableModalProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [type, setType] = useState('')
  const [fileLink, setFileLink] = useState('')
  const queryClient = useQueryClient()
  const {t} = useTranslation()

  const submitMutation = useMutation(deliverablesService.submit, {
    onSuccess: () => {
      queryClient.invalidateQueries(['deliverables', projectId])
      toast.success(t('projectLifecycle.step.deliverables.messages.submitDeliverableSuccess'))
      onClose()
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || error?.response?.data?.title || t('projectLifecycle.step.deliverables.messages.submitDeliverableError')
      toast.error(errorMessage)
    },
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!type) {
      toast.error(t('projectLifecycle.step.deliverables.messages.mustSelectType'))
      return
    }

    if (!fileLink) {
      toast.error(t('projectLifecycle.step.deliverables.messages.mustEnterFileLink'))
      return
    }

    await submitMutation.mutateAsync({
      projectId,
      title,
      description,
      type,
      fileLink
    })
  }

  return (
    <div className="fixed inset-0 bg-slate-900/10 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
      <div className="card rounded-2xl shadow-2xl w-full max-w-2xl transform transition-all border" style={{ borderColor: 'var(--color-border)' }}>
        <div className="px-6 py-4 rounded-t-2xl relative overflow-hidden" style={{ backgroundColor: 'var(--color-success)' }}>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          <div className="flex justify-between items-center relative z-10">
            <h3 className="text-xl font-bold text-white drop-shadow-lg">تقديم تسليsssم جديد</h3>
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
          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              نوع التسليم
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="input-field"
              required
            >
              <option value="">اختر نوع التسليم</option>
              {DELIVERABLE_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              عنوان التسليم
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input-field"
              placeholder="أدخل عنوان التسليم"
              required
              minLength={5}
              maxLength={200}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              وصف التسليم
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input-field min-h-[120px] resize-none"
              placeholder="أدخل وصف التسليم"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              رابط الملف
            </label>
            <input
              type="url"
              value={fileLink}
              onChange={(e) => setFileLink(e.target.value)}
              className="input-field"
              placeholder="https://example.com/file.pdf"
              required
            />
            <p className="text-xs mt-1" style={{ color: 'var(--color-muted)' }}>أدخل رابط الملف (URL)</p>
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
              disabled={submitMutation.isLoading}
            >
              {submitMutation.isLoading ? 'جاري التقديم...' : 'تقديم'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
