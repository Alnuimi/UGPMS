import { useState } from 'react'
import { useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { teamsService } from '../../services/teamsService'
import { TeamIncreaseRequestDto } from '../../types/team'
import { X, CheckCircle } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'

interface ApproveIncreaseRequestModalProps {
  request: TeamIncreaseRequestDto
  currentMaxMembers: number
  currentMemberCount: number
  onClose: () => void
  onSuccess?: () => void
}

export default function ApproveIncreaseRequestModal({
  request,
  currentMaxMembers,
  currentMemberCount,
  onClose,
  onSuccess
}: ApproveIncreaseRequestModalProps) {
       const messagesSystem = {
    command: {
      ApproveTeamIncreaseRequest: 'messagesSystem.projects.Teams.command.ApproveTeamIncreaseRequest.'
    },
    query: {
      ApproveTeamIncreaseRequest: 'messagesSystem.projects.Teams.query.ApproveTeamIncreaseRequest.'
    }
  }
  const { t } = useTranslation()
  const [finalCapacity, setFinalCapacity] = useState(request.requestedCapacity)
  const queryClient = useQueryClient()

  const approveMutation = useMutation(
    (data: { requestId: string; finalCapacity: number }) =>
      teamsService.approveIncreaseRequest({ requestId: data.requestId, finalCapacity: data.finalCapacity }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['pendingIncreaseRequests'])
        queryClient.invalidateQueries(['teamIncreaseRequests'])
        queryClient.invalidateQueries(['team', request.teamId])
        toast.success(t('teamSettingsPage.requests.messages.approveSuccess') || 'تمت الموافقة على الطلب بنجاح')
        onSuccess?.()
        onClose()
      },
      onError: (error: any) => {
        const errSystem = `${messagesSystem.command.ApproveTeamIncreaseRequest}${error?.response?.data?.error?.code}`
                const translated = t(errSystem)
                const errorMessage =
                translated !== errSystem
                ? translated
                : error?.response?.data?.error?.message ||
                    error?.response?.data?.message ||
                     t('teamSettingsPage.requests.messages.approveError') || 'حدث خطأ أثناء الموافقة على الطلب'
        toast.error(errorMessage)
      },
    }
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (finalCapacity < request.requestedCapacity) {
      toast.error(t('teamSettingsPage.approveModal.validation.minCapacity') || `يجب أن تكون السعة النهائية أكبر من أو تساوي السعة المطلوبة (${request.requestedCapacity})`)
      return
    }

    if (finalCapacity < currentMemberCount) {
      toast.error(t('teamSettingsPage.approveModal.validation.minCurrentMembers') || `يجب أن تكون السعة النهائية أكبر من أو تساوي عدد الأعضاء الحاليين (${currentMemberCount})`)
      return
    }

    await approveMutation.mutateAsync({ requestId: request.id, finalCapacity })
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="card rounded-2xl shadow-2xl w-full max-w-md transform transition-all border" style={{ borderColor: 'var(--color-border)' }}>
        <div className="px-6 py-4 rounded-t-2xl relative overflow-hidden" style={{ backgroundColor: 'var(--color-primary)' }}>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          <div className="flex justify-between items-center relative z-10">
            <h3 className="text-xl font-bold text-white drop-shadow-lg">
              {t('teamSettingsPage.approveModal.title') || 'الموافقة على طلب زيادة السعة'}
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
                {t('teamSettingsPage.requests.currentMax') || 'الحد الأقصى الحالي'}
              </label>
              <p className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>
                {currentMaxMembers}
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
                {t('teamSettingsPage.approveModal.finalCapacity') || 'السعة النهائية'}
              </label>
              <input
                type="number"
                value={finalCapacity}
                onChange={(e) => setFinalCapacity(Math.max(request.requestedCapacity, parseInt(e.target.value) || request.requestedCapacity))}
                min={Math.max(request.requestedCapacity, currentMemberCount)}
                className="input-field focus:ring-indigo-500 focus:border-indigo-500 w-full"
                required
                disabled={approveMutation.isLoading}
              />
              <p className="text-xs mt-1" style={{ color: 'var(--color-muted)' }}>
                {t('teamSettingsPage.approveModal.finalCapacityHint') || 'يجب أن تكون أكبر من أو تساوي السعة المطلوبة'}
              </p>
            </div>
          </div>

          <div className="flex justify-end space-x-2 space-x-reverse pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary px-6"
              disabled={approveMutation.isLoading}
            >
              {t('common.cancel') || 'إلغاء'}
            </button>
            <button
              type="submit"
              className="btn-primary px-6 shadow-lg hover:shadow-xl transition-shadow flex items-center gap-2"
              disabled={approveMutation.isLoading}
            >
              <CheckCircle className="w-4 h-4" />
              {approveMutation.isLoading
                ? (t('common.processing') || 'جاري المعالجة...')
                : (t('teamSettingsPage.requests.approve') || 'الموافقة')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

