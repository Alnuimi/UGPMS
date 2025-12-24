import { useState } from 'react'
import { useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { teamsService } from '../../services/teamsService'
import { TeamDto } from '../../types/team'
import { X, UserPlus, Mail, Phone, Hash } from 'lucide-react'

interface InviteMemberModalProps {
  team: TeamDto
  onClose: () => void
}

export default function InviteMemberModal({ team, onClose }: InviteMemberModalProps) {
  const [inviteMethod, setInviteMethod] = useState<'studentNumber' | 'email' | 'phoneNumber'>('studentNumber')
  const [studentNumber, setStudentNumber] = useState('')
  const [email, setEmail] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const queryClient = useQueryClient()

  const inviteMutation = useMutation(
    (data: { teamId: string; studentNumber?: string; email?: string; phoneNumber?: string }) =>
      teamsService.inviteMember(data),
    {
      onSuccess: () => {
        toast.success('تم إرسال الدعوة بنجاح')
        queryClient.invalidateQueries(['team', team.id])
        queryClient.invalidateQueries('myTeams')
        onClose()
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.message || 'حدث خطأ أثناء إرسال الدعوة')
      }
    }
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (inviteMethod === 'studentNumber' && !studentNumber.trim()) {
      toast.error('يرجى إدخال الرقم الجامعي')
      return
    }
    if (inviteMethod === 'email' && !email.trim()) {
      toast.error('يرجى إدخال البريد الإلكتروني')
      return
    }
    if (inviteMethod === 'phoneNumber' && !phoneNumber.trim()) {
      toast.error('يرجى إدخال رقم الهاتف')
      return
    }

    await inviteMutation.mutateAsync({
      teamId: team.id,
      studentNumber: inviteMethod === 'studentNumber' ? studentNumber : undefined,
      email: inviteMethod === 'email' ? email : undefined,
      phoneNumber: inviteMethod === 'phoneNumber' ? phoneNumber : undefined
    })
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md transform transition-all border border-gray-100">
        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 px-6 py-4 rounded-t-2xl relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          <div className="flex justify-between items-center relative z-10">
            <h3 className="text-xl font-bold text-white drop-shadow-lg">دعوة عضو جديد</h3>
            <button 
              onClick={onClose} 
              className="text-white hover:bg-white/20 rounded-xl p-2 transition-all duration-200 hover:scale-110 backdrop-blur-sm border border-white/30"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Invite Method Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              طريقة الدعوة
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setInviteMethod('studentNumber')}
                className={`p-3 rounded-lg border-2 transition-all ${
                  inviteMethod === 'studentNumber'
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                    : 'border-gray-200 text-gray-600 hover:border-gray-300'
                }`}
              >
                <Hash className="w-5 h-5 mx-auto mb-1" />
                <span className="text-xs font-medium">الرقم الجامعي</span>
              </button>
              <button
                type="button"
                onClick={() => setInviteMethod('email')}
                className={`p-3 rounded-lg border-2 transition-all ${
                  inviteMethod === 'email'
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                    : 'border-gray-200 text-gray-600 hover:border-gray-300'
                }`}
              >
                <Mail className="w-5 h-5 mx-auto mb-1" />
                <span className="text-xs font-medium">البريد</span>
              </button>
              <button
                type="button"
                onClick={() => setInviteMethod('phoneNumber')}
                className={`p-3 rounded-lg border-2 transition-all ${
                  inviteMethod === 'phoneNumber'
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                    : 'border-gray-200 text-gray-600 hover:border-gray-300'
                }`}
              >
                <Phone className="w-5 h-5 mx-auto mb-1" />
                <span className="text-xs font-medium">الهاتف</span>
              </button>
            </div>
          </div>

          {/* Input Field */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              {inviteMethod === 'studentNumber' && 'الرقم الجامعي'}
              {inviteMethod === 'email' && 'البريد الإلكتروني'}
              {inviteMethod === 'phoneNumber' && 'رقم الهاتف'}
            </label>
            {inviteMethod === 'studentNumber' && (
              <input
                type="text"
                value={studentNumber}
                onChange={(e) => setStudentNumber(e.target.value)}
                placeholder="أدخل الرقم الجامعي"
                className="input-field"
                required
              />
            )}
            {inviteMethod === 'email' && (
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@university.edu"
                className="input-field"
                required
              />
            )}
            {inviteMethod === 'phoneNumber' && (
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="05xxxxxxxx"
                className="input-field"
                required
              />
            )}
          </div>

          {/* Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              سيتم إرسال دعوة للطالب للانضمام إلى الفريق. يمكنه قبول أو رفض الدعوة من صفحة الإشعارات.
            </p>
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-2 space-x-reverse pt-4 border-t border-gray-200">
            <button 
              type="button" 
              onClick={onClose} 
              className="btn-secondary px-6"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="btn-primary px-6 shadow-lg hover:shadow-xl transition-shadow flex items-center gap-2"
              disabled={inviteMutation.isLoading}
            >
              <UserPlus className="w-4 h-4" />
              {inviteMutation.isLoading ? 'جاري الإرسال...' : 'إرسال الدعوة'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

