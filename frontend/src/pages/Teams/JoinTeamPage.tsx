import { useState, useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { useParams, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { teamsService } from '../../services/teamsService'
import { useAuth } from '../../auth/useAuth'
import { getStudentIdFromToken } from '../../utils/jwtUtils'
import { 
  Users, Crown, CheckCircle, XCircle, AlertCircle, 
  UserPlus, Copy, FileText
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
    { 
      enabled: !!joinLink,
      refetchOnMount: 'always', // Always refetch when page loads to get latest status
      staleTime: 0 // Consider data always stale
    }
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
        toast.error(error?.response?.data?.error?.message ||  error?.response?.data?.message || 'حدث خطأ أثناء إرسال طلب الانضمام')
      }
    }
  )

  const copyJoinLink = () => {
    if (team?.joinLink) {
      const fullLink = `${team.joinLink}`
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
      console.log(hasPendingRequest)
      return
    }

    createJoinRequestMutation.mutate()
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto mb-4" style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }}></div>
          <p style={{ color: 'var(--color-muted)' }}>جاري التحميل...</p>
        </div>
      </div>
    )
  }

  if (error || !team) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center max-w-md">
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>الفريق غير موجود</h2>
          <p className="mb-6" style={{ color: 'var(--color-muted)' }}>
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
  const hasRejectedRequest = team.joinRequests?.some(
    r => String(r.studentId) === String(currentStudentId) && r.status === 'Rejected'
  )
  const isFull = team.currentMemberCount >= team.maxMembers

  return (
    <div className="min-h-screen py-8" style={{ backgroundColor: 'var(--color-bg)' }}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="card rounded-xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>الانضمام للفريق</h1>
              <p style={{ color: 'var(--color-muted)' }}>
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
        <div className="card rounded-xl shadow-lg p-6 mb-6">
          <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--color-text)' }}>أعضاء الفريق</h2>
          {team.members.length === 0 ? (
            <div className="text-center py-8" style={{ color: 'var(--color-muted)' }}>
              <Users className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--color-border)' }} />
              <p>لا يوجد أعضاء في الفريق بعد</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {team.members.map((member) => (
                <div
                  key={member.id}
                  className="p-4 rounded-lg border"
                  style={{
                    backgroundColor: member.role === 'Leader' ? 'var(--color-warning)' : 'var(--color-surface-2)',
                    borderColor: member.role === 'Leader' ? 'var(--color-warning)' : 'var(--color-border)',
                    opacity: member.role === 'Leader' ? 0.1 : 1
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-10 h-10 rounded-full flex items-center justify-center font-semibold"
                      style={{
                        backgroundColor: member.role === 'Leader' ? 'var(--color-warning)' : 'var(--color-muted)',
                        color: 'white'
                      }}
                    >
                      {member.studentName?.[0] || '?'}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold" style={{ color: 'var(--color-text)' }}>
                        {member.studentName || 'غير محدد'}
                        {member.role === 'Leader' && (
                          <Crown className="w-4 h-4 inline-block mr-1" style={{ color: 'var(--color-warning)' }} />
                        )}
                      </p>
                      <p className="text-sm" style={{ color: 'var(--color-muted)' }}>{member.studentNumber}</p>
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
        <div className="card rounded-xl shadow-lg p-6">
          {isMember ? (
            <div className="text-center py-8">
              <CheckCircle className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--color-success)' }} />
              <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>أنت عضو في هذا الفريق</h3>
              <p className="mb-6" style={{ color: 'var(--color-muted)' }}>يمكنك عرض تفاصيل الفريق والبدء في العمل</p>
              <button
                onClick={() => navigate(`/teams/${team.id}`)}
                className="btn-primary"
              >
                عرض تفاصيل الفريق
              </button>
            </div>
          ) : hasPendingRequest ? (
            <div className="text-center py-8">
              <AlertCircle className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--color-warning)' }} />
              <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>طلب الانضمام قيد الانتظار</h3>
              <p className="mb-6" style={{ color: 'var(--color-muted)' }}>
                تم إرسال طلب انضمامك للفريق. في انتظار موافقة القائد
              </p>
            </div>
          ) : isFull ? (
            <div className="text-center py-8">
              <XCircle className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--color-danger)' }} />
              <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>الفريق مكتمل</h3>
              <p className="mb-6" style={{ color: 'var(--color-muted)' }}>
                الفريق وصل إلى الحد الأقصى من الأعضاء ({team.maxMembers} عضو)
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {hasRejectedRequest && (
                <div className="rounded-lg p-4 border" style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', borderColor: 'var(--color-danger)' }}>
                  <p className="text-sm" style={{ color: 'var(--color-danger)' }}>
                    <strong>تنبيه:</strong> تم رفض طلب انضمامك السابق. يمكنك إرسال طلب جديد.
                  </p>
                </div>
              )}
              <div className="rounded-lg p-4 border" style={{ backgroundColor: 'var(--color-primary-soft)', borderColor: 'var(--color-primary)' }}>
                <p className="text-sm" style={{ color: 'var(--color-primary-dark)' }}>
                  <strong>ملاحظة:</strong> سيتم إرسال طلب انضمام للفريق. يجب أن يوافق قائد الفريق على طلبك قبل أن تصبح عضواً.
                </p>
              </div>
              <button
                onClick={handleJoinRequest}
                disabled={createJoinRequestMutation.isLoading}
                className="w-full btn-primary flex items-center justify-center gap-2 py-3"
              >
                <UserPlus className="w-5 h-5" />
                {createJoinRequestMutation.isLoading ? 'جاري الإرسال...' : hasRejectedRequest ? 'إعادة إرسال طلب الانضمام' : 'إرسال طلب الانضمام'}
              </button>
            </div>
          )}

          {/* Join Link */}
          <div className="mt-6 pt-6 border-t" style={{ borderColor: 'var(--color-border)' }}>
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              رابط الانضمام
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={`${window.location.origin}/teams/join/${team.joinLink}`}
                readOnly
                className="input-field font-mono flex-1"
                style={{ backgroundColor: 'var(--color-surface-2)' }}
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

