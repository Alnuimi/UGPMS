import { useState, useEffect, useCallback, useRef } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from '../../i18n/useTranslation'
import { 
  LayoutDashboard, 
  Building2, 
  Users, 
  GraduationCap, 
  UserCheck, 
  UsersRound, 
  FileText, 
  Package, 
  Bell, 
  Workflow, 
  X, 
  ClipboardCheck, 
  Palette,
  ChevronDown,
  Settings,
  Briefcase,
  User,
  LogOut,
  Globe,
  Menu,
  Shield
} from 'lucide-react'
import { useAuth } from '../../auth/useAuth'
import NotificationBell from '../NotificationBell'
import toast from 'react-hot-toast'

// ============================================================================
// Types
// ============================================================================

interface MenuItem {
  path: string
  labelKey: string
  icon: React.ComponentType<{ className?: string }>
  permission?: string
  role?: string
  anyPermission?: string[]
  anyRole?: string[]
}

interface MenuGroup {
  id: string
  labelKey: string
  icon: React.ComponentType<{ className?: string }>
  items: MenuItem[]
  requiresPermission?: boolean
}

interface SidebarProps {
  onClose?: () => void
  isCollapsed?: boolean
  onMenuClick?: () => void
}

// ============================================================================
// Menu Configuration
// ============================================================================

const menuGroups: MenuGroup[] = [
  {
    id: 'dashboard',
    labelKey: 'sidebar.groups.dashboard',
    icon: LayoutDashboard,
    items: [
      { path: '/dashboard', labelKey: 'sidebar.dashboard', icon: LayoutDashboard },
    ]
  },
  {
    id: 'projects',
    labelKey: 'sidebar.groups.projectManagement',
    icon: Briefcase,
    requiresPermission: true,
    items: [
      { path: '/project-lifecycle', labelKey: 'sidebar.projectLifecycle', icon: Workflow, permission: 'Projects.Read' },
      { path: '/projects', labelKey: 'sidebar.projects', icon: GraduationCap, permission: 'Projects.Read' },
      { path: '/proposals', labelKey: 'sidebar.proposals', icon: FileText, permission: 'Proposals.Read' },
      { path: '/department-head/proposals', labelKey: 'sidebar.departmentHeadProposals', icon: ClipboardCheck, permission: 'Proposals.Read' },
      { path: '/supervisor/projects', labelKey: 'sidebar.supervisorProjects', icon: UserCheck, permission: 'UniversityStaff.Read' },
    ]
  },
  {
    id: 'deliverables',
    labelKey: 'sidebar.groups.deliverablesTracking',
    icon: Package,
    requiresPermission: true,
    items: [
      { path: '/deliverables', labelKey: 'sidebar.deliverables', icon: Package, permission: 'Deliverables.Read' },
      { path: '/notifications', labelKey: 'sidebar.notifications', icon: Bell, permission: 'Notifications.Read' },
    ]
  },
  {
    id: 'administration',
    labelKey: 'sidebar.groups.administration',
    icon: Settings,
    requiresPermission: true,
    items: [
      { path: '/colleges', labelKey: 'sidebar.colleges', icon: Building2, permission: 'Colleges.Read' },
      { path: '/departments', labelKey: 'sidebar.departments', icon: Building2, permission: 'Departments.Read' },
      { path: '/staff', labelKey: 'sidebar.staff', icon: UserCheck, permission: 'UniversityStaff.Read' },
      { path: '/students', labelKey: 'sidebar.students', icon: Users, permission: 'Students.Read' },
      { path: '/teams', labelKey: 'sidebar.teams', icon: UsersRound, permission: 'Teams.Read' },
      { path: '/admin', labelKey: 'sidebar.admin', icon: Shield, permission: 'Roles.Read' },
    ]
  },
  {
    id: 'settings',
    labelKey: 'sidebar.groups.settings',
    icon: Palette,
    items: [
      { path: '/settings', labelKey: 'sidebar.settings', icon: Palette },
    ]
  }
]

const STORAGE_KEY = 'sidebar.groupsState'

// ============================================================================
// Helper Functions
// ============================================================================

function loadGroupStates(): Record<string, boolean> {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      return JSON.parse(saved)
    }
  } catch (e) {
    console.warn('Failed to load sidebar group states:', e)
  }
  return {}
}

function saveGroupStates(states: Record<string, boolean>): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(states))
  } catch (e) {
    console.warn('Failed to save sidebar group states:', e)
  }
}

// ============================================================================
// SidebarGroup Component
// ============================================================================

interface SidebarGroupProps {
  group: MenuGroup
  items: MenuItem[]
  isExpanded: boolean
  onToggle: () => void
  isRTL: boolean
  onItemClick?: () => void
  isCollapsed?: boolean
}

function SidebarGroup({ 
  group, 
  items, 
  isExpanded, 
  onToggle, 
  isRTL, 
  onItemClick,
  isCollapsed 
}: SidebarGroupProps) {
  const { t } = useTranslation()
  const location = useLocation()
  const [showFlyout, setShowFlyout] = useState(false)
  const groupRef = useRef<HTMLDivElement>(null)
  const flyoutRef = useRef<HTMLDivElement>(null)
  
  const GroupIcon = group.icon
  const groupId = `sidebar-group-${group.id}`
  const panelId = `sidebar-panel-${group.id}`
  
  const hasActiveItem = items.some(item => location.pathname === item.path)
  
  useEffect(() => {
    if (showFlyout && flyoutRef.current && groupRef.current) {
      const groupRect = groupRef.current.getBoundingClientRect()
      flyoutRef.current.style.top = `${groupRect.top}px`
      if (isRTL) {
        flyoutRef.current.style.right = `${groupRect.width + 8}px`
        flyoutRef.current.style.left = 'auto'
      } else {
        flyoutRef.current.style.left = `${groupRect.right + 8}px`
        flyoutRef.current.style.right = 'auto'
      }
    }
  }, [showFlyout, isRTL])

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        flyoutRef.current && 
        !flyoutRef.current.contains(event.target as Node) &&
        groupRef.current &&
        !groupRef.current.contains(event.target as Node)
      ) {
        setShowFlyout(false)
      }
    }
    
    if (showFlyout) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showFlyout])

  if (isCollapsed) {
    return (
      <div 
        ref={groupRef}
        className="relative"
        onMouseEnter={() => setShowFlyout(true)}
        onMouseLeave={() => setShowFlyout(false)}
      >
        <button
          onClick={() => setShowFlyout(!showFlyout)}
          className="w-full flex items-center justify-center p-3 rounded-lg transition-colors"
          style={{
            backgroundColor: hasActiveItem ? 'var(--color-primary-soft)' : 'transparent',
            color: hasActiveItem ? 'var(--color-primary-dark)' : 'var(--color-text)'
          }}
          onMouseEnter={(e) => {
            if (!hasActiveItem) {
              e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
            }
          }}
          onMouseLeave={(e) => {
            if (!hasActiveItem) {
              e.currentTarget.style.backgroundColor = 'transparent'
            }
          }}
          aria-label={t(group.labelKey)}
        >
          <GroupIcon className="w-5 h-5" />
        </button>
        
        {showFlyout && (
          <div
            ref={flyoutRef}
            className="fixed z-50 min-w-[200px] rounded-lg shadow-xl border py-2"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)'
            }}
          >
            <div 
              className="px-3 py-2 text-sm font-semibold border-b mb-1"
              style={{ 
                color: 'var(--color-text)',
                borderColor: 'var(--color-border)'
              }}
            >
              {t(group.labelKey)}
            </div>
            {items.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => {
                    setShowFlyout(false)
                    onItemClick?.()
                  }}
                  className="flex items-center gap-3 px-3 py-2 mx-1 rounded-md transition-colors"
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
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate text-sm">{t(item.labelKey)}</span>
                </NavLink>
              )
            })}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="mb-1">
      <button
        id={groupId}
        onClick={onToggle}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onToggle()
          }
        }}
        aria-expanded={isExpanded}
        aria-controls={panelId}
        className="w-full flex items-center justify-between px-4 rounded-lg transition-all"
        style={{
          height: '44px',
          backgroundColor: hasActiveItem && !isExpanded ? 'var(--color-primary-soft)' : 'transparent',
          color: hasActiveItem ? 'var(--color-primary-dark)' : 'var(--color-text)'
        }}
        onMouseEnter={(e) => {
          if (!(hasActiveItem && !isExpanded)) {
            e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
          }
        }}
        onMouseLeave={(e) => {
          if (!(hasActiveItem && !isExpanded)) {
            e.currentTarget.style.backgroundColor = 'transparent'
          }
        }}
      >
        <div className="flex items-center gap-3">
          <GroupIcon className="w-5 h-5 flex-shrink-0" />
          <span className="font-medium text-sm">{t(group.labelKey)}</span>
        </div>
        <ChevronDown 
          className={`w-4 h-4 flex-shrink-0 transition-transform duration-200 ${
            isExpanded ? 'rotate-180' : ''
          }`}
          style={{ color: 'var(--color-muted)' }}
        />
      </button>
      
      <div
        id={panelId}
        role="region"
        aria-labelledby={groupId}
        className={`overflow-hidden transition-all duration-200 ${
          isExpanded ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <ul className={`py-1 ${isRTL ? 'pr-4' : 'pl-4'}`}>
          {items.map((item) => {
            const Icon = item.icon
            return (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  onClick={() => onItemClick?.()}
                  className="flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors relative"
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
                  {location.pathname === item.path && (
                    <div 
                      className={`absolute top-1/2 -translate-y-1/2 w-1 h-6 rounded-full ${
                        isRTL ? 'right-0' : 'left-0'
                      }`}
                      style={{ backgroundColor: 'var(--color-primary)' }}
                    />
                  )}
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate text-sm">{t(item.labelKey)}</span>
                </NavLink>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}

// ============================================================================
// User Menu Component
// ============================================================================

interface UserMenuProps {
  isRTL: boolean
  isCollapsed?: boolean
}

function UserMenu({ isRTL, isCollapsed }: UserMenuProps) {
  const { user, logout } = useAuth()
  const { t, language, setLanguage } = useTranslation()
  const navigate = useNavigate()
  const [isOpen, setIsOpen] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  const handleLogout = async () => {
    setIsLoggingOut(true)
    try {
      await logout()
      toast.success(t('navbar.logoutSuccess'))
      navigate('/login')
    } catch (error) {
      toast.error(t('navbar.logoutError'))
    } finally {
      setIsLoggingOut(false)
    }
  }

  const toggleLanguage = () => {
    setLanguage(language === 'ar' ? 'en' : 'ar')
    setIsOpen(false)
  }

  const getUserTypeLabel = (userType: string) => {
    const types: Record<string, string> = {
      Student: t('auth.register.student'),
      UniversityStaff: t('auth.register.staff'),
      Admin: 'Admin'
    }
    return types[userType] || userType
  }

  if (!user) return null

  if (isCollapsed) {
    return (
      <div ref={menuRef} className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full flex items-center justify-center p-3 rounded-lg transition-colors"
          style={{
            backgroundColor: isOpen ? 'var(--color-primary-soft)' : 'transparent',
            color: 'var(--color-text)'
          }}
          onMouseEnter={(e) => {
            if (!isOpen) {
              e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
            }
          }}
          onMouseLeave={(e) => {
            if (!isOpen) {
              e.currentTarget.style.backgroundColor = 'transparent'
            }
          }}
        >
          <div 
            className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
            style={{ backgroundColor: 'var(--color-primary)', color: 'white' }}
          >
            {user.username?.[0]?.toUpperCase() || 'U'}
          </div>
        </button>
        
        {isOpen && (
          <div 
            className="absolute bottom-full mb-2 left-0 right-0 min-w-[200px] rounded-lg shadow-xl border py-2 z-50"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
              [isRTL ? 'right' : 'left']: '100%',
              [isRTL ? 'left' : 'right']: 'auto',
              marginLeft: isRTL ? 0 : '8px',
              marginRight: isRTL ? '8px' : 0
            }}
          >
            <div className="px-3 py-2 border-b" style={{ borderColor: 'var(--color-border)' }}>
              <p className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>{user.username}</p>
              <p className="text-xs" style={{ color: 'var(--color-muted)' }}>{getUserTypeLabel(user.userType)}</p>
            </div>
            <button
              onClick={toggleLanguage}
              className="w-full flex items-center gap-3 px-3 py-2 transition-colors"
              style={{ color: 'var(--color-text)' }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              <Globe className="w-4 h-4" />
              <span className="text-sm">{language === 'ar' ? 'English' : 'العربية'}</span>
            </button>
            <button
              onClick={() => { navigate('/profile'); setIsOpen(false) }}
              className="w-full flex items-center gap-3 px-3 py-2 transition-colors"
              style={{ color: 'var(--color-text)' }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              <User className="w-4 h-4" />
              <span className="text-sm">{t('sidebar.profile')}</span>
            </button>
            <div className="border-t my-1" style={{ borderColor: 'var(--color-border)' }} />
            <button
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="w-full flex items-center gap-3 px-3 py-2 transition-colors"
              style={{ color: 'var(--color-danger)' }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(244, 63, 94, 0.1)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              <LogOut className="w-4 h-4" />
              <span className="text-sm">{isLoggingOut ? t('common.loading') : t('navbar.logout')}</span>
            </button>
          </div>
        )}
      </div>
    )
  }

  return (
    <div ref={menuRef} className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center gap-3 p-3 rounded-lg transition-colors"
        style={{
          backgroundColor: isOpen ? 'var(--color-primary-soft)' : 'transparent',
          color: 'var(--color-text)'
        }}
        onMouseEnter={(e) => {
          if (!isOpen) {
            e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
          }
        }}
        onMouseLeave={(e) => {
          if (!isOpen) {
            e.currentTarget.style.backgroundColor = 'transparent'
          }
        }}
      >
        <div 
          className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
          style={{ backgroundColor: 'var(--color-primary)', color: 'white' }}
        >
          {user.username?.[0]?.toUpperCase() || 'U'}
        </div>
        <div className={`flex-1 min-w-0 ${isRTL ? 'text-right' : 'text-left'}`}>
          <p className="text-sm font-semibold truncate" style={{ color: 'var(--color-text)' }}>{user.username}</p>
          <p className="text-xs truncate" style={{ color: 'var(--color-muted)' }}>{getUserTypeLabel(user.userType)}</p>
        </div>
        <ChevronDown 
          className={`w-4 h-4 flex-shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          style={{ color: 'var(--color-muted)' }}
        />
      </button>
      
      {isOpen && (
        <div 
          className="absolute bottom-full mb-2 left-0 right-0 rounded-lg shadow-xl border py-2 z-50"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)'
          }}
        >
          <button
            onClick={toggleLanguage}
            className="w-full flex items-center gap-3 px-4 py-2.5 transition-colors"
            style={{ color: 'var(--color-text)' }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <Globe className="w-4 h-4" />
            <span className="text-sm">{language === 'ar' ? 'English' : 'العربية'}</span>
          </button>
          <button
            onClick={() => { navigate('/profile'); setIsOpen(false) }}
            className="w-full flex items-center gap-3 px-4 py-2.5 transition-colors"
            style={{ color: 'var(--color-text)' }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <User className="w-4 h-4" />
            <span className="text-sm">{t('sidebar.profile')}</span>
          </button>
          <div className="border-t my-1" style={{ borderColor: 'var(--color-border)' }} />
          <button
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="w-full flex items-center gap-3 px-4 py-2.5 transition-colors"
            style={{ color: 'var(--color-danger)' }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(244, 63, 94, 0.1)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <LogOut className="w-4 h-4" />
            <span className="text-sm">{isLoggingOut ? t('common.loading') : t('navbar.logout')}</span>
          </button>
        </div>
      )}
    </div>
  )
}

// ============================================================================
// Main Sidebar Component
// ============================================================================

export default function Sidebar({ onClose, isCollapsed = false, onMenuClick }: SidebarProps) {
  const { user, hasPermission, hasRole, hasAnyPermission, hasAnyRole } = useAuth()
  const { t, dir } = useTranslation()
  const location = useLocation()
  const isRTL = dir === 'rtl'
  
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(() => {
    const saved = loadGroupStates()
    return { dashboard: true, ...saved }
  })

  const filterItems = useCallback((items: MenuItem[]): MenuItem[] => {
    return items.filter((item) => {
      if (!item.permission && !item.role && !item.anyPermission && !item.anyRole) {
        return true
      }
      if (item.permission && !hasPermission(item.permission)) {
        return false
      }
      if (item.role && !hasRole(item.role)) {
        return false
      }
      if (item.anyPermission && item.anyPermission.length > 0 && !hasAnyPermission(item.anyPermission)) {
        return false
      }
      if (item.anyRole && item.anyRole.length > 0 && !hasAnyRole(item.anyRole)) {
        return false
      }
      return true
    })
  }, [hasPermission, hasRole, hasAnyPermission, hasAnyRole])

  const filteredGroups = menuGroups
    .map(group => ({
      ...group,
      filteredItems: filterItems(group.items)
    }))
    .filter(group => {
      if (group.requiresPermission && group.filteredItems.length === 0) {
        return false
      }
      return group.filteredItems.length > 0
    })

  useEffect(() => {
    const activeGroup = filteredGroups.find(group => 
      group.filteredItems.some(item => location.pathname === item.path)
    )
    
    if (activeGroup && !expandedGroups[activeGroup.id]) {
      setExpandedGroups(prev => {
        const newState = { ...prev, [activeGroup.id]: true }
        saveGroupStates(newState)
        return newState
      })
    }
  }, [location.pathname]) // eslint-disable-line react-hooks/exhaustive-deps

  const toggleGroup = useCallback((groupId: string) => {
    setExpandedGroups(prev => {
      const newState = { ...prev, [groupId]: !prev[groupId] }
      saveGroupStates(newState)
      return newState
    })
  }, [])

  return (
    <aside 
      className={`h-full flex flex-col shadow-lg transition-all duration-200 ${
        isCollapsed ? 'w-16' : 'w-64'
      }`}
      style={{ backgroundColor: 'var(--color-surface)' }}
    >
      {/* Header - Logo & Brand */}
      <div 
        className={`flex-shrink-0 border-b ${isCollapsed ? 'p-3' : 'p-4'}`}
        style={{ borderBottomColor: 'var(--color-border)' }}
      >
        <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'}`}>
          {/* Mobile menu button */}
          {onMenuClick && !isCollapsed && (
            <button
              onClick={onMenuClick}
              className="lg:hidden p-2 rounded-lg transition-colors"
              style={{ color: 'var(--color-text)' }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              aria-label="Toggle menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}
          
          {/* Logo */}
          <div 
            className={`flex items-center justify-center rounded-xl flex-shrink-0 ${
              isCollapsed ? 'w-10 h-10' : 'w-12 h-12'
            }`}
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            <GraduationCap className={`text-white ${isCollapsed ? 'w-5 h-5' : 'w-6 h-6'}`} />
          </div>
          
          {/* Brand text */}
          {!isCollapsed && (
            <div className={`flex-1 min-w-0 ${isRTL ? 'text-right' : 'text-left'}`}>
              <h1 className="text-xl font-bold" style={{ color: 'var(--color-text)' }}>صلة</h1>
              <p className="text-xs truncate" style={{ color: 'var(--color-muted)' }}>
                {t('navbar.tagline')}
              </p>
            </div>
          )}
          
          {/* Close button for mobile */}
          {onClose && !isCollapsed && (
            <button
              onClick={onClose}
              className="lg:hidden p-2 rounded-lg transition-colors"
              style={{ color: 'var(--color-text)' }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
        
        {/* Quick actions in header */}
        {!isCollapsed && user && (
          <div className="flex items-center gap-2 mt-3">
            <NotificationBell variant="sidebar" />
          </div>
        )}
      </div>
      
      {/* Navigation */}
      <nav className={`flex-1 overflow-y-auto ${isCollapsed ? 'p-1' : 'p-3'}`}>
        <div className="space-y-1">
          {filteredGroups.map((group) => (
            <SidebarGroup
              key={group.id}
              group={group}
              items={group.filteredItems}
              isExpanded={expandedGroups[group.id] ?? false}
              onToggle={() => toggleGroup(group.id)}
              isRTL={isRTL}
              onItemClick={onClose}
              isCollapsed={isCollapsed}
            />
          ))}
        </div>
      </nav>
      
      {/* Footer - User Menu */}
      {user && (
        <div 
          className={`flex-shrink-0 border-t ${isCollapsed ? 'p-2' : 'p-3'}`}
          style={{ borderTopColor: 'var(--color-border)' }}
        >
          {isCollapsed && (
            <div className="flex justify-center mb-2">
              <NotificationBell variant="sidebar" />
            </div>
          )}
          <UserMenu isRTL={isRTL} isCollapsed={isCollapsed} />
        </div>
      )}
    </aside>
  )
}
