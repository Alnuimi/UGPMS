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

interface SupervisorApprovalModalProps {
  project: GraduationProjectDto
  onClose: () => void
}

export default function SupervisorApprovalModal({ project, onClose }: SupervisorApprovalModalProps) {
  const [action, setAction] = useState<'approve' | 'reject' | null>(null)
  const [reason, setReason] = useState('')
  const queryClient = useQueryClient()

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

  const approveMutation = useMutation(
    ({ projectId, supervisorStaffId }: { projectId: string; supervisorStaffId: string }) =>
      graduationProjectsService.approveSupervision(projectId, { projectId, supervisorStaffId }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('graduationProjects')
        queryClient.invalidateQueries('proposals')
        toast.success('تمت الموافقة على الإشراف بنجاح')
        onClose()
      },
      onError: (error: any) => {
        const errorMessage = error?.response?.data?.message || error?.response?.data?.title || 'حدث خطأ أثناء الموافقة'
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
        toast.success('تم رفض الإشراف')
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

    if (!supervisor) {
      toast.error('لا يوجد مشرف مقترح')
      return
    }

    if (!supervisorStaffId) {
      toast.error('لم يتم العثور على معرف المشرف')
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
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl transform transition-all border border-gray-100">
        <div className="bg-gradient-to-r from-teal-600 via-cyan-600 to-teal-600 px-6 py-4 rounded-t-2xl relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          <div className="flex justify-between items-center relative z-10">
            <h3 className="text-xl font-bold text-white drop-shadow-lg">مراجعة وموافقة/رفض الإشراف</h3>
            <button 
              onClick={onClose} 
              className="text-white hover:bg-white/20 rounded-xl p-2 transition-all duration-200 hover:scale-110 backdrop-blur-sm border border-white/30"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Project Information Section */}
          <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
            <div className="flex items-center space-x-2 space-x-reverse mb-3">
              <GraduationCap className="w-5 h-5 text-indigo-600" />
              <h4 className="text-sm font-semibold text-indigo-700">معلومات المشروع</h4>
            </div>
            <p className="text-gray-700 font-medium mb-1">{project.title}</p>
            <p className="text-gray-600 text-sm mb-2">{project.description}</p>
            {statusInfo && (
              <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${
                statusInfo.value === 'Draft' ? 'bg-gray-100 text-gray-700' :
                statusInfo.value === 'Submitted' ? 'bg-blue-100 text-blue-700' :
                statusInfo.value === 'Approved' ? 'bg-green-100 text-green-700' :
                'bg-gray-100 text-gray-700'
              }`}>
                {statusInfo.label}
              </span>
            )}
          </div>

          {/* Team Information Section */}
          {project.teamId && (
            <div className="bg-teal-50 border border-teal-200 rounded-lg p-4">
              <div className="flex items-center space-x-2 space-x-reverse mb-3">
                <Users className="w-5 h-5 text-teal-600" />
                <h4 className="text-sm font-semibold text-teal-700">معلومات الفريق</h4>
              </div>
              {isLoadingTeam ? (
                <div className="text-sm text-gray-600">جاري التحميل...</div>
              ) : team ? (
                <div className="space-y-2">
                  {team.leaderName && (
                    <div>
                      <span className="text-xs font-semibold text-gray-600">القائد: </span>
                      <span className="text-sm text-gray-700">{team.leaderName}</span>
                    </div>
                  )}
                  <div>
                    <span className="text-xs font-semibold text-gray-600">الأعضاء: </span>
                    <span className="text-sm text-gray-700">{team.currentMemberCount} / {team.maxMembers}</span>
                  </div>
                  {team.members && team.members.length > 0 && (
                    <div className="mt-2">
                      <p className="text-xs font-semibold text-gray-600 mb-1">قائمة الأعضاء:</p>
                      <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                        {team.members.map((member) => (
                          <li key={member.id}>
                            {member.studentName || member.studentNumber || 'عضو'} 
                            {member.role && ` (${member.role})`}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-sm text-gray-600">لا توجد معلومات عن الفريق</div>
              )}
            </div>
          )}

          {/* Proposal Information Section */}
          {project.projectProposalId && (
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <div className="flex items-center space-x-2 space-x-reverse mb-3">
                <FileText className="w-5 h-5 text-purple-600" />
                <h4 className="text-sm font-semibold text-purple-700">معلومات الاقتراح</h4>
              </div>
              {isLoadingProposal ? (
                <div className="text-sm text-gray-600">جاري التحميل...</div>
              ) : proposal ? (
                <div className="space-y-2">
                  <p className="text-gray-700 font-medium">{proposal.title}</p>
                  <p className="text-gray-600 text-sm">{proposal.description}</p>
                  <div className="flex items-center space-x-2 space-x-reverse mt-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      proposal.proposalType === 'General'
                        ? 'bg-purple-100 text-purple-700'
                        : 'bg-indigo-100 text-indigo-700'
                    }`}>
                      {proposal.proposalType === 'General' ? 'عام' : 'خاص بالفريق'}
                    </span>
                    {proposalStatusInfo && (
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        proposal.status === 'DepartmentHeadApproved' ? 'bg-teal-100 text-teal-700' :
                        proposal.status === 'Approved' ? 'bg-green-100 text-green-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {proposalStatusInfo.label}
                      </span>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-sm text-gray-600">لا توجد معلومات عن الاقتراح</div>
              )}
            </div>
          )}

          {/* Supervisor Information Section */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm font-semibold text-blue-700 mb-2">المشرف المقترح:</p>
            <p className="text-gray-700 font-medium">{supervisor.staffName || 'غير محدد'}</p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              الإجراء
            </label>
            <div className="flex space-x-4 space-x-reverse">
              <button
                type="button"
                onClick={() => setAction('approve')}
                className={`flex-1 px-4 py-3 rounded-lg font-medium transition-all flex items-center justify-center space-x-2 space-x-reverse ${
                  action === 'approve'
                    ? 'bg-green-600 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <CheckCircle className="w-5 h-5" />
                <span>موافقة</span>
              </button>
              <button
                type="button"
                onClick={() => setAction('reject')}
                className={`flex-1 px-4 py-3 rounded-lg font-medium transition-all flex items-center justify-center space-x-2 space-x-reverse ${
                  action === 'reject'
                    ? 'bg-red-600 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <XCircle className="w-5 h-5" />
                <span>رفض</span>
              </button>
            </div>
          </div>

          {action === 'reject' && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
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

          <div className="flex justify-end space-x-2 space-x-reverse pt-4 border-t border-gray-200">
            <button 
              type="button" 
              onClick={onClose} 
              className="btn-secondary px-6"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className={`px-6 shadow-lg hover:shadow-xl transition-shadow ${
                action === 'approve'
                  ? 'bg-green-600 hover:bg-green-700 text-white'
                  : action === 'reject'
                  ? 'bg-red-600 hover:bg-red-700 text-white'
                  : 'bg-gray-400 text-white cursor-not-allowed'
              }`}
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
    </div>
  )
}
