import { useState, useEffect, useRef } from 'react'
import { useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { teamsService } from '../../services/teamsService'
import { X, Check, ChevronLeft, ChevronRight, AlertCircle, Plus } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'

interface TeamModalProps {
  onClose: () => void
}

export default function TeamModal({ onClose }: TeamModalProps) {
  const messagesSystemCommand = 'messagesSystem.projects.Teams.command.CreateTeam.'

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
       const errSystem = `${messagesSystemCommand}${error?.response?.data?.error?.code}`
        const translated = t(errSystem)
        const errorMessage =
          translated !== errSystem
            ? translated
            : error?.response?.data?.error?.message ||
              error?.response?.data?.message ||
              t('projectLifecycle.step.team.messages.createTeamError')
      // const errorMessage = error?.response?.data?.message || error?.response?.data?.title || t('projectLifecycle.step.team.messages.createTeamError')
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
      className="fixed inset-0 bg-slate-900/10 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300"
      role="dialog"
      aria-modal="true"
      aria-labelledby="team-modal-title"
     
    >
      <div className="bg-white border border-slate-200 rounded-[1.5rem] shadow-2xl w-full max-w-sm transform transition-all animate-in zoom-in-95 duration-500"
       style={{backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)'}}
      >
        {/* Simple Header with Close Button */}
        <div className="px-8 pt-8 pb-2 flex justify-between items-start">
          <div className="space-y-1">
            <h3 id="team-modal-title" className="text-xl font-bold text-slate-800"
            style={{color: 'var(--color-text)'}}
            >
              {t('projectLifecycle.step.team.createTeam')}
            </h3>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest"
               style={{color: 'var(--color-mute)'}}
            >
              {t('projectLifecycle.step.team.projectInfo')}
            </p>
          </div>
          <button
            ref={closeButtonRef}
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-slate-500 hover:bg-slate-100 transition-colors"
            aria-label={t('common.close')}
            style={{backgroundColor: 'var(--color-warning)'}}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-8" aria-busy={createMutation.isLoading}>
          {/* Calm Info Section */}
          <div className="space-y-5 text-center px-2">
            <p className="text-[13.5px] leading-relaxed text-slate-600 font-medium"
              style={{color: 'var(--color-text)'}}
            >
              {t('projectLifecycle.step.team.messages.noteCreateTeam')}
            </p>

            <div className="inline-flex items-center gap-2 py-1.5 px-4 rounded-full bg-emerald-50 border border-emerald-100/50 mx-auto">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]"></div>
              <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider"
             
             >
                {t('projectLifecycle.step.team.messages.createTeamInfo')}
              </span>
            </div>
          </div>

          {/* Visibility-Focused Actions */}
          <div className="flex flex-col gap-3 pt-2">
            <button
              type="submit"
              className={`h-11 rounded-xl bg-blue-600 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-lg transition-all duration-300 ${createMutation.isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-700 active:scale-95'}`}
              disabled={createMutation.isLoading}
            >
              {createMutation.isLoading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Plus className="w-4 h-4" strokeWidth={3}  />
                  <span>{t('projectLifecycle.step.team.create')}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              style={{backgroundColor: 'var(--color-warning)'}}
              className="btn-primary h-11 rounded-xl border border-slate-200 text-slate-500 text-sm font-bold hover:bg-slate-50 hover:text-slate-700 transition-all duration-300"
            >
              <span>{t('common.cancel')}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
