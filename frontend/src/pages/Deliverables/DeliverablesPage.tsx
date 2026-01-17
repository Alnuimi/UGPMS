import { useState, useMemo, useEffect } from 'react'
import { useQuery, useQueryClient, useMutation } from 'react-query'
import toast from 'react-hot-toast'
import { deliverablesService } from '../../services/deliverablesService'
import { graduationProjectsService } from '../../services/graduationProjectsService'
import { teamsService } from '../../services/teamsService'
import { DeliverableDto, DeliverableEvaluationDto, DELIVERABLE_TYPES } from '../../types/deliverable'
import { GraduationProjectDto } from '../../types/graduationProject'

import { 
  Plus, FileText, ExternalLink, Clock, CheckCircle, XCircle, 
  RefreshCw, MessageSquare, Upload, LayoutGrid, Table2,
  Filter, ChevronDown, Calendar, AlertCircle
} from 'lucide-react'
import SubmitDeliverableModal from './SubmitDeliverableModal'
import { useAuth } from '../../auth/useAuth'
import { getStaffIdFromToken } from '../../utils/jwtUtils'
import { useTranslation } from '../../i18n/useTranslation'

interface DeliverablesPageProps {
  projectId?: string
  projectName?: string
  teamName?: string
}

// Delivery status types
type DeliveryStatus = 'pending' | 'revision_requested' | 'approved' | 'rejected'

// Status configuration
const STATUS_CONFIG: Record<DeliveryStatus, { 
  label: string
  icon: React.ComponentType<{ className?: string }>
  bgColor: string
  textColor: string
  borderColor: string
}> = {
  pending: {
    label:'deliverables.status.pending',
    icon: Clock,
    bgColor: 'bg-amber-50',
    textColor: 'text-amber-700',
    borderColor: 'border-amber-200'
  },
  revision_requested: {
    label:'deliverables.status.revision_requested',
    icon: RefreshCw,
    bgColor: 'bg-orange-50',
    textColor: 'text-orange-700',
    borderColor: 'border-orange-200'
  },
  approved: {
    label: 'deliverables.status.approved',
    icon: CheckCircle,
    bgColor: 'bg-emerald-50',
    textColor: 'text-emerald-700',
    borderColor: 'border-emerald-200'
  },
  rejected: {
    label: 'deliverables.status.rejected',
    icon: XCircle,
    bgColor: 'bg-red-50',
    textColor: 'text-red-700',
    borderColor: 'border-red-200'
  }
}

// Helper function to get delivery status from evaluations
function getDeliveryStatus(evaluations: DeliverableEvaluationDto[]): DeliveryStatus {
  if (!evaluations || evaluations.length === 0) {
    return 'pending'
  }
  
  // Get the latest evaluation
  const sortedEvaluations = [...evaluations].sort(
    (a, b) => new Date(b.evaluationDate).getTime() - new Date(a.evaluationDate).getTime()
  )
  const latestEvaluation = sortedEvaluations[0]
  
  switch (latestEvaluation.status) {
    case 'Approved':
      return 'approved'
    case 'Rejected':
      return 'rejected'
    case 'RevisionRequested':
      return 'revision_requested'
    default:
      return 'pending'
  }
}

// Helper function to get latest evaluation
function getLatestEvaluation(evaluations: DeliverableEvaluationDto[]): DeliverableEvaluationDto | null {
  if (!evaluations || evaluations.length === 0) return null
  return [...evaluations].sort(
    (a, b) => new Date(b.evaluationDate).getTime() - new Date(a.evaluationDate).getTime()
  )[0]
}

export default function DeliverablesPage({ projectId: propProjectId, projectName: propProjectName, teamName: propTeamName }: DeliverablesPageProps) {
  const queryClient = useQueryClient()
  const { hasAnyRole } = useAuth()
  const { t, dir } = useTranslation()
  const isRTL = dir === 'rtl'
  const [showSubmitModal, setShowSubmitModal] = useState(false)
  const [resubmitDeliverable, setResubmitDeliverable] = useState<DeliverableDto | null>(null)
  const [statusFilter, setStatusFilter] = useState<DeliveryStatus | 'all'>('all')
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null)
  
  // Determine default view based on role
  const isSupervisorOrAdmin = hasAnyRole(['Supervisor', 'Admin', 'DepartmentHead'])
  const isStudent = hasAnyRole(['Student'])
  const [viewMode, setViewMode] = useState<'cards' | 'table'>(isSupervisorOrAdmin ? 'table' : 'cards')

  // Evaluation modal state
  const [evaluatingDeliverable, setEvaluatingDeliverable] = useState<DeliverableDto | null>(null)
  const [evaluationScore, setEvaluationScore] = useState<number>(0)
  const [evaluationComments, setEvaluationComments] = useState('')
  const [evaluationAction, setEvaluationAction] = useState<'approve' | 'reject' | 'revision' | null>(null)

  // Get staff ID for supervisor
  const staffId = useMemo(() => getStaffIdFromToken(), [])

  // ===== STUDENT: Fetch teams and projects =====
  const { data: myTeams, isLoading: teamsLoading } = useQuery(
    'myTeams',
    teamsService.getMyTeams,
    { 
      enabled: !propProjectId && isStudent,
      staleTime: 5 * 60 * 1000
    }
  )

  const { data: myProjects, isLoading: studentProjectsLoading } = useQuery(
    ['myProjects', myTeams],
    () => {
      if (!myTeams || myTeams.length === 0) return Promise.resolve([])
      return Promise.all(myTeams.map(team => graduationProjectsService.getProjectsByTeam(team.id)))
        .then(results => results.flat())
    },
    { 
      enabled: !propProjectId && isStudent && !!myTeams && myTeams.length > 0,
      staleTime: 5 * 60 * 1000
    }
  )

  // ===== SUPERVISOR: Fetch supervised projects =====
  const { data: supervisedProjects, isLoading: supervisorProjectsLoading } = useQuery(
    ['supervisedProjects', staffId],
    () => graduationProjectsService.getSupervisedProjects(staffId!),
    { 
      enabled: !propProjectId && isSupervisorOrAdmin && !!staffId,
      staleTime: 5 * 60 * 1000
    }
  )

  // Combine projects based on role
  const availableProjects: GraduationProjectDto[] = useMemo(() => {
    if (propProjectId) return []
    if (isStudent) return myProjects || []
    if (isSupervisorOrAdmin) return supervisedProjects || []
    return []
  }, [propProjectId, isStudent, isSupervisorOrAdmin, myProjects, supervisedProjects])

  // Auto-select first project for supervisor if none selected
  useEffect(() => {
    if (isSupervisorOrAdmin && availableProjects.length > 0 && !selectedProjectId && !propProjectId) {
      setSelectedProjectId(availableProjects[0].id)
    }
  }, [isSupervisorOrAdmin, availableProjects, selectedProjectId, propProjectId])

  // Determine which project to use
  const currentProject = useMemo(() => {
    if (propProjectId) {
      return { id: propProjectId, name: propProjectName, teamName: propTeamName }
    }
    
    // For supervisor with multiple projects, use selected or first
    if (isSupervisorOrAdmin && availableProjects.length > 0) {
      const projectIdToUse = selectedProjectId || availableProjects[0]?.id
      const selected = availableProjects.find(p => p.id === projectIdToUse) || availableProjects[0]
      if (selected) {
        return { id: selected.id, name: selected.title, teamName: selected.teamId ? `Team` : undefined }
      }
    }

    // For student
    if (isStudent && availableProjects.length > 0) {
      return { 
        id: availableProjects[0].id, 
        name: availableProjects[0].title, 
        teamName: myTeams?.[0]?.leaderName ? t('deliverables.teamLabel', { leaderName: myTeams[0].leaderName }) : undefined 
      }
    }

    return null
  }, [propProjectId, propProjectName, propTeamName, isSupervisorOrAdmin, isStudent, availableProjects, selectedProjectId, myTeams])

  const projectId = currentProject?.id
  const projectName = currentProject?.name
  const teamName = currentProject?.teamName

  const { data: deliverables, isLoading: deliverablesLoading } = useQuery(
    ['deliverables', projectId],
    () => deliverablesService.getByProject(projectId!),
    { enabled: !!projectId }
  )

  // ===== EVALUATION MUTATIONS =====
  const approveMutation = useMutation(
    (data: { deliverableId: string; score: number; comments?: string }) =>
      deliverablesService.approve(data.deliverableId, {
        deliverableId: data.deliverableId,
        evaluatedByStaffId: staffId!,
        score: data.score,
        comments: data.comments
      }),
    {
      onSuccess: () => {
        toast.success(t('deliverables.toast.approveSuccess'))
        queryClient.invalidateQueries(['deliverables', projectId])
        closeEvaluationModal()
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.error?.message || error?.response?.data?.error?.message || t('deliverables.toast.approveError'))
      }
    }
  )

  const rejectMutation = useMutation(
    (data: { deliverableId: string; comments: string }) =>
      deliverablesService.reject(data.deliverableId, {
        deliverableId: data.deliverableId,
        evaluatedByStaffId: staffId!,
        comments: data.comments
      }),
    {
      onSuccess: () => {
        toast.success(t('deliverables.toast.rejectSuccess'))
        queryClient.invalidateQueries(['deliverables', projectId])
        closeEvaluationModal()
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.error?.message || error?.response?.data?.error?.message || t('deliverables.toast.rejectError'))
      }
    }
  )

  const revisionMutation = useMutation(
    (data: { deliverableId: string; comments: string }) =>
      deliverablesService.requestRevision(data.deliverableId, {
        deliverableId: data.deliverableId,
        evaluatedByStaffId: staffId!,
        comments: data.comments
      }),
    {
      onSuccess: () => {
        toast.success(t('deliverables.toast.revisionSuccess'))
        queryClient.invalidateQueries(['deliverables', projectId])
        closeEvaluationModal()
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.error?.message || error?.response?.data?.error?.message || t('deliverables.toast.revisionError'))
      }
    }
  )

  const closeEvaluationModal = () => {
    setEvaluatingDeliverable(null)
    setEvaluationScore(0)
    setEvaluationComments('')
    setEvaluationAction(null)
  }

  const handleEvaluationSubmit = () => {
    if (!evaluatingDeliverable || !evaluationAction) return

    if (evaluationAction === 'approve') {
      if (evaluationScore < 0 || evaluationScore > 100) {
        toast.error(t('deliverables.validation.scoreRange'))
        return
      }
      approveMutation.mutate({
        deliverableId: evaluatingDeliverable.id,
        score: evaluationScore,
        comments: evaluationComments || undefined
      })
    } else if (evaluationAction === 'reject') {
      if (!evaluationComments.trim()) {
        toast.error(t('deliverables.validation.rejectReason'))
        return
      }
      rejectMutation.mutate({
        deliverableId: evaluatingDeliverable.id,
        comments: evaluationComments
      })
    } else if (evaluationAction === 'revision') {
      if (!evaluationComments.trim()) {
        toast.error(t('deliverables.validation.revisionComments'))
        return
      }
      revisionMutation.mutate({
        deliverableId: evaluatingDeliverable.id,
        comments: evaluationComments
      })
    }
  }

  const isEvaluationLoading = approveMutation.isLoading || rejectMutation.isLoading || revisionMutation.isLoading

  const isLoading = teamsLoading || studentProjectsLoading || supervisorProjectsLoading || deliverablesLoading

  // Helper to get latest update date (submission date or latest evaluation date)
  const getLatestUpdateDate = (deliverable: DeliverableDto): Date => {
    const submissionDate = new Date(deliverable.submittedDate)
    if (!deliverable.evaluations || deliverable.evaluations.length === 0) {
      return submissionDate
    }
    const latestEvalDate = Math.max(
      ...deliverable.evaluations.map(e => new Date(e.evaluationDate).getTime())
    )
    return new Date(Math.max(submissionDate.getTime(), latestEvalDate))
  }

  // Filter and sort deliverables (newest first)
  const filteredDeliverables = useMemo(() => {
    if (!deliverables) return []
    
    let filtered = deliverables
    if (statusFilter !== 'all') {
      filtered = deliverables.filter(d => getDeliveryStatus(d.evaluations) === statusFilter)
    }
    
    // Sort by latest update date (newest first)
    return [...filtered].sort((a, b) => 
      getLatestUpdateDate(b).getTime() - getLatestUpdateDate(a).getTime()
    )
  }, [deliverables, statusFilter])

  // Stats
  const stats = useMemo(() => {
    if (!deliverables) return { total: 0, pending: 0, approved: 0, rejected: 0, revision: 0 }
    return {
      total: deliverables.length,
      pending: deliverables.filter(d => getDeliveryStatus(d.evaluations) === 'pending').length,
      approved: deliverables.filter(d => getDeliveryStatus(d.evaluations) === 'approved').length,
      rejected: deliverables.filter(d => getDeliveryStatus(d.evaluations) === 'rejected').length,
      revision: deliverables.filter(d => getDeliveryStatus(d.evaluations) === 'revision_requested').length
    }
  }, [deliverables])

  const getTypeLabel = (type: string) => {
    return DELIVERABLE_TYPES.find(t => t.value === type)?.label || type
  }

  // No project state
  if (!projectId && !isLoading) {
    return (
      <div className="card text-center py-12">
        <AlertCircle className="w-16 h-16 mx-auto mb-4 text-amber-400" />
        <h3 className="text-xl font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
          {t('deliverables.noProject.title')}
        </h3>
        <p style={{ color: 'var(--color-muted)' }}>
          {isStudent 
            ? t('deliverables.noProject.studentMessage')
            : t('deliverables.noProject.supervisorMessage')}
        </p>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <span className="mr-3" style={{ color: 'var(--color-muted)' }}>{t('deliverables.loading')}</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold" style={{ color: 'var(--color-text)' }}>
            {t('deliverables.pageTitle')}
          </h2>
          {/* Project Selector for Supervisor - show dropdown if more than one project */}
          {isSupervisorOrAdmin && availableProjects.length > 1 && !propProjectId && (
            <div className="mt-2">
              <label className="block text-xs mb-1" style={{ color: 'var(--color-muted)' }}>
                {t('deliverables.selectProjectLabel')}
              </label>
              <select
                value={selectedProjectId || currentProject?.id || ''}
                onChange={(e) => {
                  setSelectedProjectId(e.target.value)
                  setStatusFilter('all') // Reset filter when changing project
                }}
                className="px-3 py-2 rounded-lg border text-sm w-full sm:w-auto"
                style={{ 
                  borderColor: 'var(--color-border)', 
                  backgroundColor: 'var(--color-surface)',
                  color: 'var(--color-text)'
                }}
              >
                {availableProjects.map(project => (
                  <option key={project.id} value={project.id}>
                    {project.title}
                  </option>
                ))}
              </select>
            </div>
          )}
          {/* Project info - show for student, or supervisor with single/no project */}
          {(isStudent || (isSupervisorOrAdmin && availableProjects.length === 1) || propProjectId) && projectName && (
            <p className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>
              <span className="font-medium">{projectName}</span>
              {teamName && <span> • {teamName}</span>}
            </p>
          )}
          {/* Debug info for supervisor with no projects */}
          {isSupervisorOrAdmin && availableProjects.length === 0 && !propProjectId && !isLoading && (
            <p className="text-sm mt-1 text-amber-600">
              {t('deliverables.noSupervisedProjects')}
            </p>
          )}
        </div>
        
        <div className="flex items-center gap-3">
          {/* View Toggle */}
          <div className="flex items-center rounded-lg border p-1" style={{ borderColor: 'var(--color-border)' }}>
            <button
              onClick={() => setViewMode('cards')}
              className={`p-2 rounded-md transition-colors ${
                viewMode === 'cards' 
                  ? 'bg-primary text-white' 
                  : 'text-gray-500 hover:bg-gray-100'
              }`}
              title={t('deliverables.view.cards')}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-2 rounded-md transition-colors ${
                viewMode === 'table' 
                  ? 'bg-primary text-white' 
                  : 'text-gray-500 hover:bg-gray-100'
              }`}
              title={t('deliverables.view.table')}
            >
              <Table2 className="w-4 h-4" />
            </button>
          </div>

          {/* Add Button - Only for students */}
          {isStudent && (
            <button
              onClick={() => setShowSubmitModal(true)}
              className="btn-primary flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">{t('deliverables.submitNew')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="card p-4 text-center cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => setStatusFilter('all')}
          style={{ borderColor: statusFilter === 'all' ? 'var(--color-primary)' : 'var(--color-border)', borderWidth: '2px' }}
        >
          <p className="text-2xl font-bold" style={{ color: 'var(--color-primary)' }}>{stats.total}</p>
          <p className="text-xs" style={{ color: 'var(--color-muted)' }}>{t('deliverables.stats.all')}</p>
        </div>
        <div className="card p-4 text-center cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => setStatusFilter('pending')}
          style={{ borderColor: statusFilter === 'pending' ? '#f59e0b' : 'var(--color-border)', borderWidth: '2px' }}
        >
          <p className="text-2xl font-bold text-amber-600">{stats.pending}</p>
          <p className="text-xs" style={{ color: 'var(--color-muted)' }}>{t('deliverables.stats.pending')}</p>
        </div>
        <div className="card p-4 text-center cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => setStatusFilter('revision_requested')}
          style={{ borderColor: statusFilter === 'revision_requested' ? '#f97316' : 'var(--color-border)', borderWidth: '2px' }}
        >
          <p className="text-2xl font-bold text-orange-600">{stats.revision}</p>
          <p className="text-xs" style={{ color: 'var(--color-muted)' }}>{t('deliverables.stats.revision')}</p>
        </div>
        <div className="card p-4 text-center cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => setStatusFilter('approved')}
          style={{ borderColor: statusFilter === 'approved' ? '#10b981' : 'var(--color-border)', borderWidth: '2px' }}
        >
          <p className="text-2xl font-bold text-emerald-600">{stats.approved}</p>
          <p className="text-xs" style={{ color: 'var(--color-muted)' }}>{t('deliverables.stats.approved')}</p>
        </div>
        <div className="card p-4 text-center cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => setStatusFilter('rejected')}
          style={{ borderColor: statusFilter === 'rejected' ? '#ef4444' : 'var(--color-border)', borderWidth: '2px' }}
        >
          <p className="text-2xl font-bold text-red-600">{stats.rejected}</p>
          <p className="text-xs" style={{ color: 'var(--color-muted)' }}>{t('deliverables.stats.rejected')}</p>
        </div>
      </div>

      {/* Filter Dropdown (for mobile) */}
      <div className="sm:hidden relative">
        <button
          onClick={() => setIsFilterOpen(!isFilterOpen)}
          className="w-full flex items-center justify-between p-3 rounded-lg border"
          style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-surface)' }}
        >
            <span className="flex items-center gap-2">
            <Filter className="w-4 h-4" />
            {statusFilter === 'all' ? t('deliverables.filter.allStatuses') : t(`deliverables.status.${statusFilter}`)}
          </span>
          <ChevronDown className={`w-4 h-4 transition-transform ${isFilterOpen ? 'rotate-180' : ''}`} />
        </button>
        {isFilterOpen && (
          <div className="absolute top-full left-0 right-0 mt-1 rounded-lg border shadow-lg z-10"
            style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-surface)' }}
          >
            {[
              { value: 'all', label: t('deliverables.filter.allStatuses') },
              { value: 'pending', label: t('deliverables.status.pending') },
              { value: 'revision_requested', label: t('deliverables.status.revision_requested') },
              { value: 'approved', label: t('deliverables.status.approved') },
              { value: 'rejected', label: t('deliverables.status.rejected') }
            ].map(option => (
              <button
                key={option.value}
                onClick={() => {
                  setStatusFilter(option.value as DeliveryStatus | 'all')
                  setIsFilterOpen(false)
                }}
                className="w-full p-3 text-right hover:bg-gray-50 first:rounded-t-lg last:rounded-b-lg"
              >
                {option.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Content */}
      {filteredDeliverables.length === 0 ? (
        <div className="card text-center py-12">
          <FileText className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            {statusFilter === 'all' ? t('deliverables.emptyState.title') : `${t('deliverables.emptyState.title')} ${t(`deliverables.status.${statusFilter}`)}`}
          </h3>
          <p className="text-gray-500 mb-4">
            {statusFilter === 'all' 
              ? (isStudent ? t('deliverables.emptyState.studentMessage') : t('deliverables.emptyState.noDeliverablesForProject'))
              : t('deliverables.emptyState.tryChangeFilter')}
          </p>
        </div>
      ) : viewMode === 'cards' ? (
        /* Cards View */
        <CardsView 
          deliverables={filteredDeliverables} 
          getTypeLabel={getTypeLabel}
          isStudent={isStudent}
          isSupervisor={isSupervisorOrAdmin}
          onResubmit={(deliverable) => {
            setResubmitDeliverable(deliverable)
          }}
          onEvaluate={(deliverable) => {
            setEvaluatingDeliverable(deliverable)
          }}
        />
      ) : (
        /* Table View */
        <TableView 
          deliverables={filteredDeliverables}
          getTypeLabel={getTypeLabel}
          projectName={projectName}
          teamName={teamName}
          isSupervisor={isSupervisorOrAdmin}
          onEvaluate={(deliverable) => {
            setEvaluatingDeliverable(deliverable)
          }}
        />
      )}

      {/* Submit Modal */}
      {(showSubmitModal || resubmitDeliverable) && projectId && (
        <SubmitDeliverableModal
          projectId={projectId}
          onClose={() => {
            setShowSubmitModal(false)
            setResubmitDeliverable(null)
          }}
          onSuccess={() => {
            queryClient.invalidateQueries(['deliverables', projectId])
            setResubmitDeliverable(null)
          }}
          initialTitle={resubmitDeliverable?.title}
          initialDescription={resubmitDeliverable?.description}
          initialType={resubmitDeliverable?.type}
          isResubmission={!!resubmitDeliverable}
        />
      )}

      {/* Evaluation Modal */}
      {evaluatingDeliverable && (
        <EvaluationModal
          deliverable={evaluatingDeliverable}
          getTypeLabel={getTypeLabel}
          evaluationAction={evaluationAction}
          evaluationScore={evaluationScore}
          evaluationComments={evaluationComments}
          isLoading={isEvaluationLoading}
          onActionChange={setEvaluationAction}
          onScoreChange={setEvaluationScore}
          onCommentsChange={setEvaluationComments}
          onSubmit={handleEvaluationSubmit}
          onClose={closeEvaluationModal}
        />
      )}
    </div>
  )
}

// Cards View Component
interface CardsViewProps {
  deliverables: DeliverableDto[]
  getTypeLabel: (type: string) => string
  isStudent: boolean
  isSupervisor: boolean
  onResubmit: (deliverable: DeliverableDto) => void
  onEvaluate: (deliverable: DeliverableDto) => void
}

function CardsView({ deliverables, getTypeLabel, isStudent, isSupervisor, onResubmit, onEvaluate }: CardsViewProps) {
  const { t } = useTranslation()
  const [showCommentsModal, setShowCommentsModal] = useState<string | null>(null)
  const [expandedDescriptions, setExpandedDescriptions] = useState<Set<string>>(new Set())
  
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {deliverables.map((deliverable) => {
          const status = getDeliveryStatus(deliverable.evaluations)
          const statusConfig = STATUS_CONFIG[status]
          const StatusIcon = statusConfig.icon
          const latestEvaluation = getLatestEvaluation(deliverable.evaluations)

          return (
            <div 
              key={deliverable.id} 
              className={`card hover:shadow-lg transition-all border-r-4 ${statusConfig.borderColor}`}
            >
              {/* Header */}
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-lg truncate" style={{ color: 'var(--color-text)' }}>
                    {deliverable.title}
                  </h3>
                  <span 
                    className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium mt-1"
                    style={{ 
                      backgroundColor: 'var(--color-primary-soft)', 
                      color: 'var(--color-primary-dark)' 
                    }}
                  >
                    {getTypeLabel(deliverable.type)}
                  </span>
                </div>
              </div>

              {/* Description */}
              <div className="mb-3 overflow-hidden">
                <p 
                  className={`text-sm break-words ${expandedDescriptions.has(deliverable.id) ? 'whitespace-pre-wrap' : 'line-clamp-2'}`} 
                  style={{ color: 'var(--color-muted)', wordBreak: 'break-word' }}
                >
                  {deliverable.description}
                </p>
                {deliverable.description.length > 100 && (
                  <button
                    onClick={() => {
                      setExpandedDescriptions(prev => {
                        const newSet = new Set(prev)
                        if (newSet.has(deliverable.id)) {
                          newSet.delete(deliverable.id)
                        } else {
                          newSet.add(deliverable.id)
                        }
                        return newSet
                      })
                    }}
                    className="text-xs mt-1 font-medium hover:underline"
                    style={{ color: 'var(--color-primary)' }}
                  >
                    {expandedDescriptions.has(deliverable.id) ? t('common.showLess') : t('common.showMore')}
                  </button>
                )}
              </div>

              {/* Status Badge */}
              <div className={`flex items-center gap-2 px-3 py-2 rounded-lg mb-3 ${statusConfig.bgColor}`}>
                <StatusIcon className={`w-4 h-4 ${statusConfig.textColor}`} />
                <span className={`font-medium text-sm ${statusConfig.textColor}`}>
                  {t(statusConfig.label)}
                </span>
              </div>

              {/* Evaluation Info (Secondary) */}
              {latestEvaluation && (
                <div className="text-xs mb-3 p-2 rounded" style={{ backgroundColor: 'var(--color-surface-2)' }}>
                  {latestEvaluation.status === 'Approved' && latestEvaluation.score !== null && (
                    <p style={{ color: 'var(--color-text)' }}>
                      <span className="font-medium">{t('deliverables.evaluation.scoreLabel')}</span> {latestEvaluation.score}/100
                    </p>
                  )}
                  {latestEvaluation.comments && (
                    <p className="mt-1 line-clamp-2" style={{ color: 'var(--color-muted)' }}>
                      <span className="font-medium">{t('deliverables.evaluation.commentsLabel')}</span> {latestEvaluation.comments}
                    </p>
                  )}
                  <p className="mt-1" style={{ color: 'var(--color-muted)' }}>
                    {t('deliverables.evaluation.evaluatedOn', { date: new Date(latestEvaluation.evaluationDate).toLocaleDateString('ar-SA') })}
                  </p>
                </div>
              )}

              {/* Footer */}
              <div className="flex items-center justify-between pt-3 border-t" style={{ borderColor: 'var(--color-border)' }}>
                <span className="text-xs flex items-center gap-1" style={{ color: 'var(--color-muted)' }}>
                  <Calendar className="w-3 h-3" />
                  {new Date(deliverable.submittedDate).toLocaleDateString('ar-SA')}
                </span>

                {/* CTA Button based on status */}
                <div className="flex items-center gap-2">
                  {/* View file button - always available */}
                  <a
                    href={deliverable.fileLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded hover:bg-gray-100 transition-colors"
                    title={t('deliverables.actions.view')}
                  >
                    <ExternalLink className="w-4 h-4" style={{ color: 'var(--color-primary)' }} />
                  </a>

                  {status === 'pending' && !isSupervisor && (
                    <span className="text-xs px-2 py-1 rounded bg-amber-100 text-amber-700">
                      {t('deliverables.status.pending')}
                    </span>
                  )}
                  
                  {status === 'pending' && isSupervisor && (
                    <button
                      onClick={() => onEvaluate(deliverable)}
                      className="btn-primary text-xs flex items-center gap-1.5 py-1.5 px-3"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      {t('deliverables.actions.evaluate')}
                    </button>
                  )}
                  
                  {status === 'revision_requested' && isStudent && (
                    <button
                      onClick={() => onResubmit(deliverable)}
                      className="btn-primary text-xs flex items-center gap-1 py-1.5 px-3"
                    >
                      <Upload className="w-3 h-3" />
                      {t('deliverables.actions.resubmit')}
                    </button>
                  )}
                  
                  {status === 'approved' && (
                    <span className="text-xs px-2 py-1 rounded bg-emerald-100 text-emerald-700 flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" />
                      {t('deliverables.status.approved')}
                    </span>
                  )}
                  
                  {status === 'rejected' && latestEvaluation?.comments && (
                    <button
                      onClick={() => setShowCommentsModal(deliverable.id)}
                      className="btn-secondary text-xs flex items-center gap-1 py-1.5 px-3 text-red-600"
                    >
                      <MessageSquare className="w-3 h-3" />
                      {t('deliverables.actions.viewComments')}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Comments Modal */}
      {showCommentsModal && (
        <CommentsModal
          deliverable={deliverables.find(d => d.id === showCommentsModal)!}
          onClose={() => setShowCommentsModal(null)}
        />
      )}
    </>
  )
}

// Comments Modal Component
interface CommentsModalProps {
  deliverable: DeliverableDto
  onClose: () => void
}

function CommentsModal({ deliverable, onClose }: CommentsModalProps) {
  const latestEvaluation = getLatestEvaluation(deliverable.evaluations)
  const { t } = useTranslation()

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="card max-w-md w-full p-6">
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-lg font-bold" style={{ color: 'var(--color-text)' }}>
            {t('deliverables.evaluation.commentsTitle')}
          </h3>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded">
            <XCircle className="w-5 h-5 text-gray-400" />
          </button>
        </div>
        
        <div className="mb-4">
          <p className="text-sm font-medium mb-1" style={{ color: 'var(--color-muted)' }}>
            {t('labels.deliverable')}:
          </p>
          <p className="font-medium" style={{ color: 'var(--color-text)' }}>
            {deliverable.title}
          </p>
        </div>

        {latestEvaluation && (
          <>
            <div className="mb-4">
              <p className="text-sm font-medium mb-1" style={{ color: 'var(--color-muted)' }}>
                الملاحظات:
              </p>
              <p className="p-3 rounded-lg" style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text)' }}>
                {latestEvaluation.comments || t('emptyComments')}
              </p>
            </div>

            <div className="text-xs" style={{ color: 'var(--color-muted)' }}>
              {t('evaluationMeta.evaluatedBy', { name: latestEvaluation.evaluatedByName || t('navbar.accept') /* fallback label */ , date: new Date(latestEvaluation.evaluationDate).toLocaleDateString('ar-SA') })}
            </div>
          </>
        )}

        <div className="mt-6 flex justify-end">
          <button onClick={onClose} className="btn-secondary">
            {t('common.close')}
          </button>
        </div>
      </div>
    </div>
  )
}

// Table View Component
interface TableViewProps {
  deliverables: DeliverableDto[]
  getTypeLabel: (type: string) => string
  projectName?: string
  teamName?: string
  isSupervisor: boolean
  onEvaluate?: (deliverable: DeliverableDto) => void
}

function TableView({ deliverables, getTypeLabel, projectName, teamName, isSupervisor, onEvaluate }: TableViewProps) {
  const [sortField, setSortField] = useState<'date' | 'type' | 'status'>('date')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const [viewingDetails, setViewingDetails] = useState<DeliverableDto | null>(null)
  const { t } = useTranslation()

  const sortedDeliverables = useMemo(() => {
    return [...deliverables].sort((a, b) => {
      let comparison = 0
      switch (sortField) {
        case 'date':
          comparison = new Date(a.submittedDate).getTime() - new Date(b.submittedDate).getTime()
          break
        case 'type':
          comparison = a.type.localeCompare(b.type)
          break
        case 'status':
          comparison = getDeliveryStatus(a.evaluations).localeCompare(getDeliveryStatus(b.evaluations))
          break
      }
      return sortOrder === 'asc' ? comparison : -comparison
    })
  }, [deliverables, sortField, sortOrder])

  const handleSort = (field: 'date' | 'type' | 'status') => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortOrder('desc')
    }
  }

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr style={{ backgroundColor: 'var(--color-surface-2)' }}>
              <th className="px-4 py-3 text-right text-xs font-semibold" style={{ color: 'var(--color-muted)' }}>
                {t('deliverables.table.title')}
              </th>
              {isSupervisor && (
                <>
                  <th className="px-4 py-3 text-right text-xs font-semibold" style={{ color: 'var(--color-muted)' }}>
                    {t('deliverables.table.project') || 'Project'}
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold" style={{ color: 'var(--color-muted)' }}>
                    {t('deliverables.table.team') || 'Team'}
                  </th>
                </>
              )}
              <th 
                className="px-4 py-3 text-right text-xs font-semibold cursor-pointer hover:text-gray-700"
                style={{ color: 'var(--color-muted)' }}
                onClick={() => handleSort('type')}
              >
                {t('deliverables.table.type')} {sortField === 'type' && (sortOrder === 'asc' ? '↑' : '↓')}
              </th>
              <th 
                className="px-4 py-3 text-right text-xs font-semibold cursor-pointer hover:text-gray-700"
                style={{ color: 'var(--color-muted)' }}
                onClick={() => handleSort('date')}
              >
                {t('deliverables.table.submittedDate')} {sortField === 'date' && (sortOrder === 'asc' ? '↑' : '↓')}
              </th>
              <th 
                className="px-4 py-3 text-right text-xs font-semibold cursor-pointer hover:text-gray-700"
                style={{ color: 'var(--color-muted)' }}
                onClick={() => handleSort('status')}
              >
                {t('deliverables.table.status')} {sortField === 'status' && (sortOrder === 'asc' ? '↑' : '↓')}
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold" style={{ color: 'var(--color-muted)' }}>
                {t('deliverables.table.actions')}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
            {sortedDeliverables.map((deliverable) => {
              const status = getDeliveryStatus(deliverable.evaluations)
              const statusConfig = STATUS_CONFIG[status]
              const StatusIcon = statusConfig.icon

              return (
                <tr key={deliverable.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <span className="font-medium block truncate" style={{ color: 'var(--color-text)' }}>
                          {deliverable.title}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs truncate" style={{ color: 'var(--color-muted)', maxWidth: '200px' }}>
                            {deliverable.description.length > 50 
                              ? `${deliverable.description.slice(0, 50)}...` 
                              : deliverable.description}
                          </span>
                          {deliverable.description.length > 50 && (
                            <button
                              onClick={() => setViewingDetails(deliverable)}
                              className="text-xs font-medium hover:underline flex-shrink-0"
                              style={{ color: 'var(--color-primary)' }}
                            >
                              {t('deliverables.actions.viewDetails')}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  {isSupervisor && (
                    <>
                      <td className="px-4 py-3">
                        <span className="text-sm" style={{ color: 'var(--color-muted)' }}>
                          {projectName || '-'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm" style={{ color: 'var(--color-muted)' }}>
                          {teamName || '-'}
                        </span>
                      </td>
                    </>
                  )}
                  <td className="px-4 py-3">
                    <span 
                      className="inline-flex px-2 py-0.5 rounded text-xs font-medium"
                      style={{ 
                        backgroundColor: 'var(--color-primary-soft)', 
                        color: 'var(--color-primary-dark)' 
                      }}
                    >
                      {getTypeLabel(deliverable.type)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm" style={{ color: 'var(--color-muted)' }}>
                      {new Date(deliverable.submittedDate).toLocaleDateString('ar-SA')}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${statusConfig.bgColor} ${statusConfig.textColor}`}>
                      <StatusIcon className="w-3 h-3" />
                      {t(statusConfig.label)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <a
                        href={deliverable.fileLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded hover:bg-gray-100 transition-colors"
                        title={t('deliverables.actions.view')}
                      >
                        <ExternalLink className="w-4 h-4" style={{ color: 'var(--color-primary)' }} />
                      </a>
                      {isSupervisor && status === 'pending' && onEvaluate && (
                        <button
                          onClick={() => onEvaluate(deliverable)}
                          className="text-xs px-2 py-1 rounded bg-primary text-white hover:bg-primary-dark transition-colors flex items-center gap-1"
                        >
                          <CheckCircle className="w-3 h-3" />
                            {t('deliverables.actions.evaluate')}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Details Modal */}
      {viewingDetails && (
        <DeliverableDetailsModal
          deliverable={viewingDetails}
          getTypeLabel={getTypeLabel}
          onClose={() => setViewingDetails(null)}
        />
      )}
    </div>
  )
}

// Deliverable Details Modal Component
interface DeliverableDetailsModalProps {
  deliverable: DeliverableDto
  getTypeLabel: (type: string) => string
  onClose: () => void
}

function DeliverableDetailsModal({ deliverable, getTypeLabel, onClose }: DeliverableDetailsModalProps) {
  const status = getDeliveryStatus(deliverable.evaluations)
  const statusConfig = STATUS_CONFIG[status]
  const StatusIcon = statusConfig.icon
  const latestEvaluation = getLatestEvaluation(deliverable.evaluations)
  const { t } = useTranslation()

  return (
    <div 
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div 
        className="card max-w-2xl w-full p-6 max-h-[80vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>
              {deliverable.title}
            </h3>
            <div className="flex items-center gap-3 flex-wrap">
              <span 
                className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                style={{ 
                  backgroundColor: 'var(--color-primary-soft)', 
                  color: 'var(--color-primary-dark)' 
                }}
              >
                {getTypeLabel(deliverable.type)}
              </span>
              <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${statusConfig.bgColor} ${statusConfig.textColor}`}>
                <StatusIcon className="w-3 h-3" />
                {t(statusConfig.label)}
              </span>
              <span className="text-xs flex items-center gap-1" style={{ color: 'var(--color-muted)' }}>
                <Calendar className="w-3 h-3" />
                {new Date(deliverable.submittedDate).toLocaleDateString('ar-SA')}
              </span>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-1 hover:bg-gray-100 rounded"
          >
            <XCircle className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Description */}
        <div className="mb-4">
          <h4 className="text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
            {t('deliverables.details.descriptionTitle')}
          </h4>
          <p 
            className="text-sm p-3 rounded-lg whitespace-pre-wrap" 
            style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text)' }}
          >
            {deliverable.description}
          </p>
        </div>

        {/* Evaluation Info */}
        {latestEvaluation && (
          <div className="mb-4">
            <h4 className="text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              {t('deliverables.details.evaluationInfoTitle')}
            </h4>
            <div className="p-3 rounded-lg" style={{ backgroundColor: 'var(--color-surface-2)' }}>
              {latestEvaluation.status === 'Approved' && latestEvaluation.score !== null && (
                <p className="text-sm mb-2" style={{ color: 'var(--color-text)' }}>
                  <span className="font-medium">الدرجة:</span> {latestEvaluation.score}/100
                </p>
              )}
              {latestEvaluation.comments && (
                <div className="mb-2">
                  <span className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>{t('deliverables.details.commentsLabel')}</span>
                  <p className="text-sm mt-1 whitespace-pre-wrap" style={{ color: 'var(--color-muted)' }}>
                    {latestEvaluation.comments}
                  </p>
                </div>
              )}
              <p className="text-xs" style={{ color: 'var(--color-muted)' }}>
                {t('deliverables.details.evaluatedBy')} {latestEvaluation.evaluatedByName || t('deliverables.details.supervisorFallback')} - {new Date(latestEvaluation.evaluationDate).toLocaleDateString('ar-SA')}
              </p>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
          <a
            href={deliverable.fileLink}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary flex items-center gap-2"
          >
            <ExternalLink className="w-4 h-4" />
            {t('deliverables.actions.view')}
          </a>
          <button onClick={onClose} className="btn-secondary">
            {t('common.close')}
          </button>
        </div>
      </div>
    </div>
  )
}

// Evaluation Modal Component
interface EvaluationModalProps {
  deliverable: DeliverableDto
  getTypeLabel: (type: string) => string
  evaluationAction: 'approve' | 'reject' | 'revision' | null
  evaluationScore: number
  evaluationComments: string
  isLoading: boolean
  onActionChange: (action: 'approve' | 'reject' | 'revision' | null) => void
  onScoreChange: (score: number) => void
  onCommentsChange: (comments: string) => void
  onSubmit: () => void
  onClose: () => void
}

function EvaluationModal({
  deliverable,
  getTypeLabel,
  evaluationAction,
  evaluationScore,
  evaluationComments,
  isLoading,
  onActionChange,
  onScoreChange,
  onCommentsChange,
  onSubmit,
  onClose
}: EvaluationModalProps) {
  const { t } = useTranslation()
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div 
        className="rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
        style={{ backgroundColor: 'var(--color-surface)' }}
      >
        {/* Header */}
        <div className="p-5 border-b" style={{ borderColor: 'var(--color-border)' }}>
          <h3 className="text-lg font-bold" style={{ color: 'var(--color-text)' }}>
            {t('deliverables.evaluation.title')}
          </h3>
          <p className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>
            {deliverable.title} - {getTypeLabel(deliverable.type)}
          </p>
        </div>

        {/* Body */}
        <div className="p-5 space-y-5">
          {/* Action Selection */}
          <div>
            <label className="block text-sm font-medium mb-3" style={{ color: 'var(--color-text)' }}>
              {t('deliverables.evaluation.typeLabel')}
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => onActionChange('approve')}
                className={`p-3 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                  evaluationAction === 'approve' 
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700' 
                    : 'border-gray-200 hover:border-emerald-300'
                }`}
              >
                <CheckCircle className="w-5 h-5" />
                <span className="text-sm font-medium">{t('deliverables.evaluation.actions.approve')}</span>
              </button>
              <button
                type="button"
                onClick={() => onActionChange('revision')}
                className={`p-3 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                  evaluationAction === 'revision' 
                    ? 'border-amber-500 bg-amber-50 text-amber-700' 
                    : 'border-gray-200 hover:border-amber-300'
                }`}
              >
                <RefreshCw className="w-5 h-5" />
                <span className="text-sm font-medium">{t('deliverables.evaluation.actions.revision')}</span>
              </button>
              <button
                type="button"
                onClick={() => onActionChange('reject')}
                className={`p-3 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                  evaluationAction === 'reject' 
                    ? 'border-red-500 bg-red-50 text-red-700' 
                    : 'border-gray-200 hover:border-red-300'
                }`}
              >
                <XCircle className="w-5 h-5" />
                <span className="text-sm font-medium">{t('deliverables.evaluation.actions.reject')}</span>
              </button>
            </div>
          </div>

          {/* Score (only for approve) */}
          {evaluationAction === 'approve' && (
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--color-text)' }}>
                {t('deliverables.evaluation.scoreHint')}
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={evaluationScore}
                onChange={(e) => onScoreChange(Number(e.target.value))}
                className="w-full px-4 py-3 rounded-lg border transition-colors focus:ring-2 focus:ring-primary/20"
                style={{ 
                  backgroundColor: 'var(--color-surface)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text)'
                }}
                placeholder={t('deliverables.evaluation.scorePlaceholder')}
              />
            </div>
          )}

          {/* Comments */}
          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: 'var(--color-text)' }}>
              {evaluationAction === 'approve' ? t('deliverables.evaluation.commentsOptional') : t('deliverables.evaluation.commentsRequired')}
            </label>
              <textarea
              value={evaluationComments}
              onChange={(e) => onCommentsChange(e.target.value)}
              rows={4}
              className="w-full px-4 py-3 rounded-lg border transition-colors focus:ring-2 focus:ring-primary/20 resize-none"
              style={{ 
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text)'
              }}
              placeholder={
                evaluationAction === 'approve' 
                  ? t('deliverables.evaluation.addNotesPlaceholder')
                  : evaluationAction === 'revision'
                  ? t('deliverables.evaluation.revisionPlaceholder')
                  : t('deliverables.evaluation.rejectPlaceholder')
              }
            />
          </div>

          {/* File Link */}
          <div className="p-3 rounded-lg" style={{ backgroundColor: 'var(--color-surface-2)' }}>
            <a
              href={deliverable.fileLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm font-medium hover:underline"
              style={{ color: 'var(--color-primary)' }}
            >
              <ExternalLink className="w-4 h-4" />
              {t('deliverables.actions.viewFile')}
            </a>
          </div>
        </div>

        {/* Footer */}
        <div className="p-5 border-t flex justify-end gap-3" style={{ borderColor: 'var(--color-border)' }}>
          <button 
            onClick={onClose} 
            disabled={isLoading}
            className="btn-secondary"
          >
            {t('common.cancel')}
          </button>
          <button
            onClick={onSubmit}
            disabled={!evaluationAction || isLoading}
            className={`btn-primary flex items-center gap-2 ${
              !evaluationAction ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                {t('common.saving')}
              </>
            ) : (
              <>
                <CheckCircle className="w-4 h-4" />
                {t('deliverables.evaluation.save')}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
