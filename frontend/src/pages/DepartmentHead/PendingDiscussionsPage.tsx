import { useState } from 'react'
import { useQuery } from 'react-query'
import { graduationProjectsService } from '../../services/graduationProjectsService'
import { universityStaffService } from '../../services/universityStaffService'
import { PendingDiscussionDto } from '../../types/graduationProject'
import { Calendar, Users, MapPin, CheckCircle, Clock, AlertCircle, Eye } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'
import { getStaffIdFromToken } from '../../utils/jwtUtils'
import ApproveDiscussionModal from '../ProjectLifecycle/ApproveDiscussionModal'

export default function PendingDiscussionsPage() {
  const { t } = useTranslation()
  const staffId = getStaffIdFromToken()
  const [selectedDiscussion, setSelectedDiscussion] = useState<PendingDiscussionDto | null>(null)
  const [isApproveModalOpen, setIsApproveModalOpen] = useState(false)

  // Get staff department to filter discussions
  const { data: staffDept } = useQuery(
    ['staffDept', staffId],
    () => universityStaffService.getById(staffId!),
    { enabled: !!staffId }
  )

  const { data: pendingDiscussions, isLoading } = useQuery(
    ['pendingDiscussions', staffDept?.departmentId],
    () => graduationProjectsService.getPendingDiscussions(staffDept?.departmentId),
    { enabled: !!staffId && !!staffDept?.departmentId }
  )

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
            {t('discussions.pending.title') || 'المناقشات المعلقة للمراجعة'}
          </h1>
          <p className="text-sm mt-2" style={{ color: 'var(--color-muted)' }}>
            {t('discussions.pending.subtitle') || 'المناقشات التي تحتاج إلى اعتماد من رئيس القسم'}
          </p>
        </div>
        {pendingDiscussions && pendingDiscussions.length > 0 && (
          <div className="px-4 py-2 rounded-lg" style={{ backgroundColor: 'var(--color-warning-soft)' }}>
            <span className="font-semibold" style={{ color: 'var(--color-warning-dark)' }}>
              {pendingDiscussions.length} {t('discussions.pending.count') || 'مناقشة معلقة'}
            </span>
          </div>
        )}
      </div>

      {/* Discussions List */}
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

