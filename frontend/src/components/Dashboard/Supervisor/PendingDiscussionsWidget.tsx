import React, { useMemo } from 'react'
import { useQuery } from 'react-query'
import { useNavigate } from 'react-router-dom'
import { graduationProjectsService } from '../../../services/graduationProjectsService'
import { getStaffIdFromToken } from '../../../utils/jwtUtils'
import { useTranslation } from '../../../i18n/useTranslation'
import { Clock, ArrowRight, Calendar } from 'lucide-react'
import { PendingDiscussionDto } from '../../../types/graduationProject'
import { GraduationProjectDto } from '../../../types/graduationProject'

interface PendingDiscussionsWidgetProps {
  supervisedProjects?: GraduationProjectDto[]
}

export const PendingDiscussionsWidget: React.FC<PendingDiscussionsWidgetProps> = ({ supervisedProjects = [] }) => {
  const { t, dir } = useTranslation()
  const navigate = useNavigate()
  const isRTL = dir === 'rtl'
  const staffId = getStaffIdFromToken()

  // Get all pending discussions
  const { data: allPendingDiscussions, isLoading } = useQuery(
    'pendingDiscussions',
    () => graduationProjectsService.getPendingDiscussions(),
    { enabled: !!staffId }
  )

  // Filter to show only discussions for supervised projects
  const pendingDiscussions = useMemo(() => {
    if (!allPendingDiscussions || !supervisedProjects || supervisedProjects.length === 0) {
      return []
    }

    const supervisedProjectIds = new Set(supervisedProjects.map(p => p.id))
    return allPendingDiscussions.filter(d => supervisedProjectIds.has(d.projectId))
  }, [allPendingDiscussions, supervisedProjects])

  const handleViewAll = () => {
    navigate('/supervisor/projects')
  }

  if (isLoading) {
    return (
      <div className="card p-6 rounded-xl border h-full" style={{ borderColor: 'var(--color-border)' }}>
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-2/3 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        </div>
      </div>
    )
  }

  const count = pendingDiscussions.length

  return (
    <div className="card p-6 rounded-xl border h-full flex flex-col" style={{ borderColor: 'var(--color-border)' }}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold flex items-center gap-2" style={{ color: 'var(--color-text)' }}>
          <Clock className="w-5 h-5" style={{ color: 'var(--color-warning)' }} />
          {t('dashboard.supervisor.pendingDiscussions.title') || 'المناقشات المعلقة'}
        </h3>
        {count > 0 && (
          <span className="px-3 py-1 rounded-full text-sm font-semibold" style={{ backgroundColor: 'var(--color-warning-soft)', color: 'var(--color-warning-dark)' }}>
            {count}
          </span>
        )}
      </div>

      {count === 0 ? (
        <div className="flex-1 flex items-center justify-center py-8">
          <div className="text-center">
            <Clock className="w-12 h-12 mx-auto mb-3 opacity-20" style={{ color: 'var(--color-muted)' }} />
            <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
              {t('dashboard.supervisor.pendingDiscussions.noDiscussions') || 'لا توجد مناقشات معلقة لمشاريعك'}
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="flex-1 space-y-3 mb-4">
            {pendingDiscussions.slice(0, 3).map((discussion) => {
              const scheduledDate = new Date(discussion.scheduledDate)
              const daysUntil = Math.ceil((scheduledDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))

              return (
                <div
                  key={discussion.discussionId}
                  className="p-3 rounded-lg border group cursor-pointer hover:shadow-md transition-all"
                  style={{ borderColor: 'var(--color-border)' }}
                  onClick={handleViewAll}
                >
                  <p className="font-medium text-sm mb-1 line-clamp-1" style={{ color: 'var(--color-text)' }}>
                    {discussion.projectTitle}
                  </p>
                  <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--color-muted)' }}>
                    <Calendar className="w-3 h-3" />
                    <span>
                      {scheduledDate.toLocaleDateString('ar-SA', { 
                        month: 'short', 
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                    {daysUntil >= 0 && (
                      <span className="px-2 py-0.5 rounded text-xs font-medium" style={{ 
                        backgroundColor: daysUntil <= 7 ? 'var(--color-danger-soft)' : 'var(--color-warning-soft)',
                        color: daysUntil <= 7 ? 'var(--color-danger-dark)' : 'var(--color-warning-dark)'
                      }}>
                        {daysUntil === 0 
                          ? t('discussions.pending.today') || 'اليوم'
                          : `${daysUntil} ${t('discussions.pending.daysUntil') || 'يوم'}`}
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {count > 3 && (
            <button
              onClick={handleViewAll}
              className="w-full px-4 py-2 rounded-lg font-medium transition-all flex items-center justify-center gap-2 text-sm"
              style={{ 
                backgroundColor: 'var(--color-primary-soft)',
                color: 'var(--color-primary-dark)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--color-primary)'
                e.currentTarget.style.color = 'white'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--color-primary-soft)'
                e.currentTarget.style.color = 'var(--color-primary-dark)'
              }}
            >
              {t('dashboard.supervisor.pendingDiscussions.viewAll') || `عرض الكل (${count})`}
              <ArrowRight className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} />
            </button>
          )}
        </>
      )}
    </div>
  )
}

