import { GraduationCap } from 'lucide-react'

export default function Navbar() {
  return (
    <nav className="bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 shadow-2xl border-b-4 border-purple-400 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-pulse"></div>
      <div className="px-6 py-4 relative z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3 space-x-reverse">
            <div className="bg-white/20 backdrop-blur-md rounded-2xl p-3 shadow-xl transform hover:scale-110 hover:rotate-3 transition-all duration-300 border border-white/30">
              <GraduationCap className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white drop-shadow-lg">صلة</h1>
              <p className="text-xs text-purple-100 font-medium">نظام إدارة مشاريع التخرج</p>
            </div>
          </div>
          <div className="text-sm text-white font-semibold bg-white/20 backdrop-blur-md px-5 py-2.5 rounded-xl border border-white/30 shadow-lg hover:bg-white/30 transition-all duration-200">
            Silah Management System
          </div>
        </div>
      </div>
    </nav>
  )
}

