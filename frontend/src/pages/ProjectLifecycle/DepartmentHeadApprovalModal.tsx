import { useState, useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { projectProposalsService } from '../../services/projectProposalsService'
import { teamsService } from '../../services/teamsService'
import { graduationProjectsService } from '../../services/graduationProjectsService'
import { universityStaffService } from '../../services/universityStaffService'
import { studentsService } from '../../services/studentsService'
import { ProjectProposalDto } from '../../types/projectProposal'

import { getStaffIdFromToken } from '../../utils/jwtUtils'
import { X, CheckCircle, XCircle, Users, UserCheck, Loader2, UserPlus } from 'lucide-react'
import DepartmentHeadProposeSupervisorModal from './DepartmentHeadProposeSupervisorModal'
import { useTranslation } from '../../i18n/useTranslation'

interface DepartmentHeadApprovalModalProps {
  proposal: ProjectProposalDto
  onClose: () => void
}

export default function DepartmentHeadApprovalModal({ proposal, onClose }: DepartmentHeadApprovalModalProps) {
  const { t } = useTranslation()
  const [action, setAction] = useState<'approve' | 'reject' | null>(null)
  const [reason, setReason] = useState('')
  const [showProposeSupervisorModal, setShowProposeSupervisorModal] = useState(false)
  const queryClient = useQueryClient()

  // استخراج StaffId تلقائياً من JWT Token
  const departmentHeadId = useMemo(() => getStaffIdFromToken(), [])
   const { data: staffDept, isLoading: staffDeptLoading } = useQuery(
        'staffDept', () =>
        universityStaffService.getById(departmentHeadId!)
    )
  // جلب معلومات الفريق
  const { data: team, isLoading: teamLoading } = useQuery(
    ['team', proposal.assignedTeamId],
    () => teamsService.getById(proposal.assignedTeamId!),
    { enabled: !!proposal.assignedTeamId }
  )

  // جلب معلومات المشروع
  const { data: projects, isLoading: projectsLoading } = useQuery(
    
        ['myProjects', staffDept],
        () => graduationProjectsService
   
            .getProjectsByDepartment(staffDept!.departmentId)
    )
  // const { data: projects } = useQuery('graduationProjects', graduationProjectsService.getAll)
  const project = useMemo(() => {
    if (!projects || !proposal) return null
    // البحث عن المشروع باستخدام title و description من proposal
    return projects.find(p => 
      p.title === proposal.title && 
      p.description === proposal.description
    ) || null
  }, [projects, proposal])

  // جلب معلومات القائد للحصول على departmentId
  const { data: leaderStudent } = useQuery(
    ['student', team?.leaderId],
    () => studentsService.getById(team!.leaderId!),
    { enabled: !!team?.leaderId }
  )

  // departmentId للفريق (من القائد)
  const teamDepartmentId = leaderStudent?.departmentId

  const approveMutation = useMutation(
    ({ proposalId }: { proposalId: string }) =>
      projectProposalsService.approve(proposalId, { proposalId }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('proposals')
        queryClient.invalidateQueries('graduationProjects')
        queryClient.invalidateQueries('submittedProposalsForDepartmentHead')
        toast.success(t('projectLifecycle.step.departmentHeadApproval.approvalSuccess'))
        onClose()
      },
      onError: (error: any) => {
        const errorMessage = error?.response?.data?.error?.message ||  error?.response?.data?.message || error?.response?.data?.title || t('projectLifecycle.step.departmentHeadApproval.approvalError')
        toast.error(errorMessage)
      },
    }
  )

  const rejectMutation = useMutation(
    ({ proposalId, reason }: { proposalId: string; reason?: string }) =>
      projectProposalsService.reject(proposalId, { proposalId, reason }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('proposals')
        queryClient.invalidateQueries('submittedProposalsForDepartmentHead')
        toast.success(t('projectLifecycle.step.departmentHeadApproval.rejectionSuccess'))
        onClose()
      },
      onError: (error: any) => {
        const errorMessage = error?.response?.data?.error?.message ||  error?.response?.data?.message || error?.response?.data?.title || t('projectLifecycle.step.departmentHeadApproval.rejectionError')
        toast.error(errorMessage)
      },
    }
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!departmentHeadId) {
      toast.error(t('projectLifecycle.step.departmentHeadApproval.departmentHeadIdNotFound'))
      return
    }

    if (action === 'approve') {
      await approveMutation.mutateAsync({
        proposalId: proposal.id
      })
    } else if (action === 'reject') {
      await rejectMutation.mutateAsync({
        proposalId: proposal.id,
        reason: reason || undefined
      })
    }
  }

  return (
    <div className="fixed inset-0 bg-slate-900/10 backdrop-blur-sm flex items-center justify-center z-50 p-2 sm:p-4 animate-in fade-in duration-300 overflow-y-auto">
      <div className="card rounded-xl sm:rounded-2xl shadow-2xl w-full max-w-3xl transform transition-all border my-2 sm:my-8 max-h-[95vh] flex flex-col" style={{ borderColor: 'var(--color-border)' }}>
        <div className="px-3 sm:px-6 py-3 sm:py-4 rounded-t-xl sm:rounded-t-2xl relative overflow-hidden flex-shrink-0"
        style={{ backgroundColor: 'var(--color-surface-2)'}}>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          <div className="flex justify-between items-center relative z-10 gap-2">
            <h3 className="text-base sm:text-lg md:text-xl font-bold drop-shadow-lg truncate flex-1">{t('projectLifecycle.step.departmentHeadApproval.modalTitle')}</h3>
            <button 
              onClick={onClose} 
              className="text-white hover:bg-white/20 rounded-lg sm:rounded-xl p-1.5 sm:p-2 transition-all duration-200 hover:scale-110 backdrop-blur-sm border border-white/30 flex-shrink-0"
              style={{
                                backgroundColor: 'var(--color-warning)',
                                borderColor: 'rgba(255, 255, 255, 0.3)'
                            }}
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-3 sm:p-4 md:p-6 space-y-3 sm:space-y-4 md:space-y-6 overflow-y-auto flex-1 min-h-0">
          {/* Proposal Information */}
          <div className="rounded-lg p-3 sm:p-4 border" style={{ backgroundColor: 'rgba(167, 139, 250, 0.1)', borderColor: 'var(--color-accent)' }}>
            <p className="text-xs sm:text-sm font-semibold mb-1 sm:mb-2" style={{ color: 'var(--color-accent)' }}>{t('projectLifecycle.step.departmentHeadApproval.proposal')}</p>
            <p className="text-sm sm:text-base font-medium break-words" style={{ color: 'var(--color-text)' }}>{proposal.title}</p>
            <p className="text-xs sm:text-sm mt-1 sm:mt-2 line-clamp-3 break-words" style={{ color: 'var(--color-muted)' }}>{proposal.description}</p>
          </div>

          {/* Team Information */}
          {teamLoading ? (
            <div className="flex items-center justify-center py-3 sm:py-4">
              <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" style={{ color: 'var(--color-muted)' }} />
              <span className="text-xs sm:text-sm mr-1 sm:mr-2" style={{ color: 'var(--color-muted)' }}>{t('projectLifecycle.step.departmentHeadApproval.loadingTeam')}</span>
            </div>
          ) : team ? (
            <div className="rounded-lg p-3 sm:p-4 border" style={{ backgroundColor: 'var(--color-primary-soft)', borderColor: 'var(--color-primary)' }}>
              <div className="flex items-center space-x-1 sm:space-x-2 space-x-reverse mb-2 sm:mb-3">
                <Users className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" style={{ color: 'var(--color-primary)' }} />
                <p className="text-xs sm:text-sm font-semibold" style={{ color: 'var(--color-primary-dark)' }}>{t('projectLifecycle.step.departmentHeadApproval.teamInfo')}</p>
              </div>
              {team.leaderName && (
                <p className="text-xs sm:text-sm mb-1 sm:mb-2 break-words" style={{ color: 'var(--color-text)' }}>
                  <span className="font-semibold">{t('projectLifecycle.step.departmentHeadApproval.leader')}:</span> {team.leaderName}
                </p>
              )}
              {team.members && team.members.length > 0 && (
                <div className="mt-1 sm:mt-2">
                  <p className="text-xs sm:text-sm font-semibold mb-1" style={{ color: 'var(--color-text)' }}>{t('projectLifecycle.step.departmentHeadApproval.members', { count: team.members.length })}:</p>
                  <ul className="list-disc list-inside text-xs sm:text-sm space-y-0.5 sm:space-y-1" style={{ color: 'var(--color-muted)' }}>
                    {team.members.map((member) => (
                      <li key={member.id} className="break-words">
                        {member.studentName || t('common.notSpecified')} {member.studentNumber && `(${member.studentNumber})`}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : null}

          {/* Supervisor Information */}
          {project && project.supervisors && project.supervisors.length > 0 ? (
            <div className="rounded-lg p-3 sm:p-4 border" style={{ backgroundColor: 'rgba(249, 115, 22, 0.1)', borderColor: 'var(--color-warning)' }}>
              <div className="flex items-center space-x-1 sm:space-x-2 space-x-reverse mb-2 sm:mb-3">
                <UserCheck className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" style={{ color: 'var(--color-warning)' }} />
                <p className="text-xs sm:text-sm font-semibold" style={{ color: 'var(--color-warning)' }}>{t('projectLifecycle.step.departmentHeadApproval.proposedSupervisor')}</p>
              </div>
              {project.supervisors.map((supervisor) => (
                <div key={supervisor.id} className="text-xs sm:text-sm" style={{ color: 'var(--color-text)' }}>
                  <p className="font-medium break-words">{supervisor.staffName || t('common.notSpecified')}</p>
                  <p className="text-xs mt-1" style={{ color: 'var(--color-muted)' }}>
                    {t('projectLifecycle.step.departmentHeadApproval.proposedOn')} {new Date(supervisor.assignedDate).toLocaleDateString('ar-SA')}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-lg p-3 sm:p-4 border" style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-0">
                <div className="flex items-center space-x-1 sm:space-x-2 space-x-reverse">
                  <UserCheck className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" style={{ color: 'var(--color-muted)' }} />
                  <p className="text-xs sm:text-sm break-words" style={{ color: 'var(--color-muted)' }}>{t('projectLifecycle.step.departmentHeadApproval.noSupervisor')}</p>
                </div>
                {project && (
                  <button
                    onClick={() => setShowProposeSupervisorModal(true)}
                    className="btn-primary text-xs sm:text-sm px-3 sm:px-4 py-1.5 sm:py-2 flex items-center space-x-1 sm:space-x-2 space-x-reverse w-full sm:w-auto"
                  >
                    <UserPlus className="w-3 h-3 sm:w-4 sm:h-4" />
                    <span>{t('projectLifecycle.step.departmentHeadApproval.proposeSupervisor')}</span>
                  </button>
                )}
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs sm:text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              {t('projectLifecycle.step.departmentHeadApproval.action')}
            </label>
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 sm:space-x-4 sm:space-x-reverse">
              <button
                type="button"
                onClick={() => setAction('approve')}
                className="flex-1 px-3 sm:px-4 py-2 sm:py-3 rounded-lg font-medium transition-all flex items-center justify-center space-x-1 sm:space-x-2 space-x-reverse text-sm sm:text-base"
                style={{
                  backgroundColor: action === 'approve' ? 'var(--color-success)' : 'var(--color-surface)',
                  color: action === 'approve' ? 'white' : 'var(--color-text)',
                  border: `2px solid ${action === 'approve' ? 'var(--color-success)' : 'var(--color-border)'}`,
                  boxShadow: action === 'approve' ? 'var(--shadow-lg)' : 'none'
                }}
                onMouseEnter={(e) => {
                  if (action !== 'approve') {
                    e.currentTarget.style.borderColor = 'var(--color-success)'
                    e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (action !== 'approve') {
                    e.currentTarget.style.borderColor = 'var(--color-border)'
                    e.currentTarget.style.backgroundColor = 'var(--color-surface)'
                  }
                }}
              >
                <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5" />
                <span>{t('projectLifecycle.step.departmentHeadApproval.approve')}</span>
              </button>
              <button
                type="button"
                onClick={() => setAction('reject')}
                className="flex-1 px-3 sm:px-4 py-2 sm:py-3 rounded-lg font-medium transition-all flex items-center justify-center space-x-1 sm:space-x-2 space-x-reverse text-sm sm:text-base"
                style={{
                  backgroundColor: action === 'reject' ? 'var(--color-danger)' : 'var(--color-surface)',
                  color: action === 'reject' ? 'white' : 'var(--color-text)',
                  border: `2px solid ${action === 'reject' ? 'var(--color-danger)' : 'var(--color-border)'}`,
                  boxShadow: action === 'reject' ? 'var(--shadow-lg)' : 'none'
                }}
                onMouseEnter={(e) => {
                  if (action !== 'reject') {
                    e.currentTarget.style.borderColor = 'var(--color-danger)'
                    e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (action !== 'reject') {
                    e.currentTarget.style.borderColor = 'var(--color-border)'
                    e.currentTarget.style.backgroundColor = 'var(--color-surface)'
                  }
                }}
              >
                <XCircle className="w-4 h-4 sm:w-5 sm:h-5" />
                <span>{t('projectLifecycle.step.departmentHeadApproval.reject')}</span>
              </button>
            </div>
          </div>

          {action === 'reject' && (
            <div>
              <label className="block text-xs sm:text-sm font-semibold mb-1 sm:mb-2" style={{ color: 'var(--color-text)' }}>
                {t('projectLifecycle.step.departmentHeadApproval.rejectionReason')}
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="input-field focus:ring-red-500 focus:border-red-500 min-h-[80px] sm:min-h-[100px] resize-none text-sm sm:text-base"
                placeholder={t('projectLifecycle.step.departmentHeadApproval.rejectionReasonPlaceholder')}
              />
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-0 sm:space-x-2 sm:space-x-reverse pt-3 sm:pt-4 border-t flex-shrink-0" style={{ borderColor: 'var(--color-border)' }}>
            <button 
              type="button" 
              onClick={onClose} 
              className="btn-secondary px-4 sm:px-6 py-2 sm:py-2.5 text-sm sm:text-base w-full sm:w-auto"
            >
              {t('common.cancel')}
            </button>
            <button
              type="submit"
              className="px-4 sm:px-6 py-2 sm:py-2.5 rounded-lg font-medium shadow-lg hover:shadow-xl transition-shadow text-sm sm:text-base w-full sm:w-auto"
              style={{
                backgroundColor: action === 'approve' ? 'var(--color-success)' : action === 'reject' ? 'var(--color-danger)' : 'var(--color-muted)',
                color: 'white',
                cursor: !action ? 'not-allowed' : 'pointer',
                opacity: !action || approveMutation.isLoading || rejectMutation.isLoading ? 0.5 : 1
              }}
              disabled={!action || approveMutation.isLoading || rejectMutation.isLoading}
            >
              {approveMutation.isLoading || rejectMutation.isLoading
                ? t('projectLifecycle.step.departmentHeadApproval.processing')
                : action === 'approve'
                ? t('projectLifecycle.step.departmentHeadApproval.approve')
                : action === 'reject'
                ? t('projectLifecycle.step.departmentHeadApproval.reject')
                : t('projectLifecycle.step.departmentHeadApproval.chooseAction')}
            </button>
          </div>
        </form>
      </div>

      {/* Propose Supervisor Modal */}
      {showProposeSupervisorModal && project && (
        <DepartmentHeadProposeSupervisorModal
          project={project}
          teamDepartmentId={teamDepartmentId}
          onClose={() => setShowProposeSupervisorModal(false)}
        />
      )}
    </div>
  )
}
