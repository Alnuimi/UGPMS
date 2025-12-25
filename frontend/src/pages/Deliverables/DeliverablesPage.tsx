import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { deliverablesService } from '../../services/deliverablesService'
import { DeliverableDto, DELIVERABLE_TYPES } from '../../types/deliverable'
import { Plus, FileText, ExternalLink } from 'lucide-react'
import SubmitDeliverableModal from './SubmitDeliverableModal'

interface DeliverablesPageProps {
  projectId?: string
}

export default function DeliverablesPage({ projectId }: DeliverablesPageProps) {
  const queryClient = useQueryClient()
  const [showSubmitModal, setShowSubmitModal] = useState(false)

  const { data: deliverables, isLoading } = useQuery(
    ['deliverables', projectId],
    () => deliverablesService.getByProject(projectId!),
    { enabled: !!projectId }
  )

  if (!projectId) {
    return (
      <div className="card text-center py-12">
        <p className="text-gray-600">يرجى اختيار مشروع لعرض Deliverables</p>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="text-center py-8" style={{ color: 'var(--color-muted)' }}>
        جاري التحميل...
      </div>
    )
  }

  const getTypeLabel = (type: string) => {
    return DELIVERABLE_TYPES.find(t => t.value === type)?.label || type
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>Deliverables المشروع</h2>
          <p style={{ color: 'var(--color-muted)' }}>عرض وتقييم Deliverables المشروع</p>
        </div>
        {projectId && (
          <button
            onClick={() => setShowSubmitModal(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            تقديم تسليم جديد
          </button>
        )}
      </div>

      {deliverables && deliverables.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-gray-400 mb-4">
            <FileText className="w-16 h-16 mx-auto" />
          </div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">لا يوجد Deliverables</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {deliverables?.map((deliverable) => (
            <div key={deliverable.id} className="card hover:shadow-lg transition-shadow">
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-lg font-bold" style={{ color: 'var(--color-text)' }}>{deliverable.title}</h3>
                <span 
                  className="px-2 py-1 rounded-full text-xs font-semibold"
                  style={{
                    backgroundColor: 'var(--color-primary-soft)',
                    color: 'var(--color-primary-dark)'
                  }}
                >
                  {getTypeLabel(deliverable.type)}
                </span>
              </div>
              <p className="text-sm mb-4" style={{ color: 'var(--color-muted)' }}>{deliverable.description}</p>
              <div className="flex items-center justify-between">
                <a
                  href={deliverable.fileLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center space-x-2 space-x-reverse transition-colors"
                  style={{ color: 'var(--color-primary)' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = 'var(--color-primary-dark)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = 'var(--color-primary)'
                  }}
                >
                  <ExternalLink className="w-4 h-4" />
                  <span className="text-sm">فتح الملف</span>
                </a>
                <span className="text-xs" style={{ color: 'var(--color-muted)' }}>
                  {new Date(deliverable.submittedDate).toLocaleDateString('ar-SA')}
                </span>
              </div>
              {deliverable.evaluations && deliverable.evaluations.length > 0 && (
                <div className="mt-4 pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
                  <p className="text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>التقييمات:</p>
                  {deliverable.evaluations.map((evaluation) => (
                    <div key={evaluation.id} className="text-sm" style={{ color: 'var(--color-muted)' }}>
                      <p>{evaluation.evaluatedByName}: {evaluation.score !== null ? `${evaluation.score}/10` : 'بدون تقييم'}</p>
                      {evaluation.comments && <p className="text-xs mt-1" style={{ color: 'var(--color-muted)' }}>{evaluation.comments}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {showSubmitModal && projectId && (
        <SubmitDeliverableModal
          projectId={projectId}
          onClose={() => setShowSubmitModal(false)}
          onSuccess={() => {
            queryClient.invalidateQueries(['deliverables', projectId])
          }}
        />
      )}
    </div>
  )
}

