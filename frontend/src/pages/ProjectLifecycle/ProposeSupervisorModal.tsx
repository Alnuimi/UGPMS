import { useState, useMemo } from 'react'
import { useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { graduationProjectsService } from '../../services/graduationProjectsService'
import { GraduationProjectDto } from '../../types/graduationProject'
import { X, Search } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'

interface ProposeSupervisorModalProps {
  project: GraduationProjectDto
  staff: any[]
  onClose: () => void
}

export default function ProposeSupervisorModal({ project, staff, onClose }: ProposeSupervisorModalProps) {
  const [supervisorStaffId, setSupervisorStaffId] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [showAll, setShowAll] = useState(false)
  const queryClient = useQueryClient()
  const { t, dir } = useTranslation()
  const isRTL = dir === 'rtl'
  // Filter out already proposed supervisors
  const proposedSupervisorIds = project.supervisors?.map(s => s.staffId) || []
  const availableStaff = staff?.filter(s => !proposedSupervisorIds.includes(s.id)) || []

  // Filter staff by search query
  const filteredStaff = useMemo(() => {
    if (!searchQuery.trim()) {
      return availableStaff
    }
    const query = searchQuery.toLowerCase()
    return availableStaff.filter(s => 
      s.name?.toLowerCase().includes(query) ||
      s.departmentName?.toLowerCase().includes(query) ||
      s.academicRank?.toLowerCase().includes(query) ||
      s.staffNumber?.toLowerCase().includes(query)
    )
  }, [availableStaff, searchQuery])

  // Show first 5 or all based on showAll state
  const displayedStaff = useMemo(() => {
    if (showAll || filteredStaff.length <= 5) {
      return filteredStaff
    }
    return filteredStaff.slice(0, 5)
  }, [filteredStaff, showAll])

  const proposeMutation = useMutation(
    ({ projectId, supervisorStaffId }: { projectId: string; supervisorStaffId: string }) =>
      graduationProjectsService.proposeSupervisor(projectId, { projectId, supervisorStaffId }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('graduationProjects')
        queryClient.invalidateQueries(['teamProjects', project.teamId])
        queryClient.invalidateQueries('proposals')
        toast.success(t('projectLifecycle.step.proposeSupervisor.messages.proposeSupervisorSuccess'))
        onClose()
      },
      onError: (error: any) => {
        const errorMessage = error?.response?.data?.error?.message ||  error?.response?.data?.message || error?.response?.data?.title || t('projectLifecycle.step.proposeSupervisor.messages.proposeSupervisorError')
        toast.error(errorMessage)
      },
    }
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!supervisorStaffId) {
      toast.error(t('projectLifecycle.step.proposeSupervisor.messages.pleasChooseSupervisor'))
      return
    }

    await proposeMutation.mutateAsync({
      projectId: project.id,
      supervisorStaffId
    })
  }

  return (
    <div className="fixed inset-0 bg-slate-900/10 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
      <div className="card rounded-2xl shadow-2xl w-full max-w-md transform transition-all border" style={{ borderColor: 'var(--color-border)' }}>
        <div className="px-6 py-4 rounded-t-2xl relative overflow-hidden" >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent" style={{ backgroundColor: 'var(--color-surface-2)' }}></div>
          <div className="flex justify-between items-center relative z-10">
            <h3 className="text-xl font-bold"
            style={{color: 'var(--color-text)'}}
            >{t('projectLifecycle.step.proposeSupervisor.proposeSupervisor')}</h3>
            <button 
              onClick={onClose} 
              className="text-white hover:bg-white/20 rounded-xl p-2 transition-all duration-200 hover:scale-110 backdrop-blur-sm border border-white/30"
              style={{backgroundColor: 'var(--color-warning)'}}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="rounded-lg p-4 border" style={{ backgroundColor: 'var(--color-primary-soft)', borderColor: 'var(--color-surface-2)' }}>
            <p className="text-sm font-semibold mb-2" style={{ color: 'var(--color-primary-dark)' }}>{t('projectLifecycle.step.proposeSupervisor.titleProject')}</p>
            <p style={{ color: 'var(--color-text)' }}>{project.title}</p>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              {t('projectLifecycle.step.proposeSupervisor.titleSupervisor')}
            </label>
            {availableStaff.length === 0 ? (
              <div className="rounded-lg p-4 text-center border" style={{ backgroundColor: 'rgba(249, 115, 22, 0.1)', borderColor: 'var(--color-warning)' }}>
                <p className="text-sm" style={{ color: 'var(--color-warning)' }}>
                  {t('projectLifecycle.step.proposeSupervisor.allSupervisorsIsnotAvailable')}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {/* Search input */}
                <div className="relative">
                  <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5" style={{ color: 'var(--color-muted)' }} />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value)
                      setShowAll(false)
                    }}
                    placeholder={t('projectLifecycle.step.proposeSupervisor.searchPlaceholder')}
                    className="input-field pr-10"
                  />
                </div>

                {/* Staff list */}
                {filteredStaff.length === 0 ? (
                  <div className="rounded-lg p-4 text-center border" style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
                    <p className="text-sm" style={{ color: 'var(--color-muted)' }}>{t('projectLifecycle.step.proposeSupervisor.notFound')}</p>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto border rounded-lg p-2" style={{ borderColor: 'var(--color-border)' }}>
                    {displayedStaff.map((s) => (
                      <label
                        key={s.id}
                        className="flex items-center p-3 rounded-lg cursor-pointer transition-all"
                        style={{
                          backgroundColor: supervisorStaffId === s.id ? 'var(--color-primary-soft)' : 'var(--color-surface)',
                          border: `2px solid ${supervisorStaffId === s.id ? 'var(--color-primary)' : 'transparent'}`
                        }}
                        onMouseEnter={(e) => {
                          if (supervisorStaffId !== s.id) {
                            e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (supervisorStaffId !== s.id) {
                            e.currentTarget.style.backgroundColor = 'var(--color-surface)'
                          }
                        }}
                      >
                        <input
                          type="radio"
                          name="supervisor"
                          value={s.id}
                          checked={supervisorStaffId === s.id}
                          onChange={(e) => setSupervisorStaffId(e.target.value)}
                          className="ml-3 w-4 h-4"
                          style={{ accentColor: 'var(--color-primary)' }}
                        />
                        <div className="flex-1">
                          <p className="font-semibold" style={{ color: 'var(--color-text)' }}>{s.name}</p>
                          <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
                            {s.departmentName || 'غير محدد'} - {s.academicRank || 'غير محدد'}
                            {s.staffNumber && ` (${s.staffNumber})`}
                          </p>
                        </div>
                      </label>
                    ))}
                    
                    {/* Show more button */}
                    {!showAll && filteredStaff.length > 5 && (
                      <button
                        type="button"
                        onClick={() => setShowAll(true)}
                        className="w-full py-2 text-sm font-semibold border-t pt-2"
                        style={{ color: 'var(--color-primary)', borderColor: 'var(--color-border)' }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.color = 'var(--color-primary-dark)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.color = 'var(--color-primary)'
                        }}
                      >
                        {t('projectLifecycle.step.proposeSupervisor.showMore')} ({filteredStaff.length - 5} {t('projectLifecycle.step.proposeSupervisor.additionalSupervisor')})
                      </button>
                    )}
                    
                    {showAll && filteredStaff.length > 5 && (
                      <button
                        type="button"
                        onClick={() => setShowAll(false)}
                        className="w-full py-2 text-sm font-semibold border-t pt-2"
                        style={{ 
                          color: 'var(--color-muted)',
                          borderColor: 'var(--color-border)'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.color = 'var(--color-text)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.color = 'var(--color-muted)'
                        }}
                      >
                        {t('projectLifecycle.step.proposeSupervisor.hide')}
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {project.supervisors && project.supervisors.length > 0 && (
            <div className="rounded-lg p-4 border" style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
              <p className="text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>{t('projectLifecycle.step.proposeSupervisor.alreadyProposed')}</p>
              <div className="space-y-2">
                {project.supervisors.map((supervisor) => (
                  <div key={supervisor.id} className="flex items-center justify-between text-sm">
                    <span style={{ color: 'var(--color-text)' }}>{supervisor.staffName || 'غير محدد'}</span>
                    <span 
                      className="px-2 py-1 rounded-full text-xs font-semibold"
                      style={{
                        backgroundColor: 'rgba(249, 115, 22, 0.15)',
                        color: 'var(--color-warning)'
                      }}
                    >
                      {t('projectLifecycle.step.proposeSupervisor.status.pendingApproval')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
            <button 
              type="button" 
              onClick={onClose} 
              className={`px-6 py-2 rounded-lg font-medium ${isRTL ? 'order-2' : 'order-1'}`}
              style={{ backgroundColor: 'var(--color-warning)', color: 'var(--color-text)', border: '1px solid var(--color-border)', minWidth: '110px' }}
            >
              {t('common.cancel')}
            </button>
            <button
              type="submit"
              className={`btn-primary px-6 shadow-lg hover:shadow-xl transition-shadow ${isRTL ? 'order-1' : 'order-2'}`}
              style={{ minWidth: '110px', backgroundColor: 'var(--color-primary-dark)' }}
              disabled={proposeMutation.isLoading}
            >
              {proposeMutation.isLoading ? 
              t('projectLifecycle.step.proposeSupervisor.propsaling') : t('projectLifecycle.step.proposeSupervisor.proposaled')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
