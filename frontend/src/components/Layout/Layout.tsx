import { ReactNode, useState } from 'react'
import Sidebar from './Sidebar'
import Navbar from './Navbar'
import { useTranslation } from '../../i18n/useTranslation'

interface LayoutProps {
  children: ReactNode
}

export default function Layout({ children }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { dir } = useTranslation()
  const isRTL = dir === 'rtl'

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: 'var(--color-bg)' }}>
      {/* Sidebar - Hidden on mobile, toggleable */}
      <div className={`
        fixed lg:static inset-y-0 z-50
        transform transition-transform duration-300 ease-in-out
        ${isRTL ? 'right-0' : 'left-0'}
        ${sidebarOpen 
          ? 'translate-x-0' 
          : isRTL 
            ? 'translate-x-full' 
            : '-translate-x-full'
        }
        lg:translate-x-0
      `}>
        <Sidebar 
          onClose={() => setSidebarOpen(false)} 
          onMenuClick={() => setSidebarOpen(!sidebarOpen)}
        />
      </div>
      
      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 lg:hidden"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content Area with Navbar */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Navbar */}
        <Navbar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
        
        {/* Main Content */}
        <main className="flex-11 min-h-100 min-w-0 overflow-auto" style={{height:'90vh',maxHeight:'90vh'}}>
          <div className="p-3 sm:p-4 lg:p-6 xl:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
