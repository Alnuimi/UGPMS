import { useState } from 'react'
import { useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { projectProposalsService } from '../../services/projectProposalsService'
import { X } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'

interface CreateGeneralProposalModalProps {
  onClose: () => void
}

export default function CreateGeneralProposalModal({ onClose }: CreateGeneralProposalModalProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const queryClient = useQueryClient()
  const { t, dir } = useTranslation()
  const isRTL = dir === 'rtl'

  const createGeneralMutation = useMutation(projectProposalsService.createGeneral, {
    onSuccess: async () => {
      // Invalidate and refetch proposals to show the newly created one
      await queryClient.invalidateQueries('proposals')
      await queryClient.invalidateQueries('generalProposals')
      await queryClient.refetchQueries('proposals')
      await queryClient.refetchQueries('generalProposals')
      toast.success(t('projectProposals.createSuccess'))
      onClose()
      // Reset form
      setTitle('')
      setDescription('')
    },
    onError: (error: any) => {
      const errorMessage =error?.response?.data?.error?.message ||  error?.response?.data?.message || error?.response?.data?.title || t('projectProposals.createError')
      toast.error(errorMessage)
    },
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validation
    if (!title.trim()) {
      toast.error(t('projectProposals.titleRequired'))
      return
    }

    if (title.trim().length < 5) {
      toast.error(t('projectProposals.titleMinLength'))
      return
    }

    if (!description.trim()) {
      toast.error(t('projectProposals.descriptionRequired'))
      return
    }

    await createGeneralMutation.mutateAsync({
      title: title.trim(),
      description: description.trim()
    })
  }

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-proposal-modal-title"
      dir={dir}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose()
        }
      }}
    >
      <div 
        className="card rounded-2xl shadow-2xl w-full max-w-2xl transform transition-all border my-4"
        style={{ 
          backgroundColor: 'var(--color-surface)', 
          borderColor: 'var(--color-border)',
          boxShadow: 'var(--shadow-xl)'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div 
          className="px-6 py-4 rounded-t-2xl relative overflow-hidden"
          style={{ 
            backgroundColor: 'var(--color-surface-2)', 
            borderBottom: '1px solid var(--color-border)' 
          }}
        >
          <div className="flex justify-between items-center relative z-10">
            <div>
              <h3 
                id="create-proposal-modal-title"
                className="text-xl font-bold"
                style={{ color: 'var(--color-text)' }}
              >
                {t('projectProposals.createGeneralProposalTitle')}
              </h3>
              <p 
                className="text-sm mt-1"
                style={{ color: 'var(--color-muted)' }}
              >
                {t('projectProposals.createGeneralProposalDescription')}
              </p>
            </div>
            <button
              onClick={onClose}
              aria-label={t('common.close')}
              title={t('common.close')}
              className="rounded-xl p-2 transition-all duration-200 hover:scale-110"
              style={{ 
                color: 'var(--color-text)',
                backgroundColor: 'transparent'
              }}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Title Field */}
          <div>
            <label 
              className="block text-sm font-semibold mb-2" 
              style={{ color: 'var(--color-text)' }}
            >
              {t('projectProposals.titleLabel')}
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border transition-colors focus:outline-none focus:ring-2"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text)',
                // focusRingColor: 'var(--color-primary)'
              }}
              placeholder={t('projectProposals.titlePlaceholder')}
              required
              minLength={5}
              maxLength={200}
              disabled={createGeneralMutation.isLoading}
            />
            <p 
              className="text-xs mt-1"
              style={{ color: 'var(--color-muted)' }}
            >
              {title.length}/200 {t('common.characters')}
            </p>
          </div>

          {/* Description Field */}
          <div>
            <label 
              className="block text-sm font-semibold mb-2" 
              style={{ color: 'var(--color-text)' }}
            >
              {t('projectProposals.descriptionLabel')}
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border transition-colors focus:outline-none focus:ring-2 resize-none"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text)',
                minHeight: '120px',
                // focusRingColor: 'var(--color-primary)'
              }}
              placeholder={t('projectProposals.descriptionPlaceholder')}
              required
              disabled={createGeneralMutation.isLoading}
            />
          </div>

          {/* Actions */}
          <div 
            className="flex justify-end gap-3 pt-4 border-t"
            style={{ borderColor: 'var(--color-border)' }}
          >
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 rounded-lg font-medium transition-colors"
              style={{ 
                backgroundColor: 'var(--color-surface-2)', 
                color: 'var(--color-text)',
                border: '1px solid var(--color-border)',
                minWidth: '110px'
              }}
              disabled={createGeneralMutation.isLoading}
            >
              {t('common.cancel')}
            </button>
            <button
              type="submit"
              className="btn-primary px-6 py-2 rounded-lg font-medium transition-all shadow-lg hover:shadow-xl"
              style={{ 
                minWidth: '110px',
                backgroundColor: 'var(--color-primary)',
                color: 'white'
              }}
              disabled={createGeneralMutation.isLoading}
            >
              {createGeneralMutation.isLoading
                ? t('projectProposals.creating')
                : t('projectProposals.createButton')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

