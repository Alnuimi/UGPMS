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

  const getStatusBadgeStyle = (status: string): React.CSSProperties => {
    const statusMap: Record<string, React.CSSProperties> = {
      'Submitted': { backgroundColor: 'var(--color-warning)', color: 'white', border: 'none' },
      'UnderReview': { backgroundColor: 'var(--color-warning)', color: 'white', border: 'none' },
      'DepartmentHeadApproved': { backgroundColor: 'var(--color-success)', color: 'white', border: 'none' },
      'Approved': { backgroundColor: 'var(--color-success)', color: 'white', border: 'none' },
      'Rejected': { backgroundColor: 'var(--color-danger)', color: 'white', border: 'none' },
      'Draft': { backgroundColor: 'var(--color-surface-2)', color: 'var(--color-muted)', border: '1px solid var(--color-border)' },
    }
    return statusMap[status] || { backgroundColor: 'var(--color-surface-2)', color: 'var(--color-muted)', border: '1px solid var(--color-border)' }
  }

  const getTypeBadgeStyle = (type: string): React.CSSProperties => {
    return type === 'General'
      ? { backgroundColor: 'var(--color-accent)', opacity: 0.1, color: 'var(--color-accent)', border: '1px solid var(--color-accent)' }
      : { backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-primary-dark)', border: '1px solid var(--color-primary)' }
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>المشاريع المقدمة للمراجعة</h2>
          <p style={{ color: 'var(--color-muted)' }}>مراجعة وموافقة/رفض المشاريع المقدمة من قبل الطلاب</p>
        </div>
      </div>

      {/* Proposals List */}
      {!proposals || proposals.length === 0 ? (
        <div className="text-center py-12 card rounded-xl border-2 border-dashed" style={{ borderColor: 'var(--color-border)' }}>
          <FileText className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--color-muted)' }} />
          <h4 className="text-xl font-semibold mb-2" style={{ color: 'var(--color-text)' }}>لا توجد مشاريع مقدمة</h4>
          <p style={{ color: 'var(--color-muted)' }}>لا توجد مشاريع في انتظار المراجعة حالياً</p>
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
                  <h4 className="text-lg font-bold flex-1" style={{ color: 'var(--color-text)' }}>{proposal.title}</h4>
                  <span 
                    className="px-2 py-1 rounded-full text-xs font-semibold ml-2"
                    style={getStatusBadgeStyle(proposal.status)}
                  >
                    {statusInfo?.label || proposal.status}
                  </span>
                </div>
                
                <p className="text-sm mb-4 line-clamp-3" style={{ color: 'var(--color-muted)' }}>{proposal.description}</p>
                
                <div className="flex items-center justify-between text-xs mb-4" style={{ color: 'var(--color-muted)' }}>
                  <span>{proposal.proposedByStaffName || proposal.proposedByName || 'غير محدد'}</span>
                  <span>{new Date(proposal.createdDate).toLocaleDateString('ar-SA')}</span>
                </div>

                <div className="flex items-center justify-between pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
                  <span 
                    className="px-2 py-1 rounded-full text-xs font-semibold"
                    style={getTypeBadgeStyle(proposal.proposalType)}
                  >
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

