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
  Eye,
  Presentation,
  Accessibility,
  ShieldBan,
  ActivitySquareIcon,
  GitCompareArrows,
  CheckCircleIcon,
  Layers2,
  LayersIcon,
  RectangleVerticalIcon,
  RotateCcwIcon,
  Edit,
  CircleSlash2Icon,
  ShieldClose
} from 'lucide-react'
import { GraduationProjectDto } from '../types/graduationProject'
import { DeliverableDto } from '../types/deliverable'
import { DepartmentHeadDashboard } from '../components/Dashboard/DepartmentHead/DepartmentHeadDashboard'

import { AdminDashboard } from '../components/Dashboard/Admin/AdminDashboard'
import { PendingDiscussionsWidget } from '../components/Dashboard/Supervisor/PendingDiscussionsWidget'

export default function Dashboard() {
  const { t, dir } = useTranslation()
  const { user, hasRole } = useAuth()
  const navigate = useNavigate()
  const isRTL = dir === 'rtl'

  // Determine user role
  const userRole = useMemo(() => {
    if (!user) return null
    if (user.userType === 'Admin') return 'admin'
    if (user.userType === 'Staff' && hasRole('Supervisor') && !hasRole('DepartmentHead')) return 'supervisor'
    if (user.userType === 'Staff' && hasRole('DepartmentHead')) return 'departmentHead'
    if (user.userType === 'Student') return 'student'
    if (user.userType === 'Staff') return 'staff' // Staff but not supervisor
    return null
  }, [user, hasRole])

  const studentId = useMemo(() => getStudentIdFromToken(), [])
  const staffId = useMemo(() => getStaffIdFromToken(), [])

  // Fetch all data (conditional based on role)
  // Note: specific dashboards now handle their own data fetching

  const { data: students, isLoading: studentsLoading } = useQuery('students', studentsService.getAll, { enabled: false })


  const { data: proposals, isLoading: proposalsLoading } = useQuery('proposals', projectProposalsService.getAll, { enabled: false })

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

  const isLoading = teamsLoading || notificationsLoading ||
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

  // ========== SYSTEM ADMIN DASHBOARD ==========
  if (userRole === 'admin') {
    return <AdminDashboard />
  }

  // ========== DEPARTMENT HEAD DASHBOARD ==========
  if (userRole === 'departmentHead') {
    return <DepartmentHeadDashboard />
  }

  // ========== STUDENT DASHBOARD ==========
  if (userRole === 'student') {
    const currentProject = myProjects?.[0] || null
    const projectDeliverables = (currentProject && allDeliverables) ? allDeliverables.filter(d => d.projectId === currentProject.id) : []
    const completedDeliverables = projectDeliverables.filter(d => d.evaluations && d.evaluations.filter(e => e.status === "Approved").length > 0)
    const pendingDeliverables = projectDeliverables.filter(d => !d.evaluations || d.evaluations.length === 0)
    const allProjectDeliverables = projectDeliverables.length
    const needEditDeliverables = projectDeliverables.filter(d => d.evaluations && d.evaluations.filter(e => e.status === "RevisionRequested").length > 0)
    const rejectedDeliverables = projectDeliverables.filter(d => d.evaluations && d.evaluations.filter(e => e.status === "Rejected").length > 0)



    // Calculate progress percentage
    const progressPercentage = projectDeliverables.length > 0
      ? Math.round((completedDeliverables.length / projectDeliverables.length) * 100)
      : 0

    // Find nearest deadline (simulated for UI based on submitted date if no deadline)
    const upcomingActions = projectDeliverables
      .filter(d => !d.evaluations || d.evaluations.length === 0)
      .sort((a, b) => new Date(a.submittedDate).getTime() - new Date(b.submittedDate).getTime())
      .slice(0, 2)

    const recentNotifications = notifications?.slice(0, 3) || []

    // Define timeline steps based on project status
    console.log(completedDeliverables)
    console.log(pendingDeliverables?.length)
    console.log(allProjectDeliverables)
    console.log(needEditDeliverables?.length)
    console.log(rejectedDeliverables?.length)

    const timelineSteps = [
      {
        key: 'building', status: (currentProject?.status !== "Draft"


        ) ? 'completed' : 'pending', icon: Presentation
      },
      { key: 'approvals', status: (currentProject?.status !== 'UnderReview') ? 'completed' : 'pending', icon: ShieldBan },
      { key: 'implementation', status: currentProject?.status === 'ScheduledForDiscussion' ? 'completed' : 'pending', icon: ActivitySquareIcon },
      { key: 'discussion', status: currentProject ? 'completed' : 'pending', icon: GitCompareArrows },
      { key: 'end', status: (currentProject?.status === 'InProgress' || currentProject?.status === 'Completed') ? 'active' : 'pending', icon: CheckCircleIcon },
      // { key: 'defense', status: currentProject?.status === 'Completed' ? 'completed' : 'pending', icon: GraduationCap },
    ]

    const deliverablesCounts = [
      // { key: 'all', color: ' var(--color-primary)', icon: LayersIcon, count: allProjectDeliverables },
      { key: 'approved', color: 'rgb(5 150 105 / var(--tw-text-opacity, 1))', icon: CheckCircle, count: completedDeliverables.length },
      { key: 'pending', color: 'rgb(217 119 6 / var(--tw-text-opacity, 1))', icon: RotateCcwIcon, count: pendingDeliverables?.length },
      { key: 'revision', color: 'rgb(234 88 12 / var(--tw-text-opacity, 1))', icon: Edit, count: needEditDeliverables?.length },
      { key: 'rejected', color: 'rgb(220 38 38 / var(--tw-text-opacity, 1))', icon: ShieldClose, count: rejectedDeliverables?.length },
    ]

    const hour = new Date().getHours()
    const greetingKey = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening'

    return (
      <div className="space-y-8">
        {/* Zen Luxury Hero Header */}
        <header className="relative overflow-hidden rounded-[2.5rem] p-8 sm:p-12 lg:p-14 bg-white border border-slate-100 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.05)] group"
          style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
          <div className="absolute inset-0 z-0 overflow-hidden">
            <div className="absolute top-0 right-0 w-[40rem] h-[40rem] bg-primary/5 rounded-full blur-[120px] animate-pulse"></div>
            <div className="absolute bottom-0 left-0 w-[30rem] h-[30rem] bg-accent/5 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '3s' }} ></div>
          </div>

          <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-12">
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-1000">
              <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-slate-50 border border-slate-100 shadow-sm group/badge hover:bg-white transition-all"
                style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
                <div className="w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_rgba(59,130,246,0.3)]" style={{ color: 'var(--color-muted)' }}></div>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500" style={{ color: 'var(--color-muted)' }}>
                  {t('dashboard.title')}
                </span>
                <span className="w-1 h-1 rounded-full bg-slate-300" style={{ color: 'var(--color-muted)' }}></span>
                <span className="text-[10px] font-bold text-slate-400" style={{ color: 'var(--color-muted)' }}>
                  {new Date().toLocaleDateString(dir === 'rtl' ? 'ar-SA' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
                </span>
              </div>

              <div className="space-y-3">
                <h1 className="text-2xl font-bold">
                  {t(`dashboard.${greetingKey}`)}<br />
                  <span className="text-2xl font-bold">
                    {user?.username?.split(' ')[0] || 'Student'}
                  </span> ✨
                </h1>
                <p className="text-sm sm:text-base text-slate-500 max-w-xl font-medium leading-relaxed  opacity-80" >
                  {currentProject ? t(`dashboard.projects.statusWithPutIcon.${currentProject.status}`) : t('studentDashboard.status.noProject')}
                  {/* {currentProject ? t(`dashboard.projects.statusWit PutIcon.Draft`)  : t('studentDashboard.status.noProject')} */}
                </p>
              </div>
            </div>

            {currentProject && (
              <div className="flex items-center gap-8 p-8 rounded-[2.5rem] bg-white border shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative overflow-hidden group/card hover:shadow-2xl hover:border-primary/10 transition-all duration-700 hover:scale-[1.01]"
                style={{ backgroundColor: 'var(--color-primary-soft)', border: '1px solid var(--color-border)' }}>
                <div className="relative flex-shrink-0">
                  <svg className="w-16 h-16 sm:w-20 sm:h-20 transform -rotate-90">
                    <circle cx="50%" cy="50%" r="30" stroke="var(--color-border)" strokeWidth="5" fill="transparent" />
                    <circle cx="50%" cy="50%" r="30" stroke="var(--color-primary-dark)" strokeWidth="6" fill="transparent"
                      strokeDasharray={2 * Math.PI * 30}
                      strokeDashoffset={2 * Math.PI * 30 * (1 - progressPercentage / 100)}
                      className="transition-all duration-[2000ms] ease-out"
                      strokeLinecap="round" />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-bold text-lg sm:text-xl text-slate-800 leading-none" style={{ color: 'var(--color-text)' }}>{progressPercentage}</span>
                    <span className="text-[7px] font-bold text-slate-400 uppercase tracking-tighter mt-1" style={{ color: 'var(--color-text)' }}>%</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="space-y-0.5">
                    <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400" style={{ color: 'var(--color-text)' }}>{t('studentDashboard.progress')}</p>
                    <p className="text-lg sm:text-xl font-black text-slate-800" style={{ color: 'var(--color-text)' }}>
                      {completedDeliverables.length} <span className="text-xs text-slate-300 font-medium mx-1" >/</span> {projectDeliverables.length}
                    </p>
                  </div>
                  <div className="px-2.5 py-1 rounded-lg bg-primary/5 text-[8px] font-black uppercase tracking-widest text-primary border border-primary/10 w-fit">
                    {t('common.deliverables')}
                  </div>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Dynamic Content Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">

          {/* Left: Project & Timeline */}
          <section className="lg:col-span-2 space-y-8" >
            <div className="card rounded-[2.5rem] p-8 bg-white border border-slate-100 shadow-sm relative overflow-hidden"
             style={{ backgroundColor: 'var(--color-surface)',borderColor: 'var(--color-border)'}}>
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-xl font-black flex items-center gap-3 text-slate-800" style={{ color: 'var(--color-text)' }}>
                  <div className="p-2.5 rounded-2xl bg-primary/5 text-primary shadow-inner" style={{ backgroundColor: 'var(--color-surface)' }}>
                    <FolderKanban className="w-5 h-5" style={{ color: 'var(--color-primary-dark)' }} />
                  </div>
                  {t('studentDashboard.projectStatus')}
                </h2>
                {currentProject?.status && (
                  <span className="px-4 py-1.5 rounded-full text-[13px] font-black  tracking-widest bg-primary/5 text-primary border border-primary/10 shadow-lg" style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text)', borderColor: 'var(--color-border)' }}>
                    {t(`dashboard.projects.status.${currentProject.status}`)}
                    {/* {t(`dashboard.projects.status.Draft`) } */}
                  </span>
                )}
              </div>

              {currentProject ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
                  <div className="space-y-8">
                    <div className="flex items-center gap-4 bg-slate-50/50 p-4 rounded-[1.5rem] border border-slate-100 transition-all hover:bg-white hover:shadow-md"
                      style={{ backgroundColor: 'var(--color-surface-2)', border: '1px solid var(--color-border)' }}>
                      <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ backgroundColor: 'var(--color-surface)' }}>
                        <CheckCircle className="w-6 h-6" style={{ color: 'var(--color-success)' }} />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-800" style={{ color: 'var(--color-text)' }}>{currentProject?.title}</p>
                        <p className="text-[11px] text-slate-500 font-bold uppercase tracking-wides" style={{ color: 'var(--color-muted)' }}>{t('studentDashboard.projectName')}</p>

                      </div>
                    </div>
                    <div className="space-y-3" >
                      <p className="text-[12px] text-slate-500 font-bold uppercase tracking-[0.15em] opacity-100">{t('studentDashboard.supervisorName')}</p>
                      <div className="flex items-center gap-4 bg-slate-50/50 p-4 rounded-[1.5rem] border border-slate-100 transition-all hover:bg-white hover:shadow-md"
                        style={{ backgroundColor: 'var(--color-surface-2)', border: '1px solid var(--color-border)' }}>
                        <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ backgroundColor: 'var(--color-surface)' }}>
                          <UserCheck className="w-6 h-6" style={{ color: 'var(--color-primary-dark)' }} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-800" style={{ color: 'var(--color-text)' }}>{currentProject?.supervisors?.[0]?.staffName || t('common.notSpecified')}</p>
                          <p className="text-[11px] text-slate-500 font-bold uppercase tracking-widest" style={{ color: 'var(--color-muted)' }}>{t('common.primary')}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col justify-center items-center text-center p-8 rounded-[2rem] bg-slate-50/50 border border-slate-100 shadow-inner group/stat relative overflow-hidden"
                    style={{ backgroundColor: 'var(--color-primary-soft)', border: '1px solid var(--color-border)' }}>
                    <p className="text-[13px] text-slate-500 font-bold uppercase tracking-widest mb-4 opacity-100">{t('studentDashboard.progress')}</p>
                    <div className="relative w-36 h-36 flex items-center justify-center">
                      <svg className="w-full h-full -rotate-90">
                        <circle cx="50%" cy="50%" r="65" stroke="var(--color-border)" strokeWidth="10" fill="transparent" />
                        <circle cx="50%" cy="50%" r="65" stroke="var(--color-primary-dark)" strokeWidth="10" fill="transparent"
                          strokeDasharray={408} strokeDashoffset={408 - (408 * progressPercentage) / 100} strokeLinecap="round"
                          className="transition-all duration-1000 ease-out" />
                      </svg>
                      <div className="absolute flex flex-col items-center">
                        <span className="text-3xl font-black text-slate-800 leading-none" style={{ color: 'var(--color-text)' }}>{progressPercentage}%</span>
                        <span className="text-[9px] text-slate-400 font-bold mt-1 uppercase tracking-widest" style={{ color: 'var(--color-text)' }}>{t('common.loading').split('.')[0]}</span>
                      </div>
                    </div>
                  </div>

                </div>
              ) : (
                <div className="text-center py-16 bg-slate-50/50 rounded-[2.5rem] border border-dashed border-slate-200">
                  <div className="p-5 rounded-full bg-warning/10 border border-warning/10 w-fit mx-auto mb-4">
                    <AlertCircle className="w-10 h-10 text-warning opacity-60" />
                  </div>
                  <h3 className="text-xl font-bold mb-2 text-slate-700">{t('studentDashboard.status.noProject')}</h3>
                  <Link to="/project-lifecycle" className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-white font-bold shadow-lg transition-all" style={{ backgroundColor: 'var(--color-primary)' }}>
                    {t('projectLifecycle.title')}
                    <ArrowRight className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} />
                  </Link>
                </div>
              )}
            </div>
               <div className="card rounded-[2.5rem] p-8 bg-white border border-slate-100 shadow-sm relative overflow-hidden"
              style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
              <h2 className="text-xl font-black mb-10 flex items-center gap-3 text-slate-800" style={{ color: 'var(--color-text)' }}>
                <div className="p-2.5 rounded-2xl bg-primary/5 text-primary shadow-inner" style={{ backgroundColor: 'var(--color-surface-2)' }}>
                  <ActivitySquareIcon className="w-5 h-5" style={{ color: 'var(--color-primary-dark)' }} />
                </div>
                {t('studentDashboard.deliverCount')}
              </h2>
              <div className="relative flex flex-col md:flex-row justify-between items-start md:items-center gap-8 px-4"
              >
                {/* <div className="hidden md:block absolute top-[25px] left-0 w-full h-[1px] bg-slate-50 z-0">
                  <div className="h-full bg-primary/30 transition-all duration-1000 rounded-full"
                    style={{ width: `${(timelineSteps.filter(s => s.status === 'completed').length / (timelineSteps.length - 1)) * 100}%` }}></div>
                </div> */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full">
                  {deliverablesCounts.map((step) => {
                    const Icon = step.icon;
                    return (
                      <div key={step.key}
                        className="card p-4 text-center cursor-pointer hover:shadow-md transition-all rounded-[2rem] group"
                        style={{ backgroundColor: 'var(--color-surface-2)', border: '1px solid var(--color-border)' }}
                      >
                        <div className="flex flex-col items-center gap-2">
                          <div className="p-3 rounded-2xl transition-transform group-hover:scale-110"
                            style={{ backgroundColor: 'var(--color-surface)', color: step.color }}
                          >
                            <Icon className="w-5 h-5" />
                          </div>
                          <div className="space-y-0.5">
                            <p className="text-lg font-black" style={{ color: 'var(--color-text)' }}>{step.count}</p>
                            <p className="text-[8px] font-bold uppercase tracking-widest opacity-60" style={{ color: 'var(--color-text)' }}>
                              {t(`deliverables.stats.${step.key}`)}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
            {/* Timeline */}
            <div className="card rounded-[2.5rem] p-8 bg-white border border-slate-100 shadow-sm relative overflow-hidden"
              style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
              <h2 className="text-xl font-black mb-10 flex items-center gap-3 text-slate-800" style={{ color: 'var(--color-text)' }}>
                <div className="p-2.5 rounded-2xl bg-primary/5 text-primary shadow-inner" style={{ backgroundColor: 'var(--color-surface-2)' }}>
                  <Clock className="w-5 h-5" style={{ color: 'var(--color-primary-dark)' }} />
                </div>
                {t('studentDashboard.timeline')}
              </h2>
              <div className="relative flex flex-col md:flex-row justify-between items-start md:items-center gap-8 px-4">
                {/* <div className="hidden md:block absolute top-[25px] left-0 w-full h-[1px] bg-slate-50 z-0">
                  <div className="h-full bg-primary/30 transition-all duration-1000 rounded-full"
                    style={{ width: `${(timelineSteps.filter(s => s.status === 'completed').length / (timelineSteps.length - 1)) * 100}%` }}></div>
                </div> */}
                {timelineSteps.map((step) => {
                  const Icon = step.icon;
                  const isActive = step.status === 'active';
                  const isCompleted = step.status === 'completed';
                  return (
                    <div key={step.key} className={`relative z-10 flex md:flex-col items-center gap-4 md:gap-4 flex-1 transition-all duration-500 ${!isActive && !isCompleted ? 'opacity-40 grayscale' : 'opacity-100'}`}>
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-500 border ${isCompleted ? 'bg-primary/5 border-primary/20 text-primary' : isActive ? 'bg-primary text-white shadow-xl shadow-primary/20 scale-110' : 'bg-slate-50 border-slate-200 text-slate-400'}`}

                      >
                        {isCompleted ? <Icon className="w-6 h-6" style={{ color: 'var(--color-primary-dark)' }} /> : <Icon className="w-5 h-5" style={{ color: 'var(--color-warning)' }} />}
                      </div>
                      <div className="text-right md:text-center">
                        <p className={`text-[11px] font-bold tracking-tight ${isActive ? 'text-primary font-black' : 'text-slate-600'}`}>{t(`studentDashboard.timelineSteps.${step.key}`)}</p>
                        <p className="text-[8px] font-bold uppercase opacity-40">{isCompleted ? t('common.success') : isActive ? t('common.loading').split('.')[0] : t('dashboard.status')}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
           
          </section>

          {/* Right Column */}
          <aside className="space-y-8">
            {currentProject && (
              <button onClick={() => navigate('/project-lifecycle')}
                className="w-full group relative overflow-hidden rounded-[2rem] p-8  border border-slate-200 shadow-[0_10px_30px_-5px_rgba(0,0,0,0.05)] transition-all hover:scale-[1.02] active:scale-98"
                style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="relative z-10 flex flex-col items-center text-center gap-4">
                  <div className="p-4 rounded-2xl text-white shadow-lg group-hover:rotate-12 transition-all duration-500" style={{ backgroundColor: 'var(--color-primary-dark)' }}>
                    <Plus className="w-8 h-8" strokeWidth={2.5} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold flex items-center gap-2">{t('studentDashboard.submitDeliverable')}</h3>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{t('common.next')}</p>
                  </div>
                </div>
              </button>
            )}

            <div className="card rounded-[2.5rem] p-6 bg-white border border-slate-100 shadow-sm "
              style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', color: 'var(--color-mute)' }}>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-black flex items-center gap-2.5 text-slate-800"
                  style={{ color: 'var(--color-mute)' }}>
                  <div className="p-2 rounded-xl text-warning shadow-inner" style={{ backgroundColor: 'rgba(249, 115, 22, 0.1)', color: 'var(--color-warning)' }}>
                    <Calendar className="w-5 h-5" />
                  </div>
                  {t('studentDashboard.upcomingActions')}
                </h3>
                <Link to="/deliverables" className="text-[9px] text-primary uppercase font-black hover:underline">{t('dashboard.viewAll')}</Link>
              </div>
              <div className="space-y-4" style={{ backgroundColor: 'var(--color-surface)' }}>
                {upcomingActions.length > 0 ? (
                  upcomingActions.map(action => (
                    <div key={action.id} className="p-4 rounded-[1.25rem] border border-slate-50 bg-slate-50/30 hover:bg-white hover:shadow-md transition-all group cursor-pointer relative overflow-hidden"
                      onClick={() => navigate('/deliverables')} style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }}>
                      <div className="absolute top-0 left-0 w-1 h-full bg-primary/10 group-hover:bg-primary transition-colors"></div>
                      <p className="text-[13px] font-bold text-slate-700 mb-2 group-hover:text-primary transition-colors" style={{ color: 'var(--color-mute)' }}>{action.title}</p>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400"
                          style={{ color: 'var(--color-accent)' }}>
                          {new Date(action.submittedDate).toLocaleDateString(dir === 'rtl' ? 'ar-SA' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider" style={{ backgroundColor: 'rgba(249, 115, 22, 0.1)', color: 'var(--color-warning)' }}>{t('deliverables.status.pending')}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 bg-slate-50/50 rounded-[1.25rem] border border-dashed border-slate-200"
                    style={{ backgroundColor: 'var(--color-surface)' }}>
                    <p className="text-[12px] text-slate-400 font-bold px-4" style={{ color: 'var(--color-mute)' }}>{t('studentDashboard.noUpcomingActions')}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="card rounded-[2.5rem] p-6 bg-white border border-slate-100 shadow-sm"
              style={{ backgroundColor: 'var(--color-surface)' }}>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-black flex items-center gap-2.5 text-slate-800"
                  style={{ color: 'var(--color-mute)' }}>
                  <div className="p-2 rounded-xl text-primary shadow-inner" style={{ backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-primary)' }}>
                    <Bell className="w-5 h-5" />
                  </div>
                  {t('dashboard.recentNotifications')}
                </h3>
                <Link to="/notifications" className="text-[9px] text-primary uppercase font-black hover:underline">{t('dashboard.viewAll')}</Link>
              </div>
              <div className="space-y-3"
                style={{ backgroundColor: 'var(--color-surface)' }}>
                {recentNotifications.length > 0 ? (
                  recentNotifications.map(notification => (
                    <div key={notification.id} className="flex gap-4 items-start p-3 rounded-xl hover:bg-slate-50 transition-all group"
                      style={{ backgroundColor: 'var(--color-surface-2)' }}>
                      <div className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0 shadow-[0_0_8px_rgba(var(--color-primary-rgb),0.3)]" />
                      <div className="space-y-1" >
                        <p className="text-[13px] font-bold text-slate-700 leading-snug"
                          style={{ color: 'var(--color-mute)' }}>{notification.message}</p>
                        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tighter"
                          style={{ color: 'var(--color-accent)' }}> {new Date(notification.createdDate).toLocaleDateString(dir === 'rtl' ? 'ar-SA' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 bg-slate-50/50 rounded-[1.25rem] border border-dashed border-slate-200">
                    <p className="text-[12px] text-slate-400 font-bold">{t('dashboard.noNotifications')}</p>
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    )
  }

  // ========== SUPERVISOR DASHBOARD ==========
  if (userRole === 'supervisor') {

    const supervisorKPIs = [
      {
        title: t('supervisorDashboard.kpis.pendingReviews'),
        value: deliverablesPendingReview.length,
        icon: Clock,
        link: '/supervisor/projects',
        color: 'warning'
      },
      {
        title: t('supervisorDashboard.kpis.activeProjects'),
        value: supervisedProjects?.length || 0,
        icon: GraduationCap,
        link: '/supervisor/projects',
        color: 'primary'
      },
      {
        title: t('supervisorDashboard.kpis.overdue'),
        value: overdueProjects.length,
        icon: AlertCircle,
        link: '/supervisor/projects',
        color: 'danger'
      },
      {
        title: t('supervisorDashboard.kpis.evaluationsThisWeek'),
        value: thisWeekEvaluations,
        icon: CheckCircle,
        link: '/supervisor/projects',
        color: 'success'
      },
    ]

    // Review queue (projects with pending deliverables, last 5)
    const reviewQueue = projectsWithPendingDeliverables.slice(0, 5)

    // Near deadlines (projects with upcoming deadlines - simplified)
    const nearDeadlines = supervisedProjects
      ?.filter(p => p.status === 'InProgress')
      .slice(0, 3) || []

    const recentNotifications = notifications?.slice(0, 3) || []
      const hour = new Date().getHours()
    const greetingKey = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening'
    return (
      <div className="space-y-8 animate-in fade-in duration-700">
        {/* Zen-Style Luxury Hero Header - Supervisor */}
        <header className="relative overflow-hidden rounded-[2.5rem] p-8 sm:p-12 lg:p-14 bg-white border border-slate-100 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.05)] group"
        style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
          <div className="absolute inset-0 z-0 overflow-hidden">
            <div className="absolute top-0 right-0 w-[40rem] h-[40rem] bg-primary/5 rounded-full blur-[120px] animate-pulse"></div>
            <div className="absolute bottom-0 left-0 w-[30rem] h-[30rem] bg-accent/5 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '3s' }}></div>
          </div>

          <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-8">
            <div className="space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-50 border border-slate-100 shadow-sm"
               style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
                <div className="w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_rgba(59,130,246,0.3)]" style={{ color: 'var(--color-muted)' }}></div>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500" style={{ color: 'var(--color-muted)' }}>
                  {t('dashboard.title')}
                </span>
                <span className="w-1 h-0.5 rounded-full bg-slate-300"style={{ color: 'var(--color-muted)' }}></span>
                <span className="text-[10px] font-bold text-slate-400" style={{ color: 'var(--color-muted)' }}>
                  {new Date().toLocaleDateString(dir === 'rtl' ? 'ar-SA' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
                </span>
              </div>

              <div className="space-y-2">
                <h1 className="text-2xl font-bold">
                  {t(`dashboard.${greetingKey}`)},<br />
                  <span className="text-2xl font-bold">
                    {user?.username || 'Supervisor'}
                  </span> 👋
                </h1>
                <p className="text-sm sm:text-base text-slate-500 max-w-xl font-medium leading-relaxed  opacity-80">
                  {t('supervisorDashboard.subtitle')}
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              {/* Quick stats or actions if needed */}
              <div className="flex items-center gap-8 p-8 rounded-[2.5rem] bg-white border shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative overflow-hidden group/card hover:shadow-2xl hover:border-primary/10 transition-all duration-700 hover:scale-[1.01]"
                style={{ backgroundColor: 'var(--color-primary-soft)', border: '1px solid var(--color-border)' }}
              >
                <div className="p-2.5 rounded-2xl bg-primary/5 text-primary shadow-inner"
                style={{backgroundColor:'white'}}
                >
                  <TrendingUp className="w-5 h-5" 
                    style={{color:'var(--color-primary-dark)'}}
                  />
                </div>
                <div>
                  <p className="text-[15px] font-bold text-slate-400 uppercase tracking-widest"
                     style={{ color: 'var(--color-text)' }}
                    >{t('supervisorDashboard.kpis.evaluationsThisWeek')}</p>
                  <p className="text-xl font-black text-slate-800">{thisWeekEvaluations}</p>
                </div>
              </div>
            </div>
          </div>
        </header >

        {/* KPIs Grid */}
        < div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-6" >
          {
            supervisorKPIs.map((kpi) => {
              const Icon = kpi.icon
              const colorVar = `var(--color-${kpi.color})`
              const bgVar = `var(--color-${kpi.color}-soft)` // Fallback to transparent if not exists

              return (
                <Link
                  key={kpi.title}
                  to={kpi.link}
                  className="group card rounded-3xl p-5 sm:p-6 lg:p-7 shadow-sm hover:shadow-xl transition-all duration-500 border border-slate-100 hover:scale-[1.02]"
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = colorVar
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'var(--color-border)'
                  }}
                >
                  <div className="flex items-center justify-between mb-5">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-500"
                      style={{
                        backgroundColor: kpi.color === 'primary' ? 'var(--color-primary-soft)' : `${colorVar}15`,
                        color: colorVar
                      }}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <ArrowRight className={`w-4 h-4 transition-all group-hover:translate-x-1 ${isRTL ? 'rotate-180 group-hover:-translate-x-1' : ''}`} style={{ color: 'var(--color-muted)' }} />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.1em] mb-1.5 opacity-60" style={{ color: 'var(--color-muted)' }}>{kpi.title}</p>
                    <p className="text-2xl sm:text-3xl font-black text-slate-800">{kpi.value}</p>
                  </div>
                </Link>
              )
            })
          }
        </div >

        {/* Review Queue + Near Deadlines Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Review Queue - spans 2 columns */}
          <div className="lg:col-span-2 card rounded-[2rem] p-8 shadow-sm relative overflow-hidden">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-xl font-black flex items-center gap-3 text-slate-800">
                <div className="p-2.5 rounded-2xl shadow-inner" style={{ backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-primary)' }}>
                  <Eye className="w-5 h-5" />
                </div>
                <span>{t('supervisorDashboard.reviewQueue')}</span>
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

            {
              reviewQueue.length > 0 ? (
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
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-extrabold text-sm sm:text-base group-hover:text-primary transition-colors line-clamp-1" style={{ color: 'var(--color-text)' }}>
                          {project.title}
                        </p>
                        <button
                          onClick={() => navigate(`/supervisor/projects/${project.id}`)}
                          className="btn-primary text-[10px] px-3 py-1 font-black uppercase tracking-wider shadow-none hover:shadow-lg active:scale-95"
                        >
                          {t('supervisorDashboard.evaluateNow')}
                        </button>
                      </div>
                      <div className="flex items-center justify-between opacity-80 group-hover:opacity-100 transition-opacity">
                        <span className="text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border border-border/50" style={getStatusColor(project.status)}>
                          {project.status}
                        </span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">
                          {project.studentName || t('common.notSpecified')}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 sm:py-8" style={{ color: 'var(--color-muted)' }}>
                  <Eye className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-2" style={{ color: 'var(--color-border)' }} />
                  <p className="text-xs sm:text-sm">{t('supervisorDashboard.noPendingReviews')}</p>
                </div>
              )
            }
          </div>

          {/* Near Deadlines - spans 1 column */}
          <div className="lg:col-span-1 card rounded-[2rem] p-8 shadow-sm relative overflow-hidden">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-xl font-black flex items-center gap-3 text-slate-800">
                <div className="p-2.5 rounded-2xl shadow-inner" style={{ backgroundColor: 'rgba(249, 115, 22, 0.1)', color: 'var(--color-warning)' }}>
                  <Calendar className="w-5 h-5" />
                </div>
                <span>{t('supervisorDashboard.deadlines')}</span>
              </h3>
            </div>

            {
              nearDeadlines.length > 0 ? (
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
                        {project.studentName || t('common.notSpecified')}
                      </span>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 sm:py-8" style={{ color: 'var(--color-muted)' }}>
                  <Calendar className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-2" style={{ color: 'var(--color-border)' }} />
                  <p className="text-xs sm:text-sm">{t('supervisorDashboard.noUpcomingDeadlines')}</p>
                </div>
              )
            }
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
      <div className="space-y-8 animate-in fade-in duration-700">
        {/* Zen-Style Luxury Hero Header - Staff */}
        <header className="relative overflow-hidden rounded-[2.5rem] p-6 sm:p-10 lg:p-12 bg-white border border-slate-100 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.05)] group">
          <div className="absolute inset-0 z-0 overflow-hidden">
            <div className="absolute top-0 right-0 w-[40rem] h-[40rem] bg-primary/5 rounded-full blur-[120px] animate-pulse"></div>
            <div className="absolute bottom-0 left-0 w-[30rem] h-[30rem] bg-accent/5 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '3s' }}></div>
          </div>

          <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-8">
            <div className="space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-50 border border-slate-100 shadow-sm">
                <div className="w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_rgba(59,130,246,0.3)]"></div>
                <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500">
                  {t('dashboard.title')}
                </span>
                <span className="w-0.5 h-0.5 rounded-full bg-slate-200"></span>
                <span className="text-[10px] font-bold text-slate-400">
                  {new Date().toLocaleDateString(dir === 'rtl' ? 'ar-SA' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
                </span>
              </div>

              <div className="space-y-2">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight">
                  {t('dashboard.welcome')},<br />
                  <span className="text-primary italic">
                    {user?.username || 'Staff'}
                  </span> 👋
                </h1>
                <p className="text-sm sm:text-base text-slate-500 max-w-xl font-medium italic opacity-80">
                  {t('supervisorDashboard.subtitle')}
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="hidden sm:flex items-center gap-4 p-5 rounded-2xl bg-slate-50 border border-slate-100">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                  <CheckCircle className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t('supervisorDashboard.kpis.evaluationsThisWeek')}</p>
                  <p className="text-xl font-black text-slate-800">{thisWeekEvaluations}</p>
                </div>
              </div>
            </div>
          </div>
        </header>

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
                <span className="truncate">{t('supervisorDashboard.reviewQueue')}</span>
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
                        {t('supervisorDashboard.evaluateNow')}
                      </button>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs px-2 py-1 rounded-full" style={getStatusColor(project.status)}>
                        {project.status}
                      </span>
                      <span className="text-xs" style={{ color: 'var(--color-muted)' }}>
                        {project.studentName || t('common.notSpecified')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 sm:py-8" style={{ color: 'var(--color-muted)' }}>
                <Eye className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-2" style={{ color: 'var(--color-border)' }} />
                <p className="text-xs sm:text-sm">{t('supervisorDashboard.noPendingReviews')}</p>
              </div>
            )}
          </div>

          {/* Near Deadlines - spans 1 column */}
          <div className="lg:col-span-1 card rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-6">
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h3 className="text-base sm:text-lg lg:text-xl font-bold flex items-center gap-2" style={{ color: 'var(--color-text)' }}>
                <Calendar className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" style={{ color: 'var(--color-primary)' }} />
                <span className="truncate">{t('supervisorDashboard.deadlines')}</span>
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
                      {project.studentName || t('common.notSpecified')}
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 sm:py-8" style={{ color: 'var(--color-muted)' }}>
                <Calendar className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-2" style={{ color: 'var(--color-border)' }} />
                <p className="text-xs sm:text-sm">{t('supervisorDashboard.noUpcomingDeadlines')}</p>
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
      permission: 'Students.Read',
      color: 'primary'
    },
    {
      title: t('dashboard.stats.activeProjects'),
      value: activeProjects,
      icon: FolderKanban,
      link: '/projects',
      permission: 'Projects.Read',
      color: 'accent'
    },
    {
      title: t('dashboard.stats.completedProjects'),
      value: completedProjects,
      icon: TrendingUp,
      link: '/projects',
      permission: 'Projects.Read',
      color: 'success'
    },
    {
      title: t('dashboard.stats.proposals'),
      value: newProposals,
      icon: FileText,
      link: '/proposals',
      permission: 'Proposals.Read',
      color: 'warning'
    },
  ]

  const recentProjects = allProjects?.slice(0, 5) || []
  const recentNotifications = notifications?.slice(0, 5) || []

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Zen-Style Luxury Hero Header - Admin */}
      <header className="relative overflow-hidden rounded-[2.5rem] p-6 sm:p-10 lg:p-12 bg-white border border-slate-100 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.05)] group">
        <div className="absolute inset-0 z-0 overflow-hidden">
          <div className="absolute top-0 right-0 w-[40rem] h-[40rem] bg-primary/5 rounded-full blur-[120px] animate-pulse"></div>
          <div className="absolute bottom-0 left-0 w-[30rem] h-[30rem] bg-accent/5 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '3s' }}></div>
        </div>

        <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-8">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-50 border border-slate-100 shadow-sm">
              <div className="w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_rgba(59,130,246,0.3)]"></div>
              <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500">
                {t('dashboard.title')}
              </span>
              <span className="w-0.5 h-0.5 rounded-full bg-slate-200"></span>
              <span className="text-[10px] font-bold text-slate-400">
                {new Date().toLocaleDateString(dir === 'rtl' ? 'ar-SA' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
              </span>
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight">
                {t('dashboard.welcome')},<br />
                <span className="text-primary italic">
                  {user?.username || 'Admin'}
                </span> 👋
              </h1>
              <p className="text-sm sm:text-base text-slate-500 max-w-xl font-medium italic opacity-80">
                {t('adminDashboard.subtitle')}
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
        {adminKPIs.map((stat) => {
          const Icon = stat.icon
          const colorVar = `var(--color-${stat.color})`

          return (
            <Link
              key={stat.title}
              to={stat.link}
              className="group card rounded-3xl p-5 sm:p-6 shadow-sm hover:shadow-xl transition-all duration-500 border border-slate-100 hover:scale-[1.02]"
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = colorVar
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--color-border)'
              }}
            >
              <div className="flex items-center justify-between mb-5">
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-500"
                  style={{
                    backgroundColor: stat.color === 'primary' ? 'var(--color-primary-soft)' : `${colorVar}15`,
                    color: colorVar
                  }}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <ArrowRight className={`w-4 h-4 transition-all group-hover:translate-x-1 ${isRTL ? 'rotate-180 group-hover:-translate-x-1' : ''}`} style={{ color: 'var(--color-muted)' }} />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.1em] mb-1.5 opacity-60" style={{ color: 'var(--color-muted)' }}>{stat.title}</p>
                <p className="text-2xl sm:text-3xl font-black text-slate-800">{stat.value}</p>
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
