import { useState, useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { teamsService } from '../../services/teamsService'
import { TeamDto } from '../../types/team'
import { useAuth } from '../../auth/useAuth'
import { getStudentIdFromToken } from '../../utils/jwtUtils'
import { 
  Plus, Users, Crown, Copy, CheckCircle, ExternalLink, 
  Search, Filter, AlertCircle, UserPlus, Calendar
} from 'lucide-react'
import TeamModal from '../ProjectLifecycle/TeamModal'
import InvitationsDropdown from '../../components/Teams/InvitationsDropdown'
import ConfirmModal from '../../components/ConfirmModal'

export default function TeamsPage() {
  const navigate = useNavigate()
  const { user, isLoading: userLoading } = useAuth()
  const queryClient = useQueryClient()
  const [searchTerm, setSearchTerm] = useState('')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [joinLink, setJoinLink] = useState('')
  const [copied, setCopied] = useState(false)
  const [showAcceptConfirm, setShowAcceptConfirm] = useState(false)
  const [showRejectConfirm, setShowRejectConfirm] = useState(false)
  const [selectedInvitationId, setSelectedInvitationId] = useState<string | null>(null)
  const [selectedInvitationTeamName, setSelectedInvitationTeamName] = useState<string | null>(null)

  // الحصول على studentId من JWT token إذا لم يكن موجودًا في user object
  const currentStudentId = useMemo(() => {
    return user?.studentId || getStudentIdFromToken()
  }, [user])

  const { data: myTeams, isLoading: teamsLoading } = useQuery(
    'myTeams',
    () => teamsService.getMyTeams(),
    { 
      enabled: !userLoading && !!currentStudentId,
      staleTime: 30000, // Cache for 30 seconds
      cacheTime: 300000 // Keep in cache for 5 minutes
    }
  )

  const { data: invitations, isLoading: invitationsLoading, refetch: refetchInvitations } = useQuery(
    'myInvitations',
    () => teamsService.getMyInvitations(),
    {
      enabled: !userLoading && !!currentStudentId,
      refetchInterval: 30000, // Poll every 30 seconds
    }
  )

  const isLoading = userLoading || teamsLoading || invitationsLoading

  const createMutation = useMutation(teamsService.create, {
    onSuccess: (teamId) => {
      queryClient.invalidateQueries('myTeams')
      toast.success('تم إنشاء الفريق بنجاح')
      setShowCreateModal(false)
      navigate(`/teams/${teamId}`)
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'حدث خطأ أثناء إنشاء الفريق')
    },
  })

  const acceptInvitationMutation = useMutation(
    (invitationId: string) => teamsService.acceptInvitation({ invitationId }),
    {
      onSuccess: () => {
        toast.success('تم قبول الدعوة بنجاح')
        queryClient.invalidateQueries('myInvitations')
        queryClient.invalidateQueries('myTeams')
        refetchInvitations()
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.message || 'حدث خطأ أثناء قبول الدعوة')
      }
    }
  )

  const rejectInvitationMutation = useMutation(
    (invitationId: string) => teamsService.rejectInvitation({ invitationId }),
    {
      onSuccess: () => {
        toast.success('تم رفض الدعوة')
        queryClient.invalidateQueries('myInvitations')
        refetchInvitations()
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.message || 'حدث خطأ أثناء رفض الدعوة')
      }
    }
  )

  const handleAcceptInvitation = async (invitationId: string) => {
    // البحث عن الدعوة للحصول على اسم الفريق
    const invitation = invitations?.find(inv => inv.id === invitationId)
    if (invitation) {
      setSelectedInvitationId(invitationId)
      setSelectedInvitationTeamName(invitation.teamName || 'هذا الفريق')
      setShowAcceptConfirm(true)
    }
  }

  const handleRejectInvitation = async (invitationId: string) => {
    // البحث عن الدعوة للحصول على اسم الفريق
    const invitation = invitations?.find(inv => inv.id === invitationId)
    if (invitation) {
      setSelectedInvitationId(invitationId)
      setSelectedInvitationTeamName(invitation.teamName || 'هذا الفريق')
      setShowRejectConfirm(true)
    }
  }

  const handleConfirmAcceptInvitation = async () => {
    if (selectedInvitationId) {
      await acceptInvitationMutation.mutateAsync(selectedInvitationId)
      setShowAcceptConfirm(false)
      setSelectedInvitationId(null)
      setSelectedInvitationTeamName(null)
    }
  }

  const handleConfirmRejectInvitation = async () => {
    if (selectedInvitationId) {
      await rejectInvitationMutation.mutateAsync(selectedInvitationId)
      setShowRejectConfirm(false)
      setSelectedInvitationId(null)
      setSelectedInvitationTeamName(null)
    }
  }

  const handleJoinByLink = () => {
    if (!joinLink.trim()) {
      toast.error('يرجى إدخال رابط الانضمام')
      return
    }

    // Extract join link from full URL if needed
    const link = joinLink.includes('/join/') 
      ? joinLink.split('/join/')[1] 
      : joinLink.trim()

    navigate(`/teams/join/${link}`)
  }

  const copyTeamLink = (link: string) => {
    const fullLink = `${window.location.origin}/teams/join/${link}`
    navigator.clipboard.writeText(fullLink)
    setCopied(true)
    toast.success('تم نسخ رابط الانضمام')
    setTimeout(() => setCopied(false), 2000)
  }

  const filteredTeams = myTeams?.filter(team => {
    const searchLower = searchTerm.toLowerCase()
    return (
      team.leaderName?.toLowerCase().includes(searchLower) ||
      team.projectTitle?.toLowerCase().includes(searchLower) ||
      team.members.some(m => 
        m.studentName?.toLowerCase().includes(searchLower) ||
        m.studentNumber?.toLowerCase().includes(searchLower)
      )
    )
  }) || []

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto mb-4" style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }}></div>
          <p style={{ color: 'var(--color-muted)' }}>جاري التحميل...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-8" style={{ backgroundColor: 'var(--color-bg)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="card rounded-xl p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>إدارة الفرق</h1>
              <p style={{ color: 'var(--color-muted)' }}>عرض وإدارة فرقك ومشاريع التخرج</p>
            </div>
            <div className="flex items-center gap-3">
              <InvitationsDropdown
                invitations={invitations || []}
                onAccept={handleAcceptInvitation}
                onReject={handleRejectInvitation}
                isLoading={acceptInvitationMutation.isLoading || rejectInvitationMutation.isLoading}
              />
              <button
                onClick={() => setShowCreateModal(true)}
                className="btn-primary flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                إنشاء فريق جديد
              </button>
            </div>
          </div>
        </div>

        {/* Join by Link Section */}
        <div className="rounded-xl shadow-lg p-6 mb-6 text-white" style={{ backgroundColor: 'var(--color-primary)' }}>
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <UserPlus className="w-5 h-5" />
            الانضمام لفريق برابط
          </h2>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={joinLink}
              onChange={(e) => setJoinLink(e.target.value)}
              placeholder="أدخل رابط الانضمام..."
              className="flex-1 px-4 py-2 rounded-lg input-field"
              style={{ backgroundColor: 'var(--color-surface)', color: 'var(--color-text)' }}
            />
            <button
              onClick={handleJoinByLink}
              className="px-6 py-2 rounded-lg font-semibold transition-colors"
              style={{ backgroundColor: 'var(--color-surface)', color: 'var(--color-primary)' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--color-surface)'
              }}
            >
              انضم للفريق
            </button>
          </div>
        </div>

        {/* Search and Filter */}
        {myTeams && myTeams.length > 0 && (
          <div className="card rounded-xl p-4 mb-6">
            <div className="flex items-center gap-2">
              <Search className="w-5 h-5" style={{ color: 'var(--color-muted)' }} />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="ابحث في الفرق..."
                className="flex-1 input-field"
              />
            </div>
          </div>
        )}

        {/* Teams List */}
        {!myTeams || myTeams.length === 0 ? (
          <div className="card rounded-xl p-12 text-center">
            <div className="mb-4" style={{ color: 'var(--color-border)' }}>
              <Users className="w-20 h-20 mx-auto" />
            </div>
            <h3 className="text-2xl font-semibold mb-2" style={{ color: 'var(--color-text)' }}>لا توجد فرق</h3>
            <p className="mb-6" style={{ color: 'var(--color-muted)' }}>
              لم تنضم إلى أي فريق بعد. يمكنك إنشاء فريق جديد أو الانضمام لفريق موجود برابط.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => setShowCreateModal(true)}
                className="btn-primary flex items-center justify-center gap-2"
              >
                <Plus className="w-5 h-5" />
                إنشاء فريق جديد
              </button>
            </div>
          </div>
        ) : filteredTeams.length === 0 ? (
          <div className="card rounded-xl p-12 text-center">
            <AlertCircle className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--color-border)' }} />
            <h3 className="text-xl font-semibold mb-2" style={{ color: 'var(--color-text)' }}>لا توجد نتائج</h3>
            <p style={{ color: 'var(--color-muted)' }}>لم يتم العثور على فرق تطابق البحث</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTeams.map((team) => (
              <div
                key={team.id}
                className="card rounded-xl hover:shadow-xl transition-shadow border overflow-hidden"
              >
                {/* Team Header */}
                <div className="px-6 py-4" style={{ backgroundColor: 'var(--color-primary)' }}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-white mb-1">
                        {team.leaderName ? `فريق ${team.leaderName}` : 'فريق بدون قائد'}
                      </h3>
                      {team.projectTitle && (
                        <p className="text-sm truncate" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>{team.projectTitle}</p>
                      )}
                    </div>
                    {!team.leaderId && (
                      <span className="px-2 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: 'var(--color-warning)', color: 'white' }}>
                        بدون قائد
                      </span>
                    )}
                  </div>
                </div>

                {/* Team Content */}
                <div className="p-6 space-y-4">
                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="rounded-lg p-3" style={{ backgroundColor: 'var(--color-surface-2)' }}>
                      <div className="flex items-center gap-2 mb-1" style={{ color: 'var(--color-muted)' }}>
                        <Users className="w-4 h-4" />
                        <span className="text-xs font-semibold">الأعضاء</span>
                      </div>
                      <p className="text-lg font-bold" style={{ color: 'var(--color-text)' }}>
                        {team.currentMemberCount} / {team.maxMembers}
                      </p>
                    </div>
                    <div className="rounded-lg p-3" style={{ backgroundColor: 'var(--color-surface-2)' }}>
                      <div className="flex items-center gap-2 mb-1" style={{ color: 'var(--color-muted)' }}>
                        <Calendar className="w-4 h-4" />
                        <span className="text-xs font-semibold">تاريخ الإنشاء</span>
                      </div>
                      <p className="text-xs font-semibold" style={{ color: 'var(--color-text)' }}>
                        {new Date(team.createdAt).toLocaleDateString('ar-SA', {
                          month: 'short',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                  </div>

                  {/* Members Preview */}
                  {team.members.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold mb-2" style={{ color: 'var(--color-text)' }}>الأعضاء:</p>
                      <div className="flex flex-wrap gap-2">
                        {team.members.slice(0, 3).map((member) => (
                          <div
                            key={member.id}
                            className="px-2 py-1 rounded-full text-xs font-medium"
                            style={member.role === 'Leader' 
                              ? { backgroundColor: 'var(--color-warning)', color: 'white' }
                              : { backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text)' }
                            }
                          >
                            {member.studentName || member.studentNumber}
                            {member.role === 'Leader' && (
                              <Crown className="w-3 h-3 inline-block mr-1" />
                            )}
                          </div>
                        ))}
                        {team.members.length > 3 && (
                          <span className="px-2 py-1 rounded-full text-xs font-medium" style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text)' }}>
                            +{team.members.length - 3}
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Join Link */}
                  <div className="rounded-lg p-3" style={{ backgroundColor: 'var(--color-surface-2)' }}>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold mb-1" style={{ color: 'var(--color-text)' }}>رابط الانضمام</p>
                        <p className="text-xs truncate font-mono" style={{ color: 'var(--color-muted)' }}>
                          {team.joinLink}
                        </p>
                      </div>
                      <button
                        onClick={() => copyTeamLink(team.joinLink)}
                        className="flex-shrink-0 p-2 rounded-lg transition-colors"
                        style={{ color: 'var(--color-primary)', backgroundColor: 'transparent' }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = 'var(--color-primary-soft)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'transparent'
                        }}
                        title="نسخ الرابط"
                      >
                        {copied ? (
                          <CheckCircle className="w-4 h-4" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 pt-2 border-t" style={{ borderTopColor: 'var(--color-border)' }}>
                    <button
                      onClick={() => navigate(`/teams/${team.id}`)}
                      className="flex-1 btn-primary text-sm py-2 flex items-center justify-center gap-2"
                    >
                      <ExternalLink className="w-4 h-4" />
                      عرض التفاصيل
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Create Team Modal */}
        {showCreateModal && (
          <TeamModal onClose={() => setShowCreateModal(false)} />
        )}

        {showAcceptConfirm && (
          <ConfirmModal
            title="قبول دعوة الانضمام"
            message={`هل أنت متأكد من قبول دعوة الانضمام إلى فريق "${selectedInvitationTeamName || 'هذا الفريق'}"؟ سيتم إضافتك كعضو في الفريق.`}
            confirmText="قبول الدعوة"
            cancelText="إلغاء"
            onConfirm={handleConfirmAcceptInvitation}
            onCancel={() => {
              setShowAcceptConfirm(false)
              setSelectedInvitationId(null)
              setSelectedInvitationTeamName(null)
            }}
            variant="info"
          />
        )}

        {showRejectConfirm && (
          <ConfirmModal
            title="رفض دعوة الانضمام"
            message={`هل أنت متأكد من رفض دعوة الانضمام إلى فريق "${selectedInvitationTeamName || 'هذا الفريق'}"؟ لن تتمكن من الانضمام إلى هذا الفريق بعد الرفض.`}
            confirmText="رفض الدعوة"
            cancelText="إلغاء"
            onConfirm={handleConfirmRejectInvitation}
            onCancel={() => {
              setShowRejectConfirm(false)
              setSelectedInvitationId(null)
              setSelectedInvitationTeamName(null)
            }}
            variant="warning"
          />
        )}
      </div>
    </div>
  )
}
