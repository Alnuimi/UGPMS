import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { projectProposalsService } from '../../services/projectProposalsService'
import { ProjectProposalDto } from '../../types/projectProposal'
import { Plus, FileText, CheckCircle, XCircle } from 'lucide-react'

export default function ProjectProposalsPage() {
  const [filter, setFilter] = useState<'all' | 'general' | 'team'>('all')
  const queryClient = useQueryClient()

  const { data: allProposals } = useQuery('proposals', projectProposalsService.getAll, {
    enabled: filter === 'all'
  })

  const { data: generalProposals } = useQuery('generalProposals', projectProposalsService.getGeneral, {
    enabled: filter === 'general'
  })

  const proposals = filter === 'all' ? allProposals : filter === 'general' ? generalProposals : []

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { label: string; class: string }> = {
      Active: { label: 'نشط', class: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
      Selected: { label: 'تم اختياره', class: 'bg-blue-100 text-blue-700 border-blue-200' },
      Submitted: { label: 'تم تقديمه', class: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
      UnderReview: { label: 'قيد المراجعة', class: 'bg-orange-100 text-orange-700 border-orange-200' },
      DepartmentHeadApproved: { label: 'موافقة رئيس القسم', class: 'bg-teal-100 text-teal-700 border-teal-200' },
      Approved: { label: 'مقبول نهائياً', class: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
      Rejected: { label: 'مرفوض', class: 'bg-red-100 text-red-700 border-red-200' },
      Assigned: { label: 'مُعيّن', class: 'bg-purple-100 text-purple-700 border-purple-200' },
      Archived: { label: 'مؤرشف', class: 'bg-gray-100 text-gray-700 border-gray-200' },
    }
    return statusMap[status] || { label: status, class: 'bg-gray-100 text-gray-700 border-gray-200' }
  }

  const getTypeBadge = (type: string) => {
    return type === 'General' 
      ? { label: 'عام', class: 'bg-purple-100 text-purple-700 border-purple-200' }
      : { label: 'خاص بالفريق', class: 'bg-indigo-100 text-indigo-700 border-indigo-200' }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">مقترحات المشاريع</h2>
          <p className="text-gray-600">إدارة مقترحات مشاريع التخرج</p>
        </div>
      </div>

      <div className="flex space-x-2 space-x-reverse">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            filter === 'all'
              ? 'bg-indigo-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          الكل
        </button>
        <button
          onClick={() => setFilter('general')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            filter === 'general'
              ? 'bg-indigo-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          المقترحات العامة
        </button>
      </div>

      {proposals && proposals.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-gray-400 mb-4">
            <FileText className="w-16 h-16 mx-auto" />
          </div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">لا يوجد مقترحات</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {proposals?.map((proposal) => {
            const statusInfo = getStatusBadge(proposal.status)
            const typeInfo = getTypeBadge(proposal.proposalType)
            return (
              <div key={proposal.id} className="card hover:shadow-lg transition-shadow">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-lg font-bold text-gray-900">{proposal.title}</h3>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold border ${typeInfo.class}`}>
                    {typeInfo.label}
                  </span>
                </div>
                <p className="text-gray-600 text-sm mb-4 line-clamp-3">{proposal.description}</p>
                <div className="flex items-center justify-between">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold border ${statusInfo.class}`}>
                    {statusInfo.label}
                  </span>
                  {proposal.proposedByStaffName && (
                    <p className="text-xs text-gray-500">من: {proposal.proposedByStaffName}</p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

