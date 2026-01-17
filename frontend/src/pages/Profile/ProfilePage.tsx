import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { useAuth } from '../../auth/useAuth'
import { useNavigate } from 'react-router-dom'
import { User, Mail, Phone, Hash, Users, FileText, Lock, Save, Edit2, X, Palette } from 'lucide-react'
import { teamsService } from '../../services/teamsService'
import { graduationProjectsService } from '../../services/graduationProjectsService'
import { getStudentIdFromToken, getStaffIdFromToken } from '../../utils/jwtUtils'
import { GraduationProjectDto } from '../../types/graduationProject'
type Theme = 'themeH' | 'light' | 'dark'

export default function ProfilePage() {
  const { user, refreshUser } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [isEditing, setIsEditing] = useState(false)
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [currentTheme, setCurrentTheme] = useState<Theme>('themeH')
  const [email, setEmail] = useState(user?.email || '')
  // Load theme from localStorage on mount
  useEffect(() => {
    const savedTheme = (localStorage.getItem('app-theme') || 'themeH') as Theme
    setCurrentTheme(savedTheme)
    document.documentElement.setAttribute('data-theme', savedTheme)
  }, [])

  useEffect(() => {
    setEmail(user?.email || '')
  }, [user])
  const handleThemeChange = (theme: Theme) => {
    setCurrentTheme(theme)
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('app-theme', theme)
    toast.success('تم تغيير الثيم بنجاح')
  }
const studentId = user?.userType === 'Student' ? getStudentIdFromToken() : null;
const staffId = user?.userType === 'Staff' ? getStaffIdFromToken() : null;
  // Get user's team
  const { data: teams } = useQuery(
    'myTeams',
    () => teamsService.getMyTeams(),
    { enabled: !!studentId }
  )

  const currentTeam = teams?.[0] // Assuming student has only one team

  
  const { data: projectsForStudent } = useQuery(
    ['graduationProjects', currentTeam?.id],
    () => {
      if (!currentTeam?.id) {
        return Promise.resolve([] as GraduationProjectDto[])
      }
      return graduationProjectsService.getProjectsByTeam(currentTeam.id)
    },
    {
      enabled: !!currentTeam?.id,
      placeholderData: [] as GraduationProjectDto[]
    }
  )  

   const { data: supervisedProjects } = useQuery(
    ['supervisedProjects', staffId],
    () => {
      if (!staffId) {
        return Promise.resolve([] as GraduationProjectDto[])
      }
      return graduationProjectsService.getSupervisedProjects(staffId)
    },
    {
      enabled: !!staffId,
      placeholderData: [] as GraduationProjectDto[]
    }
  ) 
  //getSupervisedProjects
  // Get user's project
  // const { data: projects } = useQuery(
  //   'graduationProjects',
  //   () => graduationProjectsService.getAll(),
  //   { enabled: !!user?.studentId }
  // )

  const currentProject = user?.userType === 'Student' ? projectsForStudent?.find(p => p.teamId === currentTeam?.id) || null : 
    user?.userType === 'Staff' ? supervisedProjects || null : null;

    console.log('Current Project:', currentProject)
  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('كلمة المرور الجديدة غير متطابقة')
      return
    }

    if (passwordData.newPassword.length < 6) {
      toast.error('كلمة المرور يجب أن تكون 6 أحرف على الأقل')
      return
    }

    // TODO: Implement password change API call
    toast.success('تم تغيير كلمة المرور بنجاح')
    setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p style={{ color: 'var(--color-muted)' }}>يرجى تسجيل الدخول لعرض الملف الشخصي</p>
        </div>
      </div>
    )
  }
  if (Array.isArray(currentProject)) {
    currentProject.forEach(project => {
      console.log('Current array Team:', project)
      console.log('studentId:', studentId)
    })
  } else if (currentProject) {
    // single project (for student) — keep logging for debugging
    console.log('Current not array Team:', currentProject)
    console.log('studentId:', studentId)
  }
  return (
    <div className="min-h-screen py-8" style={{ backgroundColor: 'var(--color-bg)' }}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="card mb-6">
          <div className="flex items-center gap-4">
            <div className="rounded-full p-4" style={{ backgroundColor: 'var(--color-primary)' }}>
              <User className="w-12 h-12 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold" style={{ color: 'var(--color-text)' }}>{user.username}</h1>
              <p style={{ color: 'var(--color-muted)' }}>{user.email}</p>
              <span className="inline-block mt-2 px-3 py-1 rounded-full text-sm font-semibold" style={{ backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-primary-dark)' }}>
                {user.userType === 'Student' ? 'طالب' : user.userType === 'Staff' ? 'موظف' : 'مدير'}
              </span>
              <span className="inline-block mt-2 px-3 py-1 rounded-full text-sm font-semibold" style={{ backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-primary-dark)' }}>
                {user.userType === 'Student' ? 'طالب' : user.userType === 'Staff' ? 'موظف' : 'مدير'}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Personal Information */}
            <div className="card rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold" style={{ color: 'var(--color-text)' }}>المعلومات الشخصية</h2>
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className="btn-secondary flex items-center gap-2"
                >
                  {isEditing ? (
                    <>
                      <X className="w-4 h-4" />
                      إلغاء
                    </>
                  ) : (
                    <>
                      <Edit2 className="w-4 h-4" />
                      تعديل
                    </>
                  )}
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
                    <Mail className="w-4 h-4 inline-block mr-2" />
                    البريد الإلكتروني
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    readOnly={!isEditing}
                    className="input-field"
                  />
                </div>

                {user.phoneNumber && (
                  <div>
                    <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
                      <Phone className="w-4 h-4 inline-block mr-2" />
                      رقم الهاتف
                    </label>
                    <input
                      type="tel"
                      value={user.phoneNumber}
                      readOnly={!isEditing}
                      className="input-field"
                    />
                  </div>
                )}

                {studentId && (
                  <div>
                    <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
                      <Hash className="w-4 h-4 inline-block mr-2" />
                      رقم الطالب
                    </label>
                    <input
                      type="text"
                      value={currentTeam?.members.find(m => m.studentId === studentId)?.studentNumber || ''}
                      readOnly
                      className="input-field"
                      style={{ backgroundColor: 'var(--color-surface-2)' }}
                    />
                  </div>
                )}

                {isEditing && (
                  <button className="btn-primary flex items-center gap-2">
                    <Save className="w-4 h-4" />
                    حفظ التغييرات
                  </button>
                )}
              </div>
            </div>

            {/* Theme Settings */}
            <div className="card">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--color-text)' }}>
                <Palette className="w-5 h-5" />
                إعدادات الثيم
              </h2>
              <div className="space-y-3">
                <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
                  اختر الثيم
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { value: 'themeH' as Theme, label: 'Theme H', description: 'Neo Pastel' },
                    { value: 'light' as Theme, label: 'فاتح', description: 'Light' },
                    { value: 'dark' as Theme, label: 'داكن', description: 'Dark' }
                  ].map((theme) => (
                    <button
                      key={theme.value}
                      type="button"
                      onClick={() => handleThemeChange(theme.value)}
                      className="p-4 rounded-xl border-2 transition-all text-center"
                      style={{
                        borderColor: currentTheme === theme.value ? 'var(--color-primary)' : 'var(--color-border)',
                        backgroundColor: currentTheme === theme.value ? 'var(--color-primary-soft)' : 'var(--color-surface)'
                      }}
                    >
                      <div className="font-semibold mb-1" style={{ color: 'var(--color-text)' }}>{theme.label}</div>
                      <div className="text-xs" style={{ color: 'var(--color-muted)' }}>{theme.description}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Change Password */}
            <div className="card rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--color-text)' }}>
                <Lock className="w-5 h-5" />
                تغيير كلمة المرور
              </h2>

              <form onSubmit={handlePasswordChange} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
                    كلمة المرور الحالية
                  </label>
                  <input
                    type="password"
                    value={passwordData.currentPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
                    كلمة المرور الجديدة
                  </label>
                  <input
                    type="password"
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                    className="input-field"
                    required
                    minLength={6}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
                    تأكيد كلمة المرور الجديدة
                  </label>
                  <input
                    type="password"
                    value={passwordData.confirmPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                    className="input-field"
                    required
                    minLength={6}
                  />
                </div>

                <button type="submit" className="btn-primary flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  تغيير كلمة المرور
                </button>
              </form>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Current Team */}
            {currentTeam && (
              <div className="card rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--color-text)' }}>
                  <Users className="w-5 h-5" />
                  الفريق الحالي
                </h3>
                <div className="space-y-2">
                  <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
                    <span className="font-semibold">عدد الأعضاء:</span> {currentTeam.currentMemberCount} / {currentTeam.maxMembers}
                  </p>
                  {currentTeam.leaderName && (
                    <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
                      <span className="font-semibold">القائد:</span> {currentTeam.leaderName}
                    </p>
                  )}
                  <button
                    onClick={() => navigate(`/teams/${currentTeam.id}`)}
                    className="w-full mt-4 btn-secondary text-sm"
                  >
                    عرض تفاصيل الفريق
                  </button>
                </div>
              </div>
            )}

            {/* Current Project */}
            {currentProject &&
              !Array.isArray(currentProject) &&
            (
             
              <div className="card">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--color-text)' }}>
                  <FileText className="w-5 h-5" />
                  المشروع الحالي
                </h3>
                <div className="space-y-2">
                  <p className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>{currentProject.title}</p>
                  <p className="text-xs" style={{ color: 'var(--color-muted)' }}>
                    الحالة: {currentProject.status}
                  </p>
                  <button
                    onClick={(user?.userType === 'Student' ? () => navigate(`/project-lifecycle?projectId=${currentProject.id}`) :
                     user?.userType === 'Staff' ? () => navigate(`/supervisor/projects/?projectId=${currentProject.id}`) : null) || (() => {})}
                    className="w-full mt-4 btn-secondary text-sm"
                  >
                    عرض تفاصيل المشروع
                  </button>
                </div>
              </div>
            )}
            {currentProject && Array.isArray(currentProject) && (
              <div className="card">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--color-text)' }}>
                  <FileText className="w-5 h-5" />
                  المشاريع الحالية
                </h3>
                <div className="space-y-2">
                  {currentProject.map((project) => (
                    <div key={project.id} className="border rounded-lg p-4">
                      <p className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>{project.title}</p>
                      <p className="text-xs" style={{ color: 'var(--color-muted)' }}>
                        الحالة: {project.status}
                      </p>
                      <button
                      onClick={(user?.userType === 'Student' ? () => navigate(`/project-lifecycle?projectId=${project.id}`) :
                     user?.userType === 'Staff' ? () => navigate(`/supervisor/projects/?projectId=${project.id}`) : null) || (() => {})}
                    className="w-full mt-4 btn-secondary text-sm"
                       
                      >
                        عرض تفاصيل المشروع
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Quick Stats */}
            <div className="card rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-bold mb-4" style={{ color: 'var(--color-text)' }}>إحصائيات سريعة</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm" style={{ color: 'var(--color-muted)' }}>الفريق</span>
                  <span className="font-semibold" style={{ color: 'var(--color-text)' }}>
                    {currentTeam ? 'نعم' : 'لا'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm" style={{ color: 'var(--color-muted)' }}>المشروع</span>
                  <span className="font-semibold" style={{ color: 'var(--color-text)' }}>
                    {currentProject ? 'نعم' : 'لا'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

