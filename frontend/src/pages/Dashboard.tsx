import { useQuery } from 'react-query'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from '../i18n/useTranslation'
import { useAuth } from '../auth/useAuth'
import { collegesService } from '../services/collegesService'
import { departmentsService } from '../services/departmentsService'
import { studentsService } from '../services/studentsService'
import { universityStaffService } from '../services/universityStaffService'
import { graduationProjectsService } from '../services/graduationProjectsService'
import { projectProposalsService } from '../services/projectProposalsService'
import { notificationsService } from '../services/notificationsService'
import { teamsService } from '../services/teamsService'
import { deliverablesService } from '../services/deliverablesService'
import { getStudentIdFromToken, getStaffIdFromToken } from '../utils/jwtUtils'
import { useMemo } from 'react'
import {
  Building2,
  GraduationCap,
  Users,
  FolderKanban,
  UserCheck,
  UsersRound,
  FileText,
  Bell,
  ArrowRight,
  TrendingUp,
  Package,
  Clock,
  CheckCircle,
  AlertCircle,
  Plus,
  Calendar,
  Star,
  Eye
} from 'lucide-react'
import { GraduationProjectDto } from '../types/graduationProject'
import { DeliverableDto } from '../types/deliverable'
import { DepartmentHeadDashboard } from '../components/Dashboard/DepartmentHead/DepartmentHeadDashboard'

export default function Dashboard() {
  const { t, dir } = useTranslation()
  const { user, hasRole } = useAuth()
  const navigate = useNavigate()
  const isRTL = dir === 'rtl'

  // Determine user role
  const userRole = useMemo(() => {
    if (!user) return null
    if (user.userType === 'Admin') return 'admin'
    if (user.userType === 'Staff' && hasRole('Supervisor')) return 'supervisor'
    if (user.userType === 'Staff' && hasRole('DepartmentHead')) return 'departmentHead'
    if (user.userType === 'Student') return 'student'
    if (user.userType === 'Staff') return 'staff' // Staff but not supervisor
    return null
  }, [user, hasRole])

  const studentId = useMemo(() => getStudentIdFromToken(), [])
  const staffId = useMemo(() => getStaffIdFromToken(), [])

  // Fetch all data (conditional based on role)
  const { data: colleges, isLoading: collegesLoading } = useQuery('colleges', collegesService.getAll, { enabled: userRole === 'admin' })
  const { data: departments, isLoading: departmentsLoading } = useQuery('departments', departmentsService.getAll, { enabled: userRole === 'admin' })
  const { data: students, isLoading: studentsLoading } = useQuery('students', studentsService.getAll, { enabled: userRole === 'admin' })
  const { data: staff, isLoading: staffLoading } = useQuery('universityStaff', universityStaffService.getAll, { enabled: userRole === 'admin' })

  const { data: proposals, isLoading: proposalsLoading } = useQuery('proposals', projectProposalsService.getAll, { enabled: userRole === 'admin' })

  // Student-specific data
  const { data: myTeams, isLoading: teamsLoading } = useQuery('myTeams', teamsService.getMyTeams, { enabled: userRole === 'student' && !!studentId })
  const { data: myProjects, isLoading: myProjectsLoading } = useQuery(
    ['myProjects', myTeams],
    () => {
      if (!myTeams || myTeams.length === 0) return Promise.resolve([])
      return Promise.all(myTeams.map(team => graduationProjectsService.getProjectsByTeam(team.id)))
        .then(results => results.flat())
    },
    { enabled: userRole === 'student' && !!myTeams && myTeams.length > 0 }
  )

  // Supervisor-specific data
  const { data: supervisedProjects, isLoading: supervisedProjectsLoading } = useQuery(
    ['supervisedProjects', staffId],
    () => graduationProjectsService.getSupervisedProjects(staffId!),
    { enabled: userRole === 'supervisor' && !!staffId }
  )

  // Get user's notifications
  const { data: notifications, isLoading: notificationsLoading } = useQuery(
    ['notifications', user?.id],
    () => notificationsService.getUserNotifications(user!.id),
    { enabled: !!user?.id }
  )

  // Get deliverables for student projects
  const { data: allDeliverables, isLoading: deliverablesLoading } = useQuery(
    ['allDeliverables', myProjects?.map(p => p.id).join(',')],
    async () => {
      if (!myProjects || myProjects.length === 0) return []
      const deliverables = await Promise.all(
        myProjects.map(project => deliverablesService.getByProject(project.id).catch(() => []))
      )
      return deliverables.flat()
    },
    { enabled: userRole === 'student' && !!myProjects && myProjects.length > 0 }
  )

  // Get deliverables for supervised projects
  const { data: allSupervisedDeliverables } = useQuery(
    ['supervisedDeliverables', supervisedProjects?.map(p => p.id).join(',')],
    async () => {
      if (!supervisedProjects || supervisedProjects.length === 0) return []
      const deliverables = await Promise.all(
        supervisedProjects.map(project =>
          deliverablesService.getByProject(project.id).catch(() => [])
        )
      )
      return deliverables.flat()
    },
    { enabled: userRole === 'supervisor' && !!supervisedProjects && supervisedProjects.length > 0 }
  )

  const isLoading = collegesLoading || departmentsLoading || studentsLoading || staffLoading ||
    proposalsLoading || teamsLoading || notificationsLoading ||
    myProjectsLoading || supervisedProjectsLoading || deliverablesLoading

  // Supervisor-specific computed values (must be at top level, not conditional)
  const deliverablesPendingReview = useMemo(() => {
    if (userRole !== 'supervisor' || !allSupervisedDeliverables) return []
    return allSupervisedDeliverables.filter(d => !d.evaluations || d.evaluations.length === 0)
  }, [userRole, allSupervisedDeliverables])

  const projectsWithPendingDeliverables = useMemo(() => {
    if (userRole !== 'supervisor' || !supervisedProjects || !allSupervisedDeliverables) return []
    return supervisedProjects.filter(project => {
      const projectDeliverables = allSupervisedDeliverables.filter(d => d.projectId === project.id)
      return projectDeliverables.some(d => !d.evaluations || d.evaluations.length === 0)
    })
  }, [userRole, supervisedProjects, allSupervisedDeliverables])

  const overdueProjects = useMemo(() => {
    if (userRole !== 'supervisor') return []
    return supervisedProjects?.filter(p => p.status === 'InProgress') || []
  }, [userRole, supervisedProjects])

  const thisWeekEvaluations = useMemo(() => {
    if (userRole !== 'supervisor' || !allSupervisedDeliverables) return 0
    const now = new Date()
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    return allSupervisedDeliverables
      .flatMap(d => d.evaluations || [])
      .filter(e => new Date(e.evaluationDate) >= weekAgo).length
  }, [userRole, allSupervisedDeliverables])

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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 rounded-full animate-spin mx-auto mb-4" style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }}></div>
          <p style={{ color: 'var(--color-muted)' }}>{t('dashboard.loading')}</p>
        </div>
      </div>
    )
  }

  console.log('Role:', userRole)

  // ========== DEPARTMENT HEAD DASHBOARD ==========
  if (userRole === 'departmentHead') { // Assuming 'admin' is the role for Department Head based on user request context or we need to check specific permission
    // Wait, the user said "Department Head". In the code `userRole` calculation:
    // if (user.userType === 'Admin') return 'admin'
    // Let's assume Admin = Department Head for this context, or we should add a specific check.
    // The prompt said "Head of Department Dashboard". Usually this is the Admin in such systems.
    // I will use the 'admin' role for now as per my plan, but I should import the component first.
    return <DepartmentHeadDashboard />
  }

  // ========== STUDENT DASHBOARD ==========
  if (userRole === 'student') {
    console.log('Student Role:', userRole)
    const currentProject = myProjects?.[0] || null
    const projectDeliverables = currentProject ? (allDeliverables?.filter(d => d.projectId === currentProject.id) || []) : []
    const completedDeliverables = projectDeliverables.filter(d => d.evaluations && d.evaluations.length > 0)
    const pendingDeliverables = projectDeliverables.filter(d => !d.evaluations || d.evaluations.length === 0)

    // Find nearest deadline (simplified - using submittedDate as deadline reference)
    const nearestDeadline = projectDeliverables.length > 0
      ? projectDeliverables.sort((a, b) => new Date(a.submittedDate).getTime() - new Date(b.submittedDate).getTime())[0]
      : null

    // Latest evaluation
    const latestEvaluation = projectDeliverables
      .flatMap(d => d.evaluations?.map(e => ({ ...e, deliverableTitle: d.title })) || [])
      .sort((a, b) => new Date(b.evaluationDate).getTime() - new Date(a.evaluationDate).getTime())[0]

    const studentKPIs = [
      {
        title: 'حالة المشروع',
        value: currentProject ? (currentProject.status === 'InProgress' ? 'قيد التنفيذ' : currentProject.status) : 'لا يوجد',
        icon: GraduationCap,
        link: currentProject ? `/project-lifecycle` : null,
      },
      {
        title: 'التسليمات',
        value: `${completedDeliverables.length} / ${projectDeliverables.length}`,
        icon: Package,
        link: currentProject ? `/deliverables` : null,
      },
      {
        title: 'بانتظار التقييم',
        value: pendingDeliverables.length,
        icon: Clock,
        link: currentProject ? `/deliverables` : null,
      },
      {
        title: 'آخر تقييم',
        value: latestEvaluation ? 'تم التقييم' : 'لا يوجد',
        icon: Star,
        link: latestEvaluation ? `/deliverables` : null,
      },
    ]

    const latestSubmissions = projectDeliverables
      .sort((a, b) => new Date(b.submittedDate).getTime() - new Date(a.submittedDate).getTime())
      .slice(0, 3)

    const recentNotifications = notifications?.slice(0, 3) || []

    return (
      <div className="space-y-4 sm:space-y-6">
        {/* Welcome Section */}
        <div className="rounded-lg sm:rounded-xl p-4 sm:p-6 lg:p-8 text-white shadow-lg" style={{ backgroundColor: 'var(--color-primary)' }}>
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold mb-1 sm:mb-2">
            {t('dashboard.welcome')}, {user?.username || 'User'} 👋
          </h1>
          <p className="text-xs sm:text-sm lg:text-base" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>
            {t('dashboard.title')}
          </p>
        </div>

        {/* KPIs Grid - 4 columns desktop, 2 tablet, 1 mobile */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
          {studentKPIs.map((kpi) => {
            const Icon = kpi.icon
            const Component = kpi.link ? Link : 'div'
            const props = kpi.link ? { to: kpi.link } : {}

            return (
              <Component
                key={kpi.title}
                {...props}
                className="group card rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-6 shadow-md hover:shadow-xl transition-all duration-300"
                style={{
                  borderColor: 'var(--color-border)',
                  cursor: kpi.link ? 'pointer' : 'default'
                }}
                onMouseEnter={(e) => {
                  if (kpi.link) {
                    e.currentTarget.style.borderColor = 'var(--color-primary)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (kpi.link) {
                    e.currentTarget.style.borderColor = 'var(--color-border)'
                  }
                }}
              >
                <div className="flex items-center justify-between mb-3 sm:mb-4">
                  <div className="p-2 sm:p-3 rounded-lg group-hover:scale-110 transition-transform" style={{ backgroundColor: 'var(--color-primary)' }}>
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-white" />
                  </div>
                  {kpi.link && (
                    <ArrowRight className={`w-3 h-3 sm:w-4 sm:h-4 transition-colors ${isRTL ? 'rotate-180' : ''}`} style={{ color: 'var(--color-muted)' }} />
                  )}
                </div>
                <div>
                  <p className="text-xs sm:text-sm mb-1 line-clamp-1" style={{ color: 'var(--color-muted)' }}>{kpi.title}</p>
                  <p className="text-xl sm:text-2xl lg:text-3xl font-bold" style={{ color: 'var(--color-text)' }}>{kpi.value}</p>
                </div>
              </Component>
            )
          })}
        </div>

        {/* Action Button + Lists Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-6">
          {/* Submit Deliverable Button - spans 1 column */}
          {currentProject && (
            <div className="lg:col-span-1">
              <button
                onClick={() => {
                  // Navigate to project lifecycle or open submit modal
                  navigate('/project-lifecycle')
                }}
                className="w-full h-full card rounded-lg sm:rounded-xl p-6 flex flex-col items-center justify-center gap-4 hover:shadow-xl transition-all group"
                style={{ borderColor: 'var(--color-border)' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--color-primary)'
                  e.currentTarget.style.backgroundColor = 'var(--color-primary-soft)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--color-border)'
                  e.currentTarget.style.backgroundColor = 'var(--color-surface)'
                }}
              >
                <div className="p-4 rounded-full" style={{ backgroundColor: 'var(--color-primary)' }}>
                  <Plus className="w-8 h-8 text-white" />
                </div>
                <div className="text-center">
                  <h3 className="text-lg font-bold mb-1" style={{ color: 'var(--color-text)' }}>تقديم تسليم جديد</h3>
                  <p className="text-sm" style={{ color: 'var(--color-muted)' }}>أضف تسليم جديد لمشروعك</p>
                </div>
              </button>
            </div>
          )}

          {/* Latest Submissions - spans 2 columns on desktop */}
          <div className={`card rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-6 ${currentProject ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h3 className="text-base sm:text-lg lg:text-xl font-bold flex items-center gap-2" style={{ color: 'var(--color-text)' }}>
                <Package className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" style={{ color: 'var(--color-primary)' }} />
                <span className="truncate">آخر التسليمات</span>
              </h3>
              {currentProject && (
                <Link
                  to="/deliverables"
                  className="text-xs sm:text-sm font-medium flex items-center gap-1 flex-shrink-0"
                  style={{ color: 'var(--color-primary)' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = 'var(--color-primary-dark)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = 'var(--color-primary)'
                  }}
                >
                  <span className="hidden sm:inline">{t('dashboard.viewAll')}</span>
                  <ArrowRight className={`w-3 h-3 sm:w-4 sm:h-4 ${isRTL ? 'rotate-180' : ''}`} />
                </Link>
              )}
            </div>

            {latestSubmissions.length > 0 ? (
              <div className="space-y-2 sm:space-y-3">
                {latestSubmissions.map((deliverable) => (
                  <Link
                    key={deliverable.id}
                    to={currentProject ? `/deliverables` : '#'}
                    className="block p-2 sm:p-3 rounded-lg border transition-all group"
                    style={{
                      borderColor: 'var(--color-border)',
                      backgroundColor: 'transparent'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = 'var(--color-primary)'
                      e.currentTarget.style.backgroundColor = 'var(--color-primary-soft)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = 'var(--color-border)'
                      e.currentTarget.style.backgroundColor = 'transparent'
                    }}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-medium text-sm sm:text-base line-clamp-1 group-hover:transition-colors" style={{ color: 'var(--color-text)' }}>
                        {deliverable.title}
                      </p>
                      {deliverable.evaluations && deliverable.evaluations.length > 0 ? (
                        <CheckCircle className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--color-success)' }} />
                      ) : (
                        <Clock className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--color-warning)' }} />
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs" style={{ color: 'var(--color-muted)' }}>
                        {new Date(deliverable.submittedDate).toLocaleDateString()}
                      </span>
                      {deliverable.evaluations && deliverable.evaluations.length > 0 && (
                        <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: 'var(--color-success)', color: 'white' }}>
                          تم التقييم
                        </span>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 sm:py-8" style={{ color: 'var(--color-muted)' }}>
                <Package className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-2" style={{ color: 'var(--color-border)' }} />
                <p className="text-xs sm:text-sm">لا توجد تسليمات بعد</p>
              </div>
            )}
          </div>

          {/* Notifications - spans 1 column on desktop */}
          <div className={`card rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-6 ${currentProject ? 'lg:col-span-1' : 'lg:col-span-1'}`}>
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h3 className="text-base sm:text-lg lg:text-xl font-bold flex items-center gap-2" style={{ color: 'var(--color-text)' }}>
                <Bell className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" style={{ color: 'var(--color-primary)' }} />
                <span className="truncate">{t('dashboard.recentNotifications')}</span>
              </h3>
              <Link
                to="/notifications"
                className="text-xs sm:text-sm font-medium flex items-center gap-1 flex-shrink-0"
                style={{ color: 'var(--color-primary)' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = 'var(--color-primary-dark)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = 'var(--color-primary)'
                }}
              >
                <span className="hidden sm:inline">{t('dashboard.viewAll')}</span>
                <ArrowRight className={`w-3 h-3 sm:w-4 sm:h-4 ${isRTL ? 'rotate-180' : ''}`} />
              </Link>
            </div>

            {recentNotifications.length > 0 ? (
              <div className="space-y-2 sm:space-y-3">
                {recentNotifications.map((notification) => (
                  <Link
                    key={notification.id}
                    to="/notifications"
                    className="block p-2 sm:p-3 rounded-lg border transition-all group"
                    style={{
                      borderColor: 'var(--color-border)',
                      backgroundColor: 'transparent'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = 'var(--color-primary)'
                      e.currentTarget.style.backgroundColor = 'var(--color-primary-soft)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = 'var(--color-border)'
                      e.currentTarget.style.backgroundColor = 'transparent'
                    }}
                  >
                    <p className="font-medium text-sm sm:text-base mb-1 line-clamp-2 group-hover:transition-colors" style={{ color: 'var(--color-text)' }}>
                      {notification.message}
                    </p>
                    <span className="text-xs" style={{ color: 'var(--color-muted)' }}>
                      {new Date(notification.createdDate).toLocaleDateString()}
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 sm:py-8" style={{ color: 'var(--color-muted)' }}>
                <Bell className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-2" style={{ color: 'var(--color-border)' }} />
                <p className="text-xs sm:text-sm">{t('dashboard.noNotifications')}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  // ========== SUPERVISOR DASHBOARD ==========
  if (userRole === 'supervisor') {

    const supervisorKPIs = [
      {
        title: 'بانتظار التقييم',
        value: deliverablesPendingReview.length,
        icon: Clock,
        link: '/supervisor/projects',
      },
      {
        title: 'مشاريع تحت إشرافي',
        value: supervisedProjects?.length || 0,
        icon: GraduationCap,
        link: '/supervisor/projects',
      },
      {
        title: 'متأخرة',
        value: overdueProjects.length,
        icon: AlertCircle,
        link: '/supervisor/projects',
      },
      {
        title: 'تقييمات هذا الأسبوع',
        value: thisWeekEvaluations,
        icon: CheckCircle,
        link: '/supervisor/projects',
      },
    ]

    // Review queue (projects with pending deliverables, last 5)
    const reviewQueue = projectsWithPendingDeliverables.slice(0, 5)

    // Near deadlines (projects with upcoming deadlines - simplified)
    const nearDeadlines = supervisedProjects
      ?.filter(p => p.status === 'InProgress')
      .slice(0, 3) || []

    const recentNotifications = notifications?.slice(0, 3) || []

    return (
      <div className="space-y-4 sm:space-y-6">
        {/* Welcome Section */}
        <div className="rounded-lg sm:rounded-xl p-4 sm:p-6 lg:p-8 text-white shadow-lg" style={{ backgroundColor: 'var(--color-primary)' }}>
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold mb-1 sm:mb-2">
            {t('dashboard.welcome')}, {user?.username || 'User'} 👋
          </h1>
          <p className="text-xs sm:text-sm lg:text-base" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>
            لوحة تحكم المشرف - إدارة المشاريع والتقييمات
          </p>
        </div>

        {/* KPIs Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
          {supervisorKPIs.map((kpi) => {
            const Icon = kpi.icon
            return (
              <Link
                key={kpi.title}
                to={kpi.link}
                className="group card rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-6 shadow-md hover:shadow-xl transition-all duration-300"
                style={{
                  borderColor: 'var(--color-border)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--color-primary)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--color-border)'
                }}
              >
                <div className="flex items-center justify-between mb-3 sm:mb-4">
                  <div className="p-2 sm:p-3 rounded-lg group-hover:scale-110 transition-transform" style={{ backgroundColor: 'var(--color-primary)' }}>
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-white" />
                  </div>
                  <ArrowRight className={`w-3 h-3 sm:w-4 sm:h-4 transition-colors ${isRTL ? 'rotate-180' : ''}`} style={{ color: 'var(--color-muted)' }} />
                </div>
                <div>
                  <p className="text-xs sm:text-sm mb-1 line-clamp-1" style={{ color: 'var(--color-muted)' }}>{kpi.title}</p>
                  <p className="text-xl sm:text-2xl lg:text-3xl font-bold" style={{ color: 'var(--color-text)' }}>{kpi.value}</p>
                </div>
              </Link>
            )
          })}
        </div>

        {/* Review Queue + Near Deadlines Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
          {/* Review Queue - spans 2 columns */}
          <div className="lg:col-span-2 card rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-6">
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h3 className="text-base sm:text-lg lg:text-xl font-bold flex items-center gap-2" style={{ color: 'var(--color-text)' }}>
                <Eye className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" style={{ color: 'var(--color-primary)' }} />
                <span className="truncate">قائمة المراجعة</span>
              </h3>
              <Link
                to="/supervisor/projects"
                className="text-xs sm:text-sm font-medium flex items-center gap-1 flex-shrink-0"
                style={{ color: 'var(--color-primary)' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = 'var(--color-primary-dark)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = 'var(--color-primary)'
                }}
              >
                <span className="hidden sm:inline">{t('dashboard.viewAll')}</span>
                <ArrowRight className={`w-3 h-3 sm:w-4 sm:h-4 ${isRTL ? 'rotate-180' : ''}`} />
              </Link>
            </div>

            {reviewQueue.length > 0 ? (
              <div className="space-y-2 sm:space-y-3">
                {reviewQueue.map((project) => (
                  <div
                    key={project.id}
                    className="p-2 sm:p-3 rounded-lg border transition-all group"
                    style={{
                      borderColor: 'var(--color-border)',
                      backgroundColor: 'transparent'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = 'var(--color-primary)'
                      e.currentTarget.style.backgroundColor = 'var(--color-primary-soft)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = 'var(--color-border)'
                      e.currentTarget.style.backgroundColor = 'transparent'
                    }}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-medium text-sm sm:text-base line-clamp-1" style={{ color: 'var(--color-text)' }}>
                        {project.title}
                      </p>
                      <button
                        onClick={() => navigate(`/supervisor/projects/${project.id}`)}
                        className="btn-primary text-xs px-3 py-1"
                      >
                        قيّم الآن
                      </button>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs px-2 py-1 rounded-full" style={getStatusColor(project.status)}>
                        {project.status}
                      </span>
                      <span className="text-xs" style={{ color: 'var(--color-muted)' }}>
                        {project.studentName || 'غير محدد'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 sm:py-8" style={{ color: 'var(--color-muted)' }}>
                <Eye className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-2" style={{ color: 'var(--color-border)' }} />
                <p className="text-xs sm:text-sm">لا توجد مشاريع تحتاج مراجعة</p>
              </div>
            )}
          </div>

          {/* Near Deadlines - spans 1 column */}
          <div className="lg:col-span-1 card rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-6">
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h3 className="text-base sm:text-lg lg:text-xl font-bold flex items-center gap-2" style={{ color: 'var(--color-text)' }}>
                <Calendar className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" style={{ color: 'var(--color-primary)' }} />
                <span className="truncate">مواعيد قريبة</span>
              </h3>
            </div>

            {nearDeadlines.length > 0 ? (
              <div className="space-y-2 sm:space-y-3">
                {nearDeadlines.map((project) => (
                  <Link
                    key={project.id}
                    to={`/supervisor/projects/${project.id}`}
                    className="block p-2 sm:p-3 rounded-lg border transition-all group"
                    style={{
                      borderColor: 'var(--color-border)',
                      backgroundColor: 'transparent'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = 'var(--color-primary)'
                      e.currentTarget.style.backgroundColor = 'var(--color-primary-soft)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = 'var(--color-border)'
                      e.currentTarget.style.backgroundColor = 'transparent'
                    }}
                  >
                    <p className="font-medium text-sm sm:text-base mb-1 line-clamp-1 group-hover:transition-colors" style={{ color: 'var(--color-text)' }}>
                      {project.title}
                    </p>
                    <span className="text-xs" style={{ color: 'var(--color-muted)' }}>
                      {project.studentName || 'غير محدد'}
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 sm:py-8" style={{ color: 'var(--color-muted)' }}>
                <Calendar className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-2" style={{ color: 'var(--color-border)' }} />
                <p className="text-xs sm:text-sm">لا توجد مواعيد قريبة</p>
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  if (userRole === 'staff') {

    const supervisorKPIs = [
      {
        title: 'بانتظار التقييم',
        value: deliverablesPendingReview.length,
        icon: Clock,
        link: '/supervisor/projects',
      },
      {
        title: 'اقتراحاتي',
        value: supervisedProjects?.length || 0,
        icon: GraduationCap,
        link: '/supervisor/projects',
      },
      {
        title: 'متأخرة',
        value: overdueProjects.length,
        icon: AlertCircle,
        link: '/supervisor/projects',
      },
      {
        title: 'تقييمات هذا الأسبوع',
        value: thisWeekEvaluations,
        icon: CheckCircle,
        link: '/supervisor/projects',
      },
    ]

    // Review queue (projects with pending deliverables, last 5)
    const reviewQueue = projectsWithPendingDeliverables.slice(0, 5)

    // Near deadlines (projects with upcoming deadlines - simplified)
    const nearDeadlines = supervisedProjects
      ?.filter(p => p.status === 'InProgress')
      .slice(0, 3) || []

    const recentNotifications = notifications?.slice(0, 3) || []

    return (
      <div className="space-y-4 sm:space-y-6">
        {/* Welcome Section */}
        <div className="rounded-lg sm:rounded-xl p-4 sm:p-6 lg:p-8 text-white shadow-lg" style={{ backgroundColor: 'var(--color-primary)' }}>
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold mb-1 sm:mb-2">
            {t('dashboard.welcome')}, {user?.username || 'User'} 👋
          </h1>
          <p className="text-xs sm:text-sm lg:text-base" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>
            لوحة تحكم الأكاديميين - إدارة المقترحات والتقييمات
          </p>
        </div>

        {/* KPIs Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
          {supervisorKPIs.map((kpi) => {
            const Icon = kpi.icon
            return (
              <Link
                key={kpi.title}
                to={kpi.link}
                className="group card rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-6 shadow-md hover:shadow-xl transition-all duration-300"
                style={{
                  borderColor: 'var(--color-border)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--color-primary)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--color-border)'
                }}
              >
                <div className="flex items-center justify-between mb-3 sm:mb-4">
                  <div className="p-2 sm:p-3 rounded-lg group-hover:scale-110 transition-transform" style={{ backgroundColor: 'var(--color-primary)' }}>
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-white" />
                  </div>
                  <ArrowRight className={`w-3 h-3 sm:w-4 sm:h-4 transition-colors ${isRTL ? 'rotate-180' : ''}`} style={{ color: 'var(--color-muted)' }} />
                </div>
                <div>
                  <p className="text-xs sm:text-sm mb-1 line-clamp-1" style={{ color: 'var(--color-muted)' }}>{kpi.title}</p>
                  <p className="text-xl sm:text-2xl lg:text-3xl font-bold" style={{ color: 'var(--color-text)' }}>{kpi.value}</p>
                </div>
              </Link>
            )
          })}
        </div>

        {/* Review Queue + Near Deadlines Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
          {/* Review Queue - spans 2 columns */}
          <div className="lg:col-span-2 card rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-6">
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h3 className="text-base sm:text-lg lg:text-xl font-bold flex items-center gap-2" style={{ color: 'var(--color-text)' }}>
                <Eye className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" style={{ color: 'var(--color-primary)' }} />
                <span className="truncate">قائمة المراجعة</span>
              </h3>
              <Link
                to="/supervisor/projects"
                className="text-xs sm:text-sm font-medium flex items-center gap-1 flex-shrink-0"
                style={{ color: 'var(--color-primary)' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = 'var(--color-primary-dark)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = 'var(--color-primary)'
                }}
              >
                <span className="hidden sm:inline">{t('dashboard.viewAll')}</span>
                <ArrowRight className={`w-3 h-3 sm:w-4 sm:h-4 ${isRTL ? 'rotate-180' : ''}`} />
              </Link>
            </div>

            {reviewQueue.length > 0 ? (
              <div className="space-y-2 sm:space-y-3">
                {reviewQueue.map((project) => (
                  <div
                    key={project.id}
                    className="p-2 sm:p-3 rounded-lg border transition-all group"
                    style={{
                      borderColor: 'var(--color-border)',
                      backgroundColor: 'transparent'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = 'var(--color-primary)'
                      e.currentTarget.style.backgroundColor = 'var(--color-primary-soft)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = 'var(--color-border)'
                      e.currentTarget.style.backgroundColor = 'transparent'
                    }}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-medium text-sm sm:text-base line-clamp-1" style={{ color: 'var(--color-text)' }}>
                        {project.title}
                      </p>
                      <button
                        onClick={() => navigate(`/supervisor/projects/${project.id}`)}
                        className="btn-primary text-xs px-3 py-1"
                      >
                        قيّم الآن
                      </button>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs px-2 py-1 rounded-full" style={getStatusColor(project.status)}>
                        {project.status}
                      </span>
                      <span className="text-xs" style={{ color: 'var(--color-muted)' }}>
                        {project.studentName || 'غير محدد'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 sm:py-8" style={{ color: 'var(--color-muted)' }}>
                <Eye className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-2" style={{ color: 'var(--color-border)' }} />
                <p className="text-xs sm:text-sm">لا توجد مشاريع تحتاج مراجعة</p>
              </div>
            )}
          </div>

          {/* Near Deadlines - spans 1 column */}
          <div className="lg:col-span-1 card rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-6">
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h3 className="text-base sm:text-lg lg:text-xl font-bold flex items-center gap-2" style={{ color: 'var(--color-text)' }}>
                <Calendar className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" style={{ color: 'var(--color-primary)' }} />
                <span className="truncate">مواعيد قريبة</span>
              </h3>
            </div>

            {nearDeadlines.length > 0 ? (
              <div className="space-y-2 sm:space-y-3">
                {nearDeadlines.map((project) => (
                  <Link
                    key={project.id}
                    to={`/supervisor/projects/${project.id}`}
                    className="block p-2 sm:p-3 rounded-lg border transition-all group"
                    style={{
                      borderColor: 'var(--color-border)',
                      backgroundColor: 'transparent'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = 'var(--color-primary)'
                      e.currentTarget.style.backgroundColor = 'var(--color-primary-soft)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = 'var(--color-border)'
                      e.currentTarget.style.backgroundColor = 'transparent'
                    }}
                  >
                    <p className="font-medium text-sm sm:text-base mb-1 line-clamp-1 group-hover:transition-colors" style={{ color: 'var(--color-text)' }}>
                      {project.title}
                    </p>
                    <span className="text-xs" style={{ color: 'var(--color-muted)' }}>
                      {project.studentName || 'غير محدد'}
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 sm:py-8" style={{ color: 'var(--color-muted)' }}>
                <Calendar className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-2" style={{ color: 'var(--color-border)' }} />
                <p className="text-xs sm:text-sm">لا توجد مواعيد قريبة</p>
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  const { data: allProjects, isLoading: projectsLoading } = useQuery('graduationProjects', graduationProjectsService.getAll)
  // ========== ADMIN DASHBOARD ==========
  const activeProjects = allProjects?.filter(p => p.status !== 'Completed' && p.status !== 'Cancelled').length || 0
  const completedProjects = allProjects?.filter(p => p.status === 'Completed').length || 0
  const newProposals = proposals?.filter(p => p.status === 'Draft' || p.status === 'Submitted').length || 0

  const adminKPIs = [
    {
      title: t('dashboard.stats.students'),
      value: students?.length || 0,
      icon: Users,
      link: '/students',
      permission: 'Students.Read'
    },
    {
      title: t('dashboard.stats.activeProjects'),
      value: activeProjects,
      icon: FolderKanban,
      link: '/projects',
      permission: 'Projects.Read'
    },
    {
      title: t('dashboard.stats.completedProjects'),
      value: completedProjects,
      icon: TrendingUp,
      link: '/projects',
      permission: 'Projects.Read'
    },
    {
      title: 'المقترحات الجديدة',
      value: newProposals,
      icon: FileText,
      link: '/proposals',
      permission: 'Proposals.Read'
    },
  ]

  const recentProjects = allProjects?.slice(0, 5) || []
  const recentNotifications = notifications?.slice(0, 5) || []

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Welcome Section */}
      <div className="rounded-lg sm:rounded-xl p-4 sm:p-6 lg:p-8 text-white shadow-lg" style={{ backgroundColor: 'var(--color-primary)' }}>
        <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold mb-1 sm:mb-2">
          {t('dashboard.welcome')}, {user?.username || 'User'} 👋
        </h1>
        <p className="text-xs sm:text-sm lg:text-base" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>
          {t('dashboard.title')}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
        {adminKPIs.map((stat) => {
          const Icon = stat.icon
          return (
            <Link
              key={stat.title}
              to={stat.link}
              className="group card rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-6 shadow-md hover:shadow-xl transition-all duration-300"
              style={{
                borderColor: 'var(--color-border)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--color-primary)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--color-border)'
              }}
            >
              <div className="flex items-center justify-between mb-3 sm:mb-4">
                <div className="p-2 sm:p-3 rounded-lg group-hover:scale-110 transition-transform" style={{ backgroundColor: 'var(--color-primary)' }}>
                  <Icon className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-white" />
                </div>
                <ArrowRight className={`w-3 h-3 sm:w-4 sm:h-4 transition-colors ${isRTL ? 'rotate-180' : ''}`} style={{ color: 'var(--color-muted)' }} />
              </div>
              <div>
                <p className="text-xs sm:text-sm mb-1 line-clamp-1" style={{ color: 'var(--color-muted)' }}>{stat.title}</p>
                <p className="text-xl sm:text-2xl lg:text-3xl font-bold" style={{ color: 'var(--color-text)' }}>{stat.value}</p>
              </div>
            </Link>
          )
        })}
      </div>

      {/* Recent Projects & Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Recent Projects */}
        <div className="card rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-6">
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <h3 className="text-base sm:text-lg lg:text-xl font-bold flex items-center gap-2" style={{ color: 'var(--color-text)' }}>
              <GraduationCap className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" style={{ color: 'var(--color-primary)' }} />
              <span className="truncate">{t('dashboard.recentProjects')}</span>
            </h3>
            <Link
              to="/projects"
              className="text-xs sm:text-sm font-medium flex items-center gap-1 flex-shrink-0"
              style={{ color: 'var(--color-primary)' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = 'var(--color-primary-dark)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = 'var(--color-primary)'
              }}
            >
              <span className="hidden sm:inline">{t('dashboard.viewAll')}</span>
              <ArrowRight className={`w-3 h-3 sm:w-4 sm:h-4 ${isRTL ? 'rotate-180' : ''}`} />
            </Link>
          </div>

          {recentProjects.length > 0 ? (
            <div className="space-y-2 sm:space-y-3">
              {recentProjects.map((project) => (
                <Link
                  key={project.id}
                  to={`/projects`}
                  className="block p-2 sm:p-3 rounded-lg border transition-all group"
                  style={{
                    borderColor: 'var(--color-border)',
                    backgroundColor: 'transparent'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'var(--color-primary)'
                    e.currentTarget.style.backgroundColor = 'var(--color-primary-soft)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'var(--color-border)'
                    e.currentTarget.style.backgroundColor = 'transparent'
                  }}
                >
                  <p className="font-medium text-sm sm:text-base mb-1 line-clamp-1 group-hover:transition-colors" style={{ color: 'var(--color-text)' }}>
                    {project.title}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs px-2 py-1 rounded-full" style={getStatusColor(project.status)}>
                      {project.status}
                    </span>
                    <span className="text-xs hidden sm:inline" style={{ color: 'var(--color-muted)' }}>
                      {t('dashboard.status')}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 sm:py-8" style={{ color: 'var(--color-muted)' }}>
              <GraduationCap className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-2" style={{ color: 'var(--color-border)' }} />
              <p className="text-xs sm:text-sm">{t('dashboard.noProjects')}</p>
            </div>
          )}
        </div>

        {/* Recent Notifications */}
        <div className="card rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-6">
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <h3 className="text-base sm:text-lg lg:text-xl font-bold flex items-center gap-2" style={{ color: 'var(--color-text)' }}>
              <Bell className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" style={{ color: 'var(--color-primary)' }} />
              <span className="truncate">{t('dashboard.recentNotifications')}</span>
            </h3>
            <Link
              to="/notifications"
              className="text-xs sm:text-sm font-medium flex items-center gap-1 flex-shrink-0"
              style={{ color: 'var(--color-primary)' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = 'var(--color-primary-dark)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = 'var(--color-primary)'
              }}
            >
              <span className="hidden sm:inline">{t('dashboard.viewAll')}</span>
              <ArrowRight className={`w-3 h-3 sm:w-4 sm:h-4 ${isRTL ? 'rotate-180' : ''}`} />
            </Link>
          </div>

          {recentNotifications.length > 0 ? (
            <div className="space-y-2 sm:space-y-3">
              {recentNotifications.map((notification) => (
                <Link
                  key={notification.id}
                  to="/notifications"
                  className="block p-2 sm:p-3 rounded-lg border transition-all group"
                  style={{
                    borderColor: 'var(--color-border)',
                    backgroundColor: 'transparent'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'var(--color-primary)'
                    e.currentTarget.style.backgroundColor = 'var(--color-primary-soft)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'var(--color-border)'
                    e.currentTarget.style.backgroundColor = 'transparent'
                  }}
                >
                  <p className="font-medium text-sm sm:text-base mb-1 line-clamp-2 group-hover:transition-colors" style={{ color: 'var(--color-text)' }}>
                    {notification.message}
                  </p>
                  <span className="text-xs" style={{ color: 'var(--color-muted)' }}>
                    {new Date(notification.createdDate).toLocaleDateString()}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 sm:py-8" style={{ color: 'var(--color-muted)' }}>
              <Bell className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-2" style={{ color: 'var(--color-border)' }} />
              <p className="text-xs sm:text-sm">{t('dashboard.noNotifications')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
