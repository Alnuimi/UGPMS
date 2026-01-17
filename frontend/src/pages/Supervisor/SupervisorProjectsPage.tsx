import { useQuery, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import { graduationProjectsService } from '../../services/graduationProjectsService'
import { GraduationProjectDto, PROJECT_STATUSES } from '../../types/graduationProject'
import { GraduationCap, Users, UserCheck, Package, CheckCircle, Clock } from 'lucide-react'
import SupervisorApprovalModal from '../ProjectLifecycle/SupervisorApprovalModal'
import { useState, useMemo } from 'react'
import { getStaffIdFromToken } from '../../utils/jwtUtils'
import { useTranslation } from '../../i18n/useTranslation'

type ProjectTab = 'pending' | 'inProgress' | 'completed' | 'all' | 'archived'

export default function SupervisorProjectsPage() {
  const { t, dir } = useTranslation()
  const navigate = useNavigate()
  const [selectedProject, setSelectedProject] = useState<GraduationProjectDto | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<ProjectTab>('all')
  const queryClient = useQueryClient()

  // Get supervisor staff ID from JWT token
  const supervisorStaffId = useMemo(() => getStaffIdFromToken(), [])

  // Fetch all supervised projects
  const { data: allSupervisedProjects, isLoading: isLoadingAll } = useQuery(
    ['supervisedProjects', supervisorStaffId],
    () => {
      if (!supervisorStaffId) {
        throw new Error('Supervisor staff ID not found')
      }
      return graduationProjectsService.getSupervisedProjects(supervisorStaffId)
    },
    {
      enabled: !!supervisorStaffId,
      onError: (error: any) => {
        const errorMessage = error?.response?.data?.error?.message ||  error?.response?.data?.message || error?.response?.data?.title || 'حدث خطأ أثناء جلب المشاريع'
        toast.error(errorMessage)
      },
    }
  )

  // Fetch pending projects
  const { data: pendingProjects, isLoading: isLoadingPending } = useQuery(
    ['projectsPendingSupervisorApproval', supervisorStaffId],
    () => {
      if (!supervisorStaffId) {
        throw new Error('Supervisor staff ID not found')
      }
      return graduationProjectsService.getProjectsPendingSupervisorApproval(supervisorStaffId)
    },
    {
      enabled: !!supervisorStaffId,
      onError: (error: any) => {
        const errorMessage = error?.response?.data?.message || error?.response?.data?.title || 'حدث خطأ أثناء جلب المشاريع'
        toast.error(errorMessage)
      },
    }
  )

  // Filter projects based on active tab
  const filteredProjects = useMemo(() => {
    if (!allSupervisedProjects) return []
    
    switch (activeTab) {
      case 'pending':
        return pendingProjects || []
      case 'inProgress':
        return allSupervisedProjects.filter(p => p.status === 'InProgress')
      case 'completed':
        return allSupervisedProjects.filter(p => p.status === 'Completed')
      case 'all':
      default:
        return allSupervisedProjects
    }
  }, [allSupervisedProjects, pendingProjects, activeTab])

  const isLoading = isLoadingAll || isLoadingPending

  const handleReview = (project: GraduationProjectDto) => {
    setSelectedProject(project)
    setIsModalOpen(true)
  }

  const handleModalClose = () => {
    setIsModalOpen(false)
    setSelectedProject(null)
    queryClient.invalidateQueries(['projectsPendingSupervisorApproval', supervisorStaffId])
    queryClient.invalidateQueries('graduationProjects')
  }

  if (!supervisorStaffId) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center card p-8 rounded-xl shadow-lg max-w-md">
          <UserCheck className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--color-muted)' }} />
          <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>غير متاح</h3>
          <p className="mb-4" style={{ color: 'var(--color-muted)' }}>يجب أن تكون عضو هيئة تدريس (Staff) للوصول إلى هذه الصفحة</p>
          <p className="text-sm" style={{ color: 'var(--color-muted)' }}>إذا كنت عضو هيئة تدريس ولم تتمكن من الوصول، يرجى الاتصال بالمسؤول</p>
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

  // Count projects by status
  const pendingCount = pendingProjects?.length || 0
  const inProgressCount = allSupervisedProjects?.filter(p => p.status === 'InProgress').length || 0
  const completedCount = allSupervisedProjects?.filter(p => p.status === 'Completed').length || 0
  const allCount = allSupervisedProjects?.length || 0

  const getStatusColor = (status: string): React.CSSProperties => {
    const statusMap: Record<string, React.CSSProperties> = {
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>{t('supervisor.projectsTitle') || 'المشاريع المشرفة عليها'}</h2>
          <p style={{ color: 'var(--color-muted)' }}>{t('supervisor.projectsDescription') || 'متابعة ومراجعة جميع المشاريع التي تشرف عليها'}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="card rounded-lg p-1 shadow-sm border" style={{ borderColor: 'var(--color-border)' }}>
        <div className={`flex ${dir === 'rtl' ? 'space-x-reverse' : ''} space-x-1 overflow-x-auto`} role="tablist" aria-label={t('supervisor.projectTabs') || 'تصنيف المشاريع'}>
          {[
            { id: 'all' as ProjectTab, label: t('supervisor.allProjects') || 'جميع المشاريع', icon: GraduationCap, count: allCount },
            { id: 'pending' as ProjectTab, label: t('supervisor.pendingApproval') || 'معلقة', icon: Clock, count: pendingCount },
            { id: 'inProgress' as ProjectTab, label: t('supervisor.inProgress') || 'قيد التنفيذ', icon: Package, count: inProgressCount },
            { id: 'completed' as ProjectTab, label: t('supervisor.completed') || 'مكتملة', icon: CheckCircle, count: completedCount }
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

      {/* Projects List */}
      {!filteredProjects || filteredProjects.length === 0 ? (
        <div className="text-center py-12 rounded-xl border-2 border-dashed" style={{ backgroundColor: 'var(--color-accent-2)', opacity: 0.1, borderColor: 'var(--color-accent-2)' }}>
          <GraduationCap className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--color-accent-2)' }} />
          <h4 className="text-xl font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
            {activeTab === 'pending' ? (t('supervisor.noPendingProjects') || 'لا توجد مشاريع معلقة') :
             activeTab === 'inProgress' ? (t('supervisor.noInProgressProjects') || 'لا توجد مشاريع قيد التنفيذ') :
             activeTab === 'completed' ? (t('supervisor.noCompletedProjects') || 'لا توجد مشاريع مكتملة') :
             (t('supervisor.noProjects') || 'لا توجد مشاريع')}
          </h4>
          <p style={{ color: 'var(--color-muted)' }}>
            {activeTab === 'pending' ? (t('supervisor.noPendingProjectsDescription') || 'لا توجد مشاريع في انتظار موافقتك على الإشراف حالياً') :
             activeTab === 'inProgress' ? (t('supervisor.noInProgressProjectsDescription') || 'لا توجد مشاريع قيد التنفيذ حالياً') :
             activeTab === 'completed' ? (t('supervisor.noCompletedProjectsDescription') || 'لا توجد مشاريع مكتملة') :
             (t('supervisor.noProjectsDescription') || 'لا توجد مشاريع مشرفة عليها')}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => {
            const statusInfo = PROJECT_STATUSES.find(s => s.value === project.status)
            return (
              <div
                key={project.id}
                className="card hover:shadow-lg transition-all border-2 hover:border-teal-300"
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
                    <Users className="w-4 h-4" />
                    <span>{project.supervisors.length > 0 ? `${project.supervisors.length} مشرف` : 'لا يوجد مشرفين'}</span>
                  </div>
                  <span>{new Date(project.createdDate).toLocaleDateString('ar-SA')}</span>
                </div>

                <div className="flex items-center justify-end pt-4 border-t gap-2" style={{ borderColor: 'var(--color-border)' }}>
                  {project.status === 'UnderReview' || project.status === 'Approved' ? (
                    <button
                      onClick={() => handleReview(project)}
                      className="btn-primary text-sm px-4 py-2"
                    >
                      {t('supervisor.review') || 'مراجعة'}
                    </button>
                  ) : project.status === 'InProgress' || project.status ==='ScheduledForDiscussion' || project.status === 'Completed' ? (
                    <button
                      onClick={() => navigate(`/supervisor/projects/${project.id}`)}
                      className="btn-secondary text-sm px-4 py-2"
                    >
                      {t('supervisor.viewDetails') || 'عرض التفاصيل'}
                    </button>
                  ) : null}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Approval Modal */}
      {isModalOpen && selectedProject && (
        <SupervisorApprovalModal
          project={selectedProject}
          onClose={handleModalClose}
        />
      )}
    </div>
  )
}
