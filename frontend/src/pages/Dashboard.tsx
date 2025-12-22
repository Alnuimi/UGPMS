import { useQuery } from 'react-query'
import { Link } from 'react-router-dom'
import { useTranslation } from '../i18n/useTranslation'
import { useAuth } from '../auth/useAuth'
import { collegesService } from '../services/collegesService'
import { departmentsService } from '../services/departmentsService'
import { studentsService } from '../services/studentsService'
import { universityStaffService } from '../services/universityStaffService'
import { graduationProjectsService } from '../services/graduationProjectsService'
import { projectProposalsService } from '../services/projectProposalsService'
import { notificationsService } from '../services/notificationsService'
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
  TrendingUp
} from 'lucide-react'

export default function Dashboard() {
  const { t, dir } = useTranslation()
  const { user } = useAuth()
  const isRTL = dir === 'rtl'

  // Fetch all data
  const { data: colleges, isLoading: collegesLoading } = useQuery('colleges', collegesService.getAll)
  const { data: departments, isLoading: departmentsLoading } = useQuery('departments', departmentsService.getAll)
  const { data: students, isLoading: studentsLoading } = useQuery('students', studentsService.getAll)
  const { data: staff, isLoading: staffLoading } = useQuery('universityStaff', universityStaffService.getAll)
  const { data: projects, isLoading: projectsLoading } = useQuery('graduationProjects', graduationProjectsService.getAll)
  const { data: proposals, isLoading: proposalsLoading } = useQuery('proposals', projectProposalsService.getAll)
  
  // Get user's teams if student - we'll need to decode JWT or update backend to return studentId
  // For now, we'll skip this query if user is not a student
  const myTeams: any[] = [] // Disabled until we have studentId from backend
  const teamsLoading = false

  // Get user's notifications
  const { data: notifications, isLoading: notificationsLoading } = useQuery(
    ['notifications', user?.id],
    () => notificationsService.getUserNotifications(user!.id),
    { enabled: !!user?.id }
  )

  const isLoading = collegesLoading || departmentsLoading || studentsLoading || staffLoading || 
                   projectsLoading || proposalsLoading || teamsLoading || notificationsLoading

  const stats = [
    {
      title: t('dashboard.stats.colleges'),
      value: colleges?.length || 0,
      icon: Building2,
      color: 'bg-blue-500',
      bgGradient: 'from-blue-500 to-blue-600',
      link: '/colleges',
      permission: 'Colleges.Read'
    },
    {
      title: t('dashboard.stats.departments'),
      value: departments?.length || 0,
      icon: Building2,
      color: 'bg-indigo-500',
      bgGradient: 'from-indigo-500 to-indigo-600',
      link: '/departments',
      permission: 'Departments.Read'
    },
    {
      title: t('dashboard.stats.students'),
      value: students?.length || 0,
      icon: Users,
      color: 'bg-green-500',
      bgGradient: 'from-green-500 to-green-600',
      link: '/students',
      permission: 'Students.Read'
    },
    {
      title: t('dashboard.stats.staff'),
      value: staff?.length || 0,
      icon: UserCheck,
      color: 'bg-purple-500',
      bgGradient: 'from-purple-500 to-purple-600',
      link: '/staff',
      permission: 'UniversityStaff.Read'
    },
    {
      title: t('dashboard.stats.projects'),
      value: projects?.length || 0,
      icon: GraduationCap,
      color: 'bg-emerald-500',
      bgGradient: 'from-emerald-500 to-emerald-600',
      link: '/projects',
      permission: 'Projects.Read'
    },
    {
      title: t('dashboard.stats.activeProjects'),
      value: projects?.filter(p => p.status !== 'Completed' && p.status !== 'Cancelled').length || 0,
      icon: FolderKanban,
      color: 'bg-yellow-500',
      bgGradient: 'from-yellow-500 to-yellow-600',
      link: '/projects',
      permission: 'Projects.Read'
    },
    {
      title: t('dashboard.stats.completedProjects'),
      value: projects?.filter(p => p.status === 'Completed').length || 0,
      icon: TrendingUp,
      color: 'bg-teal-500',
      bgGradient: 'from-teal-500 to-teal-600',
      link: '/projects',
      permission: 'Projects.Read'
    },
    {
      title: t('dashboard.stats.teams'),
      value: myTeams?.length || 0,
      icon: UsersRound,
      color: 'bg-pink-500',
      bgGradient: 'from-pink-500 to-pink-600',
      link: '/teams',
      permission: 'Teams.Read'
    },
    {
      title: t('dashboard.stats.proposals'),
      value: proposals?.length || 0,
      icon: FileText,
      color: 'bg-orange-500',
      bgGradient: 'from-orange-500 to-orange-600',
      link: '/proposals',
      permission: 'Proposals.Read'
    },
  ]

  const recentProjects = projects?.slice(0, 5) || []
  const recentNotifications = notifications?.slice(0, 5) || []

  const getStatusColor = (status: string) => {
    const statusMap: Record<string, string> = {
      'Pending': 'bg-yellow-100 text-yellow-800',
      'InProgress': 'bg-blue-100 text-blue-800',
      'Completed': 'bg-green-100 text-green-800',
      'Cancelled': 'bg-red-100 text-red-800',
      'Approved': 'bg-emerald-100 text-emerald-800',
      'Rejected': 'bg-red-100 text-red-800',
      'Draft': 'bg-gray-100 text-gray-800',
      'Submitted': 'bg-blue-100 text-blue-800',
      'UnderReview': 'bg-yellow-100 text-yellow-800',
      'Defended': 'bg-purple-100 text-purple-800',
    }
    return statusMap[status] || 'bg-gray-100 text-gray-800'
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">{t('dashboard.loading')}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 rounded-lg sm:rounded-xl p-4 sm:p-6 lg:p-8 text-white shadow-lg">
        <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold mb-1 sm:mb-2">
          {t('dashboard.welcome')}, {user?.username || 'User'} 👋
        </h1>
        <p className="text-indigo-100 text-xs sm:text-sm lg:text-base">
          {t('dashboard.title')}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Link
              key={stat.title}
              to={stat.link}
              className="group bg-white rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-6 shadow-md hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-indigo-300"
            >
              <div className="flex items-center justify-between mb-3 sm:mb-4">
                <div className={`bg-gradient-to-br ${stat.bgGradient} p-2 sm:p-3 rounded-lg group-hover:scale-110 transition-transform`}>
                  <Icon className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-white" />
                </div>
                <ArrowRight className={`w-3 h-3 sm:w-4 sm:h-4 text-gray-400 group-hover:text-indigo-600 transition-colors ${isRTL ? 'rotate-180' : ''}`} />
              </div>
              <div>
                <p className="text-xs sm:text-sm text-gray-600 mb-1 line-clamp-1">{stat.title}</p>
                <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">{stat.value}</p>
              </div>
            </Link>
          )
        })}
      </div>

      {/* Recent Projects & Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Recent Projects */}
        <div className="bg-white rounded-lg sm:rounded-xl shadow-md border border-gray-100 p-3 sm:p-4 lg:p-6">
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <h3 className="text-base sm:text-lg lg:text-xl font-bold text-gray-900 flex items-center gap-2">
              <GraduationCap className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-600 flex-shrink-0" />
              <span className="truncate">{t('dashboard.recentProjects')}</span>
            </h3>
            <Link
              to="/projects"
              className="text-xs sm:text-sm text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1 flex-shrink-0"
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
                  className="block p-2 sm:p-3 rounded-lg border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-all group"
                >
                  <p className="font-medium text-sm sm:text-base text-gray-900 group-hover:text-indigo-700 mb-1 line-clamp-1">
                    {project.title}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(project.status)}`}>
                      {project.status}
                    </span>
                    <span className="text-xs text-gray-500 hidden sm:inline">
                      {t('dashboard.status')}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 sm:py-8 text-gray-500">
              <GraduationCap className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-2 text-gray-300" />
              <p className="text-xs sm:text-sm">{t('dashboard.noProjects')}</p>
            </div>
          )}
        </div>

        {/* Recent Notifications */}
        <div className="bg-white rounded-lg sm:rounded-xl shadow-md border border-gray-100 p-3 sm:p-4 lg:p-6">
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <h3 className="text-base sm:text-lg lg:text-xl font-bold text-gray-900 flex items-center gap-2">
              <Bell className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-600 flex-shrink-0" />
              <span className="truncate">{t('dashboard.recentNotifications')}</span>
            </h3>
            <Link
              to="/notifications"
              className="text-xs sm:text-sm text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1 flex-shrink-0"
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
                  className="block p-2 sm:p-3 rounded-lg border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-all group"
                >
                  <p className="font-medium text-sm sm:text-base text-gray-900 group-hover:text-indigo-700 mb-1 line-clamp-2">
                    {notification.message}
                  </p>
                  <span className="text-xs text-gray-500">
                    {new Date(notification.createdDate).toLocaleDateString()}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 sm:py-8 text-gray-500">
              <Bell className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-2 text-gray-300" />
              <p className="text-xs sm:text-sm">{t('dashboard.noNotifications')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
