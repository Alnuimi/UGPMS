import { NavLink } from 'react-router-dom'
import { useTranslation } from '../../i18n/useTranslation'
import { LayoutDashboard, Building2, Users, GraduationCap, UserCheck, UsersRound, FileText, Package, Bell, Workflow, X, ClipboardCheck } from 'lucide-react'
import { useAuth } from '../../auth/useAuth'

interface MenuItem {
  path: string
  labelKey: string
  icon: React.ComponentType<{ className?: string }>
  permission?: string
  role?: string
  anyPermission?: string[]
  anyRole?: string[]
}

interface SidebarProps {
  onClose?: () => void
}

const menuItems: MenuItem[] = [
  { path: '/dashboard', labelKey: 'sidebar.dashboard', icon: LayoutDashboard },
  { path: '/colleges', labelKey: 'sidebar.colleges', icon: Building2, permission: 'Colleges.Read' },
  { path: '/departments', labelKey: 'sidebar.departments', icon: Building2, permission: 'Departments.Read' },
  { path: '/students', labelKey: 'sidebar.students', icon: Users, permission: 'Students.Read' },
  { path: '/staff', labelKey: 'sidebar.staff', icon: UserCheck, permission: 'UniversityStaff.Read' },
  { path: '/project-lifecycle', labelKey: 'sidebar.projectLifecycle', icon: Workflow, permission: 'Projects.Read' },
  { path: '/teams', labelKey: 'sidebar.teams', icon: UsersRound, permission: 'Teams.Read' },
  { path: '/projects', labelKey: 'sidebar.projects', icon: GraduationCap, permission: 'Projects.Read' },
  { path: '/proposals', labelKey: 'sidebar.proposals', icon: FileText, permission: 'Proposals.Read' },
  { path: '/department-head/proposals', labelKey: 'sidebar.departmentHeadProposals', icon: ClipboardCheck, permission: 'Proposals.Read' },
  { path: '/supervisor/projects', labelKey: 'sidebar.supervisorProjects', icon: UserCheck, permission: 'UniversityStaff.Read' },
  { path: '/deliverables', labelKey: 'sidebar.deliverables', icon: Package, permission: 'Deliverables.Read' },
  { path: '/notifications', labelKey: 'sidebar.notifications', icon: Bell, permission: 'Notifications.Read' },
]

export default function Sidebar({ onClose }: SidebarProps) {
  const { hasPermission, hasRole, hasAnyPermission, hasAnyRole } = useAuth()
  const { t, dir } = useTranslation()
  const isRTL = dir === 'rtl'

  const filteredMenuItems = menuItems.filter((item) => {
    // If no permission/role requirement, show it
    if (!item.permission && !item.role && !item.anyPermission && !item.anyRole) {
      return true
    }

    // Check single permission
    if (item.permission && !hasPermission(item.permission)) {
      return false
    }

    // Check single role
    if (item.role && !hasRole(item.role)) {
      return false
    }

    // Check any permission
    if (item.anyPermission && item.anyPermission.length > 0 && !hasAnyPermission(item.anyPermission)) {
      return false
    }

    // Check any role
    if (item.anyRole && item.anyRole.length > 0 && !hasAnyRole(item.anyRole)) {
      return false
    }

    return true
  })

  return (
    <aside className="w-64 h-full bg-white shadow-md lg:shadow-lg overflow-y-auto">
      {/* Close button for mobile */}
      {onClose && (
        <div className="lg:hidden flex items-center justify-between p-4 border-b">
          <h2 className="font-bold text-gray-900">{t('sidebar.menu') || 'Menu'}</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}
      
      <nav className="p-4">
        <ul className="space-y-2">
          {filteredMenuItems.map((item) => {
            const Icon = item.icon
            return (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  onClick={() => onClose?.()} // Close sidebar on mobile when clicking a link
                  className={({ isActive }) =>
                    `flex items-center ${isRTL ? 'space-x-reverse' : 'space-x-3'} px-4 py-3 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-indigo-50 text-indigo-700 font-medium'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`
                  }
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  <span className="truncate">{t(item.labelKey)}</span>
                </NavLink>
              </li>
            )
          })}
        </ul>
      </nav>
    </aside>
  )
}
