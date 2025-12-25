import { useQuery, useMutation, useQueryClient } from 'react-query'
import { useParams, useNavigate } from 'react-router-dom'
import { graduationProjectsService } from '../../services/graduationProjectsService'
import { teamsService } from '../../services/teamsService'
import { projectProposalsService } from '../../services/projectProposalsService'
import { deliverablesService } from '../../services/deliverablesService'
import { GraduationProjectDto, PROJECT_STATUSES } from '../../types/graduationProject'
import { TeamDto } from '../../types/team'
import { ProjectProposalDto } from '../../types/projectProposal'
import { PROPOSAL_STATUSES } from '../../types/projectProposal'
import { DeliverableDto } from '../../types/deliverable'
import { 
  GraduationCap, Users, FileText, Calendar, ArrowRight, 
  Package, CheckCircle, Clock, UserCheck, AlertCircle, 
  Star, ExternalLink, Eye, X, TrendingUp, Search,
  Filter, CheckCircle2, XCircle, RefreshCw, MessageSquare,
  ChevronDown, ChevronUp, Award, BarChart3
} from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'
import { useState, useMemo } from 'react'
import toast from 'react-hot-toast'
import { getStaffIdFromToken } from '../../utils/jwtUtils'

type TabType = 'review' | 'all' | 'team' | 'project'

export default function SupervisorProjectDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { t, dir } = useTranslation()
  const queryClient = useQueryClient()
  const [expandedDescriptions, setExpandedDescriptions] = useState<{ [key: string]: boolean }>({})
  const [selectedDeliverable, setSelectedDeliverable] = useState<DeliverableDto | null>(null)
  const [isEvaluationDrawerOpen, setIsEvaluationDrawerOpen] = useState(false)
  const [evaluationScore, setEvaluationScore] = useState<number>(0)
  const [evaluationComments, setEvaluationComments] = useState<string>('')
  const [evaluationAction, setEvaluationAction] = useState<'accept' | 'requestChanges' | 'reject' | null>(null)
  const [activeTab, setActiveTab] = useState<TabType>('review')
  const [deliverableFilter, setDeliverableFilter] = useState<'all' | 'pending' | 'evaluated'>('all')
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [expandedAccordion, setExpandedAccordion] = useState<string>('review')
  const staffId = getStaffIdFromToken()

  // Fetch project details
  const { data: project, isLoading: isLoadingProject } = useQuery(
    ['project', id],
    () => graduationProjectsService.getById(id!),
    { enabled: !!id }
  )

  // Fetch team information
  const { data: team, isLoading: isLoadingTeam } = useQuery(
    ['team', project?.teamId],
    () => teamsService.getById(project!.teamId!),
    { enabled: !!project?.teamId }
  )

  // Fetch proposal information
  const { data: proposal, isLoading: isLoadingProposal } = useQuery(
    ['proposal', project?.projectProposalId],
    () => projectProposalsService.getById(project!.projectProposalId!),
    { enabled: !!project?.projectProposalId }
  )

  // Fetch deliverables - only for InProgress or Completed projects
  const { data: deliverables, isLoading: isLoadingDeliverables } = useQuery(
    ['deliverables', project?.id],
    () => deliverablesService.getByProject(project!.id),
    { 
      enabled: !!project?.id && (project.status === 'InProgress' || project.status === 'Completed')
    }
  )

  // Calculate KPIs
  const pendingDeliverables = useMemo(() => {
    return deliverables?.filter(d => {
      const hasEvaluation = d.evaluations.length > 0
      const hasScore = d.evaluations.some(e => e.score !== null && e.score !== undefined)
      return !hasEvaluation || !hasScore
    }) || []
  }, [deliverables])
  
  const evaluatedDeliverables = useMemo(() => {
    return deliverables?.filter(d => {
      const hasScore = d.evaluations.some(e => e.score !== null && e.score !== undefined)
      return hasScore
    }) || []
  }, [deliverables])

  const totalDeliverables = deliverables?.length || 0
  const pendingCount = pendingDeliverables.length
  const lastDeliverable = deliverables && deliverables.length > 0 
    ? deliverables[deliverables.length - 1] 
    : null
  const lastActivity = lastDeliverable ? new Date(lastDeliverable.submittedDate) : null

  // Filter deliverables based on search and filter
  const filteredDeliverables = useMemo(() => {
    return deliverables?.filter(d => {
      const matchesSearch = searchQuery === '' || 
        d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.description.toLowerCase().includes(searchQuery.toLowerCase())
      
      if (deliverableFilter === 'pending') {
        const hasEvaluation = d.evaluations.length > 0
        const hasScore = d.evaluations.some(e => e.score !== null && e.score !== undefined)
        return matchesSearch && (!hasEvaluation || !hasScore)
      } else if (deliverableFilter === 'evaluated') {
        const hasScore = d.evaluations.some(e => e.score !== null && e.score !== undefined)
        return matchesSearch && hasScore
      }
      return matchesSearch
    }) || []
  }, [deliverables, searchQuery, deliverableFilter])

  // Evaluate deliverable mutation
  const evaluateMutation = useMutation(
    (data: { deliverableId: string; score: number; comments: string; action: 'accept' | 'requestChanges' | 'reject' }) => 
      deliverablesService.evaluate(data.deliverableId, {
        deliverableId: data.deliverableId,
        evaluatedByStaffId: staffId,
        score: data.action === 'accept' ? data.score : undefined,
        comments: data.comments
      }),
    {
      onSuccess: (_, variables) => {
        const actionMessages = {
          accept: t('supervisor.dashboard.evaluation.accepted') || 'تم اعتماد التسليم',
          requestChanges: t('supervisor.dashboard.evaluation.changesRequested') || 'تم طلب تعديلات',
          reject: t('supervisor.dashboard.evaluation.rejected') || 'تم رفض التسليم'
        }
        toast.success(actionMessages[variables.action] || t('supervisor.deliverable.evaluationSuccess') || 'تم تقييم التسليم بنجاح')
        queryClient.invalidateQueries(['deliverables', project?.id])
        setIsEvaluationDrawerOpen(false)
        setSelectedDeliverable(null)
        setEvaluationScore(0)
        setEvaluationComments('')
        setEvaluationAction(null)
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.message || t('supervisor.deliverable.evaluationError') || 'حدث خطأ أثناء تقييم التسليم')
      }
    }
  )

  const toggleDescription = (key: string) => {
    setExpandedDescriptions(prev => ({ ...prev, [key]: !prev[key] }))
  }

  const handleEvaluateClick = (deliverable: DeliverableDto) => {
    setSelectedDeliverable(deliverable)
    setIsEvaluationDrawerOpen(true)
    setEvaluationScore(0)
    setEvaluationComments('')
    setEvaluationAction(null)
  }

  const handleSubmitEvaluation = () => {
    if (!selectedDeliverable || !evaluationAction) {
      toast.error(t('supervisor.dashboard.evaluation.selectAction') || 'يرجى اختيار إجراء')
      return
    }
    
    if (!evaluationComments.trim() && (evaluationAction === 'requestChanges' || evaluationAction === 'reject')) {
      toast.error(t('supervisor.dashboard.evaluation.commentsRequired') || 'التعليقات مطلوبة عند طلب التعديل أو الرفض')
      return
    }

    if (evaluationAction === 'accept' && evaluationScore === 0) {
      toast.error(t('supervisor.dashboard.evaluation.scoreRequired') || 'يرجى إدخال درجة عند الاعتماد')
      return
    }

    evaluateMutation.mutate({
      deliverableId: selectedDeliverable.id,
      score: evaluationScore,
      comments: evaluationComments.trim(),
      action: evaluationAction
    })
  }

  const getTypeLabel = (type: string) => {
    const typeMap: { [key: string]: string } = {
      'Report': t('deliverables.type.report') || 'تقرير',
      'Presentation': t('deliverables.type.presentation') || 'عرض تقديمي',
      'Code': t('deliverables.type.code') || 'كود',
      'Documentation': t('deliverables.type.documentation') || 'وثائق',
      'Other': t('deliverables.type.other') || 'أخرى'
    }
    return typeMap[type] || type
  }

  if (isLoadingProject) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">{t('supervisor.loading') || 'جاري التحميل...'}</p>
        </div>
      </div>
    )
  }

  if (!project) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center bg-white p-8 rounded-xl shadow-lg max-w-md">
          <AlertCircle className="w-16 h-16 mx-auto text-red-400 mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">{t('supervisor.projectNotFound') || 'المشروع غير موجود'}</h3>
          <p className="text-gray-600 mb-4">{t('supervisor.projectNotFoundDescription') || 'المشروع المطلوب غير موجود أو لا يمكن الوصول إليه'}</p>
          <button
            onClick={() => navigate('/supervisor/projects')}
            className="btn-primary"
          >
            {t('supervisor.backToProjects') || 'العودة إلى المشاريع'}
          </button>
        </div>
      </div>
    )
  }

  const statusInfo = PROJECT_STATUSES.find(s => s.value === project.status)
  const proposalStatusInfo = proposal ? PROPOSAL_STATUSES.find(s => s.value === proposal.status) : null
  const primarySupervisor = project.supervisors && project.supervisors.length > 0 ? project.supervisors[0] : null
  const teamLeader = team?.members?.find(m => m.role === 'Leader')

  return (
    <div className="space-y-6">
      {/* Supervisor Dashboard Header */}
      <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 rounded-xl p-6 text-white">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <button
                onClick={() => navigate('/supervisor/projects')}
                className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                aria-label={t('supervisor.backToProjects') || 'العودة'}
              >
                <ArrowRight className={`w-5 h-5 ${dir === 'rtl' ? 'rotate-180' : ''}`} />
              </button>
              <h1 className="text-2xl sm:text-3xl font-bold">{t('supervisor.dashboard.title') || 'لوحة متابعة المشروع'}</h1>
            </div>
            <p className="text-indigo-100 text-sm sm:text-base">{project.title}</p>
          </div>
          <div className={`flex items-center gap-3 flex-wrap ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
            {statusInfo && (
              <span className={`px-3 py-1.5 rounded-full text-sm font-semibold bg-white/20 backdrop-blur-sm ${
                statusInfo.value === 'InProgress' ? 'bg-white/30' : ''
              }`}>
                {statusInfo.label}
              </span>
            )}
            {project.status === 'InProgress' || project.status === 'Completed' ? (
              <>
                <span className="px-3 py-1.5 rounded-full text-sm font-semibold bg-white/20 backdrop-blur-sm">
                  {t('supervisor.dashboard.totalDeliverables') || 'التسليمات'}: {totalDeliverables}
                </span>
                {pendingCount > 0 && (
                  <span className="px-3 py-1.5 rounded-full text-sm font-semibold bg-yellow-500 text-white animate-pulse">
                    {t('supervisor.dashboard.pendingReview') || 'بانتظار المراجعة'}: {pendingCount}
                  </span>
                )}
              </>
            ) : null}
          </div>
        </div>
      </div>

      {/* KPI Summary Cards */}
      {(project.status === 'InProgress' || project.status === 'Completed') && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <TrendingUp className="w-5 h-5 text-indigo-600 flex-shrink-0" />
              <div>
                <p className="text-xs text-gray-500">{t('supervisor.dashboard.kpi.progress') || 'التقدم'}</p>
                <p className="text-lg font-bold text-gray-900">
                  {project.status === 'Completed' ? '100%' : project.status === 'InProgress' ? '75%' : '50%'}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <Package className="w-5 h-5 text-blue-600 flex-shrink-0" />
              <div>
                <p className="text-xs text-gray-500">{t('supervisor.dashboard.kpi.deliverables') || 'التسليمات'}</p>
                <p className="text-lg font-bold text-gray-900">
                  {evaluatedDeliverables.length} / {totalDeliverables}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-yellow-600 flex-shrink-0" />
              <div>
                <p className="text-xs text-gray-500">{t('supervisor.dashboard.kpi.pendingReview') || 'قيد المراجعة'}</p>
                <p className={`text-lg font-bold ${pendingCount > 0 ? 'text-yellow-600' : 'text-gray-900'}`}>
                  {pendingCount}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-purple-600 flex-shrink-0" />
              <div>
                <p className="text-xs text-gray-500">{t('supervisor.dashboard.kpi.lastActivity') || 'آخر نشاط'}</p>
                <p className="text-sm font-semibold text-gray-900">
                  {lastActivity 
                    ? new Date(lastActivity).toLocaleDateString('ar-SA', { day: 'numeric', month: 'short' })
                    : (t('supervisor.dashboard.kpi.noActivity') || 'لا يوجد')}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tabs Navigation - Desktop */}
      <div className="hidden md:block bg-white border border-gray-200 rounded-lg p-1">
        <div className={`flex ${dir === 'rtl' ? 'flex-row-reverse' : ''} overflow-x-auto`} role="tablist">
          {[
            { id: 'review' as TabType, label: t('supervisor.dashboard.tabs.review') || 'مراجعة التسليمات', icon: Clock, count: pendingCount, highlight: pendingCount > 0 },
            { id: 'all' as TabType, label: t('supervisor.dashboard.tabs.all') || 'التسليمات (الكل)', icon: Package, count: totalDeliverables },
            { id: 'team' as TabType, label: t('supervisor.dashboard.tabs.team') || 'الفريق', icon: Users },
            { id: 'project' as TabType, label: t('supervisor.dashboard.tabs.project') || 'معلومات المشروع', icon: GraduationCap }
          ].map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                role="tab"
                aria-selected={isActive}
                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded-t-lg flex items-center gap-2 ${
                  isActive
                    ? 'border-indigo-600 text-indigo-600 bg-indigo-50'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                } ${tab.highlight ? 'relative' : ''}`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                <span>{tab.label}</span>
                {tab.count !== undefined && tab.count > 0 && (
                  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                    isActive 
                      ? (tab.highlight ? 'bg-yellow-500 text-white' : 'bg-indigo-100 text-indigo-700')
                      : (tab.highlight ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-600')
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Accordion Navigation - Mobile */}
      <div className="md:hidden space-y-2">
        {[
          { id: 'review', label: t('supervisor.dashboard.tabs.review') || 'مراجعة التسليمات', icon: Clock, count: pendingCount, highlight: pendingCount > 0 },
          { id: 'all', label: t('supervisor.dashboard.tabs.all') || 'التسليمات (الكل)', icon: Package, count: totalDeliverables },
          { id: 'team', label: t('supervisor.dashboard.tabs.team') || 'الفريق', icon: Users },
          { id: 'project', label: t('supervisor.dashboard.tabs.project') || 'معلومات المشروع', icon: GraduationCap }
        ].map((tab) => {
          const Icon = tab.icon
          const isExpanded = expandedAccordion === tab.id
          return (
            <div key={tab.id} className="bg-white border border-gray-200 rounded-lg">
              <button
                onClick={() => setExpandedAccordion(isExpanded ? '' : tab.id)}
                className="w-full flex items-center justify-between p-4 text-left"
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-5 h-5 text-indigo-600" />
                  <span className="font-semibold text-gray-900">{tab.label}</span>
                  {tab.count !== undefined && tab.count > 0 && (
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                      tab.highlight ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {tab.count}
                    </span>
                  )}
                </div>
                {isExpanded ? (
                  <ChevronUp className="w-5 h-5 text-gray-500" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-500" />
                )}
              </button>
              {isExpanded && (
                <div className="px-4 pb-4">
                  {tab.id === 'review' && <ReviewQueueTab deliverables={pendingDeliverables} onEvaluate={handleEvaluateClick} t={t} dir={dir} getTypeLabel={getTypeLabel} />}
                  {tab.id === 'all' && <AllDeliverablesTab deliverables={filteredDeliverables} searchQuery={searchQuery} onSearchChange={setSearchQuery} filter={deliverableFilter} onFilterChange={setDeliverableFilter} onEvaluate={handleEvaluateClick} isLoading={isLoadingDeliverables} t={t} dir={dir} getTypeLabel={getTypeLabel} />}
                  {tab.id === 'team' && <TeamTab team={team} isLoading={isLoadingTeam} teamLeader={teamLeader} t={t} dir={dir} />}
                  {tab.id === 'project' && <ProjectInfoTab project={project} proposal={proposal} proposalStatusInfo={proposalStatusInfo} isLoadingProposal={isLoadingProposal} expandedDescriptions={expandedDescriptions} toggleDescription={toggleDescription} statusInfo={statusInfo} t={t} dir={dir} />}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Tab Content - Desktop */}
      <div className="hidden md:block">
        {activeTab === 'review' && (
          <ReviewQueueTab deliverables={pendingDeliverables} onEvaluate={handleEvaluateClick} t={t} dir={dir} getTypeLabel={getTypeLabel} />
        )}
        {activeTab === 'all' && (
          <AllDeliverablesTab deliverables={filteredDeliverables} searchQuery={searchQuery} onSearchChange={setSearchQuery} filter={deliverableFilter} onFilterChange={setDeliverableFilter} onEvaluate={handleEvaluateClick} isLoading={isLoadingDeliverables} t={t} dir={dir} getTypeLabel={getTypeLabel} />
        )}
        {activeTab === 'team' && (
          <TeamTab team={team} isLoading={isLoadingTeam} teamLeader={teamLeader} t={t} dir={dir} />
        )}
        {activeTab === 'project' && (
          <ProjectInfoTab project={project} proposal={proposal} proposalStatusInfo={proposalStatusInfo} isLoadingProposal={isLoadingProposal} expandedDescriptions={expandedDescriptions} toggleDescription={toggleDescription} statusInfo={statusInfo} t={t} dir={dir} />
        )}
      </div>

      {/* Evaluation Drawer */}
      {isEvaluationDrawerOpen && selectedDeliverable && (
        <EvaluationDrawer
          deliverable={selectedDeliverable}
          score={evaluationScore}
          comments={evaluationComments}
          action={evaluationAction}
          onScoreChange={setEvaluationScore}
          onCommentsChange={setEvaluationComments}
          onActionChange={setEvaluationAction}
          onSubmit={handleSubmitEvaluation}
          onClose={() => {
            setIsEvaluationDrawerOpen(false)
            setSelectedDeliverable(null)
            setEvaluationScore(0)
            setEvaluationComments('')
            setEvaluationAction(null)
          }}
          isLoading={evaluateMutation.isLoading}
          t={t}
          dir={dir}
          getTypeLabel={getTypeLabel}
        />
      )}
    </div>
  )
}

// Review Queue Tab Component
function ReviewQueueTab({
  deliverables,
  onEvaluate,
  t,
  dir,
  getTypeLabel
}: {
  deliverables: DeliverableDto[]
  onEvaluate: (deliverable: DeliverableDto) => void
  t: any
  dir: string
  getTypeLabel: (type: string) => string
}) {
  if (deliverables.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
        <CheckCircle2 className="w-16 h-16 mx-auto text-green-400 mb-4" />
        <h3 className="text-xl font-bold text-gray-900 mb-2">{t('supervisor.dashboard.reviewQueue.empty') || 'لا توجد تسليمات بانتظار المراجعة'}</h3>
        <p className="text-gray-600">{t('supervisor.dashboard.reviewQueue.emptyDescription') || 'جميع التسليمات تم تقييمها'}</p>
      </div>
    )
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900">{t('supervisor.dashboard.reviewQueue.title') || 'قائمة المراجعة'}</h2>
          <p className="text-sm text-gray-600 mt-1">{t('supervisor.dashboard.reviewQueue.description') || 'التسليمات التي تحتاج إلى مراجعة وتقييم'}</p>
        </div>
        <span className="px-3 py-1 rounded-full text-sm font-semibold bg-yellow-100 text-yellow-700">
          {deliverables.length} {t('supervisor.dashboard.reviewQueue.pending') || 'معلق'}
        </span>
      </div>

      <div className="space-y-4">
        {deliverables.map((deliverable) => (
          <div key={deliverable.id} className="border-2 border-yellow-200 bg-yellow-50 rounded-lg p-4 hover:shadow-md transition-all">
            <div className="flex items-start justify-between gap-4 mb-3">
              <div className="flex-1">
                <h4 className="text-base font-bold text-gray-900 mb-1">{deliverable.title}</h4>
                {deliverable.description && (
                  <p className="text-sm text-gray-600 line-clamp-2">{deliverable.description}</p>
                )}
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="px-2 py-1 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700">
                  {getTypeLabel(deliverable.type)}
                </span>
                <span className="px-2 py-1 rounded-full text-xs font-semibold bg-yellow-200 text-yellow-800">
                  {t('supervisor.dashboard.reviewQueue.pending') || 'معلق'}
                </span>
              </div>
            </div>
            
            <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
              <span>{t('supervisor.dashboard.reviewQueue.submitted') || 'تم الرفع'}: {new Date(deliverable.submittedDate).toLocaleDateString('ar-SA')}</span>
            </div>

            <div className={`flex items-center gap-2 pt-3 border-t border-yellow-300 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
              <a
                href={deliverable.fileLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-white transition-colors bg-white"
              >
                <ExternalLink className="w-4 h-4" />
                <span>{t('supervisor.dashboard.reviewQueue.viewFile') || 'عرض الملف'}</span>
              </a>
              <button
                onClick={() => onEvaluate(deliverable)}
                className="flex items-center gap-2 px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-semibold"
              >
                <Star className="w-4 h-4" />
                <span>{t('supervisor.dashboard.reviewQueue.evaluateNow') || 'تقييم الآن'}</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// All Deliverables Tab Component
function AllDeliverablesTab({
  deliverables,
  searchQuery,
  onSearchChange,
  filter,
  onFilterChange,
  onEvaluate,
  isLoading,
  t,
  dir,
  getTypeLabel
}: {
  deliverables: DeliverableDto[]
  searchQuery: string
  onSearchChange: (query: string) => void
  filter: 'all' | 'pending' | 'evaluated'
  onFilterChange: (filter: 'all' | 'pending' | 'evaluated') => void
  onEvaluate: (deliverable: DeliverableDto) => void
  isLoading: boolean
  t: any
  dir: string
  getTypeLabel: (type: string) => string
}) {
  if (isLoading) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
        <p className="text-gray-600">{t('supervisor.loading') || 'جاري التحميل...'}</p>
      </div>
    )
  }

  if (deliverables.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
        <Package className="w-16 h-16 mx-auto text-gray-400 mb-4" />
        <h3 className="text-xl font-bold text-gray-900 mb-2">{t('supervisor.dashboard.allDeliverables.empty') || 'لا توجد تسليمات'}</h3>
        <p className="text-gray-600">{t('supervisor.dashboard.allDeliverables.emptyDescription') || 'لم يتم تقديم أي تسليمات بعد'}</p>
      </div>
    )
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className={`absolute ${dir === 'rtl' ? 'right-3' : 'left-3'} top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400`} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t('supervisor.dashboard.allDeliverables.searchPlaceholder') || 'بحث في التسليمات...'}
            className={`w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${dir === 'rtl' ? 'pr-10 pl-4' : ''}`}
          />
        </div>
        <div className={`flex items-center gap-2 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
          <Filter className="w-5 h-5 text-gray-400" />
          <select
            value={filter}
            onChange={(e) => onFilterChange(e.target.value as 'all' | 'pending' | 'evaluated')}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="all">{t('supervisor.dashboard.allDeliverables.filterAll') || 'الكل'}</option>
            <option value="pending">{t('supervisor.dashboard.allDeliverables.filterPending') || 'بانتظار التقييم'}</option>
            <option value="evaluated">{t('supervisor.dashboard.allDeliverables.filterEvaluated') || 'تم التقييم'}</option>
          </select>
        </div>
      </div>

      <div className="space-y-4">
        {deliverables.map((deliverable) => {
          const latestEvaluation = deliverable.evaluations.length > 0 
            ? deliverable.evaluations[deliverable.evaluations.length - 1]
            : null
          const isEvaluated = latestEvaluation && latestEvaluation.score !== null && latestEvaluation.score !== undefined
          
          return (
            <div key={deliverable.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex-1">
                  <h4 className="text-base font-bold text-gray-900 mb-1">{deliverable.title}</h4>
                  {deliverable.description && (
                    <p className="text-sm text-gray-600 line-clamp-2">{deliverable.description}</p>
                  )}
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="px-2 py-1 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700">
                    {getTypeLabel(deliverable.type)}
                  </span>
                  {isEvaluated ? (
                    <span className="px-2 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                      {t('supervisor.dashboard.allDeliverables.evaluated') || 'تم التقييم'}
                    </span>
                  ) : (
                    <span className="px-2 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-700">
                      {t('supervisor.dashboard.allDeliverables.pending') || 'بانتظار التقييم'}
                    </span>
                  )}
                </div>
              </div>
              
              <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                <span>{new Date(deliverable.submittedDate).toLocaleDateString('ar-SA')}</span>
                {isEvaluated && latestEvaluation && (
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                    <span className="font-semibold text-indigo-600">{latestEvaluation.score}/10</span>
                  </div>
                )}
              </div>

              {latestEvaluation && latestEvaluation.comments && (
                <div className="mb-3 p-2 bg-gray-50 rounded text-xs text-gray-700">
                  <p className="font-semibold mb-1">{t('supervisor.deliverables.comments') || 'التعليقات:'}</p>
                  <p>{latestEvaluation.comments}</p>
                </div>
              )}

              <div className={`flex items-center gap-2 pt-3 border-t border-gray-200 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                <a
                  href={deliverable.fileLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>{t('supervisor.deliverables.viewFile') || 'عرض الملف'}</span>
                </a>
                {!isEvaluated && (
                  <button
                    onClick={() => onEvaluate(deliverable)}
                    className="flex items-center gap-2 px-3 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                  >
                    <Star className="w-4 h-4" />
                    <span>{t('supervisor.deliverables.evaluate') || 'تقييم'}</span>
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// Team Tab Component
function TeamTab({
  team,
  isLoading,
  teamLeader,
  t,
  dir
}: {
  team: TeamDto | null | undefined
  isLoading: boolean
  teamLeader: any
  t: any
  dir: string
}) {
  if (isLoading) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
        <p className="text-gray-600">{t('supervisor.loading') || 'جاري التحميل...'}</p>
      </div>
    )
  }

  if (!team) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
        <Users className="w-16 h-16 mx-auto text-gray-400 mb-4" />
        <h3 className="text-xl font-bold text-gray-900 mb-2">{t('supervisor.dashboard.team.noTeam') || 'لا توجد معلومات عن الفريق'}</h3>
        <p className="text-gray-600">{t('supervisor.dashboard.team.noTeamDescription') || 'لم يتم ربط فريق بهذا المشروع'}</p>
      </div>
    )
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-6">{t('supervisor.dashboard.team.title') || 'معلومات الفريق'}</h2>
      
      {/* Team Leader Card */}
      {teamLeader && (
        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border-2 border-indigo-200 rounded-lg p-4 mb-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold text-lg">
              {teamLeader.studentName?.[0] || 'L'}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h4 className="text-base font-bold text-gray-900">{teamLeader.studentName || teamLeader.studentNumber}</h4>
                <span className="px-2 py-1 rounded-full text-xs font-semibold bg-indigo-600 text-white">
                  {t('supervisor.leader') || 'قائد'}
                </span>
              </div>
              {teamLeader.studentNumber && (
                <p className="text-sm text-gray-600">{teamLeader.studentNumber}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Team Members Table */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">{t('supervisor.dashboard.team.members') || 'أعضاء الفريق'}</h3>
          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
            team.currentMemberCount === team.maxMembers ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
          }`}>
            {team.currentMemberCount} / {team.maxMembers}
          </span>
        </div>

        {team.members && team.members.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className={`px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>
                    {t('supervisor.dashboard.team.memberName') || 'الاسم'}
                  </th>
                  <th className={`px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>
                    {t('supervisor.dashboard.team.studentNumber') || 'الرقم الجامعي'}
                  </th>
                  <th className={`px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>
                    {t('supervisor.dashboard.team.role') || 'الدور'}
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {team.members.map((member) => (
                  <tr key={member.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {member.studentName || (t('supervisor.member') || 'عضو')}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {member.studentNumber || '-'}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        member.role === 'Leader' ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-100 text-gray-700'
                      }`}>
                        {member.role === 'Leader' ? (t('supervisor.leader') || 'قائد') : (t('supervisor.member') || 'عضو')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <Users className="w-12 h-12 mx-auto mb-2 text-gray-400" />
            <p className="text-sm">{t('supervisor.dashboard.team.noMembers') || 'لا يوجد أعضاء'}</p>
          </div>
        )}
      </div>
    </div>
  )
}

// Project Info Tab Component
function ProjectInfoTab({
  project,
  proposal,
  proposalStatusInfo,
  isLoadingProposal,
  expandedDescriptions,
  toggleDescription,
  statusInfo,
  t,
  dir
}: {
  project: GraduationProjectDto
  proposal: ProjectProposalDto | null | undefined
  proposalStatusInfo: any
  isLoadingProposal: boolean
  expandedDescriptions: { [key: string]: boolean }
  toggleDescription: (key: string) => void
  statusInfo: any
  t: any
  dir: string
}) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-6">
      {/* Project Information */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-4">{t('supervisor.dashboard.projectInfo.title') || 'معلومات المشروع'}</h2>
        <div className="space-y-4">
          <div>
            <p className="text-sm font-semibold text-gray-600 mb-1">{t('supervisor.projectTitle') || 'عنوان المشروع'}</p>
            <p className="text-base text-gray-900">{project.title}</p>
          </div>
          {project.description && (
            <div>
              <p className="text-sm font-semibold text-gray-600 mb-1">{t('supervisor.projectDescription') || 'وصف المشروع'}</p>
              <div>
                <p className={`text-sm text-gray-700 ${expandedDescriptions.project ? '' : 'line-clamp-3'}`}>
                  {project.description}
                </p>
                {project.description.length > 150 && (
                  <button
                    onClick={() => toggleDescription('project')}
                    className="text-xs text-indigo-600 hover:text-indigo-700 mt-2 focus:outline-none"
                  >
                    {expandedDescriptions.project ? (t('common.showLess') || 'عرض أقل') : (t('common.showMore') || 'عرض المزيد')}
                  </button>
                )}
              </div>
            </div>
          )}
          {statusInfo && (
            <div>
              <p className="text-sm font-semibold text-gray-600 mb-1">{t('supervisor.dashboard.projectInfo.status') || 'حالة المشروع'}</p>
              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                statusInfo.value === 'Draft' ? 'bg-gray-100 text-gray-700' :
                statusInfo.value === 'Submitted' ? 'bg-blue-100 text-blue-700' :
                statusInfo.value === 'UnderReview' ? 'bg-yellow-100 text-yellow-700' :
                statusInfo.value === 'Approved' ? 'bg-green-100 text-green-700' :
                statusInfo.value === 'InProgress' ? 'bg-indigo-100 text-indigo-700' :
                statusInfo.value === 'Completed' ? 'bg-emerald-100 text-emerald-700' :
                'bg-gray-100 text-gray-700'
              }`}>
                {statusInfo.label}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Project Timeline */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('supervisor.projectTimeline') || 'مسار المشروع'}</h3>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <CheckCircle className="w-5 h-5 text-green-500" />
            <div>
              <p className="text-sm font-semibold text-gray-900">{t('supervisor.created') || 'تم الإنشاء'}</p>
              <p className="text-xs text-gray-500">{new Date(project.createdDate).toLocaleDateString('ar-SA')}</p>
            </div>
          </div>
          {project.submissionDate && (
            <div className="flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <div>
                <p className="text-sm font-semibold text-gray-900">{t('supervisor.submitted') || 'تم التقديم'}</p>
                <p className="text-xs text-gray-500">{new Date(project.submissionDate).toLocaleDateString('ar-SA')}</p>
              </div>
            </div>
          )}
          {project.startedDate && (
            <div className="flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <div>
                <p className="text-sm font-semibold text-gray-900">{t('supervisor.started') || 'تم البدء'}</p>
                <p className="text-xs text-gray-500">{new Date(project.startedDate).toLocaleDateString('ar-SA')}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Proposal Information */}
      {project.projectProposalId && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('supervisor.proposalInformation') || 'معلومات الاقتراح'}</h3>
          {isLoadingProposal ? (
            <div className="text-sm text-gray-600">{t('supervisor.loading') || 'جاري التحميل...'}</div>
          ) : proposal ? (
            <div className="space-y-4">
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">{t('supervisor.proposalTitle') || 'عنوان الاقتراح'}</p>
                <p className="text-sm text-gray-900">{proposal.title}</p>
              </div>
              {proposal.description && (
                <div>
                  <p className="text-sm font-semibold text-gray-600 mb-1">{t('supervisor.proposalDescription') || 'وصف الاقتراح'}</p>
                  <div>
                    <p className={`text-sm text-gray-700 ${expandedDescriptions.proposal ? '' : 'line-clamp-2'}`}>
                      {proposal.description}
                    </p>
                    {proposal.description.length > 100 && (
                      <button
                        onClick={() => toggleDescription('proposal')}
                        className="text-xs text-indigo-600 hover:text-indigo-700 mt-2 focus:outline-none"
                      >
                        {expandedDescriptions.proposal ? (t('common.showLess') || 'عرض أقل') : (t('common.showMore') || 'عرض المزيد')}
                      </button>
                    )}
                  </div>
                </div>
              )}
              {proposalStatusInfo && (
                <div>
                  <p className="text-sm font-semibold text-gray-600 mb-1">{t('supervisor.proposalStatus') || 'حالة الاقتراح'}</p>
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                    proposalStatusInfo.value === 'Approved' ? 'bg-green-100 text-green-700' :
                    proposalStatusInfo.value === 'Rejected' ? 'bg-red-100 text-red-700' :
                    'bg-yellow-100 text-yellow-700'
                  }`}>
                    {proposalStatusInfo.label}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className="text-sm text-gray-600">{t('supervisor.noProposalInfo') || 'لا توجد معلومات عن الاقتراح'}</div>
          )}
        </div>
      )}
    </div>
  )
}

// Evaluation Drawer Component
function EvaluationDrawer({
  deliverable,
  score,
  comments,
  action,
  onScoreChange,
  onCommentsChange,
  onActionChange,
  onSubmit,
  onClose,
  isLoading,
  t,
  dir,
  getTypeLabel
}: {
  deliverable: DeliverableDto
  score: number
  comments: string
  action: 'accept' | 'requestChanges' | 'reject' | null
  onScoreChange: (score: number) => void
  onCommentsChange: (comments: string) => void
  onActionChange: (action: 'accept' | 'requestChanges' | 'reject' | null) => void
  onSubmit: () => void
  onClose: () => void
  isLoading: boolean
  t: any
  dir: string
  getTypeLabel: (type: string) => string
}) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end sm:items-center sm:justify-center">
      <div 
        className={`bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl w-full sm:w-full sm:max-w-2xl max-h-[90vh] overflow-y-auto transform transition-all ${
          dir === 'rtl' ? 'sm:rounded-tl-2xl sm:rounded-tr-2xl' : ''
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 px-6 py-4 rounded-t-2xl sticky top-0 z-10">
          <div className={`flex justify-between items-center ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 text-white" />
              <h3 className="text-xl font-bold text-white">{t('supervisor.dashboard.evaluation.title') || 'تقييم التسليم'}</h3>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:bg-white/20 rounded-xl p-2 transition-all"
              aria-label={t('common.close') || 'إغلاق'}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Deliverable Info */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-start justify-between gap-4 mb-2">
              <div className="flex-1">
                <h4 className="text-base font-bold text-gray-900">{deliverable.title}</h4>
                {deliverable.description && (
                  <p className="text-sm text-gray-600 mt-1 line-clamp-2">{deliverable.description}</p>
                )}
              </div>
              <span className="px-2 py-1 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700 flex-shrink-0">
                {getTypeLabel(deliverable.type)}
              </span>
            </div>
            <div className="flex items-center gap-4 text-xs text-gray-500 mt-3">
              <span>{t('supervisor.dashboard.evaluation.submitted') || 'تم الرفع'}: {new Date(deliverable.submittedDate).toLocaleDateString('ar-SA')}</span>
              <a
                href={deliverable.fileLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-indigo-600 hover:text-indigo-700"
              >
                <ExternalLink className="w-3 h-3" />
                <span>{t('supervisor.dashboard.evaluation.viewFile') || 'عرض الملف'}</span>
              </a>
            </div>
          </div>

          {/* Score (only for accept) */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              {t('supervisor.dashboard.evaluation.score') || 'الدرجة'} {action === 'accept' && <span className="text-red-500">*</span>}
            </label>
            <div className="flex items-center gap-4">
              <input
                type="range"
                min="0"
                max="10"
                step="0.5"
                value={score}
                onChange={(e) => onScoreChange(parseFloat(e.target.value))}
                className="flex-1"
                disabled={action !== 'accept'}
              />
              <span className="text-2xl font-bold text-indigo-600 w-20 text-center">{score}/10</span>
            </div>
            {action !== 'accept' && (
              <p className="text-xs text-gray-500 mt-1">{t('supervisor.dashboard.evaluation.scoreOnlyForAccept') || 'الدرجة مطلوبة فقط عند الاعتماد'}</p>
            )}
          </div>

          {/* Comments */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              {t('supervisor.dashboard.evaluation.comments') || 'التعليقات'} <span className="text-red-500">*</span>
            </label>
            <textarea
              value={comments}
              onChange={(e) => onCommentsChange(e.target.value)}
              placeholder={t('supervisor.dashboard.evaluation.commentsPlaceholder') || 'أدخل تعليقاتك على التسليم...'}
              rows={4}
              className="input-field resize-none w-full"
              required
            />
          </div>

          {/* Action Buttons */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              {t('supervisor.dashboard.evaluation.action') || 'الإجراء'} <span className="text-red-500">*</span>
            </label>
            <div className={`grid grid-cols-1 sm:grid-cols-3 gap-3 ${dir === 'rtl' ? 'sm:grid-cols-3' : ''}`}>
              <button
                onClick={() => onActionChange('accept')}
                className={`p-4 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                  action === 'accept'
                    ? 'border-green-500 bg-green-50 text-green-700'
                    : 'border-gray-200 text-gray-600 hover:border-green-300'
                }`}
              >
                <CheckCircle2 className="w-6 h-6" />
                <span className="text-sm font-medium">{t('supervisor.dashboard.evaluation.accept') || 'اعتماد'}</span>
              </button>
              <button
                onClick={() => onActionChange('requestChanges')}
                className={`p-4 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                  action === 'requestChanges'
                    ? 'border-yellow-500 bg-yellow-50 text-yellow-700'
                    : 'border-gray-200 text-gray-600 hover:border-yellow-300'
                }`}
              >
                <RefreshCw className="w-6 h-6" />
                <span className="text-sm font-medium">{t('supervisor.dashboard.evaluation.requestChanges') || 'طلب تعديل'}</span>
              </button>
              <button
                onClick={() => onActionChange('reject')}
                className={`p-4 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                  action === 'reject'
                    ? 'border-red-500 bg-red-50 text-red-700'
                    : 'border-gray-200 text-gray-600 hover:border-red-300'
                }`}
              >
                <XCircle className="w-6 h-6" />
                <span className="text-sm font-medium">{t('supervisor.dashboard.evaluation.reject') || 'رفض'}</span>
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <div className={`flex justify-end gap-2 pt-4 border-t border-gray-200 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
            <button
              onClick={onClose}
              className="btn-secondary px-6"
              disabled={isLoading}
            >
              {t('common.cancel') || 'إلغاء'}
            </button>
            <button
              onClick={onSubmit}
              disabled={isLoading || !action || !comments.trim() || (action === 'accept' && score === 0)}
              className="btn-primary px-6 flex items-center gap-2"
            >
              <Star className="w-4 h-4" />
              {isLoading 
                ? (t('supervisor.dashboard.evaluation.submitting') || 'جاري الإرسال...')
                : (t('supervisor.dashboard.evaluation.submit') || 'تقديم التقييم')}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
