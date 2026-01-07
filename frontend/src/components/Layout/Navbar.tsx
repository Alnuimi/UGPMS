import { useNavigate, useLocation } from 'react-router-dom'
import { GraduationCap, User, LogOut, Menu, Search, Settings } from 'lucide-react'
import { useAuth } from '../../auth/useAuth'
import LanguageSwitcher from '../LanguageSwitcher'
import NotificationBell from '../NotificationBell'
import { useTranslation } from '../../i18n/useTranslation'
import { useState, useRef, useEffect, useMemo } from 'react'
import toast from 'react-hot-toast'

interface NavbarProps {
  onMenuClick?: () => void
}

export default function Navbar({ onMenuClick }: NavbarProps) {
  const { user, logout } = useAuth()
  const { t, dir } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const isRTL = dir === 'rtl'
  const menuRef = useRef<HTMLDivElement>(null)

  // Get breadcrumbs and page title from current path
  const { breadcrumbs, pageTitle } = useMemo(() => {
    const path = location.pathname
    const pathSegments = path.split('/').filter(Boolean)
    
    // Map paths to translations
    const pathMap: Record<string, { breadcrumb: string; title: string; category?: string }> = {
      'dashboard': { breadcrumb: t('sidebar.dashboard'), title: t('sidebar.dashboard'), category: 'dashboard' },
      'project-lifecycle': { breadcrumb: t('sidebar.projectLifecycle'), title: t('sidebar.projectLifecycle'), category: 'projectManagement' },
      'projects': { breadcrumb: t('sidebar.projects'), title: t('sidebar.projects'), category: 'projectManagement' },
      'project-proposals': { breadcrumb: t('sidebar.proposals'), title: t('sidebar.proposals'), category: 'projectManagement' },
      'deliverables': { breadcrumb: t('sidebar.deliverables'), title: t('sidebar.deliverables'), category: 'deliverablesTracking' },
      'teams': { breadcrumb: t('sidebar.teams'), title: t('sidebar.teams'), category: 'administration' },
      'notifications': { breadcrumb: t('sidebar.notifications'), title: t('sidebar.notifications'), category: 'deliverablesTracking' },
      'colleges': { breadcrumb: t('sidebar.colleges'), title: t('sidebar.colleges'), category: 'administration' },
      'departments': { breadcrumb: t('sidebar.departments'), title: t('sidebar.departments'), category: 'administration' },
      'students': { breadcrumb: t('sidebar.students'), title: t('sidebar.students'), category: 'administration' },
      'staff': { breadcrumb: t('sidebar.staff'), title: t('sidebar.staff'), category: 'administration' },
      'settings': { breadcrumb: t('sidebar.settings'), title: t('sidebar.settings'), category: 'settings' },
      'admin': { breadcrumb: t('sidebar.admin'), title: t('sidebar.admin'), category: 'administration' },
      'department-head': { breadcrumb: t('sidebar.departmentHeadProposals'), title: t('sidebar.departmentHeadProposals'), category: 'projectManagement' },
      'supervisor': { breadcrumb: t('sidebar.supervisorProjects'), title: t('sidebar.supervisorProjects'), category: 'projectManagement' },
    }

    const breadcrumbItems = [
      { label: t('navbar.home') || 'Home', path: '/dashboard' }
    ]

    if (pathSegments.length > 0) {
      const firstSegment = pathSegments[0]
      const pathInfo = pathMap[firstSegment]
      
      if (pathInfo) {
        // Add category if exists
        if (pathInfo.category) {
          const categoryLabel = t(`sidebar.groups.${pathInfo.category}`) || pathInfo.category
          breadcrumbItems.push({ 
            label: categoryLabel, 
            path: `/${firstSegment}` 
          })
        }
        
        // Add current page
        breadcrumbItems.push({ 
          label: pathInfo.breadcrumb, 
          path: `/${firstSegment}` 
        })
        
        // Handle nested routes (e.g., /teams/:id)
        if (pathSegments.length > 1) {
          const secondSegment = pathSegments[1]
          // For dynamic routes, show the segment as is or try to get more info
          breadcrumbItems.push({ 
            label: secondSegment, 
            path: `/${firstSegment}/${secondSegment}` 
          })
        }
      } else {
        // Fallback for unknown paths
        breadcrumbItems.push({ 
          label: firstSegment, 
          path: `/${firstSegment}` 
        })
      }
    } else {
      // Dashboard page
      breadcrumbItems.push({ 
        label: t('navbar.dashboards') || 'Dashboards', 
        path: '/dashboard' 
      })
      breadcrumbItems.push({ 
        label: t('sidebar.dashboard'), 
        path: '/dashboard' 
      })
    }

    const currentPageTitle = pathSegments.length > 0 
      ? (pathMap[pathSegments[0]]?.title || pathSegments[0])
      : t('sidebar.dashboard')

    return {
      breadcrumbs: breadcrumbItems,
      pageTitle: currentPageTitle
    }
  }, [location.pathname, t])

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false)
      }
    }
    
    if (isUserMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isUserMenuOpen])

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

  const getUserTypeLabel = (userType: string) => {
    const types: Record<string, string> = {
      Student: t('auth.register.student'),
      UniversityStaff: t('auth.register.staff'),
      Admin: 'Admin' // TODO: Add to translations
    }
    return types[userType] || userType
  }

  return (
    <nav 
      className="shadow-lg relative"
      style={{ 
        backgroundColor: 'var(--color-surface)', 
        borderBottom: '1px solid var(--color-border)'
      }}
    >
      <div className={`px-3 sm:px-4 lg:px-6 py-3 sm:py-4`}>
        <div className="flex items-center justify-between gap-4">
          {/* Left side - Logo + Menu button + Breadcrumbs + Title */}
          <div className={`flex items-center ${isRTL ? 'gap-2 sm:gap-3' : 'gap-2 sm:gap-3'} flex-1 min-w-0`}>
            {/* Menu button for mobile */}
            <button
              onClick={onMenuClick}
              className="lg:hidden p-2 rounded-lg transition-colors"
              style={{ 
                color: 'var(--color-text)',
                backgroundColor: 'transparent'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              aria-label="Toggle menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            
            {/* Logo - Hidden on small screens when menu is visible */}
            <div 
              className="hidden lg:block rounded-xl p-2 shadow-lg border"
              style={{
                backgroundColor: 'var(--color-primary-soft)',
                borderColor: 'var(--color-border)',
                boxShadow: 'var(--shadow-md)'
              }}
            >
              <GraduationCap 
                className="w-5 h-5" 
                style={{ color: 'var(--color-primary)' }}
              />
            </div>
            
            {/* Breadcrumbs - Hidden on small screens */}
            <div className={`hidden sm:flex items-center gap-1 text-sm ${isRTL ? 'flex-row-reverse' : ''}`} style={{ color: 'var(--color-muted)' }}>
              {breadcrumbs.map((item, index) => (
                <span key={index} className={isRTL ? 'flex-row-reverse' : ''}>
                  {index > 0 && <span className="mx-1">/</span>}
                  {index === breadcrumbs.length - 1 ? (
                    <span style={{ color: 'var(--color-text)' }}>{item.label}</span>
                  ) : (
                    <span 
                      className="cursor-pointer hover:opacity-70"
                      onClick={() => navigate(item.path)}
                    >
                      {item.label}
                    </span>
                  )}
                </span>
              ))}
            </div>
            
            {/* Title */}
            <h1 className="text-lg sm:text-xl font-bold truncate" style={{ color: 'var(--color-text)' }}>
              {pageTitle}
            </h1>
          </div>
          
          {/* Right side - Search + Icons */}
          <div className={`flex items-center ${isRTL ? 'gap-2 sm:gap-3' : 'gap-2 sm:gap-3'}`}>
            <LanguageSwitcher />
            
            {/* Search Input - Hidden on mobile */}
            <div className={`relative hidden md:block ${isRTL ? 'order-last' : ''}`}>
              <Search 
                className={`absolute top-1/2 transform -translate-y-1/2 w-4 h-4 ${isRTL ? 'right-3' : 'left-3'}`}
                style={{ color: 'var(--color-muted)' }}
              />
              <input
                type="text"
                placeholder={t('navbar.searchPlaceholder') || 'Type here...'}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`${isRTL ? 'pr-10 pl-4' : 'pl-10 pr-4'} py-2 rounded-lg border text-sm`}
                style={{
                  backgroundColor: 'var(--color-surface)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text)',
                  minWidth: '200px',
                  maxWidth: '300px'
                }}
              />
            </div>

            {user ? (
              <>
                {/* User Menu Button */}
                <div ref={menuRef} className="relative">
                  <button
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="flex items-center gap-2 px-2 sm:px-3 py-2 rounded-lg transition-colors"
                    style={{ 
                      color: 'var(--color-text)',
                      backgroundColor: isUserMenuOpen ? 'var(--color-surface-2)' : 'transparent'
                    }}
                    onMouseEnter={(e) => {
                      if (!isUserMenuOpen) {
                        e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isUserMenuOpen) {
                        e.currentTarget.style.backgroundColor = 'transparent'
                      }
                    }}
                  >
                    <User className="w-5 h-5" />
                    <span className="hidden lg:inline text-sm font-medium">{user.username}</span>
                  </button>

                  {/* User Menu Dropdown */}
                  {isUserMenuOpen && (
                    <div 
                      className={`absolute top-full mt-2 min-w-[200px] rounded-lg shadow-xl border py-2 z-50 ${isRTL ? 'left-0' : 'right-0'}`}
                      style={{
                        backgroundColor: 'var(--color-surface)',
                        borderColor: 'var(--color-border)'
                      }}
                    >
                      <div className="px-4 py-2 border-b" style={{ borderColor: 'var(--color-border)' }}>
                        <p className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>{user.username}</p>
                        <p className="text-xs" style={{ color: 'var(--color-muted)' }}>{getUserTypeLabel(user.userType)}</p>
                      </div>
                      <button
                        onClick={() => { navigate('/profile'); setIsUserMenuOpen(false) }}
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

                {/* Settings Icon */}
                <button
                  onClick={() => navigate('/settings')}
                  className="p-2 rounded-lg transition-colors"
                  style={{ 
                    color: 'var(--color-text)',
                    backgroundColor: 'transparent'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  title={t('sidebar.settings')}
                >
                  <Settings className="w-5 h-5" />
                </button>

                {/* Notifications Icon */}
                <NotificationBell />
              </>
            ) : (
              <button
                onClick={() => navigate('/login')}
                className="flex items-center gap-2 px-2 sm:px-3 py-2 rounded-lg transition-colors"
                style={{ 
                  color: 'var(--color-text)',
                  backgroundColor: 'transparent'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <User className="w-5 h-5" />
                <span className="hidden sm:inline text-sm font-medium">{t('auth.login.signIn')}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
