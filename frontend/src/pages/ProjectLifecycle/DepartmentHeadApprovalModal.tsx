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

interface DepartmentHeadApprovalModalProps {
  proposal: ProjectProposalDto
  onClose: () => void
}

export default function DepartmentHeadApprovalModal({ proposal, onClose }: DepartmentHeadApprovalModalProps) {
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
        toast.success('تمت الموافقة المبدئية على الفكرة. في انتظار موافقة المشرف')
        onClose()
      },
      onError: (error: any) => {
        const errorMessage = error?.response?.data?.message || error?.response?.data?.title || 'حدث خطأ أثناء الموافقة'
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
        toast.success('تم رفض الفكرة')
        onClose()
      },
      onError: (error: any) => {
        const errorMessage = error?.response?.data?.message || error?.response?.data?.title || 'حدث خطأ أثناء الرفض'
        toast.error(errorMessage)
      },
    }
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!departmentHeadId) {
      toast.error('لم يتم العثور على معرف رئيس القسم. يرجى تسجيل الدخول مرة أخرى')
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
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="card rounded-2xl shadow-2xl w-full max-w-2xl transform transition-all border" style={{ borderColor: 'var(--color-border)' }}>
        <div className="px-6 py-4 rounded-t-2xl relative overflow-hidden" style={{ backgroundColor: 'var(--color-primary)' }}>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          <div className="flex justify-between items-center relative z-10">
            <h3 className="text-xl font-bold text-white drop-shadow-lg">مراجعة وموافقة/رفض الفكرة</h3>
            <button 
              onClick={onClose} 
              className="text-white hover:bg-white/20 rounded-xl p-2 transition-all duration-200 hover:scale-110 backdrop-blur-sm border border-white/30"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Proposal Information */}
          <div className="rounded-lg p-4 border" style={{ backgroundColor: 'rgba(167, 139, 250, 0.1)', borderColor: 'var(--color-accent)' }}>
            <p className="text-sm font-semibold mb-2" style={{ color: 'var(--color-accent)' }}>الاقتراح:</p>
            <p className="font-medium" style={{ color: 'var(--color-text)' }}>{proposal.title}</p>
            <p className="text-sm mt-2 line-clamp-3" style={{ color: 'var(--color-muted)' }}>{proposal.description}</p>
          </div>

          {/* Team Information */}
          {teamLoading ? (
            <div className="flex items-center justify-center py-4">
              <Loader2 className="w-5 h-5 animate-spin" style={{ color: 'var(--color-muted)' }} />
              <span className="text-sm mr-2" style={{ color: 'var(--color-muted)' }}>جاري تحميل معلومات الفريق...</span>
            </div>
          ) : team ? (
            <div className="rounded-lg p-4 border" style={{ backgroundColor: 'var(--color-primary-soft)', borderColor: 'var(--color-primary)' }}>
              <div className="flex items-center space-x-2 space-x-reverse mb-3">
                <Users className="w-5 h-5" style={{ color: 'var(--color-primary)' }} />
                <p className="text-sm font-semibold" style={{ color: 'var(--color-primary-dark)' }}>معلومات الفريق:</p>
              </div>
              {team.leaderName && (
                <p className="text-sm mb-2" style={{ color: 'var(--color-text)' }}>
                  <span className="font-semibold">القائد:</span> {team.leaderName}
                </p>
              )}
              {team.members && team.members.length > 0 && (
                <div className="mt-2">
                  <p className="text-sm font-semibold mb-1" style={{ color: 'var(--color-text)' }}>الأعضاء ({team.members.length}):</p>
                  <ul className="list-disc list-inside text-sm space-y-1" style={{ color: 'var(--color-muted)' }}>
                    {team.members.map((member) => (
                      <li key={member.id}>
                        {member.studentName || 'غير محدد'} {member.studentNumber && `(${member.studentNumber})`}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : null}

          {/* Supervisor Information */}
          {project && project.supervisors && project.supervisors.length > 0 ? (
            <div className="rounded-lg p-4 border" style={{ backgroundColor: 'rgba(249, 115, 22, 0.1)', borderColor: 'var(--color-warning)' }}>
              <div className="flex items-center space-x-2 space-x-reverse mb-3">
                <UserCheck className="w-5 h-5" style={{ color: 'var(--color-warning)' }} />
                <p className="text-sm font-semibold" style={{ color: 'var(--color-warning)' }}>المشرف المقترح:</p>
              </div>
              {project.supervisors.map((supervisor) => (
                <div key={supervisor.id} className="text-sm" style={{ color: 'var(--color-text)' }}>
                  <p className="font-medium">{supervisor.staffName || 'غير محدد'}</p>
                  <p className="text-xs mt-1" style={{ color: 'var(--color-muted)' }}>
                    تم الاقتراح في {new Date(supervisor.assignedDate).toLocaleDateString('ar-SA')}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-lg p-4 border" style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 space-x-reverse">
                  <UserCheck className="w-5 h-5" style={{ color: 'var(--color-muted)' }} />
                  <p className="text-sm" style={{ color: 'var(--color-muted)' }}>لا يوجد مشرف مقترح حالياً</p>
                </div>
                {project && (
                  <button
                    onClick={() => setShowProposeSupervisorModal(true)}
                    className="btn-primary text-sm px-4 py-2 flex items-center space-x-2 space-x-reverse"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>اقتراح مشرف</span>
                  </button>
                )}
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              الإجراء
            </label>
            <div className="flex space-x-4 space-x-reverse">
              <button
                type="button"
                onClick={() => setAction('approve')}
                className="flex-1 px-4 py-3 rounded-lg font-medium transition-all flex items-center justify-center space-x-2 space-x-reverse"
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
                <CheckCircle className="w-5 h-5" />
                <span>موافقة</span>
              </button>
              <button
                type="button"
                onClick={() => setAction('reject')}
                className="flex-1 px-4 py-3 rounded-lg font-medium transition-all flex items-center justify-center space-x-2 space-x-reverse"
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
                <XCircle className="w-5 h-5" />
                <span>رفض</span>
              </button>
            </div>
          </div>

          {action === 'reject' && (
            <div>
              <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
                سبب الرفض (اختياري)
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="input-field focus:ring-red-500 focus:border-red-500 min-h-[100px] resize-none"
                placeholder="أدخل سبب الرفض..."
              />
            </div>
          )}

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
              className="px-6 py-2.5 rounded-lg font-medium shadow-lg hover:shadow-xl transition-shadow"
              style={{
                backgroundColor: action === 'approve' ? 'var(--color-success)' : action === 'reject' ? 'var(--color-danger)' : 'var(--color-muted)',
                color: 'white',
                cursor: !action ? 'not-allowed' : 'pointer',
                opacity: !action || approveMutation.isLoading || rejectMutation.isLoading ? 0.5 : 1
              }}
              disabled={!action || approveMutation.isLoading || rejectMutation.isLoading}
            >
              {approveMutation.isLoading || rejectMutation.isLoading
                ? 'جاري المعالجة...'
                : action === 'approve'
                ? 'موافقة'
                : action === 'reject'
                ? 'رفض'
                : 'اختر إجراء'}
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
