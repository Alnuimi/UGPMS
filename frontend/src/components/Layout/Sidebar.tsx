import { NavLink } from 'react-router-dom'
import { useTranslation } from '../../i18n/useTranslation'
import { LayoutDashboard, Building2, Users, GraduationCap, UserCheck, UsersRound, FileText, Package, Bell, Workflow, X, ClipboardCheck, Palette } from 'lucide-react'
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
  { path: '/settings', labelKey: 'sidebar.settings', icon: Palette },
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
    <aside className="w-64 h-full shadow-md lg:shadow-lg overflow-y-auto" style={{ backgroundColor: 'var(--color-surface)' }}>
      {/* Close button for mobile */}
      {onClose && (
        <div className="lg:hidden flex items-center justify-between p-4 border-b" style={{ borderBottomColor: 'var(--color-border)' }}>
          <h2 className="font-bold" style={{ color: 'var(--color-text)' }}>{t('sidebar.menu') || 'Menu'}</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg transition-colors"
            style={{ 
              color: 'var(--color-text)',
              backgroundColor: 'transparent'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent'
            }}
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
                    `flex items-center ${isRTL ? 'space-x-reverse' : 'space-x-3'} px-4 py-3 rounded-lg transition-colors`
                  }
                  style={({ isActive }) => ({
                    backgroundColor: isActive ? 'var(--color-primary-soft)' : 'transparent',
                    color: isActive ? 'var(--color-primary-dark)' : 'var(--color-text)',
                    fontWeight: isActive ? 600 : 400
                  })}
                  onMouseEnter={(e) => {
                    const isActive = e.currentTarget.getAttribute('aria-current') === 'page'
                    if (!isActive) {
                      e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
                    }
                  }}
                  onMouseLeave={(e) => {
                    const isActive = e.currentTarget.getAttribute('aria-current') === 'page'
                    if (!isActive) {
                      e.currentTarget.style.backgroundColor = 'transparent'
                    }
                  }}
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
