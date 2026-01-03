import { useState } from 'react'
import { useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { projectProposalsService } from '../../services/projectProposalsService'
import { X } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'

interface ProposalModalProps {
  onClose: () => void
}

export default function ProposalModal({ onClose }: ProposalModalProps) {

  const [proposalType, setProposalType] = useState<'General' | 'TeamSpecific'>('General')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const queryClient = useQueryClient()
  const { t, dir } = useTranslation()
  const isRTL = dir === 'rtl'

  const createGeneralMutation = useMutation(projectProposalsService.createGeneral, {
    onSuccess: async () => {
      // Invalidate and refetch proposals to show the newly created one
      await queryClient.invalidateQueries('proposals')
      await queryClient.refetchQueries('proposals')
      toast.success(t('proposalStep.success') || t('projectLifecycle.step.proposal.messages.createProposalSuccess'))
      onClose()
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || error?.response?.data?.title || t('proposalStep.error') || t('projectLifecycle.step.proposal.messages.createProposalError')
      toast.error(errorMessage)
    },
  })

  const createTeamMutation = useMutation(projectProposalsService.createTeam, {
    onSuccess: async () => {
      // Invalidate and refetch proposals to show the newly created one
      await queryClient.invalidateQueries('proposals')
      await queryClient.refetchQueries('proposals')
      toast.success(t('proposalStep.success') || t('projectLifecycle.step.proposal.messages.createProposalTeamSuccess'))
      onClose()
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || error?.response?.data?.title || t('proposalStep.error') || t('projectLifecycle.step.proposal.messages.createProposalError')
      toast.error(errorMessage)
    },
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (proposalType === 'General') {
      await createGeneralMutation.mutateAsync({
        title,
        description
      })
    } else {
      await createTeamMutation.mutateAsync({
        title,
        description
      })
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" dir={dir}>
      <div className="card modal-content rounded-2xl shadow-2xl w-full max-w-2xl transform transition-all border">
        <div className="modal-header px-6 py-4 rounded-t-2xl relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          <div className="flex justify-between items-center relative z-10">
            <h3 className="text-xl font-bold drop-shadow-lg">{t('proposalStep.description') || 'انشاء مقترح فكرتك'} </h3>
            <button
              onClick={onClose}
              aria-label={t('common.close') || 'إغلاق'}
              title={t('common.close') || 'إغلاق'}
              className="rounded-xl p-2 transition-all duration-200 hover:scale-110 backdrop-blur-sm"
              style={{ color: 'var(--color-surface)', border: '1px solid rgba(255,255,255,0.18)' }}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              {t('proposalStep.type') || 'نوع الاقتراح'}
            </label>
            <div className={`flex gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <button
                type="button"
                onClick={() => setProposalType('General')}
                className={`flex-1 px-4 py-3 ${proposalType === 'General' ? 'btn-primary' : 'btn-secondary'}`}
                // style={proposalType === 'General' ? { backgroundColor: 'var(--color-accent)', borderColor: 'var(--color-accent)', color: 'var(--color-surface)' } : undefined}
              >
               {t('proposalStep.general') || 'اقتراح عام'}
              </button>
              <button
                type="button"
                onClick={() => setProposalType('TeamSpecific')}
                className={`flex-1 px-4 py-3 ${proposalType === 'TeamSpecific' ? 'btn-primary' : 'btn-secondary'}`}
              >
               {t('proposalStep.teamSpecific') || 'اقتراح خاص بالفريق'}
              </button>
            </div>
          </div>


          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
             {t('proposalStep.titleLabel') || 'عنوان الاقتراح'}
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input-field"
              placeholder={t('proposalStep.titlePlaceholder') || 'أدخل عنوان الاقتراح'}
              required
              minLength={5}
              maxLength={200}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              {t('proposalStep.descriptionLabel') || 'وصف الاقتراح'}
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input-field min-h-[120px] resize-none"
              placeholder={t('proposalStep.descriptionPlaceholder') || 'أدخل وصف الاقتراح'}
              required
            />
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
            <button
              type="button"
              onClick={onClose}
              className={`px-6 py-2 rounded-lg font-medium ${isRTL ? 'order-2' : 'order-1'}`}
              style={{ backgroundColor: 'var(--color-surface)', color: 'var(--color-text)', border: '1px solid var(--color-border)', minWidth: '110px' }}
            >
              {t('common.cancel') || 'إلغاء'}
            </button>
            <button
              type="submit"
              className={`btn-primary px-6 py-2 shadow-lg hover:shadow-xl transition-shadow ${isRTL ? 'order-1' : 'order-2'}`}
              style={{ minWidth: '110px' }}
              disabled={createGeneralMutation.isLoading || createTeamMutation.isLoading}
            >
              {createGeneralMutation.isLoading || createTeamMutation.isLoading
                ? (t('proposalStep.creatingProposal') || 'جارٍ إنشاء المقترح...')
                : (t('proposalStep.createProposal') || 'إنشاء')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
