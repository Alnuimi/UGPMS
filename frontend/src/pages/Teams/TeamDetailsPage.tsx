import { useState, useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { useParams, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { teamsService } from '../../services/teamsService'
import { departmentsService } from '../../services/departmentsService'
import { TeamDto, TeamMemberDto, TeamJoinRequestDto } from '../../types/team'
import { useAuth } from '../../auth/useAuth'
import { getStudentIdFromToken } from '../../utils/jwtUtils'
import { 
  Copy, CheckCircle, UserPlus, UserMinus, Crown, Trash2, LogOut, PlusCircle, 
  Check, X, Users, Clock, FileText, Calendar, AlertCircle, Mail, Lock,
  UserCheck2Icon
} from 'lucide-react'
import InviteMemberModal from './InviteMemberModal'
import AssignLeaderModal from './AssignLeaderModal'
import IncreaseRequestModal from './IncreaseRequestModal'
import ConfirmModal from '../../components/ConfirmModal'
import { useTranslation } from '../../i18n/useTranslation'

export default function TeamDetailsPage() {
    const messagesSystem = {
    command: {
      acceptInvitation: 'messagesSystem.projects.Teams.command.AcceptInvitation.',
      approveJoinRequest: 'messagesSystem.projects.Teams.command.ApproveJoinRequest.'
    },
    query: {
      acceptInvitation: 'messagesSystem.projects.Teams.query.AcceptInvitation'
    }
  }
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuth()
  const { t } = useTranslation()
  const [copied, setCopied] = useState(false)
  const [activeTab, setActiveTab] = useState<'members' | 'requests' | 'invitations' | 'info'>('members')
  const [showInviteModal, setShowInviteModal] = useState(false)
  const [showAssignLeaderModal, setShowAssignLeaderModal] = useState(false)
  const [showIncreaseRequestModal, setShowIncreaseRequestModal] = useState(false)
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false)
  const [showLockTeam, setShowLockTeamConfirm] =  useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [showAcceptInvitationConfirm, setShowAcceptInvitationConfirm] = useState(false)
  const [showRejectInvitationConfirm, setShowRejectInvitationConfirm] = useState(false)
  const [selectedMember, setSelectedMember] = useState<TeamMemberDto | null>(null)
  const [selectedRequest, setSelectedRequest] = useState<TeamJoinRequestDto | null>(null)
  const queryClient = useQueryClient()

  // الحصول على studentId من JWT token إذا لم يكن موجودًا في user object
  // يجب تعريفه قبل استخدامه في useQuery
  const currentStudentId = useMemo(() => {
    return  getStudentIdFromToken()
  }, [user])

  const { data: team, isLoading, refetch } = useQuery(
    ['team', id],
    () => teamsService.getById(id!),
    { enabled: !!id }
  )

  // Fetch department default max members if team has departmentId
  const { data: departmentSettings } = useQuery(
    ['departmentTeamSettings', team?.departmentId],
    () => departmentsService.getTeamSettings(team!.departmentId!),
    {
      enabled: !!team?.departmentId,
      onError: () => {
        // Silently fail - not critical
      }
    }
  )

  // Fetch increase request history for context
  const { data: increaseRequests } = useQuery(
    ['teamIncreaseRequests', team?.id],
    () => teamsService.getIncreaseRequests(team!.id),
    {
      enabled: !!team?.id,
      onError: () => {
        // Silently fail - not critical
      }
    }
  )

  // جلب دعوات الطالب للتحقق من وجود دعوة pending
  // فقط إذا كان المستخدم مسجل دخول وله studentId
  const { data: myInvitations, error: invitationsError } = useQuery(
    'myInvitations',
    () => teamsService.getMyInvitations(),
    {
      enabled: isAuthenticated && !!currentStudentId && !!id,
      retry: false, // لا تحاول مرة أخرى إذا فشل
      onError: (error: any) => {
        // تجاهل خطأ 401 - يعني أن المستخدم غير مسجل دخول أو ليس لديه صلاحية
        if (error?.response?.status === 401) {
          // هذا طبيعي إذا لم يكن المستخدم مسجل دخول
          return
        }
        console.error('Error fetching invitations:', error)
      }
    }
  )
  
  // استخدام useMemo لضمان إعادة حساب القيم عند تغيير team
  const { isLeader, currentMember, canManage, hasPendingInvitation, pendingInvitationId, currentMemberCount } = useMemo(() => {
    if (!team) {
      return { isLeader: false, currentMember: undefined, canManage: false, hasPendingInvitation: false, pendingInvitationId: undefined, currentMemberCount: 0 }
    }
    
    if (!currentStudentId) {
      return { isLeader: false, currentMember: undefined, canManage: false, hasPendingInvitation: false, pendingInvitationId: undefined,currentMemberCount: 0 }
    }
    
    // تحويل كل شيء إلى string للمقارنة
    const teamLeaderIdStr = team.leaderId ? String(team.leaderId) : null
    const currentStudentIdStr = String(currentStudentId)
    const isLeaderValue = teamLeaderIdStr === currentStudentIdStr
    
    // التحقق من العضوية - يجب أن يكون studentId string وليس object
    const currentMemberValue = team.members?.find(m => {
      if (!currentStudentIdStr) return false
      // التحقق من أن studentId يتطابق (قد يكون string أو Guid)
      const memberStudentId = String(m.studentId).toLowerCase().trim()
      const userStudentId = currentStudentIdStr.toLowerCase().trim()
      return memberStudentId === userStudentId
    })
    
    // يمكن إدارة الفريق إذا كان قائد أو منشئ الفريق (CreatorId)
    const isCreator = team.creatorId && String(team.creatorId) === currentStudentIdStr
    const canManageValue = isLeaderValue || isCreator
    const currentMemberCount = team.currentMemberCount
    // التحقق من وجود دعوة pending للفريق الحالي
    // فقط إذا لم يكن الطالب عضوًا بالفعل
    // تجاهل الأخطاء في حالة عدم وجود صلاحية
    let pendingInvitation = null
    if (myInvitations && !invitationsError) {
      try {
        pendingInvitation = myInvitations.find(inv => String(inv.teamId) === String(team.id))
      } catch (error) {
        // تجاهل الأخطاء
      }
    }
    const hasPendingInvitationValue = !!pendingInvitation && !currentMemberValue
    const pendingInvitationIdValue = pendingInvitation?.id
    
    return {
      isLeader: isLeaderValue,
      currentMember: currentMemberValue,
      canManage: canManageValue,
      hasPendingInvitation: hasPendingInvitationValue,
      pendingInvitationId: pendingInvitationIdValue,
      currentMemberCount: currentMemberCount
    }
  }, [team, currentStudentId, myInvitations, invitationsError])

  const copyJoinLink = () => {
    if (team?.joinLink) {
      const fullLink = `${team.joinLink}`
      navigator.clipboard.writeText(fullLink)
      setCopied(true)
      toast.success(t('teamsPage.linkCopied'))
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
        toast.success(t('teamsPage.requestApproveSuccess'))
        refetch()
        queryClient.invalidateQueries(['team', id])
        queryClient.invalidateQueries('myTeams')
      },
      onError: (error: any) => {
         const errSystem = `${messagesSystem.command.approveJoinRequest}${error?.response?.data?.error?.code}`
                const translated = t(errSystem)
                const errorMessage =
                translated !== errSystem
                ? translated
                : error?.response?.data?.error?.message ||
                    error?.response?.data?.message ||  t('teamsPage.requestApproveError')
        toast.error(errorMessage)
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
        toast.success(t('teamsPage.requestRejectSuccess'))
        refetch()
        queryClient.invalidateQueries(['team', id])
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.error?.message || error?.response?.data?.message || t('teamsPage.requestRejectError'))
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
        toast.success(t('teamsPage.leaveSuccess'))
        queryClient.invalidateQueries('myTeams')
        navigate('/teams')
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.error?.message ||  error?.response?.data?.message || t('teamsPage.leaveError'))
      }
    }
  )

  const lockTeamMutation = useMutation(
    () => teamsService.lockTeam({
      teamId: team!.id,
      maxMember: team!.currentMemberCount
    }),
    {
      onSuccess: () => {
        toast.success(t('teamsPage.lockSuccess'))
        queryClient.invalidateQueries('myTeams')
        navigate('/teams')
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.error?.message ||  error?.response?.data?.message || t('teamsPage.lockError'))
      }
    }
  )

  const removeMemberMutation = useMutation(
    (memberId: string) => teamsService.removeMember({
      teamId: team!.id,
      memberId
    }),
    {
      onSuccess: () => {
        toast.success(t('teamsPage.removeMemberSuccess'))
        refetch()
        queryClient.invalidateQueries(['team', id])
        queryClient.invalidateQueries('myTeams')
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.error?.message || error?.response?.data?.message || t('teamsPage.removeMemberError'))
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
        toast.success(t('teamsPage.assignLeaderSuccess'))
        refetch()
        queryClient.invalidateQueries(['team', id])
        queryClient.invalidateQueries('myTeams')
        setShowAssignLeaderModal(false)
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.error?.message || error?.response?.data?.message || t('teamsPage.assignLeaderError'))
      }
    }
  )

  const handleApproveRequest = (request: TeamJoinRequestDto) => {
    approveRequestMutation.mutate(request.id)
  }

  const handleRejectRequest = (request: TeamJoinRequestDto) => {
    const message = prompt(t('teamsPage.rejectMessagePrompt'))
    rejectRequestMutation.mutate({ requestId: request.id, message: message || undefined })
  }

  const handleRemoveMember = (member: TeamMemberDto) => {
    if (member.role === 'Leader') {
      toast.error(t('teamsPage.cannotRemoveLeader'))
      return
    }
    if (confirm(t('teamsPage.confirm.removeMember', { memberName: member.studentName ?? '' }))) {
      removeMemberMutation.mutate(member.id)
    }
  }

  const handleLeaveTeam = () => {
    if (isLeader && team?.currentMemberCount!>1) {
      toast.error(t('teamsPage.cannotLeaderLeave'))
      return
    }
    setShowLeaveConfirm(true)
  }

  const handleConfirmLeave = () => {
    leaveTeamMutation.mutate()
    setShowLeaveConfirm(false)
  }

   const handleLockTeam = () => {
    if (isLeader && team?.currentMemberCount!>1) {
      toast.error(t('teamsPage.cannotLockLeave'))
      return
    }
    setShowLockTeamConfirm(true)
  }

  const handleConfirmLock = () => {
    lockTeamMutation.mutate()
    setShowLockTeamConfirm(false)
  }
  const acceptInvitationMutation = useMutation(
    (invitationId: string) => teamsService.acceptInvitation({ invitationId }),
    {
      onSuccess: async () => {
        toast.success(t('teamsPage.acceptSuccess'))
        // إبطال جميع الـ queries المتعلقة بالفرق والدعوات
        await Promise.all([
          queryClient.invalidateQueries('myInvitations'),
          queryClient.invalidateQueries('myTeams'),
          queryClient.invalidateQueries(['team', id]),
          queryClient.invalidateQueries(['notifications', user?.id])
        ])
        // إعادة جلب بيانات الفريق
        await refetch()
        // بعد قبول الدعوة، سيصبح الطالب عضوًا ويمكنه عرض الفريق
        // سيتم إعادة توجيه تلقائياً لأن hasPendingInvitation سيصبح false
      },
      onError: (error: any) => {
        const errSystem = `${messagesSystem.command.acceptInvitation}${error?.response?.data?.error?.code}`
                const translated = t(errSystem)
                const errorMessage =
                translated !== errSystem
                ? translated
                : error?.response?.data?.error?.message ||
                    error?.response?.data?.message || t('teamsPage.acceptError')
        toast.error(errorMessage)
      }
    }
  )

  const rejectInvitationMutation = useMutation(
    (invitationId: string) => teamsService.rejectInvitation({ invitationId }),
    {
      onSuccess: () => {
        toast.success(t('teamsPage.rejectSuccess'))
        queryClient.invalidateQueries('myInvitations')
        // بعد رفض الدعوة، إعادة توجيه إلى صفحة الفرق
        navigate('/teams')
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.error?.message || error?.response?.data?.message || t('teamsPage.rejectError'))
      }
    }
  )

  const handleAcceptInvitation = () => {
    if (pendingInvitationId) {
      setShowAcceptInvitationConfirm(true)
    } else {
      toast.error(t('teamsPage.invitationNotFound'))
    }
  }

  const handleRejectInvitation = () => {
    if (pendingInvitationId) {
      setShowRejectInvitationConfirm(true)
    } else {
      toast.error(t('teamsPage.invitationNotFound'))
    }
  }

  const handleConfirmAcceptInvitation = () => {
    if (pendingInvitationId) {
      acceptInvitationMutation.mutate(pendingInvitationId)
      setShowAcceptInvitationConfirm(false)
    }
  }

  const handleConfirmRejectInvitation = () => {
    if (pendingInvitationId) {
      rejectInvitationMutation.mutate(pendingInvitationId)
      setShowRejectInvitationConfirm(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto mb-4" style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }}></div>
          <p style={{ color: 'var(--color-muted)' }}>{t('teamsPage.loading')}</p>
        </div>
      </div>
    )
  }

  if (!team) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>{t('teamsPage.notFoundTitle')}</h2>
          <button onClick={() => navigate('/teams')} className="btn-primary mt-4">
            {t('teamsPage.backToTeams')}
          </button>
        </div>
      </div>
    )
  }

  // إذا كان الطالب لديه دعوة pending فقط وليس عضوًا، عرض واجهة خاصة
  if (hasPendingInvitation && !currentMember) {
    return (
      <div className="min-h-screen py-8" style={{ backgroundColor: 'var(--color-bg)' }}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="card rounded-xl shadow-lg p-6 mb-6">
            <div className="text-center">
              <Mail className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--color-primary)' }} />
              <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>{t('teamsPage.invite.title')}</h1>
              <p style={{ color: 'var(--color-muted)' }}>{t('teamsPage.invite.subtitle')}</p>
            </div>
          </div>

          {/* Team Info Card (Read-only) */}
          <div className="card rounded-xl shadow-lg p-6 mb-6">
            <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--color-text)' }}>{t('teamsPage.details.infoTitle')}</h2>
            
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <Users className="w-5 h-5" style={{ color: 'var(--color-muted)' }} />
                <div>
                  <span className="text-sm" style={{ color: 'var(--color-muted)' }}>{t('teamsPage.details.membersCountLabel')}</span>
                  <span className="font-semibold mr-2" style={{ color: 'var(--color-text)' }}>{team.currentMemberCount} / {team.maxMembers}</span>
                </div>
              </div>

              {team.leaderName && (
                <div className="flex items-center gap-4">
                  <Crown className="w-5 h-5" style={{ color: 'var(--color-warning)' }} />
                  <div>
                      <span className="text-sm" style={{ color: 'var(--color-muted)' }}>{t('teamsPage.details.leaderLabel')}</span>
                    <span className="font-semibold mr-2" style={{ color: 'var(--color-text)' }}>{team.leaderName}</span>
                  </div>
                          </div>
                    )}

                    {team.projectTitle && (
                      <div className="flex items-center gap-4">
                        <FileText className="w-5 h-5" style={{ color: 'var(--color-muted)' }} />
                        <div>
                          <span className="text-sm" style={{ color: 'var(--color-muted)' }}>{t('teamsPage.details.projectLabel')}</span>
                          <span className="font-semibold mr-2" style={{ color: 'var(--color-text)' }}>{team.projectTitle}</span>
                        </div>
                      </div>
                    )}
            </div>

            {/* Members List (Read-only) */}
            {team.members && team.members.length > 0 && (
              <div className="mt-6">
                <h3 className="text-lg font-semibold mb-3" style={{ color: 'var(--color-text)' }}>{t('teamsPage.details.membersTitle')}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {team.members.map((member) => (
                    <div
                      key={member.id}
                      className="rounded-lg p-3 border"
                      style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
                    >
                      <div className="flex items-center gap-2">
                        {member.role === 'Leader' && (
                          <Crown className="w-4 h-4" style={{ color: 'var(--color-warning)' }} />
                        )}
                        <span className="font-medium" style={{ color: 'var(--color-text)' }}>{member.studentName || t('teamsPage.notSpecified')}</span>
                      </div>
                      <p className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>{member.studentNumber}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="card rounded-xl shadow-lg p-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={handleAcceptInvitation}
                disabled={acceptInvitationMutation.isLoading}
                className="flex-1 btn-primary flex items-center justify-center gap-2 py-3"
              >
                {acceptInvitationMutation.isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>{t('teamsPage.accepting')}</span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5" />
                    {t('teamsPage.confirm.accept')}
                  </>
                )}
              </button>
              <button
                onClick={handleRejectInvitation}
                disabled={rejectInvitationMutation.isLoading}
                className="flex-1 btn-secondary flex items-center justify-center gap-2 py-3 transition-colors hover:bg-red-50"
                style={{ color: 'var(--color-danger)' }}
              >
                {rejectInvitationMutation.isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-red-600"></div>
                    <span>{t('teamsPage.rejecting')}</span>
                  </>
                ) : (
                  <>
                    <X className="w-5 h-5" />
                    {t('teamsPage.confirm.reject')}
                  </>
                )}
              </button>
            </div>
            <p className="text-sm text-center mt-4" style={{ color: 'var(--color-muted)' }}>
              {t('teamsPage.invite.noteAfterAccept')}
            </p>
          </div>
        </div>

        {/* Confirmation Modals for Invitation */}
        {showAcceptInvitationConfirm && (
          <ConfirmModal
            title={t('teamsPage.confirm.acceptTitle')}
            message={t('teamsPage.confirm.acceptMessage', { teamName: team?.name || t('teamsPage.thisTeam') })}
            confirmText={t('teamsPage.confirm.accept')}
            cancelText={t('common.cancel')}
            onConfirm={handleConfirmAcceptInvitation}
            onCancel={() => setShowAcceptInvitationConfirm(false)}
            variant="info"
          />
        )}

        {showRejectInvitationConfirm && (
          <ConfirmModal
            title={t('teamsPage.confirm.rejectTitle')}
            message={t('teamsPage.confirm.rejectMessage', { teamName: team?.name || t('teamsPage.thisTeam') })}
            confirmText={t('teamsPage.confirm.reject')}
            cancelText={t('common.cancel')}
            onConfirm={handleConfirmRejectInvitation}
            onCancel={() => setShowRejectInvitationConfirm(false)}
            variant="warning"
          />
        )}
      </div>
    )
  }

  // إذا لم يكن الطالب عضوًا وليس لديه دعوة، عرض رسالة عدم الصلاحية
  // لكن فقط إذا كان team محمّلًا بالفعل وليس في حالة loading
  if (team && !isLoading && !currentMember && !hasPendingInvitation) {
    return (
      <div className="flex items-center justify-center min-h-screen" style={{ backgroundColor: 'var(--color-bg)' }}>
        <div className="text-center card rounded-xl shadow-lg p-8 max-w-md mx-4">
          <Lock className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--color-muted)' }} />
          <h3 className="text-xl font-semibold mb-2" style={{ color: 'var(--color-text)' }}>{t('teamsPage.noAccessTitle')}</h3>
          <p className="mb-6" style={{ color: 'var(--color-muted)' }}>
            {t('teamsPage.noAccessMessage')}
          </p>
          <button
            onClick={() => navigate('/teams')}
            className="btn-primary"
          >
            {t('teamsPage.backToTeams')}
          </button>
        </div>
      </div>
    )
  }

  const pendingRequests = team.joinRequests?.filter(r => r.status === 'Pending') || []
  const sentInvitations = team.sentInvitations || []
  const pendingSentInvitations = sentInvitations.filter(r => r.status === 'Pending') || []

  return (
    <div className="min-h-screen py-8" style={{ backgroundColor: 'var(--color-bg)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="card card-academic card-academic-body  rounded-xl shadow-lg p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>{t('teamsPage.details.pageTitle')}</h1>
              <div className="flex items-center gap-4 flex-wrap">
                {/* Enhanced Capacity Display */}
                <div className="flex items-center gap-3 px-4 py-2 rounded-lg border" style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }}>
                  <Users className="w-5 h-5" style={{ color: 'var(--color-primary)' }} />
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold" style={{ color: 'var(--color-text)' }}>
                      {team.currentMemberCount}
                    </span>
                    <span className="text-lg" style={{ color: 'var(--color-muted)' }}>/</span>
                    <span className="text-2xl font-bold" style={{ color: 'var(--color-primary)' }}>
                      {team.maxMembers}
                    </span>
                    <span className="text-sm mr-2" style={{ color: 'var(--color-muted)' }}>
                      {t('teamsPage.member')}
                    </span>
                  </div>
                  {team.currentMemberCount >= team.maxMembers && (
                    <span 
                      className="px-2 py-1 rounded-full text-xs font-semibold"
                      style={{ backgroundColor: 'var(--color-danger)', color: 'white' }}
                    >
                      {t('teamsPage.details.atCapacity') || 'السعة ممتلئة'}
                    </span>
                  )}
                </div>
                {team.leaderName && (
                  <div className="flex items-center gap-2">
                    <Crown className="w-4 h-4" style={{ color: 'var(--color-warning)' }} />
                    <span>{t('teamsPage.details.leaderLabel')} {team.leaderName}</span>
                  </div>
                )}
                {!team.leaderId && (
                  <span 
                    className="badge-under-review  rounded-lg border px-7 py-1 rounded-full text-xs font-bold"
                    // style={{
                    //   backgroundColor: 'rgba(245, 158, 11, 0.15)',
                    //   color: 'var(--color-warning)'
                    // }}
                  >
                    {t('teamsPage.noLeader')}
                  </span>
                )}
              </div>
            </div>
              <div className="flex items-center gap-3" style={{flexWrap: 'wrap'}}>
              {canManage && (
                <button
                  onClick={() => setShowInviteModal(true)}
                  className="btn-primary flex items-center gap-2"
                  disabled={team.currentMemberCount >= team.maxMembers}
                >
                  <UserPlus className="w-5 h-5" />
                  {t('teamsPage.actions.inviteMember')}
                </button>
                
              )}
              {canManage && (
                <button
                  onClick={handleLockTeam}
                  className="btn-academic-submit flex items-center gap-2"
                  disabled={team.currentMemberCount == team.maxMembers}
                >
                  <UserCheck2Icon className="w-5 h-5" />
                  {t('teamsPage.actions.lockTeam')}
                </button>
                
              )}
              {currentMember && (
                <button
                  onClick={() => setShowIncreaseRequestModal(true)}
                  className="btn-secondary flex items-center gap-2"
                >
                  <PlusCircle className="w-5 h-5" />
                  {t('teamsPage.actions.requestCapacityIncrease')}
                </button>
              )}
              {((!isLeader  && currentMember )|| (currentMemberCount == 1) ) && (
                <button
                  onClick={handleLeaveTeam}
                  className="btn-secondary flex items-center gap-2 text-red-600 hover:bg-red-50"
                >
                  <LogOut className="w-5 h-5" />
                  {t('teamsPage.actions.leave')}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="card card-academic card-academic-body  rounded-xl shadow-lg mb-6">
          <div className="border-b" style={{ borderColor: 'var(--color-border)' }}>
            <nav className="-mb-px">
              <button
                onClick={() => setActiveTab('members')}
                className="px-6 py-4 text-sm font-medium border-b-2 transition-colors"
                style={{
                  borderColor: activeTab === 'members' ? 'var(--color-primary)' : 'transparent',
                  color: activeTab === 'members' ? 'var(--color-primary-dark)' : 'var(--color-muted)'
                }}
                onMouseEnter={(e) => {
                  if (activeTab !== 'members') {
                    e.currentTarget.style.color = 'var(--color-text)'
                    e.currentTarget.style.borderColor = 'var(--color-border)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (activeTab !== 'members') {
                    e.currentTarget.style.color = 'var(--color-muted)'
                    e.currentTarget.style.borderColor = 'transparent'
                  }
                }}
              >
                  <div className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  {t('teamsPage.tabs.members')} ({team.members.length})
                </div>
              </button>
              {canManage && (
                <>
                  <button
                    onClick={() => setActiveTab('requests')}
                    className="px-6 py-4 text-sm font-medium border-b-2 transition-colors relative"
                    style={{
                      borderColor: activeTab === 'requests' ? 'var(--color-primary)' : 'transparent',
                      color: activeTab === 'requests' ? 'var(--color-primary-dark)' : 'var(--color-muted)'
                    }}
                    onMouseEnter={(e) => {
                      if (activeTab !== 'requests') {
                        e.currentTarget.style.color = 'var(--color-text)'
                        e.currentTarget.style.borderColor = 'var(--color-border)'
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (activeTab !== 'requests') {
                        e.currentTarget.style.color = 'var(--color-muted)'
                        e.currentTarget.style.borderColor = 'transparent'
                      }
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      {t('teamsPage.tabs.requests')}
                      {pendingRequests.length > 0 && (
                        <span className="text-white text-xs rounded-full px-2 py-0.5" style={{ backgroundColor: 'var(--color-danger)' }}>
                          {pendingRequests.length}
                        </span>
                      )}
                    </div>
                  </button>
                  <button
                    onClick={() => setActiveTab('invitations')}
                    className="px-6 py-4 text-sm font-medium border-b-2 transition-colors relative"
                    style={{
                      borderColor: activeTab === 'invitations' ? 'var(--color-primary)' : 'transparent',
                      color: activeTab === 'invitations' ? 'var(--color-primary-dark)' : 'var(--color-muted)'
                    }}
                    onMouseEnter={(e) => {
                      if (activeTab !== 'invitations') {
                        e.currentTarget.style.color = 'var(--color-text)'
                        e.currentTarget.style.borderColor = 'var(--color-border)'
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (activeTab !== 'invitations') {
                        e.currentTarget.style.color = 'var(--color-muted)'
                        e.currentTarget.style.borderColor = 'transparent'
                      }
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4" />
                      {t('teamsPage.tabs.invitations')}
                      {pendingSentInvitations.length > 0 && (
                        <span className="bg-blue-500 text-white text-xs rounded-full px-2 py-0.5">
                          {pendingSentInvitations.length}
                        </span>
                      )}
                    </div>
                  </button>
                </>
              )}
              <button
                onClick={() => setActiveTab('info')}
                className="px-6 py-4 text-sm font-medium border-b-2 transition-colors"
                style={{
                  borderColor: activeTab === 'info' ? 'var(--color-primary)' : 'transparent',
                  color: activeTab === 'info' ? 'var(--color-primary-dark)' : 'var(--color-muted)'
                }}
                onMouseEnter={(e) => {
                  if (activeTab !== 'info') {
                    e.currentTarget.style.color = 'var(--color-text)'
                    e.currentTarget.style.borderColor = 'var(--color-border)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (activeTab !== 'info') {
                    e.currentTarget.style.color = 'var(--color-muted)'
                    e.currentTarget.style.borderColor = 'transparent'
                  }
                }}
              >
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  {t('teamsPage.tabs.info')}
                </div>
              </button>
            </nav>
          </div>

          <div className="p-6">
            {/* Members Tab */}
            {activeTab === 'members' && (
              <div className="space-y-4">
                {team.members.length === 0 ? (
                  <div className="text-center py-12" style={{ color: 'var(--color-muted)' }}>
                    <Users className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--color-border)' }} />
                    <p>{t('teamsPage.details.noMembers')}</p>
                    {canManage && (
                      <button
                        onClick={() => setShowInviteModal(true)}
                        className="btn-primary mt-4"
                      >
                        {t('teamsPage.details.inviteFirstMember')}
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {team.members.map((member) => (
                      <div
                        key={member.id}
                        className="rounded-lg p-4 border transition-colors"
                        style={{
                          backgroundColor: 'var(--color-surface-2)',
                          borderColor: 'var(--color-border)'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.borderColor = 'var(--color-primary)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.borderColor = 'var(--color-border)'
                        }}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="font-semibold" style={{ color: 'var(--color-text)' }}>{member.studentName || t('teamsPage.notSpecified')}</h3>
                              {member.role === 'Leader' && (
                                <Crown className="w-4 h-4" style={{ color: 'var(--color-warning)' }} />
                              )}
                            </div>
                            <p className="text-sm mb-1" style={{ color: 'var(--color-muted)' }}>{member.studentNumber}</p>
                            <p className="text-xs" style={{ color: 'var(--color-muted)' }}>
                              {t('teamsPage.joinedOn')} {new Date(member.joinedDate).toLocaleDateString('ar-SA')}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span 
                              className="px-2 py-1 rounded-full text-xs font-semibold"
                              style={{
                                backgroundColor: member.role === 'Leader' ? 'var(--color-warning)' : 'var(--color-surface-2)',
                                color: member.role === 'Leader' ? 'white' : 'var(--color-muted)'
                              }}
                            >
                              {member.role === 'Leader' ? t('teamsPage.role.leader') : t('teamsPage.role.member')}
                            </span>
                            {canManage && member.role !== 'Leader' && (
                              <button
                                onClick={() => handleRemoveMember(member)}
                                className="badge-submitted p-1 rounded transition-colors hover:bg-red-100"
                                style={{ color: 'var(--color-danger)' }}
                                title={t('teamsPage.tooltips.removeMember')}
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
                            className="badge-submitted mt-3 w-full text-sm btn-secondary flex items-center justify-center gap-2"
                          >
                            <Crown className="w-4 h-4" />
                                {t('teamsPage.assignLeaderButton')}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                {!team.leaderId && canManage && team.members.length > 0 && (
                  <div className="mt-6 p-4 rounded-lg border" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', borderColor: 'var(--color-warning)' }}>
                    <div className="flex items-center gap-2 mb-2" style={{ color: 'var(--color-warning)' }}>
                      <AlertCircle className="w-5 h-5" />
                      <span className="font-semibold">{t('teamsPage.warning.title')}</span>
                    </div>
                    <p className="text-sm" style={{ color: 'var(--color-text)' }}>
                      {t('teamsPage.warning.message')}
                    </p>
                    <button
                      onClick={() => setShowAssignLeaderModal(true)}
                      className="mt-3 btn-primary"
                    >
                      {t('teamsPage.assignLeaderButton')}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Requests Tab */}
            {activeTab === 'requests' && (
              <div className="space-y-4">
                {pendingRequests.length === 0 ? (
                  <div className="text-center py-12" style={{ color: 'var(--color-muted)' }}>
                    <Clock className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--color-border)' }} />
                    <p>{t('teamsPage.details.noPendingRequests')}</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {pendingRequests.map((request) => (
                      <div
                        key={request.id}
                        className="rounded-lg p-4 border"
                        style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', borderColor: 'var(--color-warning)' }}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold mb-1" style={{ color: 'var(--color-text)' }}>
                              {request.studentName || t('teamsPage.notSpecified')}
                            </h3>
                            <p className="text-sm mb-2" style={{ color: 'var(--color-muted)' }}>{request.studentNumber}</p>
                            <div className="flex items-center gap-4 text-xs" style={{ color: 'var(--color-muted)' }}>
                              <span>{t('teamsPage.details.requestType')}: {request.requestType === 'Invitation' ? t('teamsPage.requestType.invitation') : t('teamsPage.requestType.joinRequest')}</span>
                              <span>{t('teamsPage.details.requestDate')}: {new Date(request.requestedDate).toLocaleDateString('ar-SA')}</span>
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
                                {t('teamsPage.actions.accept')}
                              </button>
                              <button
                                onClick={() => handleRejectRequest(request)}
                                disabled={rejectRequestMutation.isLoading}
                                className="btn-secondary flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50"
                              >
                                <X className="w-4 h-4" />
                                {t('teamsPage.actions.reject')}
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

            {/* Invitations Tab */}
            {activeTab === 'invitations' && (
              <div className="space-y-4">
                {sentInvitations.length === 0 ? (
                  <div className="text-center py-12" style={{ color: 'var(--color-muted)' }}>
                    <Mail className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--color-border)' }} />
                    <p>{t('teamsPage.details.noSentInvitations')}</p>
                    <p className="text-sm mt-2" style={{ color: 'var(--color-muted)' }}>
                      {t('teamsPage.details.sentInvitationsInfo')}
                    </p>
                    {canManage && (
                      <button
                        onClick={() => setShowInviteModal(true)}
                        className="badge-submitted mt-4"
                      >
                        {t('teamsPage.actions.sendInvitation')}
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {sentInvitations.map((invitation) => (
                      <div
                        key={invitation.id}
                        className="rounded-lg p-4 border"
                        style={{
                          backgroundColor: invitation.status === 'Pending' ? 'var(--color-primary-soft)' : invitation.status === 'Approved' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                          borderColor: invitation.status === 'Pending' ? 'var(--color-primary)' : invitation.status === 'Approved' ? 'var(--color-success)' : 'var(--color-danger)'
                        }}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                                        <h3 className="font-semibold" style={{ color: 'var(--color-text)' }}>
                                          {invitation.studentName || t('teamsPage.notSpecified')}
                                        </h3>
                                        <span 
                                          className="px-2 py-1 rounded-full text-xs font-semibold"
                                          style={{
                                            backgroundColor: invitation.status === 'Pending' ? 'var(--color-primary)' : invitation.status === 'Approved' ? 'var(--color-success)' : 'var(--color-danger)',
                                            color: 'white'
                                          }}
                                        >
                                          {invitation.status === 'Pending' ? t('teamsPage.status.pending') : invitation.status === 'Approved' ? t('teamsPage.status.approved') : t('teamsPage.status.rejected')}
                                        </span>
                            </div>
                            <p className="text-sm mb-2" style={{ color: 'var(--color-muted)' }}>{invitation.studentNumber}</p>
                            <div className="flex items-center gap-4 text-xs" style={{ color: 'var(--color-muted)' }}>
                              <span>{t('teamsPage.details.requestType')}: {t('teamsPage.requestType.invitation')}</span>
                              <span>{t('teamsPage.details.requestDate')}: {new Date(invitation.requestedDate).toLocaleDateString('ar-SA')}</span>
                              {invitation.respondedDate && (
                                <span>{t('teamsPage.details.respondedDate')}: {new Date(invitation.respondedDate).toLocaleDateString('ar-SA')}</span>
                              )}
                            </div>
                            {invitation.responseMessage && (
                              <p className="text-xs mt-2 italic" style={{ color: 'var(--color-muted)' }}>
                                {invitation.responseMessage}
                              </p>
                            )}
                          </div>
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
                  <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
                    {t('teamsPage.joinLink.label')}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                        type="text"
                        value={`$${team.joinLink}`}
                        readOnly
                        className="input-field font-mono flex-1"
                        style={{ backgroundColor: 'var(--color-surface-2)' }}
                      />
                      <button
                        onClick={copyJoinLink}
                        className="btn-secondary flex items-center gap-2 px-4"
                      >
                        {copied ? (
                          <>
                            <CheckCircle className="w-4 h-4" />
                            <span>{t('teamsPage.copied')}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" />
                            <span>{t('teamsPage.copy')}</span>
                          </>
                        )}
                      </button>
                  </div>
                  <p className="text-xs mt-2" style={{ color: 'var(--color-muted)' }}>
                    {t('teamsPage.joinLink.hint')}
                  </p>
                </div>

                {/* Enhanced Capacity Section */}
                <div className="rounded-lg p-6 border" style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }}>
                  <h3 className="text-lg font-bold mb-4" style={{ color: 'var(--color-text)' }}>
                    {t('teamsPage.details.capacityTitle') || 'السعة'}
                  </h3>
                  
                  {/* Capacity Display with Progress Bar */}
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>
                          {t('teamsPage.details.capacityUsage') || 'استخدام السعة'}
                        </span>
                        <span className="text-sm font-bold" style={{ color: 'var(--color-primary)' }}>
                          {Math.round((team.currentMemberCount / team.maxMembers) * 100)}%
                        </span>
                      </div>
                      <div className="w-full h-3 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--color-surface-2)' }}>
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${Math.min((team.currentMemberCount / team.maxMembers) * 100, 100)}%`,
                            backgroundColor: team.currentMemberCount >= team.maxMembers
                              ? 'var(--color-danger)'
                              : (team.currentMemberCount / team.maxMembers) >= 0.95
                              ? 'var(--color-warning)'
                              : (team.currentMemberCount / team.maxMembers) >= 0.8
                              ? 'var(--color-warning)'
                              : 'var(--color-success)'
                          }}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="rounded-lg p-4 border" style={{ backgroundColor: 'var(--color-primary-soft)', borderColor: 'var(--color-primary)' }}>
                        <div className="flex items-center gap-2 mb-2" style={{ color: 'var(--color-primary-dark)' }}>
                          <Users className="w-5 h-5" />
                          <span className="font-semibold">{t('teamsPage.details.maxMembersLabel') || 'الحد الأقصى للأعضاء'}</span>
                        </div>
                        <p className="text-2xl font-bold" style={{ color: 'var(--color-primary-dark)' }}>
                          {team.maxMembers}
                        </p>
                        {departmentSettings && departmentSettings.defaultMaxMembers !== team.maxMembers && (
                          <p className="text-xs mt-1" style={{ color: 'var(--color-muted)' }}>
                            {t('teamsPage.details.departmentDefaultLabel') || 'الافتراضي للقسم'}: {departmentSettings.defaultMaxMembers}
                          </p>
                        )}
                      </div>
                      <div className="rounded-lg p-4 border" style={{ backgroundColor: 'rgba(34, 197, 94, 0.1)', borderColor: 'var(--color-success)' }}>
                        <div className="flex items-center gap-2 mb-2" style={{ color: 'var(--color-success)' }}>
                          <Users className="w-5 h-5" />
                          <span className="font-semibold">{t('teamsPage.details.availableSlots') || 'أماكن متاحة'}</span>
                        </div>
                        <p className="text-2xl font-bold" style={{ color: 'var(--color-success)' }}>
                          {Math.max(0, team.maxMembers - team.currentMemberCount)}
                        </p>
                        {team.currentMemberCount >= team.maxMembers && (
                          <p className="text-xs mt-1" style={{ color: 'var(--color-danger)' }}>
                            {t('teamsPage.details.atCapacity') || 'السعة ممتلئة'}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Department Default Info */}
                    {departmentSettings && (
                      <div className="rounded-lg p-3 border" style={{ backgroundColor: 'var(--color-info-soft)', borderColor: 'var(--color-info)' }}>
                        <p className="text-sm" style={{ color: 'var(--color-text)' }}>
                          <span className="font-semibold">{t('teamsPage.details.departmentDefaultLabel') || 'الافتراضي للقسم'}:</span>{' '}
                          {departmentSettings.defaultMaxMembers} {t('teamsPage.member')}
                          {team.maxMembers !== departmentSettings.defaultMaxMembers && (
                            <span className="mr-2" style={{ color: 'var(--color-muted)' }}>
                              {' '}({t('teamsPage.details.customCapacity') || 'تم تعديل السعة'})
                            </span>
                          )}
                        </p>
                      </div>
                    )}

                    {/* Increase Request History Summary */}
                    {increaseRequests && increaseRequests.length > 0 && (
                      <div className="rounded-lg p-3 border" style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
                        <p className="text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
                          {t('teamsPage.details.increaseRequestsHistory') || 'سجل طلبات زيادة السعة'}
                        </p>
                        <div className="flex items-center gap-4 text-xs" style={{ color: 'var(--color-muted)' }}>
                          <span>
                            {t('teamsPage.status.pending')}: {increaseRequests.filter(r => r.status === 'Pending').length}
                          </span>
                          <span>
                            {t('teamsPage.status.approved')}: {increaseRequests.filter(r => r.status === 'Approved').length}
                          </span>
                          <span>
                            {t('teamsPage.status.rejected')}: {increaseRequests.filter(r => r.status === 'Rejected').length}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Team Stats */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-lg p-4 border" style={{ backgroundColor: 'rgba(34, 197, 94, 0.1)', borderColor: 'var(--color-success)' }}>
                      <div className="flex items-center gap-2 mb-2" style={{ color: 'var(--color-success)' }}>
                      <Calendar className="w-5 h-5" />
                      <span className="font-semibold">{t('teamsPage.stats.createdDate')}</span>
                    </div>
                    <p className="text-sm" style={{ color: 'var(--color-text)' }}>
                      {new Date(team.createdAt).toLocaleDateString('ar-SA', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                  {team.projectTitle && (
                    <div className="rounded-lg p-4 border" style={{ backgroundColor: 'rgba(139, 92, 246, 0.1)', borderColor: 'var(--color-accent)' }}>
                        <div className="flex items-center gap-2 mb-2" style={{ color: 'var(--color-accent)' }}>
                        <FileText className="w-5 h-5" />
                        <span className="font-semibold">{t('teamsPage.details.projectLabel')}</span>
                      </div>
                      <p className="text-sm" style={{ color: 'var(--color-text)' }}>{team.projectTitle}</p>
                    </div>
                  )}
                </div>

                {/* Project Info */}
                {team.projectId && (
                  <div className="rounded-lg p-4 border" style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
                    <h3 className="font-semibold mb-2" style={{ color: 'var(--color-text)' }}>{t('teamsPage.details.linkedProjectTitle')}</h3>
                    <p style={{ color: 'var(--color-text)' }}>{team.projectTitle || t('teamsPage.details.noTitle')}</p>
                    <button
                      onClick={() => navigate(`/projects/${team.projectId}`)}
                      className="mt-2 text-sm transition-colors"
                      style={{ color: 'var(--color-primary)' }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = 'var(--color-primary-dark)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = 'var(--color-primary)'
                      }}
                    >
                      {t('teamsPage.details.viewProject')}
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
          title={t('teamsPage.confirm.leaveTitle')}
          message={t('teamsPage.confirm.leaveMessage')}
          confirmText={t('teamsPage.confirm.leave')}
          cancelText={t('common.cancel')}
          onConfirm={handleConfirmLeave}
          onCancel={() => setShowLeaveConfirm(false)}
          variant="danger"
        />
      )}

       {showLockTeam && (
        <ConfirmModal
          title={t('teamsPage.confirm.lockTitle')}
          message={t('teamsPage.confirm.lockMessage')}
          confirmText={t('teamsPage.confirm.lock')}
          cancelText={t('common.cancel')}
          onConfirm={handleConfirmLock}
          onCancel={() => setShowLockTeamConfirm(false)}
          variant="info"
        />
      )}

      {showAcceptInvitationConfirm && (
        <ConfirmModal
          title={t('teamsPage.confirm.acceptTitle')}
          message={t('teamsPage.confirm.acceptMessage', { teamName: team?.name || t('teamsPage.thisTeam') })}
          confirmText={t('teamsPage.confirm.accept')}
          cancelText={t('common.cancel')}
          onConfirm={handleConfirmAcceptInvitation}
          onCancel={() => setShowAcceptInvitationConfirm(false)}
          variant="info"
        />
      )}

      {showRejectInvitationConfirm && (
        <ConfirmModal
          title={t('teamsPage.confirm.rejectTitle')}
          message={t('teamsPage.confirm.rejectMessage', { teamName: team?.name || t('teamsPage.thisTeam') })}
          confirmText={t('teamsPage.confirm.reject')}
          cancelText={t('common.cancel')}
          onConfirm={handleConfirmRejectInvitation}
          onCancel={() => setShowRejectInvitationConfirm(false)}
          variant="warning"
        />
      )}

      {showIncreaseRequestModal && team && (
        <IncreaseRequestModal
          team={team}
          onClose={() => setShowIncreaseRequestModal(false)}
          onSuccess={() => refetch()}
        />
      )}
    </div>
  )
}
