import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Building2, Users, GraduationCap, UserCheck, UsersRound, FileText, Package, Bell, Workflow } from 'lucide-react'

const menuItems = [
  { path: '/dashboard', label: 'لوحة التحكم', icon: LayoutDashboard },
  { path: '/colleges', label: 'الكليات', icon: Building2 },
  { path: '/departments', label: 'الأقسام', icon: Building2 },
  { path: '/students', label: 'الطلاب', icon: Users },
  { path: '/staff', label: 'أعضاء هيئة التدريس', icon: UserCheck },
  { path: '/project-lifecycle', label: 'دورة حياة المشروع', icon: Workflow },
  { path: '/teams', label: 'الفرق', icon: UsersRound },
  { path: '/projects', label: 'مشاريع التخرج', icon: GraduationCap },
  { path: '/proposals', label: 'مقترحات المشاريع', icon: FileText },
  { path: '/deliverables', label: 'Deliverables', icon: Package },
  { path: '/notifications', label: 'الإشعارات', icon: Bell },
]

export default function Sidebar() {
  return (
    <aside className="w-64 bg-white shadow-md min-h-[calc(100vh-80px)]">
      <nav className="p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon
            return (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center space-x-3 space-x-reverse px-4 py-3 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-primary-50 text-primary-700 font-medium'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`
                  }
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </NavLink>
              </li>
            )
          })}
        </ul>
      </nav>
    </aside>
  )
}

