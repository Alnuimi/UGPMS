import { useState, useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { teamsService } from '../../services/teamsService'
import { TeamDto } from '../../types/team'
import { X, Users } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'

interface IncreaseRequestModalProps {
  team: TeamDto
  onClose: () => void
  onSuccess?: () => void
}

export default function IncreaseRequestModal({ team, onClose, onSuccess }: IncreaseRequestModalProps) {
  const { t } = useTranslation()
  const [requestedCapacity, setRequestedCapacity] = useState(team.maxMembers + 1)
  const [reason, setReason] = useState('')
  const [remainingRequests, setRemainingRequests] = useState<number | null>(null)
  const queryClient = useQueryClient()

  // Fetch today's requests count
  const { data: requests } = useQuery(
    ['teamIncreaseRequests', team.id],
    () => teamsService.getIncreaseRequests(team.id),
    {
      onSuccess: (data) => {
        const today = new Date().toDateString()
        const todayRequests = data.filter(r => {
          const requestDate = new Date(r.createdAt).toDateString()
          return requestDate === today && r.status === 'Pending'
        })
        setRemainingRequests(Math.max(0, 3 - todayRequests.length))
      }
    }
  )

  const createMutation = useMutation(
    (data: { teamId: string; reason: string; requestedCapacity: number }) =>
      teamsService.createIncreaseRequest(data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['teamIncreaseRequests', team.id])
        queryClient.invalidateQueries(['team', team.id])
        queryClient.invalidateQueries('myTeams')
        toast.success(t('teamsPage.increaseRequest.messages.create.success') || 'تم إرسال الطلب بنجاح')
        onSuccess?.()
        onClose()
      },
      onError: (error: any) => {
        const errorMessage = error?.response?.data?.error?.message || error?.response?.data?.message
        if (error?.response?.status === 403) {
          toast.error(t('teamsPage.increaseRequest.messages.create.notAuthorized') || 'غير مصرح لك بإنشاء طلب زيادة')
          return
        }
        if (error?.response?.data?.error?.code === 'TeamIncreaseRequest.DailyLimitExceeded') {
          toast.error(errorMessage || t('teamsPage.increaseRequest.businessRule.dailyLimitExceeded') || 'تم تجاوز الحد اليومي للطلبات (3 طلبات في اليوم)')
          return
        }
        toast.error(errorMessage || t('teamsPage.increaseRequest.messages.create.error') || 'حدث خطأ أثناء إرسال الطلب')
      }
    }
  )

  useEffect(() => {
    setRequestedCapacity(team.maxMembers + 1)
  }, [team.maxMembers])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (requestedCapacity <= team.maxMembers) {
      toast.error(t('teamsPage.increaseRequest.messages.validation.capacityTooLow') || `يجب أن تكون السعة المطلوبة أكبر من السعة الحالية (${team.maxMembers})`)
      return
    }

    if (!reason.trim()) {
      toast.error(t('teamsPage.increaseRequest.messages.validation.reasonRequired') || 'يرجى إدخال سبب الطلب')
      return
    }

    if (reason.length > 500) {
      toast.error(t('teamsPage.increaseRequest.messages.validation.reasonTooLong') || 'يجب ألا يتجاوز السبب 500 حرف')
      return
    }

    if (remainingRequests !== null && remainingRequests <= 0) {
      toast.error(t('teamsPage.increaseRequest.businessRule.dailyLimitExceeded') || 'تم تجاوز الحد اليومي للطلبات (3 طلبات في اليوم)')
      return
    }

    await createMutation.mutateAsync({
      teamId: team.id,
      reason: reason.trim(),
      requestedCapacity
    })
  }

  const isDisabled = remainingRequests !== null && remainingRequests <= 0

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="card rounded-2xl shadow-2xl w-full max-w-md transform transition-all border" style={{ borderColor: 'var(--color-border)' }}>
        <div className="px-6 py-4 rounded-t-2xl relative overflow-hidden" style={{ backgroundColor: 'var(--color-primary)' }}>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          <div className="flex justify-between items-center relative z-10">
            <h3 className="text-xl font-bold text-white drop-shadow-lg">
              {t('teamsPage.increaseRequest.title') || 'طلب زيادة سعة الفريق'}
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
          {/* Current Capacity Info */}
          <div className="rounded-lg p-4 border" style={{ backgroundColor: 'var(--color-primary-soft)', borderColor: 'var(--color-primary)' }}>
            <div className="flex items-center gap-2 mb-2">
              <Users className="w-5 h-5" style={{ color: 'var(--color-primary-dark)' }} />
              <p className="text-sm font-semibold" style={{ color: 'var(--color-primary-dark)' }}>
                {t('teamsPage.increaseRequest.currentCapacity') || 'السعة الحالية:'}
              </p>
            </div>
            <p className="text-lg font-bold" style={{ color: 'var(--color-primary-dark)' }}>
              {team.currentMemberCount} / {team.maxMembers} {t('teamsPage.increaseRequest.members') || 'عضو'}
            </p>
          </div>

          {/* Requested Capacity */}
          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              {t('teamsPage.increaseRequest.requestedCapacity') || 'السعة المطلوبة:'}
            </label>
            <input
              type="number"
              value={requestedCapacity}
              onChange={(e) => setRequestedCapacity(parseInt(e.target.value) || team.maxMembers + 1)}
              min={team.maxMembers + 1}
              max={50}
              className="input-field focus:ring-indigo-500 focus:border-indigo-500"
              placeholder={t('teamsPage.increaseRequest.requestedCapacityPlaceholder') || 'أدخل السعة المطلوبة'}
              required
              disabled={isDisabled}
            />
            <p className="text-xs mt-1" style={{ color: 'var(--color-muted)' }}>
              {t('teamsPage.increaseRequest.requestedCapacityHint') || `يجب أن تكون أكبر من السعة الحالية (${team.maxMembers})`}
            </p>
          </div>

          {/* Reason */}
          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              {t('teamsPage.increaseRequest.reason') || 'سبب الطلب:'} <span className="text-red-500">*</span>
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={4}
              maxLength={500}
              className="input-field focus:ring-indigo-500 focus:border-indigo-500 resize-none"
              placeholder={t('teamsPage.increaseRequest.reasonPlaceholder') || 'أدخل سبب طلب زيادة السعة...'}
              required
              disabled={isDisabled}
            />
            <p className="text-xs mt-1" style={{ color: 'var(--color-muted)' }}>
              {reason.length} / 500 {t('teamsPage.increaseRequest.characters') || 'حرف'}
            </p>
          </div>

          {/* Remaining Requests Info */}
          {remainingRequests !== null && (
            <div className={`rounded-lg p-4 border ${remainingRequests <= 0 ? 'border-red-500' : 'border-yellow-500'}`} 
                 style={{ backgroundColor: remainingRequests <= 0 ? 'rgba(239, 68, 68, 0.1)' : 'rgba(234, 179, 8, 0.1)' }}>
              <p className="text-sm font-semibold" style={{ color: remainingRequests <= 0 ? '#dc2626' : '#ca8a04' }}>
                {remainingRequests <= 0
                  ? (t('teamsPage.increaseRequest.businessRule.noRemainingRequests') || 'لا توجد طلبات متبقية لهذا اليوم')
                  : (t('teamsPage.increaseRequest.businessRule.remainingRequests', { count: remainingRequests }) || `الطلبات المتبقية لهذا اليوم: ${remainingRequests}`)}
              </p>
              {remainingRequests <= 0 && (
                <p className="text-xs mt-1" style={{ color: '#dc2626' }}>
                  {t('teamsPage.increaseRequest.businessRule.resetTime') || 'سيتم إعادة تعيين الحد في منتصف الليل'}
                </p>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end space-x-2 space-x-reverse pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
            <button 
              type="button" 
              onClick={onClose} 
              className="btn-secondary px-6"
            >
              {t('common.cancel') || 'إلغاء'}
            </button>
            <button
              type="submit"
              className="btn-primary px-6 shadow-lg hover:shadow-xl transition-shadow flex items-center gap-2"
              disabled={createMutation.isLoading || isDisabled}
            >
              <Users className="w-4 h-4" />
              {createMutation.isLoading
                ? (t('common.sending') || 'جاري الإرسال...')
                : (t('teamsPage.increaseRequest.submit') || 'إرسال الطلب')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

