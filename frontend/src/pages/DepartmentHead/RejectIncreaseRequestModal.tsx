import { useState } from 'react'
import { useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { teamsService } from '../../services/teamsService'
import { TeamIncreaseRequestDto } from '../../types/team'
import { X, XCircle } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'

interface RejectIncreaseRequestModalProps {
  request: TeamIncreaseRequestDto
  onClose: () => void
  onSuccess?: () => void
}

export default function RejectIncreaseRequestModal({
  request,
  onClose,
  onSuccess
}: RejectIncreaseRequestModalProps) {
  const { t } = useTranslation()
  const [rejectionReason, setRejectionReason] = useState('')
  const queryClient = useQueryClient()

  const rejectMutation = useMutation(
    (data: { requestId: string; rejectionReason?: string }) =>
      teamsService.rejectIncreaseRequest({ requestId: data.requestId, rejectionReason: data.rejectionReason }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['pendingIncreaseRequests'])
        queryClient.invalidateQueries(['teamIncreaseRequests'])
        toast.success(t('teamSettingsPage.requests.messages.rejectSuccess') || 'تم رفض الطلب بنجاح')
        onSuccess?.()
        onClose()
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.error?.message || error?.response?.data?.message || t('teamSettingsPage.requests.messages.rejectError') || 'حدث خطأ أثناء رفض الطلب')
      },
    }
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (rejectionReason.length > 500) {
      toast.error(t('teamSettingsPage.rejectModal.validation.maxLength') || 'يجب ألا يتجاوز سبب الرفض 500 حرف')
      return
    }

    await rejectMutation.mutateAsync({
      requestId: request.id,
      rejectionReason: rejectionReason.trim() || undefined
    })
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="card rounded-2xl shadow-2xl w-full max-w-md transform transition-all border" style={{ borderColor: 'var(--color-border)' }}>
        <div className="px-6 py-4 rounded-t-2xl relative overflow-hidden" style={{ backgroundColor: 'var(--color-danger)' }}>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          <div className="flex justify-between items-center relative z-10">
            <h3 className="text-xl font-bold text-white drop-shadow-lg">
              {t('teamSettingsPage.rejectModal.title') || 'رفض طلب زيادة السعة'}
            </h3>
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
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-1" style={{ color: 'var(--color-text)' }}>
                {t('teamSettingsPage.requests.team') || 'الفريق'}
              </label>
              <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
                {request.teamName || request.teamId}
              </p>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1" style={{ color: 'var(--color-text)' }}>
                {t('teamSettingsPage.requests.requestedCapacity') || 'السعة المطلوبة'}
              </label>
              <p className="text-sm font-semibold" style={{ color: 'var(--color-primary)' }}>
                {request.requestedCapacity}
              </p>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
                {t('teamSettingsPage.rejectModal.rejectionReason') || 'سبب الرفض (اختياري)'}
              </label>
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder={t('teamSettingsPage.rejectModal.rejectionReasonPlaceholder') || 'أدخل سبب الرفض (اختياري)...'}
                className="input-field min-h-[80px] focus:ring-indigo-500 focus:border-indigo-500 w-full"
                maxLength={500}
                disabled={rejectMutation.isLoading}
              />
              <p className="text-xs mt-1" style={{ color: 'var(--color-muted)' }}>
                {rejectionReason.length} / 500 {t('common.characters') || 'حرف'}
              </p>
            </div>
          </div>

          <div className="flex justify-end space-x-2 space-x-reverse pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary px-6"
              disabled={rejectMutation.isLoading}
            >
              {t('common.cancel') || 'إلغاء'}
            </button>
            <button
              type="submit"
              className="btn-secondary px-6 shadow-lg hover:shadow-xl transition-shadow flex items-center gap-2"
              style={{ backgroundColor: 'var(--color-danger)', color: 'white' }}
              disabled={rejectMutation.isLoading}
            >
              <XCircle className="w-4 h-4" />
              {rejectMutation.isLoading
                ? (t('common.processing') || 'جاري المعالجة...')
                : (t('teamSettingsPage.requests.reject') || 'الرفض')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

