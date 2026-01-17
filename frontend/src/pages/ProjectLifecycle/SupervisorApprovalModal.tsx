import { useState, useMemo } from 'react'
import { useMutation, useQueryClient, useQuery } from 'react-query'
import toast from 'react-hot-toast'
import { graduationProjectsService } from '../../services/graduationProjectsService'
import { teamsService } from '../../services/teamsService'
import { projectProposalsService } from '../../services/projectProposalsService'
import { GraduationProjectDto, PROJECT_STATUSES } from '../../types/graduationProject'
import { ProjectProposalDto, PROPOSAL_STATUSES } from '../../types/projectProposal'
import { X, CheckCircle, XCircle, Users, FileText, GraduationCap } from 'lucide-react'
import { getStaffIdFromToken } from '../../utils/jwtUtils'
import { useTranslation } from '../../i18n/useTranslation'

interface SupervisorApprovalModalProps {
  project: GraduationProjectDto
  onClose: () => void
}

export default function SupervisorApprovalModal({ project, onClose }: SupervisorApprovalModalProps) {
  const messagesSystemCommand = 'messagesSystem.projects.graduationProjects.command.ApproveSupervision.'
  const messagesSystemQuery = 'messagesSystem.projects.graduationProjects.query.ApproveSupervision'

  const [action, setAction] = useState<'approve' | 'reject' | null>(null)
  const [reason, setReason] = useState('')
  const queryClient = useQueryClient()
  const { t, dir } = useTranslation()

  // Get supervisor staff ID from JWT token (more reliable than project.supervisors[0])
  const supervisorStaffId = useMemo(() => getStaffIdFromToken(), [])
  
  // Find supervisor in project.supervisors array that matches the current user's StaffId
  const supervisor = useMemo(() => {
    if (!supervisorStaffId || !project.supervisors) return null
    return project.supervisors.find(s => s.staffId === supervisorStaffId) || project.supervisors[0]
  }, [supervisorStaffId, project.supervisors])

  // Fetch team information
  const { data: team, isLoading: isLoadingTeam } = useQuery(
    ['team', project.teamId],
    () => teamsService.getById(project.teamId!),
    { enabled: !!project.teamId }
  )

  // Fetch proposal information
  const { data: proposal, isLoading: isLoadingProposal } = useQuery(
    ['proposal', project.projectProposalId],
    () => projectProposalsService.getById(project.projectProposalId!),
    { enabled: !!project.projectProposalId }
  )

  const statusInfo = PROJECT_STATUSES.find(s => s.value === project.status)
  const proposalStatusInfo = proposal ? PROPOSAL_STATUSES.find(s => s.value === proposal.status) : null

  const getStatusColor = (status: string): React.CSSProperties => {
    const statusMap: Record<string, React.CSSProperties> = {
      'Pending': { backgroundColor: 'var(--color-warning)', color: 'white' },
      'InProgress': { backgroundColor: 'var(--color-primary)', color: 'white' },
      'Completed': { backgroundColor: 'var(--color-success)', color: 'white' },
      'Cancelled': { backgroundColor: 'var(--color-danger)', color: 'white' },
      'Approved': { backgroundColor: 'var(--color-success)', color: 'white' },
      'Rejected': { backgroundColor: 'var(--color-danger)', color: 'white' },
      'Draft': { backgroundColor: 'var(--color-surface-2)', color: 'var(--color-muted)', border: '1px solid var(--color-border)' },
      'Submitted': { backgroundColor: 'var(--color-primary)', color: 'white' },
      'UnderReview': { backgroundColor: 'var(--color-warning)', color: 'white' },
      'Defended': { backgroundColor: 'var(--color-accent)', color: 'white' },
    }
    return statusMap[status] || { backgroundColor: 'var(--color-surface-2)', color: 'var(--color-muted)', border: '1px solid var(--color-border)' }
  }

  const approveMutation = useMutation(
    ({ projectId, supervisorStaffId }: { projectId: string; supervisorStaffId: string }) =>
      graduationProjectsService.approveSupervision(projectId, { projectId, supervisorStaffId }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('graduationProjects')
        queryClient.invalidateQueries('proposals')
        toast.success(t('supervisorApproval.approveSuccess'))
        onClose()
      },
      onError: (error: any) => {
        const errSystem = `${messagesSystemCommand}${error?.response?.data?.error?.code}`
        const translated = t(errSystem)
        const errorMessage =
        translated !== errSystem
          ? translated
          : error?.response?.data?.error?.message ||
            error?.response?.data?.message || t('supervisorApproval.approveError')
        // const errorMessage = error?.response?.data?.message || error?.response?.data?.title || t('supervisorApproval.approveError')
        toast.error(errorMessage)
      },
    }
  )

  const rejectMutation = useMutation(
    ({ projectId, supervisorStaffId, reason }: { projectId: string; supervisorStaffId: string; reason?: string }) =>
      graduationProjectsService.rejectSupervision(projectId, { projectId, supervisorStaffId, reason }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('graduationProjects')
        queryClient.invalidateQueries('proposals')
        toast.success(t('supervisorApproval.rejectSuccess'))
        onClose()
      },
      onError: (error: any) => {
        const errorMessage = error?.response?.data?.error?.message || error?.response?.data?.message || error?.response?.data?.title || t('supervisorApproval.rejectError')
        toast.error(errorMessage)
      },
    }
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!supervisor) {
      toast.error(t('supervisorApproval.noSupervisor'))
      return
    }

    if (!supervisorStaffId) {
      toast.error(t('supervisorApproval.supervisorNotFound'))
      return
    }

    if (action === 'approve') {
      await approveMutation.mutateAsync({
        projectId: project.id,
        supervisorStaffId: supervisorStaffId
      })
    } else if (action === 'reject') {
      await rejectMutation.mutateAsync({
        projectId: project.id,
        supervisorStaffId: supervisorStaffId,
        reason: reason || undefined
      })
    }
  }

  if (!supervisor) {
    return null
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2 sm:p-4 overflow-y-auto">
      <div className={`card rounded-2xl shadow-2xl w-full max-w-4xl transform transition-all border my-4 ${dir === 'rtl' ? 'text-right' : 'text-left'}`} style={{ borderColor: 'var(--color-border)' }}>
        <div className="px-4 sm:px-6 py-4 rounded-t-2xl relative overflow-hidden" style={{ backgroundColor: 'var(--color-primary)' }}>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          <div className={`flex justify-between items-center relative z-10 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
            <h3 className="text-lg sm:text-xl font-bold text-white drop-shadow-lg">{t('supervisorApproval.title')}</h3>
            <button 
              onClick={onClose} 
              className="text-white hover:bg-white/20 rounded-xl p-2 transition-all duration-200 hover:scale-110 backdrop-blur-sm border border-white/30"
              aria-label={t('common.close')}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 sm:space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto">
          {/* Project Information Section */}
          <div className="rounded-lg p-4 border" style={{ backgroundColor: 'var(--color-primary-soft)', borderColor: 'var(--color-primary)' }}>
            <div className={`flex items-center mb-3 ${dir === 'rtl' ? 'space-x-reverse space-x-2' : 'space-x-2'}`}>
              <GraduationCap className="w-5 h-5 flex-shrink-0" style={{ color: 'var(--color-primary)' }} />
              <h4 className="text-sm font-semibold" style={{ color: 'var(--color-primary-dark)' }}>{t('supervisorApproval.projectInfo')}</h4>
            </div>
            <p className="font-medium mb-1 break-words" style={{ color: 'var(--color-text)' }}>{project.title}</p>
            <p className="text-sm mb-2 break-words line-clamp-3" style={{ color: 'var(--color-muted)' }}>{project.description}</p>
            {statusInfo && (
              <span 
                className="inline-block px-2 py-1 rounded-full text-xs font-semibold"
                style={getStatusColor(statusInfo.value)}
              >
                {statusInfo.label}
              </span>
            )}
          </div>

          {/* Team Information Section */}
          {project.teamId && (
            <div className="rounded-lg p-4 border" style={{ backgroundColor: 'rgba(45, 212, 191, 0.1)', borderColor: 'var(--color-accent-2)' }}>
              <div className={`flex items-center mb-3 ${dir === 'rtl' ? 'space-x-reverse space-x-2' : 'space-x-2'}`}>
                <Users className="w-5 h-5 flex-shrink-0" style={{ color: 'var(--color-accent-2)' }} />
                <h4 className="text-sm font-semibold" style={{ color: 'var(--color-accent-2)' }}>{t('supervisorApproval.teamInfo')}</h4>
              </div>
              {isLoadingTeam ? (
                <div className="text-sm" style={{ color: 'var(--color-muted)' }}>{t('supervisorApproval.loading')}</div>
              ) : team ? (
                <div className="space-y-2">
                  {team.leaderName && (
                    <div className="flex flex-wrap items-center gap-1">
                      <span className="text-xs font-semibold" style={{ color: 'var(--color-muted)' }}>{t('supervisorApproval.leader')}: </span>
                      <span className="text-sm break-words" style={{ color: 'var(--color-text)' }}>{team.leaderName}</span>
                    </div>
                  )}
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="text-xs font-semibold" style={{ color: 'var(--color-muted)' }}>{t('supervisorApproval.members')}: </span>
                    <span className="text-sm" style={{ color: 'var(--color-text)' }}>{team.currentMemberCount} / {team.maxMembers}</span>
                  </div>
                  {team.members && team.members.length > 0 && (
                    <div className="mt-2">
                      <p className="text-xs font-semibold mb-1" style={{ color: 'var(--color-muted)' }}>{t('supervisorApproval.memberList')}:</p>
                      <ul className={`list-disc space-y-1 text-sm ${dir === 'rtl' ? 'list-inside' : 'list-inside'}`} style={{ color: 'var(--color-text)' }}>
                        {team.members.map((member) => (
                          <li key={member.id} className="break-words">
                            {member.studentName || member.studentNumber || (dir === 'rtl' ? 'عضو' : 'Member')} 
                            {member.role && ` (${member.role})`}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-sm" style={{ color: 'var(--color-muted)' }}>{t('supervisorApproval.noTeamInfo')}</div>
              )}
            </div>
          )}

          {/* Proposal Information Section */}
          {project.projectProposalId && (
            <div className="rounded-lg p-4 border" style={{ backgroundColor: 'rgba(167, 139, 250, 0.1)', borderColor: 'var(--color-accent)' }}>
              <div className={`flex items-center mb-3 ${dir === 'rtl' ? 'space-x-reverse space-x-2' : 'space-x-2'}`}>
                <FileText className="w-5 h-5 flex-shrink-0" style={{ color: 'var(--color-accent)' }} />
                <h4 className="text-sm font-semibold" style={{ color: 'var(--color-accent)' }}>{t('supervisorApproval.proposalInfo')}</h4>
              </div>
              {isLoadingProposal ? (
                <div className="text-sm" style={{ color: 'var(--color-muted)' }}>{t('supervisorApproval.loading')}</div>
              ) : proposal ? (
                <div className="space-y-2">
                  <p className="font-medium break-words" style={{ color: 'var(--color-text)' }}>{proposal.title}</p>
                  <p className="text-sm break-words line-clamp-3" style={{ color: 'var(--color-muted)' }}>{proposal.description}</p>
                  <div className={`flex items-center flex-wrap gap-2 mt-2 ${dir === 'rtl' ? 'space-x-reverse' : ''}`}>
                    <span 
                      className="px-2 py-1 rounded-full text-xs font-semibold"
                      style={{
                        backgroundColor: proposal.proposalType === 'General' ? 'rgba(167, 139, 250, 0.15)' : 'var(--color-primary-soft)',
                        color: proposal.proposalType === 'General' ? 'var(--color-accent)' : 'var(--color-primary-dark)'
                      }}
                    >
                      {proposal.proposalType === 'General' ? t('supervisorApproval.general') : t('supervisorApproval.teamSpecific')}
                    </span>
                    {proposalStatusInfo && (
                      <span 
                        className="px-2 py-1 rounded-full text-xs font-semibold"
                        style={getStatusColor(proposal.status)}
                      >
                        {proposalStatusInfo.label}
                      </span>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-sm" style={{ color: 'var(--color-muted)' }}>{t('supervisorApproval.noProposalInfo')}</div>
              )}
            </div>
          )}

          {/* Supervisor Information Section */}
          <div className="rounded-lg p-4 border" style={{ backgroundColor: 'var(--color-primary-soft)', borderColor: 'var(--color-primary)' }}>
            <p className="text-sm font-semibold mb-2" style={{ color: 'var(--color-primary-dark)' }}>{t('supervisorApproval.proposedSupervisor')}:</p>
            <p className="font-medium break-words" style={{ color: 'var(--color-text)' }}>{supervisor.staffName || (dir === 'rtl' ? 'غير محدد' : 'Not specified')}</p>
          </div>

          {/* Action Section */}
          <div className="rounded-lg p-4 border" style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
            <label className="block text-sm font-semibold mb-3" style={{ color: 'var(--color-text)' }}>
              {t('supervisorApproval.action')}
            </label>
            <div className={`flex flex-col sm:flex-row gap-3 ${dir === 'rtl' ? 'space-x-reverse' : ''}`}>
              <button
                type="button"
                onClick={() => setAction('approve')}
                className="flex-1 px-4 py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2"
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
                <CheckCircle className="w-5 h-5 flex-shrink-0" />
                <span>{t('supervisorApproval.approve')}</span>
              </button>
              <button
                type="button"
                onClick={() => setAction('reject')}
                className="flex-1 px-4 py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2"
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
                <XCircle className="w-5 h-5 flex-shrink-0" />
                <span>{t('supervisorApproval.reject')}</span>
              </button>
            </div>
          </div>

          {action === 'reject' && (
            <div>
              <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
                {t('supervisorApproval.rejectReason')}
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="input-field min-h-[100px] resize-none w-full"
                placeholder={t('supervisorApproval.rejectReasonPlaceholder')}
              />
            </div>
          )}

          <div className={`flex flex-col sm:flex-row justify-end gap-2 pt-4 border-t ${dir === 'rtl' ? 'space-x-reverse' : ''}`} style={{ borderColor: 'var(--color-border)' }}>
            <button 
              type="button" 
              onClick={onClose} 
              className="btn-secondary px-6 py-2 order-2 sm:order-1"
            >
              {t('common.cancel')}
            </button>
            <button
              type="submit"
              className="px-6 py-2 shadow-lg hover:shadow-xl transition-shadow order-1 sm:order-2"
              style={{
                backgroundColor: action === 'approve' ? 'var(--color-success)' : action === 'reject' ? 'var(--color-danger)' : 'var(--color-muted)',
                color: 'white',
                cursor: !action ? 'not-allowed' : 'pointer'
              }}
              onMouseEnter={(e) => {
                if (action) {
                  e.currentTarget.style.opacity = '0.9'
                }
              }}
              onMouseLeave={(e) => {
                if (action) {
                  e.currentTarget.style.opacity = '1'
                }
              }}
              disabled={!action || approveMutation.isLoading || rejectMutation.isLoading}
            >
              {approveMutation.isLoading || rejectMutation.isLoading
                ? t('supervisorApproval.processing')
                : action === 'approve'
                ? t('supervisorApproval.approve')
                : action === 'reject'
                ? t('supervisorApproval.reject')
                : t('supervisorApproval.chooseAction')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
