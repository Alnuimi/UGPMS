import { useState, useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { graduationProjectsService } from '../../services/graduationProjectsService'
import { universityStaffService } from '../../services/universityStaffService'
import { PendingDiscussionDto, GraduationProjectDto } from '../../types/graduationProject'
import { Calendar, Users, MapPin, CheckCircle, Clock, AlertCircle, Eye, ClipboardCheck } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'
import { getStaffIdFromToken } from '../../utils/jwtUtils'
import { useAuth } from '../../auth/useAuth'
import ApproveDiscussionModal from '../ProjectLifecycle/ApproveDiscussionModal'
import toast from 'react-hot-toast'

type DiscussionTab = 'pending' | 'scheduled'

export default function PendingDiscussionsPage() {
  const messagesSystemCommand = 'messagesSystem.projects.graduationProjects.command.ChangeProjectStatus.'
  const messagesSystemQuery = 'messagesSystem.projects.graduationProjects.query.ChangeProjectStatus'

  const { t, dir } = useTranslation()
  const isRTL = dir === 'rtl'
  const staffId = getStaffIdFromToken()
  const { hasPermission, hasRole } = useAuth()
  const queryClient = useQueryClient()
  const [selectedDiscussion, setSelectedDiscussion] = useState<PendingDiscussionDto | null>(null)
  const [isApproveModalOpen, setIsApproveModalOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<DiscussionTab>('pending')
  
  const currentStaffId = useMemo(() => getStaffIdFromToken(), [])

  // Get staff department to filter discussions
  const { data: staffDept } = useQuery(
    ['staffDept', staffId],
    () => universityStaffService.getById(staffId!),
    { enabled: !!staffId }
  )

  const { data: pendingDiscussions, isLoading: isLoadingPending } = useQuery(
    ['pendingDiscussions', staffDept?.departmentId],
    () => graduationProjectsService.getPendingDiscussions(staffDept?.departmentId),
    { enabled: !!staffId && !!staffDept?.departmentId && activeTab === 'pending' }
  )

  // Fetch projects with ScheduledForDiscussion status for the department
  const { data: scheduledProjects, isLoading: isLoadingScheduled } = useQuery(
    ['scheduledProjects', staffDept?.departmentId],
    async () => {
      if (!staffDept?.departmentId) return []
      const response = await graduationProjectsService.getPagedByDepartment(
        staffDept.departmentId,
        1,
        1000, // Get all projects
        '' // No search filter
      )
      // Filter to only ScheduledForDiscussion status
      return response.items.filter(p => p.status === 'ScheduledForDiscussion')
    },
    { enabled: !!staffId && !!staffDept?.departmentId && activeTab === 'scheduled' }
  )

  const isLoading = activeTab === 'pending' ? isLoadingPending : isLoadingScheduled

  // Mark as defended mutation
  const markAsDefendedMutation = useMutation(
    async (projectId: string) => {
      return graduationProjectsService.changeStatus(projectId, 'Defended')
    },
    {
      onSuccess: () => {
        toast.success(t('discussions.approved.defendedSuccess') || 'تم تأكيد إتمام المناقشة بنجاح')
        queryClient.invalidateQueries(['pendingDiscussions', staffDept?.departmentId])
        queryClient.invalidateQueries(['scheduledProjects', staffDept?.departmentId])
      },
      onError: (error: any) => {
        const errSystem = `${messagesSystemCommand}${error?.response?.data?.error?.code}`
                const translated = t(errSystem)
                const errorMessage =
                translated !== errSystem
                ? translated
                : error?.response?.data?.error?.message ||
                    error?.response?.data?.message || 
                    t('discussions.approved.defendedError') || 'حدث خطأ أثناء تأكيد إتمام المناقشة'

        toast.error(errorMessage)
      }
    }
  )

  // Check if user can mark as defended
  const canMarkAsDefended = useMemo(() => {
    if (!currentStaffId) return false
    return hasPermission('Projects.Update') && hasRole('DepartmentHead')
  }, [currentStaffId, hasPermission, hasRole])

  const handleViewDetails = (discussion: PendingDiscussionDto) => {
    setSelectedDiscussion(discussion)
    setIsApproveModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsApproveModalOpen(false)
    setSelectedDiscussion(null)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto mb-4" style={{ borderColor: 'var(--color-primary)' }}></div>
          <p style={{ color: 'var(--color-muted)' }}>{t('common.loading') || 'جاري التحميل...'}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--color-text)' }}>
            {t('discussions.management.title') || 'إدارة المناقشات'}
          </h1>
          <p className="text-sm mt-2" style={{ color: 'var(--color-muted)' }}>
            {t('discussions.management.subtitle') || 'إدارة المناقشات المعلقة والمجدولة'}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="card rounded-lg p-1 shadow-sm border" style={{ borderColor: 'var(--color-border)' }}>
        <div className={`flex ${isRTL ? 'space-x-reverse' : ''} space-x-1 overflow-x-auto`} role="tablist">
          {[
            { 
              id: 'pending' as DiscussionTab, 
              label: t('discussions.tabs.pending') || 'المناقشات المعلقة', 
              icon: ClipboardCheck, 
              count: pendingDiscussions?.length || 0 
            },
            { 
              id: 'scheduled' as DiscussionTab, 
              label: t('discussions.tabs.scheduled') || 'المشاريع المجدولة للمناقشة', 
              icon: Calendar, 
              count: scheduledProjects?.length || 0 
            }
          ].map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                role="tab"
                aria-selected={isActive}
                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors focus:outline-none focus:ring-2 rounded-t-lg flex items-center gap-2`}
                style={{
                  borderColor: isActive ? 'var(--color-primary)' : 'transparent',
                  color: isActive ? 'var(--color-primary-dark)' : 'var(--color-muted)',
                  backgroundColor: isActive ? 'var(--color-primary-soft)' : 'transparent'
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.color = 'var(--color-text)'
                    e.currentTarget.style.borderColor = 'var(--color-border)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.color = 'var(--color-muted)'
                    e.currentTarget.style.borderColor = 'transparent'
                  }
                }}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                <span>{tab.label}</span>
                {tab.count > 0 && (
                  <span 
                    className="px-2 py-0.5 rounded-full text-xs font-semibold"
                    style={{
                      backgroundColor: isActive ? 'var(--color-primary)' : 'var(--color-surface-2)',
                      color: isActive ? 'white' : 'var(--color-muted)'
                    }}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'pending' && (
        <>
          {/* Pending Discussions List */}
          {!pendingDiscussions || pendingDiscussions.length === 0 ? (
        <div className="card p-8 text-center">
          <AlertCircle className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--color-muted)' }} />
          <p className="text-lg font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
            {t('discussions.pending.noDiscussions') || 'لا توجد مناقشات معلقة'}
          </p>
          <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
            {t('discussions.pending.noDiscussionsDescription') || 'جميع المناقشات تم اعتمادها أو لا توجد مناقشات جديدة'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {pendingDiscussions.map((discussion) => {
            const scheduledDate = new Date(discussion.scheduledDate)
            const daysUntil = Math.ceil((scheduledDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))

            return (
              <div
                key={discussion.discussionId}
                className="card border rounded-xl p-5 hover:shadow-lg transition-shadow"
                style={{ borderColor: 'var(--color-border)' }}
              >
                {/* Project Title */}
                <h3 className="font-bold text-lg mb-3 line-clamp-2" style={{ color: 'var(--color-text)' }}>
                  {discussion.projectTitle}
                </h3>

                {/* Date & Time */}
                <div className="flex items-center gap-2 mb-3">
                  <Calendar className="w-4 h-4" style={{ color: 'var(--color-primary)' }} />
                  <div>
                    <p className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
                      {scheduledDate.toLocaleDateString('ar-SA', { 
                        year: 'numeric', 
                        month: 'short', 
                        day: 'numeric' 
                      })}
                    </p>
                    <p className="text-xs" style={{ color: 'var(--color-muted)' }}>
                      {scheduledDate.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>

                {/* Committee */}
                <div className="flex items-center gap-2 mb-3">
                  <Users className="w-4 h-4" style={{ color: 'var(--color-primary)' }} />
                  <div>
                    <p className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
                      {discussion.chairpersonName || 'رئيس اللجنة'}
                    </p>
                    <p className="text-xs" style={{ color: 'var(--color-muted)' }}>
                      {discussion.memberIds.length} {t('discussions.pending.members') || 'عضو'}
                    </p>
                  </div>
                </div>

                {/* Room */}
                {discussion.roomName && (
                  <div className="flex items-center gap-2 mb-3">
                    <MapPin className="w-4 h-4" style={{ color: 'var(--color-primary)' }} />
                    <p className="text-sm" style={{ color: 'var(--color-text)' }}>{discussion.roomName}</p>
                  </div>
                )}

                {/* Days Until */}
                <div className="flex items-center gap-2 mb-4">
                  <Clock className="w-4 h-4" style={{ color: daysUntil <= 7 ? 'var(--color-danger)' : 'var(--color-warning)' }} />
                  <p className="text-sm" style={{ color: daysUntil <= 7 ? 'var(--color-danger)' : 'var(--color-warning-dark)' }}>
                    {daysUntil > 0 
                      ? `${daysUntil} ${t('discussions.pending.daysUntil') || 'يوم متبقي'}`
                      : t('discussions.pending.today') || 'اليوم'}
                  </p>
                </div>

                {/* Actions */}
                <button
                  onClick={() => handleViewDetails(discussion)}
                  className="w-full px-4 py-2 rounded-lg font-medium transition-all flex items-center justify-center gap-2"
                  style={{ 
                    backgroundColor: 'var(--color-primary)',
                    color: 'white'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--color-primary-dark)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--color-primary)'
                  }}
                >
                  <Eye className="w-4 h-4" />
                  {t('discussions.pending.viewAndApprove') || 'عرض والاعتماد'}
                </button>
              </div>
            )
          })}
        </div>
      )}
        </>
      )}

      {activeTab === 'scheduled' && (
        <>
          {/* Scheduled Projects List */}
          {!scheduledProjects || scheduledProjects.length === 0 ? (
            <div className="card p-8 text-center">
              <AlertCircle className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--color-muted)' }} />
              <p className="text-lg font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
                {t('discussions.scheduled.noProjects') || 'لا توجد مشاريع مجدولة للمناقشة'}
              </p>
              <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
                {t('discussions.scheduled.noProjectsDescription') || 'لا توجد مشاريع في حالة مجدولة للمناقشة حالياً'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {scheduledProjects.map((project) => {
                const approvedDiscussion = project.discussionCommittees?.find(
                  dc => dc.status?.toLowerCase() === 'approved' && dc.scheduledDate
                )
                const scheduledDate = approvedDiscussion?.scheduledDate ? new Date(approvedDiscussion.scheduledDate) : null
                const daysUntil = scheduledDate ? Math.ceil((scheduledDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : null

                return (
                  <div
                    key={project.id}
                    className="card border rounded-xl p-5 hover:shadow-lg transition-shadow"
                    style={{ borderColor: 'var(--color-border)' }}
                  >
                    {/* Project Title */}
                    <h3 className="font-bold text-lg mb-3 line-clamp-2" style={{ color: 'var(--color-text)' }}>
                      {project.title}
                    </h3>

                    {/* Date & Time */}
                    {scheduledDate && (
                      <div className="flex items-center gap-2 mb-3">
                        <Calendar className="w-4 h-4" style={{ color: 'var(--color-primary)' }} />
                        <div>
                          <p className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
                            {scheduledDate.toLocaleDateString('ar-SA', { 
                              year: 'numeric', 
                              month: 'short', 
                              day: 'numeric' 
                            })}
                          </p>
                          <p className="text-xs" style={{ color: 'var(--color-muted)' }}>
                            {scheduledDate.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Committee */}
                    {approvedDiscussion && (
                      <div className="flex items-center gap-2 mb-3">
                        <Users className="w-4 h-4" style={{ color: 'var(--color-primary)' }} />
                        <div>
                          <p className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
                            {approvedDiscussion.chairpersonName || 'رئيس اللجنة'}
                          </p>
                          <p className="text-xs" style={{ color: 'var(--color-muted)' }}>
                            {approvedDiscussion.memberIds?.length || 0} {t('discussions.pending.members') || 'عضو'}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Room */}
                    {approvedDiscussion?.roomName && (
                      <div className="flex items-center gap-2 mb-3">
                        <MapPin className="w-4 h-4" style={{ color: 'var(--color-primary)' }} />
                        <p className="text-sm" style={{ color: 'var(--color-text)' }}>{approvedDiscussion.roomName}</p>
                      </div>
                    )}

                    {/* Days Until */}
                    {daysUntil !== null && (
                      <div className="flex items-center gap-2 mb-4">
                        <Clock className="w-4 h-4" style={{ color: daysUntil <= 7 ? 'var(--color-danger)' : 'var(--color-warning)' }} />
                        <p className="text-sm" style={{ color: daysUntil <= 7 ? 'var(--color-danger)' : 'var(--color-warning-dark)' }}>
                          {daysUntil > 0 
                            ? `${daysUntil} ${t('discussions.pending.daysUntil') || 'يوم متبقي'}`
                            : t('discussions.pending.today') || 'اليوم'}
                        </p>
                      </div>
                    )}

                    {/* Actions */}
                    {canMarkAsDefended && (
                      <button
                        onClick={() => markAsDefendedMutation.mutate(project.id)}
                        disabled={markAsDefendedMutation.isLoading}
                        className="w-full px-4 py-2 rounded-lg font-medium transition-all flex items-center justify-center gap-2"
                        style={{ 
                          backgroundColor: 'var(--color-success)',
                          color: 'white'
                        }}
                        onMouseEnter={(e) => {
                          if (!markAsDefendedMutation.isLoading) {
                            e.currentTarget.style.backgroundColor = 'var(--color-success-dark)'
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!markAsDefendedMutation.isLoading) {
                            e.currentTarget.style.backgroundColor = 'var(--color-success)'
                          }
                        }}
                      >
                        <CheckCircle className="w-4 h-4" />
                        {markAsDefendedMutation.isLoading 
                          ? (t('discussions.approved.markingAsDefended') || 'جاري التأكيد...')
                          : (t('discussions.approved.confirmDefended') || 'تأكيد إتمام المناقشة')}
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}

      {/* Approve Modal */}
      {isApproveModalOpen && selectedDiscussion && (
        <ApproveDiscussionModal
          discussion={selectedDiscussion}
          onClose={handleCloseModal}
        />
      )}
    </div>
  )
}

