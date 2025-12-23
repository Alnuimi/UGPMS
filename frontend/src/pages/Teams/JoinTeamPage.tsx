import { useState, useEffect, useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { useParams, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { teamsService } from '../../services/teamsService'
import { TeamDto } from '../../types/team'
import { useAuth } from '../../auth/useAuth'
import { getStudentIdFromToken } from '../../utils/jwtUtils'
import { 
  Users, Crown, CheckCircle, XCircle, AlertCircle, 
  UserPlus, Copy, ExternalLink, Calendar, FileText
} from 'lucide-react'

export default function JoinTeamPage() {
  const { joinLink } = useParams<{ joinLink: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [copied, setCopied] = useState(false)

  // الحصول على studentId من JWT token إذا لم يكن موجودًا في user object
  const currentStudentId = useMemo(() => {
    return user?.studentId || getStudentIdFromToken()
  }, [user])

  const { data: team, isLoading, error } = useQuery(
    ['teamByJoinLink', joinLink],
    () => teamsService.getByJoinLink(joinLink!),
    { enabled: !!joinLink }
  )

  const createJoinRequestMutation = useMutation(
    () => teamsService.createJoinRequest({
      teamId: team!.id,
      joinLink: joinLink!
    }),
    {
      onSuccess: () => {
        toast.success('تم إرسال طلب الانضمام بنجاح')
        queryClient.invalidateQueries(['teamByJoinLink', joinLink])
        queryClient.invalidateQueries('myTeams')
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.message || 'حدث خطأ أثناء إرسال طلب الانضمام')
      }
    }
  )

  const copyJoinLink = () => {
    if (team?.joinLink) {
      const fullLink = `${window.location.origin}/teams/join/${team.joinLink}`
      navigator.clipboard.writeText(fullLink)
      setCopied(true)
      toast.success('تم نسخ رابط الانضمام')
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleJoinRequest = () => {
    if (!team) return
    
    // Check if team is full
    if (team.currentMemberCount >= team.maxMembers) {
      toast.error('الفريق مكتمل ولا يمكن الانضمام إليه')
      return
    }

    // Check if user is already a member
    const isMember = team.members.some(m => String(m.studentId) === String(currentStudentId))
    if (isMember) {
      toast.error('أنت عضو في هذا الفريق بالفعل')
      navigate(`/teams/${team.id}`)
      return
    }

    // Check if there's already a pending request
    const hasPendingRequest = team.joinRequests?.some(
      r => String(r.studentId) === String(currentStudentId) && r.status === 'Pending'
    )
    if (hasPendingRequest) {
      toast.error('لديك طلب انضمام قيد الانتظار بالفعل')
      return
    }

    createJoinRequestMutation.mutate()
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">جاري التحميل...</p>
        </div>
      </div>
    )
  }

  if (error || !team) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center max-w-md">
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">الفريق غير موجود</h2>
          <p className="text-gray-600 mb-6">
            الرابط الذي استخدمته غير صحيح أو انتهت صلاحيته
          </p>
          <button onClick={() => navigate('/teams')} className="btn-primary">
            العودة للفرق
          </button>
        </div>
      </div>
    )
  }

  const isMember = team.members.some(m => String(m.studentId) === String(currentStudentId))
  const hasPendingRequest = team.joinRequests?.some(
    r => String(r.studentId) === String(currentStudentId) && r.status === 'Pending'
  )
  const isFull = team.currentMemberCount >= team.maxMembers

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">الانضمام للفريق</h1>
              <p className="text-gray-600">
                {team.leaderName ? `فريق ${team.leaderName}` : 'فريق بدون قائد'}
              </p>
            </div>
            <button
              onClick={() => navigate('/teams')}
              className="btn-secondary"
            >
              العودة
            </button>
          </div>

          {/* Team Info */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
              <div className="flex items-center gap-2 text-indigo-700 mb-2">
                <Users className="w-5 h-5" />
                <span className="font-semibold">الأعضاء</span>
              </div>
              <p className="text-2xl font-bold text-indigo-900">
                {team.currentMemberCount} / {team.maxMembers}
              </p>
            </div>
            {team.leaderName && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-center gap-2 text-yellow-700 mb-2">
                  <Crown className="w-5 h-5" />
                  <span className="font-semibold">القائد</span>
                </div>
                <p className="text-lg font-bold text-yellow-900">{team.leaderName}</p>
              </div>
            )}
            {team.projectTitle && (
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <div className="flex items-center gap-2 text-purple-700 mb-2">
                  <FileText className="w-5 h-5" />
                  <span className="font-semibold">المشروع</span>
                </div>
                <p className="text-sm font-bold text-purple-900 truncate">{team.projectTitle}</p>
              </div>
            )}
          </div>
        </div>

        {/* Members List */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">أعضاء الفريق</h2>
          {team.members.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>لا يوجد أعضاء في الفريق بعد</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {team.members.map((member) => (
                <div
                  key={member.id}
                  className={`p-4 rounded-lg border ${
                    member.role === 'Leader'
                      ? 'bg-yellow-50 border-yellow-200'
                      : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                      member.role === 'Leader'
                        ? 'bg-yellow-500 text-white'
                        : 'bg-gray-300 text-gray-700'
                    }`}>
                      {member.studentName?.[0] || '?'}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">
                        {member.studentName || 'غير محدد'}
                        {member.role === 'Leader' && (
                          <Crown className="w-4 h-4 inline-block mr-1 text-yellow-600" />
                        )}
                      </p>
                      <p className="text-sm text-gray-600">{member.studentNumber}</p>
                    </div>
                    {member.role === 'Leader' && (
                      <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-semibold">
                        قائد
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Join Actions */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          {isMember ? (
            <div className="text-center py-8">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">أنت عضو في هذا الفريق</h3>
              <p className="text-gray-600 mb-6">يمكنك عرض تفاصيل الفريق والبدء في العمل</p>
              <button
                onClick={() => navigate(`/teams/${team.id}`)}
                className="btn-primary"
              >
                عرض تفاصيل الفريق
              </button>
            </div>
          ) : hasPendingRequest ? (
            <div className="text-center py-8">
              <AlertCircle className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">طلب الانضمام قيد الانتظار</h3>
              <p className="text-gray-600 mb-6">
                تم إرسال طلب انضمامك للفريق. في انتظار موافقة القائد
              </p>
            </div>
          ) : isFull ? (
            <div className="text-center py-8">
              <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">الفريق مكتمل</h3>
              <p className="text-gray-600 mb-6">
                الفريق وصل إلى الحد الأقصى من الأعضاء ({team.maxMembers} عضو)
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  <strong>ملاحظة:</strong> سيتم إرسال طلب انضمام للفريق. يجب أن يوافق قائد الفريق على طلبك قبل أن تصبح عضواً.
                </p>
              </div>
              <button
                onClick={handleJoinRequest}
                disabled={createJoinRequestMutation.isLoading}
                className="w-full btn-primary flex items-center justify-center gap-2 py-3"
              >
                <UserPlus className="w-5 h-5" />
                {createJoinRequestMutation.isLoading ? 'جاري الإرسال...' : 'إرسال طلب الانضمام'}
              </button>
            </div>
          )}

          {/* Join Link */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              رابط الانضمام
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={`${window.location.origin}/teams/join/${team.joinLink}`}
                readOnly
                className="input-field bg-gray-50 font-mono flex-1"
              />
              <button
                onClick={copyJoinLink}
                className="btn-secondary flex items-center gap-2 px-4"
              >
                {copied ? (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    <span>تم النسخ</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>نسخ</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

