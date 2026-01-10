import { X, GraduationCap, CheckCircle, Circle, AlertCircle } from 'lucide-react'
import { GraduationProjectDto, PROJECT_STATUSES } from '../../types/graduationProject'
import { useTranslation } from '../../i18n/useTranslation'
import { useEffect, useRef, useState } from 'react'

interface StartProjectConfirmationModalProps {
  project: GraduationProjectDto
  onConfirm: () => void
  onCancel: () => void
  isLoading?: boolean
}

export default function StartProjectConfirmationModal({
  project,
  onConfirm,
  onCancel,
  isLoading = false
}: StartProjectConfirmationModalProps) {
  const { t, dir } = useTranslation()
  const [expandedDescription, setExpandedDescription] = useState(false)
  const modalRef = useRef<HTMLDivElement>(null)
  const firstFocusableRef = useRef<HTMLButtonElement>(null)
  const lastFocusableRef = useRef<HTMLButtonElement>(null)

  // Check requirements
  const isProjectApproved = project.status === 'Approved'
  const hasSupervisor = project.supervisors && project.supervisors.length > 0
  const requirements = [
    { id: 'projectApproved', label: t('startProject.requirementApproved'), met: isProjectApproved },
    { id: 'supervisor', label: t('startProject.requirementSupervisor'), met: hasSupervisor }
  ]
  const completedCount = requirements.filter(r => r.met).length
  const totalCount = requirements.length
  const canStart = isProjectApproved && hasSupervisor

  const currentStatusInfo = PROJECT_STATUSES.find(s => s.value === project.status)
  const futureStatusInfo = PROJECT_STATUSES.find(s => s.value === 'InProgress')

  // ESC key handler
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isLoading) {
        onCancel()
      }
    }
    document.addEventListener('keydown', handleEsc)
    return () => document.removeEventListener('keydown', handleEsc)
  }, [onCancel, isLoading])

  // Focus trap
  useEffect(() => {
    const handleTab = (e: KeyboardEvent) => {
      if (e.key !== 'Tab' || !modalRef.current) return

      const focusableElements = modalRef.current.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      )
      const firstElement = focusableElements[0] as HTMLElement
      const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          e.preventDefault()
          lastElement?.focus()
        }
      } else {
        if (document.activeElement === lastElement) {
          e.preventDefault()
          firstElement?.focus()
        }
      }
    }

    document.addEventListener('keydown', handleTab)
    return () => document.removeEventListener('keydown', handleTab)
  }, [])

  // Focus first element on mount
  useEffect(() => {
    firstFocusableRef.current?.focus()
  }, [])

  return (
    <div 
      className="fixed inset-0 bg-slate-900/10 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isLoading) {
          onCancel()
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      aria-describedby="modal-description"
    >
      <div 
        ref={modalRef}
        className={`rounded-lg shadow-2xl w-full max-w-[720px] transform transition-all border my-4 max-h-[80vh] flex flex-col ${dir === 'rtl' ? 'text-right' : 'text-left'}`}
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          borderRadius: '28px'
        }}
      >
        {/* A) Header */}
        <div className="px-4 sm:px-6 py-4 border-b flex-shrink-0 items-start" style={{ borderBottomColor: 'var(--color-border)' }}>
          <div className={`flex items-start justify-between gap-3 `}>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h3 id="modal-title" className="text-lg sm:text-xl font-bold" style={{ color: 'var(--color-text)' }}>
                  {t('startProject.confirmStart')}
                </h3>
                <span className="px-2 py-0.5 rounded-full text-xs font-semibold" style={{ backgroundColor: 'var(--color-primary-dark)', color: 'white' }}>
                  {t('startProject.finalAction') || 'إجراء نهائي'}
                </span>
              </div>
              <p id="modal-description" className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>
                {t('startProject.confirmStartDescription') || 'بعد البدء ستتغير حالة المشروع إلى: قيد التنفيذ، وسيتم فتح مرحلة تقديم التسليمات.'}
              </p>
            </div>
            <button
              onClick={onCancel}
              className=" rounded-lg p-1.5  flex-shrink-0 focus:outline-none"
              style={{
                
                backgroundColor: 'var(--color-warning)'
              } as React.CSSProperties}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = 'var(--color-bg)'
                e.currentTarget.style.backgroundColor = 'var(--color-danger)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = 'var(--color-text)'
                e.currentTarget.style.backgroundColor ='var(--color-warning)'
              }}
              aria-label={t('common.close')}
              disabled={isLoading}
              ref={dir === 'rtl' ? lastFocusableRef : firstFocusableRef}
            >
              <X className="w-5 h-5" style={{color: 'var(--color-text)'}}/>
            </button>
          </div>
        </div>

        {/* B) Content - Scrollable */}
        <div className="px-4 sm:px-6 py-4 space-y-4 overflow-y-auto flex-1">
          {/* 1) Project Summary - Compact Grid */}
          <div className="rounded-lg p-4 border" style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
            <div className={`flex items-center mb-3 ${dir === 'rtl' ? 'space-x-reverse space-x-2' : 'space-x-2'}`}>
              <GraduationCap className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
              <h4 className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>{t('startProject.projectInfo')}</h4>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-2 text-sm mb-3">
              <span className="font-semibold" style={{ color: 'var(--color-muted)' }}>{t('startProject.projectTitle')}:</span>
              <p className="break-words" style={{ color: 'var(--color-text)' }}>{project.title}</p>
            </div>

            {project.description && (
              <div className="mb-3">
                <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-2 text-sm mb-1">
                  <span className="font-semibold" style={{ color: 'var(--color-muted)' }}>{t('startProject.projectDescription')}:</span>
                  <div>
                    <p className={`break-words ${expandedDescription ? '' : 'line-clamp-2'}`} style={{ color: 'var(--color-text)' }}>
                      {project.description}
                    </p>
                    {project.description.length > 100 && (
                      <button
                        onClick={() => setExpandedDescription(!expandedDescription)}
                        className="text-xs mt-1 focus:outline-none rounded transition-colors"
                        style={{ color: 'var(--color-primary)' }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.color = 'var(--color-primary-dark)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.color = 'var(--color-primary)'
                        }}
                        aria-label={expandedDescription ? t('common.collapse') : t('common.expand')}
                      >
                        {expandedDescription ? t('common.showLess') : t('common.showMore')}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2 border-t" style={{ borderColor: 'var(--color-border)' }}>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold" style={{ color: 'var(--color-muted)' }}>{t('startProject.currentStatus') || 'الحالة الحالية'}:</span>
                {currentStatusInfo && (
                  <span className="px-2 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: 'var(--color-primary-dark)', color: 'white' }}>
                    {currentStatusInfo.label}
                  </span>
                )}
              </div>
              <span style={{ color: 'var(--color-muted)' }} aria-hidden="true">→</span>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold" style={{ color: 'var(--color-muted)' }}>{t('startProject.futureStatus') || 'بعد البدء'}:</span>
                {futureStatusInfo && (
                  <span className="px-2 py-1 rounded-full text-xs font-semibold border" style={{ backgroundColor: 'var(--color-success)', color: 'white', borderColor: 'var(--color-border)' }}>
                    {futureStatusInfo.label}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* 2) Requirements Checklist */}
          <div className="card border rounded-lg p-4" style={{ borderColor: 'var(--color-border)' }}>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>{t('startProject.requirements')}</h4>
              <span 
                className="px-2 py-1 rounded-full text-xs font-semibold"
                style={{
                  backgroundColor: completedCount === totalCount ? 'var(--color-primary-dark)' : 'var(--color-warning)',
                  color: 'white'
                }}
              >
                {completedCount} / {totalCount}
              </span>
            </div>

            {!canStart && (
              <div className="mb-3 p-2.5 rounded-lg border" style={{ backgroundColor: 'rgba(249, 115, 22, 0.1)', borderColor: 'var(--color-warning)' }}>
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: 'var(--color-warning)' }} aria-hidden="true" />
                  <p className="text-xs font-medium" style={{ color: 'var(--color-warning)' }}>
                    {t('startProject.cannotStartIncompleteRequirements') || 'لا يمكن البدء قبل إكمال جميع المتطلبات'}
                  </p>
                </div>
              </div>
            )}

            <ul className="space-y-2">
              {requirements.map((req) => (
                <li key={req.id} className="flex items-center gap-2 text-sm">
                  {req.met ? (
                    <CheckCircle className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--color-primary-dark)' }} aria-hidden="true" />
                  ) : (
                    <Circle className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--color-muted)' }} aria-hidden="true" />
                  )}
                  <span style={{ color: req.met ? 'var(--color-text)' : 'var(--color-muted)' }}>
                    {req.label}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* C) Footer */}
        <div className="px-4 sm:px-6 py-4 border-t flex-shrink-0" style={{
          borderTopColor: 'var(--color-border)',
          backgroundColor: 'var(--color-surface-2)',
          borderRadius:'28px'


         }}>
          <p className="text-xs mb-3 text-center" style={{ color: 'var(--color-muted)' }}>
            {t('startProject.canCancelBeforeConfirm') || 'يمكنك التراجع قبل التأكيد.'}
          </p>
          <div className={`flex flex-col flex-row gap-2 flex-col-left `}>
            
            <button
              type="button"
              onClick={onConfirm}
              className={`btn-primary px-4 py-2.5 text-sm font-semibold flex items-center justify-center gap-2 order-1 sm:order-1 ${
                !canStart || isLoading ? 'opacity-50 cursor-not-allowed' : ''
              }`}
              style={{ backgroundColor: 'var(--color-primary-dark)', color: 'var(--color-primary-soft)' }}
              disabled={isLoading || !canStart}
              ref={dir === 'rtl' ? lastFocusableRef : firstFocusableRef}
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>{t('startProject.processing')}</span>
                </>
              ) : (
                <>
                  <GraduationCap className="w-4 h-4" aria-hidden="true" />
                  <span>{t('startProject.startButton')}</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="btn-primary px-4 py-2.5 text-sm font-medium order-2 sm:order-2 "
              style={{
               
                backgroundColor: 'var(--color-warning)',borderColor: 'var(--color-border)'}}
              disabled={isLoading}
              ref={dir === 'rtl' ? firstFocusableRef : lastFocusableRef}
            >
              {t('startProject.cancelButton')}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
