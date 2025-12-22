import { useNavigate } from 'react-router-dom'
import { GraduationCap, User, LogOut, Bell, Menu } from 'lucide-react'
import { useAuth } from '../../auth/useAuth'
import LanguageSwitcher from '../LanguageSwitcher'
import { useTranslation } from '../../i18n/useTranslation'
import { useState } from 'react'
import toast from 'react-hot-toast'

interface NavbarProps {
  onMenuClick?: () => void
}

export default function Navbar({ onMenuClick }: NavbarProps) {
  const { user, logout } = useAuth()
  const { t, dir } = useTranslation()
  const navigate = useNavigate()
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const isRTL = dir === 'rtl'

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
    <nav className="bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 shadow-2xl border-b-4 border-purple-400 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-pulse"></div>
      <div className={`px-3 sm:px-4 lg:px-6 py-3 sm:py-4 relative z-10`}>
        <div className="flex items-center justify-between">
          {/* Left side - Logo + Menu button */}
          <div className={`flex items-center ${isRTL ? 'gap-2 sm:gap-3' : 'gap-2 sm:gap-3'}`}>
            {/* Menu button for mobile */}
            <button
              onClick={onMenuClick}
              className="lg:hidden p-2 text-white hover:bg-white/20 rounded-lg transition-all"
              aria-label="Toggle menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            
            <div className="bg-white/20 backdrop-blur-md rounded-xl sm:rounded-2xl p-2 sm:p-3 shadow-xl transform hover:scale-110 hover:rotate-3 transition-all duration-300 border border-white/30">
              <GraduationCap className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7 text-white" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-xl sm:text-2xl font-bold text-white drop-shadow-lg">صلة</h1>
              <p className="text-xs text-purple-100 font-medium hidden md:block">{t('navbar.tagline')}</p>
            </div>
          </div>
          
          {/* Right side - Actions */}
          <div className={`flex items-center ${isRTL ? 'gap-2 sm:gap-3 lg:gap-4' : 'gap-2 sm:gap-3 lg:gap-4'}`}>
            <LanguageSwitcher />
            
            {user && (
              <>
                <button
                  onClick={() => navigate('/notifications')}
                  className="relative p-2 text-white hover:bg-white/20 rounded-lg transition-all duration-200"
                  title={t('navbar.notifications')}
                >
                  <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
                
                {/* User info - Hidden on small screens */}
                <div className="hidden md:flex items-center gap-2 lg:gap-3 bg-white/20 backdrop-blur-md px-3 lg:px-4 py-2 rounded-xl border border-white/30 shadow-lg">
                  <div className="bg-white/30 rounded-full p-1.5 lg:p-2">
                    <User className="w-3 h-3 lg:w-4 lg:h-4 text-white" />
                  </div>
                  <div className={isRTL ? 'text-left' : 'text-right'}>
                    <p className="text-xs lg:text-sm font-semibold text-white">{user.username}</p>
                    <p className="text-xs text-purple-100 hidden lg:block">{getUserTypeLabel(user.userType)}</p>
                  </div>
                </div>
                
                {/* Logout button - Icon only on mobile */}
                <button
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 text-white hover:bg-white/20 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed border border-white/30"
                  title={t('navbar.logout')}
                >
                  <LogOut className="w-4 h-4" />
                  <span className="text-sm font-medium hidden sm:inline">{t('navbar.logout')}</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
