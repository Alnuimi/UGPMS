import { useState } from 'react'
import { useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { projectProposalsService } from '../../services/projectProposalsService'
import { ProjectProposalDto } from '../../types/projectProposal'
import { X, CheckCircle, XCircle } from 'lucide-react'

interface DepartmentHeadApprovalModalProps {
  proposal: ProjectProposalDto
  onClose: () => void
}

export default function DepartmentHeadApprovalModal({ proposal, onClose }: DepartmentHeadApprovalModalProps) {
  const [action, setAction] = useState<'approve' | 'reject' | null>(null)
  const [reason, setReason] = useState('')
  const [departmentHeadId, setDepartmentHeadId] = useState('')
  const queryClient = useQueryClient()

  const approveMutation = useMutation(
    ({ proposalId, departmentHeadId }: { proposalId: string; departmentHeadId: string }) =>
      projectProposalsService.approve(proposalId, { proposalId, departmentHeadId }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('proposals')
        queryClient.invalidateQueries('graduationProjects')
        toast.success('تمت الموافقة المبدئية على الفكرة. في انتظار موافقة المشرف')
        onClose()
      },
      onError: (error: any) => {
        const errorMessage = error?.response?.data?.message || error?.response?.data?.title || 'حدث خطأ أثناء الموافقة'
        toast.error(errorMessage)
      },
    }
  )

  const rejectMutation = useMutation(
    ({ proposalId, departmentHeadId, reason }: { proposalId: string; departmentHeadId: string; reason?: string }) =>
      projectProposalsService.reject(proposalId, { proposalId, departmentHeadId, reason }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('proposals')
        toast.success('تم رفض الفكرة')
        onClose()
      },
      onError: (error: any) => {
        const errorMessage = error?.response?.data?.message || error?.response?.data?.title || 'حدث خطأ أثناء الرفض'
        toast.error(errorMessage)
      },
    }
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!departmentHeadId) {
      toast.error('يرجى إدخال معرف رئيس القسم')
      return
    }

    if (action === 'approve') {
      await approveMutation.mutateAsync({
        proposalId: proposal.id,
        departmentHeadId
      })
    } else if (action === 'reject') {
      await rejectMutation.mutateAsync({
        proposalId: proposal.id,
        departmentHeadId,
        reason: reason || undefined
      })
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl transform transition-all border border-gray-100">
        <div className="bg-gradient-to-r from-green-600 via-emerald-600 to-green-600 px-6 py-4 rounded-t-2xl relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          <div className="flex justify-between items-center relative z-10">
            <h3 className="text-xl font-bold text-white drop-shadow-lg">مراجعة وموافقة/رفض الفكرة</h3>
            <button 
              onClick={onClose} 
              className="text-white hover:bg-white/20 rounded-xl p-2 transition-all duration-200 hover:scale-110 backdrop-blur-sm border border-white/30"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <p className="text-sm font-semibold text-purple-700 mb-2">الاقتراح:</p>
            <p className="text-gray-700 font-medium">{proposal.title}</p>
            <p className="text-gray-600 text-sm mt-2">{proposal.description}</p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              معرف رئيس القسم
            </label>
            <input
              type="text"
              value={departmentHeadId}
              onChange={(e) => setDepartmentHeadId(e.target.value)}
              className="input-field focus:ring-green-500 focus:border-green-500"
              placeholder="أدخل معرف رئيس القسم"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              الإجراء
            </label>
            <div className="flex space-x-4 space-x-reverse">
              <button
                type="button"
                onClick={() => setAction('approve')}
                className={`flex-1 px-4 py-3 rounded-lg font-medium transition-all flex items-center justify-center space-x-2 space-x-reverse ${
                  action === 'approve'
                    ? 'bg-green-600 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <CheckCircle className="w-5 h-5" />
                <span>موافقة</span>
              </button>
              <button
                type="button"
                onClick={() => setAction('reject')}
                className={`flex-1 px-4 py-3 rounded-lg font-medium transition-all flex items-center justify-center space-x-2 space-x-reverse ${
                  action === 'reject'
                    ? 'bg-red-600 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <XCircle className="w-5 h-5" />
                <span>رفض</span>
              </button>
            </div>
          </div>

          {action === 'reject' && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                سبب الرفض (اختياري)
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="input-field focus:ring-red-500 focus:border-red-500 min-h-[100px] resize-none"
                placeholder="أدخل سبب الرفض..."
              />
            </div>
          )}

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
              className={`px-6 shadow-lg hover:shadow-xl transition-shadow ${
                action === 'approve'
                  ? 'bg-green-600 hover:bg-green-700 text-white'
                  : action === 'reject'
                  ? 'bg-red-600 hover:bg-red-700 text-white'
                  : 'bg-gray-400 text-white cursor-not-allowed'
              }`}
              disabled={!action || approveMutation.isLoading || rejectMutation.isLoading}
            >
              {approveMutation.isLoading || rejectMutation.isLoading
                ? 'جاري المعالجة...'
                : action === 'approve'
                ? 'موافقة'
                : action === 'reject'
                ? 'رفض'
                : 'اختر إجراء'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
