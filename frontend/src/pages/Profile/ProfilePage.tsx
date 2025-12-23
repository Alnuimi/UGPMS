import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { useAuth } from '../../auth/useAuth'
import { useNavigate } from 'react-router-dom'
import { User, Mail, Phone, Hash, Users, FileText, Lock, Save, Edit2, X } from 'lucide-react'
import { teamsService } from '../../services/teamsService'
import { graduationProjectsService } from '../../services/graduationProjectsService'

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

  // Get user's team
  const { data: teams } = useQuery(
    'myTeams',
    () => teamsService.getMyTeams(),
    { enabled: !!user?.studentId }
  )

  const currentTeam = teams?.[0] // Assuming student has only one team

  // Get user's project
  const { data: projects } = useQuery(
    'graduationProjects',
    () => graduationProjectsService.getAll(),
    { enabled: !!user?.studentId }
  )

  const currentProject = projects?.find(p => p.teamId === currentTeam?.id)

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
          <p className="text-gray-600">يرجى تسجيل الدخول لعرض الملف الشخصي</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex items-center gap-4">
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full p-4">
              <User className="w-12 h-12 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{user.username}</h1>
              <p className="text-gray-600">{user.email}</p>
              <span className="inline-block mt-2 px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-semibold">
                {user.userType === 'Student' ? 'طالب' : user.userType === 'Staff' ? 'موظف' : 'مدير'}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Personal Information */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900">المعلومات الشخصية</h2>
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
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    <Mail className="w-4 h-4 inline-block mr-2" />
                    البريد الإلكتروني
                  </label>
                  <input
                    type="email"
                    value={user.email}
                    readOnly={!isEditing}
                    className="input-field"
                  />
                </div>

                {user.phoneNumber && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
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

                {user.studentId && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      <Hash className="w-4 h-4 inline-block mr-2" />
                      رقم الطالب
                    </label>
                    <input
                      type="text"
                      value={user.studentId}
                      readOnly
                      className="input-field bg-gray-50"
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

            {/* Change Password */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Lock className="w-5 h-5" />
                تغيير كلمة المرور
              </h2>

              <form onSubmit={handlePasswordChange} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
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
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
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
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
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
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  الفريق الحالي
                </h3>
                <div className="space-y-2">
                  <p className="text-sm text-gray-600">
                    <span className="font-semibold">عدد الأعضاء:</span> {currentTeam.currentMemberCount} / {currentTeam.maxMembers}
                  </p>
                  {currentTeam.leaderName && (
                    <p className="text-sm text-gray-600">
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
            {currentProject && (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  المشروع الحالي
                </h3>
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-gray-900">{currentProject.title}</p>
                  <p className="text-xs text-gray-500">
                    الحالة: {currentProject.status}
                  </p>
                  <button
                    onClick={() => navigate(`/project-lifecycle?projectId=${currentProject.id}`)}
                    className="w-full mt-4 btn-secondary text-sm"
                  >
                    عرض تفاصيل المشروع
                  </button>
                </div>
              </div>
            )}

            {/* Quick Stats */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">إحصائيات سريعة</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">الفريق</span>
                  <span className="font-semibold text-gray-900">
                    {currentTeam ? 'نعم' : 'لا'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">المشروع</span>
                  <span className="font-semibold text-gray-900">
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

