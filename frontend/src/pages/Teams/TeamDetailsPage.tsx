import { useState, useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { useParams, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { teamsService } from '../../services/teamsService'
import { TeamDto, TeamMemberDto, TeamJoinRequestDto } from '../../types/team'
import { useAuth } from '../../auth/useAuth'
import { 
  Copy, CheckCircle, UserPlus, UserMinus, Crown, Trash2, LogOut, 
  Check, X, Users, Clock, FileText, Calendar, AlertCircle
} from 'lucide-react'
import InviteMemberModal from './InviteMemberModal'
import AssignLeaderModal from './AssignLeaderModal'
import ConfirmModal from '../../components/ConfirmModal'

export default function TeamDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [copied, setCopied] = useState(false)
  const [activeTab, setActiveTab] = useState<'members' | 'requests' | 'info'>('members')
  const [showInviteModal, setShowInviteModal] = useState(false)
  const [showAssignLeaderModal, setShowAssignLeaderModal] = useState(false)
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [selectedMember, setSelectedMember] = useState<TeamMemberDto | null>(null)
  const [selectedRequest, setSelectedRequest] = useState<TeamJoinRequestDto | null>(null)
  const queryClient = useQueryClient()

  const { data: team, isLoading, refetch } = useQuery(
    ['team', id],
    () => teamsService.getById(id!),
    { enabled: !!id }
  )

  const currentStudentId = user?.studentId
  
  // استخدام useMemo لضمان إعادة حساب القيم عند تغيير team
  const { isLeader, currentMember, canManage } = useMemo(() => {
    if (!team) {
      return { isLeader: false, currentMember: undefined, canManage: false }
    }
    
    const isLeaderValue = team.leaderId === currentStudentId
    const currentMemberValue = team.members?.find(m => m.studentId === currentStudentId)
    // يمكن إدارة الفريق إذا كان قائد أو لا يوجد قائد
    const canManageValue = isLeaderValue || !team.leaderId
    
    return {
      isLeader: isLeaderValue,
      currentMember: currentMemberValue,
      canManage: canManageValue
    }
  }, [team, currentStudentId])

  const copyJoinLink = () => {
    if (team?.joinLink) {
      const fullLink = `${window.location.origin}/teams/join/${team.joinLink}`
      navigator.clipboard.writeText(fullLink)
      setCopied(true)
      toast.success('تم نسخ رابط الانضمام')
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const approveRequestMutation = useMutation(
    (requestId: string) => teamsService.approveJoinRequest({
      teamId: team!.id,
      requestId,
      message: undefined
    }),
    {
      onSuccess: () => {
        toast.success('تم قبول طلب الانضمام')
        refetch()
        queryClient.invalidateQueries(['team', id])
        queryClient.invalidateQueries('myTeams')
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.message || 'حدث خطأ أثناء قبول الطلب')
      }
    }
  )

  const rejectRequestMutation = useMutation(
    ({ requestId, message }: { requestId: string; message?: string }) => 
      teamsService.rejectJoinRequest({
        teamId: team!.id,
        requestId,
        message
      }),
    {
      onSuccess: () => {
        toast.success('تم رفض طلب الانضمام')
        refetch()
        queryClient.invalidateQueries(['team', id])
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.message || 'حدث خطأ أثناء رفض الطلب')
      }
    }
  )

  const leaveTeamMutation = useMutation(
    () => teamsService.leaveTeam({
      teamId: team!.id,
      memberId: currentMember!.id
    }),
    {
      onSuccess: () => {
        toast.success('تم مغادرة الفريق')
        queryClient.invalidateQueries('myTeams')
        navigate('/teams')
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.message || 'حدث خطأ أثناء مغادرة الفريق')
      }
    }
  )

  const removeMemberMutation = useMutation(
    (memberId: string) => teamsService.leaveTeam({
      teamId: team!.id,
      memberId
    }),
    {
      onSuccess: () => {
        toast.success('تم إزالة العضو من الفريق')
        refetch()
        queryClient.invalidateQueries(['team', id])
        queryClient.invalidateQueries('myTeams')
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.message || 'حدث خطأ أثناء إزالة العضو')
      }
    }
  )

  const assignLeaderMutation = useMutation(
    (studentId: string) => teamsService.assignLeader({
      teamId: team!.id,
      studentId
    }),
    {
      onSuccess: () => {
        toast.success('تم تعيين القائد بنجاح')
        refetch()
        queryClient.invalidateQueries(['team', id])
        queryClient.invalidateQueries('myTeams')
        setShowAssignLeaderModal(false)
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.message || 'حدث خطأ أثناء تعيين القائد')
      }
    }
  )

  const handleApproveRequest = (request: TeamJoinRequestDto) => {
    approveRequestMutation.mutate(request.id)
  }

  const handleRejectRequest = (request: TeamJoinRequestDto) => {
    const message = prompt('رسالة الرفض (اختياري):')
    rejectRequestMutation.mutate({ requestId: request.id, message: message || undefined })
  }

  const handleRemoveMember = (member: TeamMemberDto) => {
    if (member.role === 'Leader') {
      toast.error('لا يمكن إزالة قائد الفريق. يجب نقل القيادة أولاً')
      return
    }
    if (confirm(`هل أنت متأكد من إزالة ${member.studentName} من الفريق؟`)) {
      removeMemberMutation.mutate(member.id)
    }
  }

  const handleLeaveTeam = () => {
    if (isLeader) {
      toast.error('لا يمكن للقائد مغادرة الفريق. يجب نقل القيادة أولاً')
      return
    }
    setShowLeaveConfirm(true)
  }

  const handleConfirmLeave = () => {
    leaveTeamMutation.mutate()
    setShowLeaveConfirm(false)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">جاري التحميل...</p>
        </div>
      </div>
    )
  }

  if (!team) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">الفريق غير موجود</h2>
          <button onClick={() => navigate('/teams')} className="btn-primary mt-4">
            العودة للفرق
          </button>
        </div>
      </div>
    )
  }

  const pendingRequests = team.joinRequests?.filter(r => r.status === 'Pending') || []

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">تفاصيل الفريق</h1>
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  <span>{team.currentMemberCount} / {team.maxMembers} عضو</span>
                </div>
                {team.leaderName && (
                  <div className="flex items-center gap-2">
                    <Crown className="w-4 h-4 text-yellow-500" />
                    <span>القائد: {team.leaderName}</span>
                  </div>
                )}
                {!team.leaderId && (
                  <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-semibold">
                    بدون قائد
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-3">
              {canManage && (
                <button
                  onClick={() => setShowInviteModal(true)}
                  className="btn-primary flex items-center gap-2"
                  disabled={team.currentMemberCount >= team.maxMembers}
                >
                  <UserPlus className="w-4 h-4" />
                  دعوة عضو
                </button>
              )}
              {!isLeader && currentMember && (
                <button
                  onClick={handleLeaveTeam}
                  className="btn-secondary flex items-center gap-2 text-red-600 hover:bg-red-50"
                >
                  <LogOut className="w-4 h-4" />
                  مغادرة الفريق
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-lg mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('members')}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'members'
                    ? 'border-indigo-500 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  الأعضاء ({team.members.length})
                </div>
              </button>
              {canManage && (
                <button
                  onClick={() => setActiveTab('requests')}
                  className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors relative ${
                    activeTab === 'requests'
                      ? 'border-indigo-500 text-indigo-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    طلبات الانضمام
                    {pendingRequests.length > 0 && (
                      <span className="bg-red-500 text-white text-xs rounded-full px-2 py-0.5">
                        {pendingRequests.length}
                      </span>
                    )}
                  </div>
                </button>
              )}
              <button
                onClick={() => setActiveTab('info')}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'info'
                    ? 'border-indigo-500 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  المعلومات
                </div>
              </button>
            </nav>
          </div>

          <div className="p-6">
            {/* Members Tab */}
            {activeTab === 'members' && (
              <div className="space-y-4">
                {team.members.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <Users className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <p>لا يوجد أعضاء في الفريق</p>
                    {canManage && (
                      <button
                        onClick={() => setShowInviteModal(true)}
                        className="btn-primary mt-4"
                      >
                        دعوة أول عضو
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {team.members.map((member) => (
                      <div
                        key={member.id}
                        className="bg-gray-50 rounded-lg p-4 border border-gray-200 hover:border-indigo-300 transition-colors"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="font-semibold text-gray-900">{member.studentName || 'غير محدد'}</h3>
                              {member.role === 'Leader' && (
                                <Crown className="w-4 h-4 text-yellow-500" />
                              )}
                            </div>
                            <p className="text-sm text-gray-600 mb-1">{member.studentNumber}</p>
                            <p className="text-xs text-gray-500">
                              انضم في: {new Date(member.joinedDate).toLocaleDateString('ar-SA')}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                              member.role === 'Leader'
                                ? 'bg-yellow-100 text-yellow-700'
                                : 'bg-gray-100 text-gray-700'
                            }`}>
                              {member.role === 'Leader' ? 'قائد' : 'عضو'}
                            </span>
                            {canManage && member.role !== 'Leader' && (
                              <button
                                onClick={() => handleRemoveMember(member)}
                                className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                                title="إزالة العضو"
                              >
                                <UserMinus className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                        {canManage && member.role !== 'Leader' && (
                          <button
                            onClick={() => {
                              setSelectedMember(member)
                              setShowAssignLeaderModal(true)
                            }}
                            className="mt-3 w-full text-sm btn-secondary flex items-center justify-center gap-2"
                          >
                            <Crown className="w-4 h-4" />
                            تعيين كقائد
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                {!team.leaderId && canManage && team.members.length > 0 && (
                  <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-center gap-2 text-yellow-800 mb-2">
                      <AlertCircle className="w-5 h-5" />
                      <span className="font-semibold">تحذير</span>
                    </div>
                    <p className="text-sm text-yellow-700">
                      الفريق لا يملك قائد. يجب تعيين قائد من الأعضاء الموجودين قبل المتابعة.
                    </p>
                    <button
                      onClick={() => setShowAssignLeaderModal(true)}
                      className="mt-3 btn-primary"
                    >
                      تعيين قائد
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Requests Tab */}
            {activeTab === 'requests' && (
              <div className="space-y-4">
                {pendingRequests.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <Clock className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <p>لا توجد طلبات انضمام قيد الانتظار</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {pendingRequests.map((request) => (
                      <div
                        key={request.id}
                        className="bg-yellow-50 border border-yellow-200 rounded-lg p-4"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-900 mb-1">
                              {request.studentName || 'غير محدد'}
                            </h3>
                            <p className="text-sm text-gray-600 mb-2">{request.studentNumber}</p>
                            <div className="flex items-center gap-4 text-xs text-gray-500">
                              <span>نوع الطلب: {request.requestType === 'Invitation' ? 'دعوة' : 'طلب انضمام'}</span>
                              <span>تاريخ الطلب: {new Date(request.requestedDate).toLocaleDateString('ar-SA')}</span>
                            </div>
                          </div>
                          {canManage && (
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleApproveRequest(request)}
                                disabled={approveRequestMutation.isLoading}
                                className="btn-primary flex items-center gap-2 px-4 py-2"
                              >
                                <Check className="w-4 h-4" />
                                قبول
                              </button>
                              <button
                                onClick={() => handleRejectRequest(request)}
                                disabled={rejectRequestMutation.isLoading}
                                className="btn-secondary flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50"
                              >
                                <X className="w-4 h-4" />
                                رفض
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Info Tab */}
            {activeTab === 'info' && (
              <div className="space-y-6">
                {/* Join Link */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    رابط الانضمام
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={`${window.location.origin}/teams/join/${team.joinLink}`}
                      readOnly
                      className="input-field bg-gray-50 font-mono flex-1"
                    />
                    <button
                      onClick={copyJoinLink}
                      className="btn-secondary flex items-center gap-2 px-4"
                    >
                      {copied ? (
                        <>
                          <CheckCircle className="w-4 h-4" />
                          <span>تم النسخ</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>نسخ</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    شارك هذا الرابط مع الطلاب الذين تريد دعوتهم للانضمام للفريق
                  </p>
                </div>

                {/* Team Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-center gap-2 text-blue-700 mb-2">
                      <Users className="w-5 h-5" />
                      <span className="font-semibold">الأعضاء</span>
                    </div>
                    <p className="text-2xl font-bold text-blue-900">
                      {team.currentMemberCount} / {team.maxMembers}
                    </p>
                  </div>
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-center gap-2 text-green-700 mb-2">
                      <Calendar className="w-5 h-5" />
                      <span className="font-semibold">تاريخ الإنشاء</span>
                    </div>
                    <p className="text-sm text-green-900">
                      {new Date(team.createdAt).toLocaleDateString('ar-SA', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                  {team.projectTitle && (
                    <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                      <div className="flex items-center gap-2 text-purple-700 mb-2">
                        <FileText className="w-5 h-5" />
                        <span className="font-semibold">المشروع</span>
                      </div>
                      <p className="text-sm text-purple-900">{team.projectTitle}</p>
                    </div>
                  )}
                </div>

                {/* Project Info */}
                {team.projectId && (
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <h3 className="font-semibold text-gray-900 mb-2">المشروع المرتبط</h3>
                    <p className="text-gray-700">{team.projectTitle || 'بدون عنوان'}</p>
                    <button
                      onClick={() => navigate(`/projects/${team.projectId}`)}
                      className="mt-2 text-sm text-indigo-600 hover:text-indigo-800"
                    >
                      عرض تفاصيل المشروع →
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      {showInviteModal && (
        <InviteMemberModal
          team={team}
          onClose={() => {
            setShowInviteModal(false)
            refetch()
          }}
        />
      )}

      {showAssignLeaderModal && (
        <AssignLeaderModal
          team={team}
          selectedMember={selectedMember}
          onClose={() => {
            setShowAssignLeaderModal(false)
            setSelectedMember(null)
          }}
          onAssign={(studentId) => assignLeaderMutation.mutate(studentId)}
        />
      )}

      {showLeaveConfirm && (
        <ConfirmModal
          title="مغادرة الفريق"
          message="هل أنت متأكد من مغادرة الفريق؟ لن تتمكن من الوصول إلى معلومات الفريق بعد المغادرة."
          confirmText="مغادرة"
          cancelText="إلغاء"
          onConfirm={handleConfirmLeave}
          onCancel={() => setShowLeaveConfirm(false)}
          variant="danger"
        />
      )}
    </div>
  )
}
