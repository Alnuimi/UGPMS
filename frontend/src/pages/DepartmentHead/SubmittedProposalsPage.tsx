import { useQuery, useMutation, useQueryClient } from 'react-query'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { projectProposalsService } from '../../services/projectProposalsService'
import { ProjectProposalDto, PROPOSAL_STATUSES } from '../../types/projectProposal'
import { FileText, CheckCircle, XCircle, Clock, Users } from 'lucide-react'
import DepartmentHeadApprovalModal from '../ProjectLifecycle/DepartmentHeadApprovalModal'
import { useState } from 'react'

export default function SubmittedProposalsPage() {
  const [selectedProposal, setSelectedProposal] = useState<ProjectProposalDto | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  const { data: proposals, isLoading } = useQuery(
    'submittedProposalsForDepartmentHead',
    projectProposalsService.getSubmittedForDepartmentHead
  )

  const handleReview = (proposal: ProjectProposalDto) => {
    setSelectedProposal(proposal)
    setIsModalOpen(true)
  }

  const handleModalClose = () => {
    setIsModalOpen(false)
    setSelectedProposal(null)
    queryClient.invalidateQueries('submittedProposalsForDepartmentHead')
    queryClient.invalidateQueries('proposals')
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">المشاريع المقدمة للمراجعة</h2>
          <p className="text-gray-600">مراجعة وموافقة/رفض المشاريع المقدمة من قبل الطلاب</p>
        </div>
      </div>

      {/* Proposals List */}
      {!proposals || proposals.length === 0 ? (
        <div className="text-center py-12 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl border-2 border-dashed border-blue-200">
          <FileText className="w-16 h-16 mx-auto text-blue-400 mb-4" />
          <h4 className="text-xl font-semibold text-gray-700 mb-2">لا توجد مشاريع مقدمة</h4>
          <p className="text-gray-500">لا توجد مشاريع في انتظار المراجعة حالياً</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {proposals.map((proposal) => {
            const statusInfo = PROPOSAL_STATUSES.find(s => s.value === proposal.status)
            return (
              <div
                key={proposal.id}
                className="card hover:shadow-lg transition-all border-2 hover:border-indigo-300"
              >
                <div className="flex justify-between items-start mb-3">
                  <h4 className="text-lg font-bold text-gray-900 flex-1">{proposal.title}</h4>
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ml-2 ${
                    proposal.status === 'Submitted' ? 'bg-yellow-100 text-yellow-700' :
                    proposal.status === 'UnderReview' ? 'bg-orange-100 text-orange-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {statusInfo?.label || proposal.status}
                  </span>
                </div>
                
                <p className="text-gray-600 text-sm mb-4 line-clamp-3">{proposal.description}</p>
                
                <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                  <span>{proposal.proposedByStaffName || proposal.proposedByName || 'غير محدد'}</span>
                  <span>{new Date(proposal.createdDate).toLocaleDateString('ar-SA')}</span>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                    proposal.proposalType === 'General'
                      ? 'bg-purple-100 text-purple-700'
                      : 'bg-indigo-100 text-indigo-700'
                  }`}>
                    {proposal.proposalType === 'General' ? 'عام' : 'خاص بالفريق'}
                  </span>
                  
                  <button
                    onClick={() => handleReview(proposal)}
                    className="btn-primary text-sm px-4 py-2"
                  >
                    مراجعة
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Approval Modal */}
      {isModalOpen && selectedProposal && (
        <DepartmentHeadApprovalModal
          proposal={selectedProposal}
          onClose={handleModalClose}
        />
      )}
    </div>
  )
}

