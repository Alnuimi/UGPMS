import { useState } from 'react'
import { useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { projectProposalsService } from '../../services/projectProposalsService'
import { X } from 'lucide-react'

interface ProposalModalProps {
  onClose: () => void
}

export default function ProposalModal({ onClose }: ProposalModalProps) {
  const [proposalType, setProposalType] = useState<'General' | 'TeamSpecific'>('General')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const queryClient = useQueryClient()

  const createGeneralMutation = useMutation(projectProposalsService.createGeneral, {
    onSuccess: async () => {
      // Invalidate and refetch proposals to show the newly created one
      await queryClient.invalidateQueries('proposals')
      await queryClient.refetchQueries('proposals')
      toast.success('تم إنشاء الاقتراح العام بنجاح')
      onClose()
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || error?.response?.data?.title || 'حدث خطأ أثناء إنشاء الاقتراح'
      toast.error(errorMessage)
    },
  })

  const createTeamMutation = useMutation(projectProposalsService.createTeam, {
    onSuccess: async () => {
      // Invalidate and refetch proposals to show the newly created one
      await queryClient.invalidateQueries('proposals')
      await queryClient.refetchQueries('proposals')
      toast.success('تم إنشاء الاقتراح الخاص بالفريق بنجاح')
      onClose()
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || error?.response?.data?.title || 'حدث خطأ أثناء إنشاء الاقتراح'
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
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="card rounded-2xl shadow-2xl w-full max-w-2xl transform transition-all border" style={{ borderColor: 'var(--color-border)' }}>
        <div className="px-6 py-4 rounded-t-2xl relative overflow-hidden" style={{ backgroundColor: 'var(--color-primary)' }}>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          <div className="flex justify-between items-center relative z-10">
            <h3 className="text-xl font-bold text-white drop-shadow-lg">إنشاء اقتراح مشروع</h3>
            <button 
              onClick={onClose} 
              className="text-white hover:bg-white/20 rounded-xl p-2 transition-all duration-200 hover:scale-110 backdrop-blur-sm border border-white/30"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              نوع الاقتراح
            </label>
            <div className="flex space-x-4 space-x-reverse">
              <button
                type="button"
                onClick={() => setProposalType('General')}
                className="flex-1 px-4 py-3 rounded-lg font-medium transition-all"
                style={{
                  backgroundColor: proposalType === 'General' ? 'var(--color-accent)' : 'var(--color-surface)',
                  color: proposalType === 'General' ? 'white' : 'var(--color-text)',
                  border: `2px solid ${proposalType === 'General' ? 'var(--color-accent)' : 'var(--color-border)'}`,
                  boxShadow: proposalType === 'General' ? 'var(--shadow-lg)' : 'none'
                }}
                onMouseEnter={(e) => {
                  if (proposalType !== 'General') {
                    e.currentTarget.style.borderColor = 'var(--color-accent)'
                    e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (proposalType !== 'General') {
                    e.currentTarget.style.borderColor = 'var(--color-border)'
                    e.currentTarget.style.backgroundColor = 'var(--color-surface)'
                  }
                }}
              >
                اقتراح عام
              </button>
              <button
                type="button"
                onClick={() => setProposalType('TeamSpecific')}
                className="flex-1 px-4 py-3 rounded-lg font-medium transition-all"
                style={{
                  backgroundColor: proposalType === 'TeamSpecific' ? 'var(--color-primary)' : 'var(--color-surface)',
                  color: proposalType === 'TeamSpecific' ? 'white' : 'var(--color-text)',
                  border: `2px solid ${proposalType === 'TeamSpecific' ? 'var(--color-primary)' : 'var(--color-border)'}`,
                  boxShadow: proposalType === 'TeamSpecific' ? 'var(--shadow-lg)' : 'none'
                }}
                onMouseEnter={(e) => {
                  if (proposalType !== 'TeamSpecific') {
                    e.currentTarget.style.borderColor = 'var(--color-primary)'
                    e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (proposalType !== 'TeamSpecific') {
                    e.currentTarget.style.borderColor = 'var(--color-border)'
                    e.currentTarget.style.backgroundColor = 'var(--color-surface)'
                  }
                }}
              >
                اقتراح خاص بالفريق
              </button>
            </div>
          </div>


          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              عنوان الاقتراح
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input-field"
              placeholder="أدخل عنوان الاقتراح"
              required
              minLength={5}
              maxLength={200}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              وصف الاقتراح
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input-field min-h-[120px] resize-none"
              placeholder="أدخل وصف الاقتراح"
              required
            />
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
              disabled={createGeneralMutation.isLoading || createTeamMutation.isLoading}
            >
              {createGeneralMutation.isLoading || createTeamMutation.isLoading
                ? 'جاري الإنشاء...'
                : 'إنشاء'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
