import { useMemo } from 'react'
import { useQuery } from 'react-query'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { graduationProjectsService } from '../../services/graduationProjectsService'
import { GraduationProjectDto, PROJECT_STATUSES } from '../../types/graduationProject'
import { GraduationCap, Archive, FolderOpen } from 'lucide-react'
import { getStaffIdFromToken } from '../../utils/jwtUtils'
import { useTranslation } from '../../i18n/useTranslation'

export default function SupervisorArchivedProjectsPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  
  // Get supervisor staff ID from JWT token
  const supervisorStaffId = useMemo(() => getStaffIdFromToken(), [])

  const handleViewFiles = (projectId: string) => {
    navigate(`/projects/archived/files?projectId=${projectId}`)
  }

  // Fetch archived projects
  const { data: archivedProjects, isLoading } = useQuery(
    ['archivedSupervisedProjects', supervisorStaffId],
    () => {
      if (!supervisorStaffId) {
        throw new Error('Supervisor staff ID not found')
      }
      return graduationProjectsService.getArchivedProjectsBySupervisor(supervisorStaffId)
    },
    {
      enabled: !!supervisorStaffId,
      onError: (error: any) => {
        const errorMessage = error?.response?.data?.error?.message ||  error?.response?.data?.message || error?.response?.data?.title || 'حدث خطأ أثناء جلب المشاريع المؤرشفة'
        toast.error(errorMessage)
      },
    }
  )

  const getStatusColor = (status: string): React.CSSProperties => {
    const statusMap: Record<string, React.CSSProperties> = {
      'Archived': { backgroundColor: '#6B7280', color: 'white' },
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

  if (!supervisorStaffId) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center card p-8 rounded-xl shadow-lg max-w-md">
          <Archive className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--color-muted)' }} />
          <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>غير متاح</h3>
          <p className="mb-4" style={{ color: 'var(--color-muted)' }}>يجب أن تكون عضو هيئة تدريس (Staff) للوصول إلى هذه الصفحة</p>
        </div>
      </div>
    )
  }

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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>
            {t('supervisor.archived.title') || 'المشاريع المؤرشفة'}
          </h2>
          <p style={{ color: 'var(--color-muted)' }}>
            {t('supervisor.archived.subtitle') || 'عرض جميع المشاريع المؤرشفة التي تشرف عليها'}
          </p>
        </div>
      </div>

      {/* Projects List */}
      {!archivedProjects || archivedProjects.length === 0 ? (
        <div className="text-center py-12 rounded-xl border-2 border-dashed" style={{ backgroundColor: 'var(--color-accent-2)', opacity: 0.1, borderColor: 'var(--color-accent-2)' }}>
          <Archive className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--color-accent-2)' }} />
          <h4 className="text-xl font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
            {t('supervisor.archived.noProjects') || 'لا توجد مشاريع مؤرشفة'}
          </h4>
          <p style={{ color: 'var(--color-muted)' }}>
            {t('supervisor.archived.noProjectsDescription') || 'لا توجد مشاريع مؤرشفة تشرف عليها حالياً.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {archivedProjects.map((project) => {
            const statusInfo = PROJECT_STATUSES.find(s => s.value === project.status)
            return (
              <div
                key={project.id}
                className="card hover:shadow-lg transition-all border-2 hover:border-gray-400"
                style={{ opacity: 0.9 }}
              >
                <div className="flex justify-between items-start mb-3">
                  <h4 className="text-lg font-bold flex-1" style={{ color: 'var(--color-text)' }}>{project.title}</h4>
                  <span 
                    className="px-2 py-1 rounded-full text-xs font-semibold ml-2"
                    style={getStatusColor(project.status)}
                  >
                    {statusInfo?.label || project.status}
                  </span>
                </div>
                
                <p className="text-sm mb-4 line-clamp-3" style={{ color: 'var(--color-muted)' }}>{project.description}</p>
                
                <div className="flex items-center justify-between text-xs mb-4" style={{ color: 'var(--color-muted)' }}>
                  <div className="flex items-center space-x-1 space-x-reverse">
                    <GraduationCap className="w-4 h-4" />
                    <span>{project.supervisors.length > 0 ? `${project.supervisors.length} مشرف` : 'لا يوجد مشرفين'}</span>
                  </div>
                  <span>{new Date(project.createdDate).toLocaleDateString('ar-SA')}</span>
                </div>

                <div className="pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
                  <div className="flex items-center justify-between gap-2">
                    <span 
                      className="px-3 py-1 rounded-full text-xs font-semibold"
                      style={{ backgroundColor: '#6B7280', color: 'white' }}
                    >
                      {t('admin.projectsPage.badges.archived') || 'مؤرشف'}
                    </span>
                    <button
                      onClick={() => handleViewFiles(project.id)}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors text-sm flex-1 justify-center"
                      style={{ 
                        backgroundColor: 'var(--color-primary)',
                        color: 'white'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.opacity = '0.9'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.opacity = '1'
                      }}
                    >
                      <FolderOpen className="w-4 h-4" />
                      <span>{t('projects.archived.viewFiles')}</span>
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

