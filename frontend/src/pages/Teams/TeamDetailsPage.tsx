import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { teamsService } from '../../services/teamsService'
import { TeamDto } from '../../types/team'
import { Copy, CheckCircle, UserPlus, UserMinus } from 'lucide-react'

export default function TeamDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const [copied, setCopied] = useState(false)
  const queryClient = useQueryClient()

  const { data: team, isLoading } = useQuery(
    ['team', id],
    () => teamsService.getById(id!),
    { enabled: !!id }
  )

  const copyJoinLink = () => {
    if (team?.joinLink) {
      navigator.clipboard.writeText(team.joinLink)
      setCopied(true)
      toast.success('تم نسخ رابط الانضمام')
      setTimeout(() => setCopied(false), 2000)
    }
  }

  if (isLoading) {
    return <div className="text-center py-8">جاري التحميل...</div>
  }

  if (!team) {
    return <div className="text-center py-8">الفريق غير موجود</div>
  }

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">تفاصيل الفريق</h2>
            <p className="text-gray-600">قائد الفريق: {team.leaderName || 'غير محدد'}</p>
          </div>
          <div className="flex items-center space-x-2 space-x-reverse">
            <button
              onClick={copyJoinLink}
              className="btn-secondary flex items-center space-x-2 space-x-reverse"
            >
              {copied ? (
                <>
                  <CheckCircle className="w-4 h-4" />
                  <span>تم النسخ</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>نسخ رابط الانضمام</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">رابط الانضمام</label>
            <div className="flex items-center space-x-2 space-x-reverse">
              <input
                type="text"
                value={team.joinLink}
                readOnly
                className="input-field bg-gray-50 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">عدد الأعضاء</label>
            <p className="text-gray-700">{team.currentMemberCount} / {team.maxMembers}</p>
          </div>

          {team.projectTitle && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">المشروع المرتبط</label>
              <p className="text-gray-700">{team.projectTitle}</p>
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <h3 className="text-xl font-bold text-gray-900 mb-4">أعضاء الفريق</h3>
        <div className="space-y-2">
          {team.members.map((member) => (
            <div
              key={member.id}
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
            >
              <div>
                <p className="font-medium text-gray-900">{member.studentName || 'غير محدد'}</p>
                <p className="text-sm text-gray-500">{member.studentNumber}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                member.role === 'Leader' 
                  ? 'bg-indigo-100 text-indigo-700' 
                  : 'bg-gray-100 text-gray-700'
              }`}>
                {member.role === 'Leader' ? 'قائد' : 'عضو'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {team.joinRequests && team.joinRequests.length > 0 && (
        <div className="card">
          <h3 className="text-xl font-bold text-gray-900 mb-4">طلبات الانضمام</h3>
          <div className="space-y-2">
            {team.joinRequests
              .filter(r => r.status === 'Pending')
              .map((request) => (
                <div
                  key={request.id}
                  className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg border border-yellow-200"
                >
                  <div>
                    <p className="font-medium text-gray-900">{request.studentName || 'غير محدد'}</p>
                    <p className="text-sm text-gray-500">{request.studentNumber}</p>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-700">
                    قيد المراجعة
                  </span>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  )
}

