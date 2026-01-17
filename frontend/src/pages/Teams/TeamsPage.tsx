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
import { useTranslation } from '../../i18n/useTranslation'

export default function TeamsPage() {
      const messagesSystem = {
    command: {
      ccceptInvitation: 'messagesSystem.projects.Teams.command.AcceptInvitation.'
    },
    query: {
      acceptInvitation: 'messagesSystem.projects.Teams.query.AcceptInvitation'
    }
  }
  const navigate = useNavigate()
  const { user, isLoading: userLoading } = useAuth()
  const { t } = useTranslation()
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
    return getStudentIdFromToken()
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
      toast.success(t('teamsPage.createSuccess'))
      setShowCreateModal(false)
      navigate(`/teams/${teamId}`)
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.error?.message || error?.response?.data?.message || t('teamsPage.createError'))
    },
  })

  const acceptInvitationMutation = useMutation(
    (invitationId: string) => teamsService.acceptInvitation({ invitationId }),
    {
      onSuccess: () => {
        toast.success(t('teamsPage.acceptSuccess'))
        queryClient.invalidateQueries('myInvitations')
        queryClient.invalidateQueries('myTeams')
        refetchInvitations()
      },
      onError: (error: any) => {
        const errSystem = `${messagesSystem.command.ccceptInvitation}${error?.response?.data?.error?.code}`
                const translated = t(errSystem)
                const errorMessage =
                translated !== errSystem
                ? translated
                : error?.response?.data?.error?.message ||
                    error?.response?.data?.message ||  t('teamsPage.acceptError')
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
        refetchInvitations()
      },
      onError: (error: any) => {
        
        toast.error(error?.response?.data?.error?.message || error?.response?.data?.message || t('teamsPage.rejectError'))
      }
    }
  )

  const handleAcceptInvitation = async (invitationId: string) => {
    // البحث عن الدعوة للحصول على اسم الفريق
    const invitation = invitations?.find(inv => inv.id === invitationId)
    if (invitation) {
      setSelectedInvitationId(invitationId)
      setSelectedInvitationTeamName(invitation.teamName || t('teamsPage.thisTeam'))
      setShowAcceptConfirm(true)
    }
  }

  const handleRejectInvitation = async (invitationId: string) => {
    // البحث عن الدعوة للحصول على اسم الفريق
    const invitation = invitations?.find(inv => inv.id === invitationId)
    if (invitation) {
      setSelectedInvitationId(invitationId)
      setSelectedInvitationTeamName(invitation.teamName || t('teamsPage.thisTeam'))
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
      toast.error(t('teamsPage.enterJoinLink'))
      return
    }

    // Extract join link from full URL if needed
    const link = joinLink.includes('/join/') 
      ? joinLink.split('/join/')[1] 
      : joinLink.trim()

    navigate(`/teams/join/${link}`)
  }

  const copyTeamLink = (link: string) => {
    const fullLink = `${link}`
    navigator.clipboard.writeText(fullLink)
    setCopied(true)
    toast.success(t('teamsPage.linkCopied'))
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
          <p style={{ color: 'var(--color-muted)' }}>{t('teamsPage.loading')}</p>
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
              <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>{t('teamsPage.title')}</h1>
              <p style={{ color: 'var(--color-muted)' }}>{t('teamsPage.subtitle')}</p>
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
                {t('teamsPage.createTeam')}
              </button>
            </div>
          </div>
        </div>

        {/* Join by Link Section */}
        <div className="rounded-xl shadow-lg p-6 mb-6 text-white" style={{ backgroundColor: 'var(--color-primary)' }}>
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <UserPlus className="w-5 h-5" />
            {t('teamsPage.joinByLink.title')}
          </h2>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={joinLink}
              onChange={(e) => setJoinLink(e.target.value)}
              placeholder={t('teamsPage.joinByLink.placeholder')}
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
              {t('teamsPage.joinByLink.button')}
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
                placeholder={t('teamsPage.searchPlaceholder')}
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
            <h3 className="text-2xl font-semibold mb-2" style={{ color: 'var(--color-text)' }}>{t('teamsPage.empty.title')}</h3>
            <p className="mb-6" style={{ color: 'var(--color-muted)' }}>
              {t('teamsPage.empty.description')}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => setShowCreateModal(true)}
                className="btn-primary flex items-center justify-center gap-2"
              >
                <Plus className="w-5 h-5" />
                {t('teamsPage.createTeam')}
              </button>
            </div>
          </div>
        ) : filteredTeams.length === 0 ? (
          <div className="card rounded-xl p-12 text-center">
            <AlertCircle className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--color-border)' }} />
            <h3 className="text-xl font-semibold mb-2" style={{ color: 'var(--color-text)' }}>{t('teamsPage.noResults.title')}</h3>
            <p style={{ color: 'var(--color-muted)' }}>{t('teamsPage.noResults.description')}</p>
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
                        {team.leaderName ? t('teamsPage.teamOf', { leaderName: team.leaderName }) : t('teamsPage.noLeader')}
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
                        <span className="text-xs font-semibold">{t('teamsPage.stats.members')}</span>
                      </div>
                      <p className="text-lg font-bold" style={{ color: 'var(--color-text)' }}>
                        {team.currentMemberCount} / {team.maxMembers}
                      </p>
                    </div>
                    <div className="rounded-lg p-3" style={{ backgroundColor: 'var(--color-surface-2)' }}>
                      <div className="flex items-center gap-2 mb-1" style={{ color: 'var(--color-muted)' }}>
                        <Calendar className="w-4 h-4" />
                        <span className="text-xs font-semibold">{t('teamsPage.stats.createdDate')}</span>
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
                      <p className="text-xs font-semibold mb-2" style={{ color: 'var(--color-text)' }}>{t('teamsPage.membersLabel')}</p>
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
                        <p className="text-xs font-semibold mb-1" style={{ color: 'var(--color-text)' }}>{t('teamsPage.joinLink.label')}</p>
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
                        title={t('teamsPage.copyLink')}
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
                      {t('teamsPage.viewDetails')}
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
            title={t('teamsPage.confirm.acceptTitle')}
            message={t('teamsPage.confirm.acceptMessage', { teamName: selectedInvitationTeamName || t('teamsPage.thisTeam') })}
            confirmText={t('teamsPage.confirm.accept')}
            cancelText={t('common.cancel')}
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
            title={t('teamsPage.confirm.rejectTitle')}
            message={t('teamsPage.confirm.rejectMessage', { teamName: selectedInvitationTeamName || t('teamsPage.thisTeam') })}
            confirmText={t('teamsPage.confirm.reject')}
            cancelText={t('common.cancel')}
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
