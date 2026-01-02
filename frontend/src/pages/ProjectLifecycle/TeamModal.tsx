import { useState, useEffect, useRef } from 'react'
import { useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { teamsService } from '../../services/teamsService'
import { X, Check, ChevronLeft, ChevronRight } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'

interface TeamModalProps {
  onClose: () => void
}

export default function TeamModal({ onClose }: TeamModalProps) {
  const queryClient = useQueryClient()
  const { t, dir } = useTranslation();
  const closeButtonRef = useRef<HTMLButtonElement | null>(null)
  const createMutation = useMutation(teamsService.create, {
    onSuccess: () => {
      queryClient.invalidateQueries('myTeams')
      toast.success(t('projectLifecycle.step.team.messages.createTeamSuccess'))
      onClose()
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || error?.response?.data?.title || t('projectLifecycle.step.team.messages.createTeamError')
      toast.error(errorMessage)
    },
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await createMutation.mutateAsync()
  }

  // focus the close button for keyboard users when modal opens
  useEffect(() => {
    closeButtonRef.current?.focus()
  }, [])

  // close on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="team-modal-title"
    >
      <div className="card rounded-2xl shadow-2xl w-full max-w-md transform transition-all border" style={{ borderColor: 'var(--color-border)' }}>
        <div className="px-6 py-4 rounded-t-2xl relative overflow-hidden" style={{ backgroundColor: 'var(--color-primary)' }}>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          <div className="flex justify-between items-center relative z-10">
            <h3 id="team-modal-title" className="text-xl font-bold text-white drop-shadow-lg">{t('projectLifecycle.step.team.createTeam')}</h3>
            <button 
              ref={closeButtonRef}
              onClick={onClose} 
              className="text-white rounded-xl p-2 transition-all duration-200 hover:scale-110 backdrop-blur-sm border focus:ring-2 focus:ring-offset-2 focus:ring-white/40"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                borderColor: 'rgba(255, 255, 255, 0.3)'
              }}
              aria-label={t('common.close') || 'Close'}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6" aria-busy={createMutation.isLoading}>
          <div className="rounded-lg p-4 border" style={{ backgroundColor: 'var(--color-primary-soft)', borderColor: 'var(--color-primary)' }}>
            <p className="text-sm" style={{ color: 'var(--color-primary-dark)' }}>
              <strong>{t('projectLifecycle.step.team.messages.noteTitle')}:</strong> {t('projectLifecycle.step.team.messages.noteCreateTeam')}
            </p>
            <p className="text-xs mt-2" style={{ color: 'var(--color-success)' }}>{t('projectLifecycle.step.team.messages.createTeamInfo')}</p>
          </div>

          <div className={`flex justify-end gap-2 pt-4 border-t ${dir === 'rtl' ? 'flex-row-reverse' : ''}`} style={{ borderColor: 'var(--color-border)' }}>
            <button 
              type="button" 
              onClick={onClose} 
              className={`btn-secondary px-4 py-2 flex items-center gap-2 focus:ring-2 focus:ring-offset-2 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}
              title={t('common.cancel')}
              aria-label={t('common.cancel')}
            >
              {dir === 'rtl' ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
              <span>{t('common.cancel')}</span>
            </button>
            <button
              type="submit"
              className={`btn-primary px-4 py-2 shadow-lg hover:shadow-xl transition-shadow flex items-center gap-2 ${dir === 'rtl' ? 'flex-row-reverse' : ''} ${createMutation.isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
              disabled={createMutation.isLoading}
              aria-disabled={createMutation.isLoading}
              title={createMutation.isLoading ? t('projectLifecycle.step.team.creating') : t('projectLifecycle.step.team.create')}
            >
              {createMutation.isLoading ? (
                <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" aria-hidden="true">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
                </svg>
              ) : (
                <Check className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{createMutation.isLoading ? t('projectLifecycle.step.team.creating') : t('projectLifecycle.step.team.create')}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
