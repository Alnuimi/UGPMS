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
  GraduationCap, Users, Calendar, ArrowRight, 
  Package, CheckCircle, Clock, AlertCircle, 
  Star, ExternalLink, X, TrendingUp, Search,
  Filter, CheckCircle2, XCircle, RefreshCw,
  ChevronDown, ChevronUp,
  Edit,
  BookLockIcon
} from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'
import { useState, useMemo } from 'react'
import toast from 'react-hot-toast'
import { getStaffIdFromToken } from '../../utils/jwtUtils'
import { useAuth } from '../../auth/useAuth'

type TabType = 'review' | 'all' | 'team' | 'project' | 'reject' | 'requestChanges'

export default function SupervisorProjectDetailsPage() {
    const messagesSystem = {
    command: {
      changeProjectStatus: 'messagesSystem.projects.graduationProjects.command.ChangeProjectStatus.'
    },
    query: {
      changeProjectStatus: 'messagesSystem.projects.graduationProjects.query.ChangeProjectStatus'
    }
  }

  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { t, dir } = useTranslation()
  const isRTL = dir === 'rtl'
  const queryClient = useQueryClient()
  const [expandedDescriptions, setExpandedDescriptions] = useState<{ [key: string]: boolean }>({})
  const [selectedDeliverable, setSelectedDeliverable] = useState<DeliverableDto | null>(null)
  const [isEvaluationDrawerOpen, setIsEvaluationDrawerOpen] = useState(false)
  const [evaluationScore, setEvaluationScore] = useState<number>(0)
  const [evaluationComments, setEvaluationComments] = useState<string>('')
  const [evaluationAction, setEvaluationAction] = useState<'accept' | 'requestChanges' | 'reject' | null>(null)
  const [activeTab, setActiveTab] = useState<TabType>('review')
  const [deliverableFilter, setDeliverableFilter] = useState<'all' | 'pending' | 'evaluated' |'reject' |'requestChanges'>('all')
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [expandedAccordion, setExpandedAccordion] = useState<string>('review')
  const staffId = getStaffIdFromToken()
  const { hasPermission, hasRole } = useAuth()
  
  const currentStaffId = useMemo(() => getStaffIdFromToken(), [])
  // Fetch project details
  const { data: project, isLoading: isLoadingProject } = useQuery(
    ['project', id],
    () => graduationProjectsService.getSupervisorProjectById(staffId!, id!),
    { enabled: !!id }
  )
  // Check if user can mark as defended
  const canMarkAsDefended = useMemo(() => {
    if (!project || !currentStaffId) return false
    
    // Check permission
    if (hasPermission('Projects.Update')) {
      // Additional check: is supervisor or department head
      const isSupervisor = project.supervisors?.some(
        s => String(s.staffId) === String(currentStaffId)
      )
      const isDepartmentHead = hasRole('DepartmentHead')
      
      return isSupervisor || isDepartmentHead
    }
    
    return false
  }, [project, currentStaffId, hasPermission, hasRole])

  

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
      enabled: !!project?.id && (project.status === 'InProgress' || project.status ==='ScheduledForDiscussion' || project.status === 'Completed')
    }
  )

  // Calculate KPIs
  const pendingDeliverables = useMemo(() => {
    return deliverables?.filter(d => {
      const hasEvaluation = d.evaluations.length > 0
      const hasScore = d.evaluations.some(e => e.score !== null && e.score !== undefined)
      const reiject = d.evaluations.some(e=>e.status === 'Rejected' || e.status === "RevisionRequested")
      // const reiject = d.evaluations.some(e=>e.status !== 'Approved')
      return (!hasEvaluation || !hasScore)  && !reiject
    }) || []
  }, [deliverables])
  
  const rejectedDeliverables = useMemo(() => {
    return deliverables?.filter(d => {
      const reiject = d.evaluations.some(e=>e.status === 'Rejected')
      return reiject
    }) || []
  }, [deliverables])

   const requestChangeDeliverables = useMemo(() => {
    return deliverables?.filter(d => {
      const requestChange = d.evaluations.some(e=>e.status === 'RevisionRequested')
      return requestChange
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
  const rejectCount = rejectedDeliverables.length || 0
  const requestChangeCount = requestChangeDeliverables.length || 0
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
         const reiject = d.evaluations.some(e=>e.status === 'Rejected' || e.status === "RevisionRequested")
        return matchesSearch && ((!hasEvaluation || !hasScore) && !reiject)
      } else if (deliverableFilter === 'evaluated') {
        const hasScore = d.evaluations.some(e => e.score !== null && e.score !== undefined)
        return matchesSearch && hasScore
      } else if (deliverableFilter === 'reject') {
          const reiject = d.evaluations.some(e=>e.status === 'Rejected')
        return matchesSearch && reiject
      } else if (deliverableFilter === 'requestChanges') {
          const requestChange = d.evaluations.some(e=>e.status === 'RevisionRequested')
        return matchesSearch && requestChange
      }
      
      return matchesSearch
    }) || []
  }, [deliverables, searchQuery, deliverableFilter])

  // Mark as defended mutation
  const markAsDefendedMutation = useMutation(
    async () => {
      if (!project?.id) throw new Error('Project ID is required')
      return graduationProjectsService.changeStatus(project.id, 'Defended')
    },
    {
      onSuccess: () => {
        toast.success(t('discussions.approved.defendedSuccess') || 'تم تأكيد إتمام المناقشة بنجاح')
        queryClient.invalidateQueries(['project', id])
        queryClient.invalidateQueries(['supervisedProjects', staffId])
      },
      onError: (error: any) => {
        const errSystem = `${messagesSystem.command.changeProjectStatus}${error?.response?.data?.error?.code}`
                const translated = t(errSystem)
                const errorMessage =
                translated !== errSystem
                ? translated
                : error?.response?.data?.error?.message ||
                    error?.response?.data?.message || 
                    t('discussions.approved.defendedError') || 'حدث خطأ أثناء تأكيد إتمام المناقشة'
        toast.error(errorMessage)
      }
    }
  )

  // Evaluate deliverable mutation - uses separate endpoints for each action
  const evaluateMutation = useMutation(
    async (data: { deliverableId: string; score: number; comments: string; action: 'accept' | 'requestChanges' | 'reject' }) => {
      const baseData = {
        deliverableId: data.deliverableId,
        evaluatedByStaffId: staffId || ''
      }

      switch (data.action) {
        case 'accept':
          return deliverablesService.approve(data.deliverableId, {
            ...baseData,
            score: data.score,
            comments: data.comments || undefined
          })
        case 'reject':
          return deliverablesService.reject(data.deliverableId, {
            ...baseData,
            comments: data.comments
          })
        case 'requestChanges':
          return deliverablesService.requestRevision(data.deliverableId, {
            ...baseData,
            comments: data.comments
          })
        default:
          throw new Error('Invalid action')
      }
    },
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
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto mb-4" style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }}></div>
          <p style={{ color: 'var(--color-muted)' }}>{t('supervisor.loading') || 'جاري التحميل...'}</p>
        </div>
      </div>
    )
  }

  if (!project) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center card p-8 rounded-xl shadow-lg max-w-md">
          <AlertCircle className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--color-danger)' }} />
          <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>{t('supervisor.projectNotFound') || 'المشروع غير موجود'}</h3>
          <p className="mb-4" style={{ color: 'var(--color-muted)' }}>{t('supervisor.projectNotFoundDescription') || 'المشروع المطلوب غير موجود أو لا يمكن الوصول إليه'}</p>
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
  const teamLeader = team?.members?.find(m => m.role === 'Leader')

  return (
    <div className="space-y-6">
      {/* Supervisor Dashboard Header */}
      <div className="rounded-xl p-6 text-white" style={{ backgroundColor: 'var(--color-primary)' }}>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <button
                onClick={() => navigate('/supervisor/projects')}
                className="p-2 rounded-lg transition-colors"
                style={{ backgroundColor: 'rgba(255, 255, 255, 0.2)' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.3)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.2)'
                }}
                aria-label={t('supervisor.backToProjects') || 'العودة'}
              >
                <ArrowRight className={`w-5 h-5 ${isRTL ? 'rotate-180' : ''}`} />
              </button>
              <h1 className="text-2xl sm:text-3xl font-bold">{t('supervisor.dashboard.title') || 'لوحة متابعة المشروع'}</h1>
            </div>
            <p className="text-sm sm:text-base" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>{project.title}</p>
          </div>
          <div className={`flex items-center gap-3 flex-wrap ${isRTL ? 'flex-row-reverse' : ''}`}>
            {statusInfo && (
              <span 
                className="px-3 py-1.5 rounded-full text-sm font-semibold backdrop-blur-sm"
                style={{
                  backgroundColor: statusInfo.value === 'InProgress' ? 'rgba(255, 255, 255, 0.3)' : 'rgba(255, 255, 255, 0.2)'
                }}
              >
                {statusInfo.label}
              </span>
            )}
            {project.status === 'InProgress' || project.status ==='ScheduledForDiscussion' || project.status === 'Completed' ? (
              <>
                <span className="px-3 py-1.5 rounded-full text-sm font-semibold backdrop-blur-sm" style={{ backgroundColor: 'rgba(255, 255, 255, 0.2)' }}>
                  {t('supervisor.dashboard.totalDeliverables') || 'التسليمات'}: {totalDeliverables}
                </span>
                {pendingCount > 0 && (
                  <span className="px-3 py-1.5 rounded-full text-sm font-semibold text-white animate-pulse" style={{ backgroundColor: 'var(--color-warning)' }}>
                    {t('supervisor.dashboard.pendingReview') || 'بانتظار المراجعة'}: {pendingCount}
                  </span>
                )}
              </>
            ) : null}
          </div>
        </div>
      </div>

      {/* KPI Summary Cards */}
      {(project.status === 'InProgress' || project.status === 'ScheduledForDiscussion' || project.status === 'Completed') && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="card rounded-lg p-4 border" style={{ borderColor: 'var(--color-border)' }}>
            <div className="flex items-center gap-3">
              <TrendingUp className="w-5 h-5 flex-shrink-0" style={{ color: 'var(--color-primary)' }} />
              <div>
                <p className="text-xs" style={{ color: 'var(--color-muted)' }}>{t('supervisor.dashboard.kpi.progress') || 'التقدم'}</p>
                <p className="text-lg font-bold" style={{ color: 'var(--color-text)' }}>
                  {project.status === 'Completed' ? '100%' : (project.status === 'InProgress' || project.status === 'ScheduledForDiscussion') ? '75%' : '50%'}
                </p>
              </div>
            </div>
          </div>
          <div className="card rounded-lg p-4 border" style={{ borderColor: 'var(--color-border)' }}>
            <div className="flex items-center gap-3">
              <Package className="w-5 h-5 flex-shrink-0" style={{ color: 'var(--color-primary)' }} />
              <div>
                <p className="text-xs" style={{ color: 'var(--color-muted)' }}>{t('supervisor.dashboard.kpi.deliverables') || 'التسليمات'}</p>
                <p className="text-lg font-bold" style={{ color: 'var(--color-text)' }}>
                  {evaluatedDeliverables.length} / {totalDeliverables}
                </p>
              </div>
            </div>
          </div>
          <div className="card rounded-lg p-4 border" style={{ borderColor: 'var(--color-border)' }}>
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 flex-shrink-0" style={{ color: 'var(--color-warning)' }} />
              <div>
                <p className="text-xs" style={{ color: 'var(--color-muted)' }}>{t('supervisor.dashboard.kpi.pendingReview') || 'قيد المراجعة'}</p>
                <p className="text-lg font-bold" style={{ color: pendingCount > 0 ? 'var(--color-warning)' : 'var(--color-text)' }}>
                  {pendingCount}
                </p>
              </div>
            </div>
          </div>
          <div className="card rounded-lg p-4 border" style={{ borderColor: 'var(--color-border)' }}>
            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 flex-shrink-0" style={{ color: 'var(--color-accent)' }} />
              <div>
                <p className="text-xs" style={{ color: 'var(--color-muted)' }}>{t('supervisor.dashboard.kpi.lastActivity') || 'آخر نشاط'}</p>
                <p className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>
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
      <div className="hidden md:block card rounded-lg p-1 border" style={{ borderColor: 'var(--color-border)' }}>
        <div className="flex overflow-x-auto" role="tablist" dir={dir} style={isRTL ? { direction: 'rtl' } : { direction: 'ltr' }}>
          {[
            { id: 'review' as TabType, label: t('supervisor.dashboard.tabs.review') || 'مراجعة التسليمات', icon: Clock, count: pendingCount, highlight: pendingCount > 0 },
            { id: 'all' as TabType, label: t('supervisor.dashboard.tabs.all') || 'التسليمات (الكل)', icon: Package, count: totalDeliverables },
            { id: 'reject' as TabType, label: t('supervisor.dashboard.tabs.reject') || 'المرفوضه', icon: RefreshCw, count: rejectCount },
            { id: 'requestChanges' as TabType, label: t('supervisor.dashboard.tabs.requestChanges') || 'تحتاج تعديل', icon: Edit, count: requestChangeCount },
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
                className="px-4 py-3 text-sm font-medium border-b-2 transition-colors focus:outline-none focus:ring-2 rounded-t-lg flex items-center gap-2"
                dir={dir}
                style={{
                  borderColor: isActive ? 'var(--color-primary)' : 'transparent',
                  color: isActive ? 'var(--color-primary-dark)' : 'var(--color-muted)',
                  backgroundColor: isActive ? 'var(--color-primary-soft)' : 'transparent'
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.color = 'var(--color-text)'
                    e.currentTarget.style.borderColor = 'var(--color-border)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.color = 'var(--color-muted)'
                    e.currentTarget.style.borderColor = 'transparent'
                  }
                }}
              >
                {isRTL ? (
                  <>
                    <Icon className="w-4 h-4" style={{ color: isActive ? 'var(--color-primary)' : 'var(--color-muted)' }} aria-hidden="true" />
                    <span>{tab.label}</span>
                    {tab.count !== undefined && tab.count > 0 && (
                      <span 
                        className="px-2 py-0.5 rounded-full text-xs font-semibold"
                        style={
                          isActive 
                            ? (tab.highlight ? { backgroundColor: 'var(--color-warning)', color: 'white' } : { backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-primary-dark)' })
                            : (tab.highlight ? { backgroundColor: 'rgba(249, 115, 22, 0.1)', color: 'var(--color-warning)' } : { backgroundColor: 'var(--color-surface-2)', color: 'var(--color-muted)' })
                        }
                      >
                        {tab.count}
                      </span>
                    )}
                  </>
                ) : (
                  <>
                    <Icon className="w-4 h-4" style={{ color: isActive ? 'var(--color-primary)' : 'var(--color-muted)' }} aria-hidden="true" />
                    <span>{tab.label}</span>
                    {tab.count !== undefined && tab.count > 0 && (
                      <span 
                        className="px-2 py-0.5 rounded-full text-xs font-semibold"
                        style={
                          isActive 
                            ? (tab.highlight ? { backgroundColor: 'var(--color-warning)', color: 'white' } : { backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-primary-dark)' })
                            : (tab.highlight ? { backgroundColor: 'rgba(249, 115, 22, 0.1)', color: 'var(--color-warning)' } : { backgroundColor: 'var(--color-surface-2)', color: 'var(--color-muted)' })
                        }
                      >
                        {tab.count}
                      </span>
                    )}
                  </>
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
          { id: 'reject', label: t('supervisor.dashboard.tabs.reject') || '', icon: RefreshCw, count: rejectCount },
          { id: 'requestChange', label: t('supervisor.dashboard.tabs.requestChange') || '', icon: Edit, count: requestChangeCount },
          { id: 'team', label: t('supervisor.dashboard.tabs.team') || 'الفريق', icon: Users },
          { id: 'project', label: t('supervisor.dashboard.tabs.project') || 'معلومات المشروع', icon: GraduationCap }
        ].map((tab) => {
          const Icon = tab.icon
          const isExpanded = expandedAccordion === tab.id
          return (
            <div key={tab.id} className="card rounded-lg border" style={{ borderColor: 'var(--color-border)' }}>
              <button
                onClick={() => setExpandedAccordion(isExpanded ? '' : tab.id)}
                className={`w-full flex items-center justify-between p-4 transition-colors ${isRTL ? 'flex-row-reverse text-right' : 'text-left'}`}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent'
                }}
                dir={dir}
              >
                <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  {isRTL ? (
                    <>
                      {tab.count !== undefined && tab.count > 0 && (
                        <span 
                          className="px-2 py-0.5 rounded-full text-xs font-semibold"
                          style={
                            tab.highlight 
                              ? { backgroundColor: 'rgba(249, 115, 22, 0.1)', color: 'var(--color-warning)' }
                              : { backgroundColor: 'var(--color-surface-2)', color: 'var(--color-muted)' }
                          }
                        >
                          {tab.count}
                        </span>
                      )}
                      <span className="font-semibold" style={{ color: 'var(--color-text)' }}>{tab.label}</span>
                      <Icon className="w-5 h-5" style={{ color: 'var(--color-primary)' }} />
                    </>
                  ) : (
                    <>
                      <Icon className="w-5 h-5" style={{ color: 'var(--color-primary)' }} />
                      <span className="font-semibold" style={{ color: 'var(--color-text)' }}>{tab.label}</span>
                      {tab.count !== undefined && tab.count > 0 && (
                        <span 
                          className="px-2 py-0.5 rounded-full text-xs font-semibold"
                          style={
                            tab.highlight 
                              ? { backgroundColor: 'rgba(249, 115, 22, 0.1)', color: 'var(--color-warning)' }
                              : { backgroundColor: 'var(--color-surface-2)', color: 'var(--color-muted)' }
                          }
                        >
                          {tab.count}
                        </span>
                      )}
                    </>
                  )}
                </div>
                {isExpanded ? (
                  <ChevronUp className="w-5 h-5" style={{ color: 'var(--color-muted)' }} />
                ) : (
                  <ChevronDown className="w-5 h-5" style={{ color: 'var(--color-muted)' }} />
                )}
              </button>
              {isExpanded && (
                <div className="px-4 pb-4">
                  
                  {tab.id === 'review' && <ReviewQueueTab deliverables={pendingDeliverables} onEvaluate={handleEvaluateClick} t={t} dir={dir} getTypeLabel={getTypeLabel} />}
                  
                  {tab.id === 'all' && <AllDeliverablesTab deliverables={filteredDeliverables} searchQuery={searchQuery} onSearchChange={setSearchQuery} filter={deliverableFilter} onFilterChange={setDeliverableFilter} onEvaluate={handleEvaluateClick} isLoading={isLoadingDeliverables} t={t} dir={dir} getTypeLabel={getTypeLabel} />}
                  {/* {tab.id === 'reject' && <EvaluationDrawer deliverables={filteredDeliverables} searchQuery={searchQuery} onSearchChange={setSearchQuery} filter={deliverableFilter} onFilterChange={setDeliverableFilter} onEvaluate={handleEvaluateClick} isLoading={isLoadingDeliverables} t={t} dir={dir} getTypeLabel={getTypeLabel} />} */}
                  {tab.id === 'reject' && <RejectTab deliverables={rejectedDeliverables} onEvaluate={handleEvaluateClick} t={t} dir={dir} getTypeLabel={getTypeLabel} />}
                  {tab.id === 'requestChanges' && <RequestChangeTab deliverables={requestChangeDeliverables} onEvaluate={handleEvaluateClick} t={t} dir={dir} getTypeLabel={getTypeLabel} />}
                  {tab.id === 'team' && <TeamTab team={team} isLoading={isLoadingTeam} teamLeader={teamLeader} t={t} dir={dir} />}
                  {tab.id === 'project' && <ProjectInfoTab project={project} proposal={proposal} proposalStatusInfo={proposalStatusInfo} isLoadingProposal={isLoadingProposal} expandedDescriptions={expandedDescriptions} toggleDescription={toggleDescription} statusInfo={statusInfo} t={t} />}
                  {tab.id === 'project' && <ProjectInfoTab project={project} proposal={proposal} proposalStatusInfo={proposalStatusInfo} isLoadingProposal={isLoadingProposal} expandedDescriptions={expandedDescriptions} toggleDescription={toggleDescription} statusInfo={statusInfo} t={t} />}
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
         {activeTab === 'reject' && (
          <RejectTab deliverables={rejectedDeliverables} onEvaluate={handleEvaluateClick} t={t} dir={dir} getTypeLabel={getTypeLabel} />
        )}
         {activeTab === 'requestChanges' && (
          <RequestChangeTab deliverables={requestChangeDeliverables} onEvaluate={handleEvaluateClick} t={t} dir={dir} getTypeLabel={getTypeLabel} />
        )}
        {activeTab === 'all' && (
          <AllDeliverablesTab deliverables={filteredDeliverables} searchQuery={searchQuery} onSearchChange={setSearchQuery} filter={deliverableFilter} onFilterChange={setDeliverableFilter} onEvaluate={handleEvaluateClick} isLoading={isLoadingDeliverables} t={t} dir={dir} getTypeLabel={getTypeLabel} />
        )}
        {activeTab === 'team' && (
          <TeamTab team={team} isLoading={isLoadingTeam} teamLeader={teamLeader} t={t} dir={dir} />
        )}
        {activeTab === 'project' && (
          <ProjectInfoTab project={project} proposal={proposal} proposalStatusInfo={proposalStatusInfo} isLoadingProposal={isLoadingProposal} expandedDescriptions={expandedDescriptions} toggleDescription={toggleDescription} statusInfo={statusInfo} t={t} />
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
  const isRTL = dir === 'rtl'
  if (deliverables.length === 0) {
    return (
      <div className="card rounded-lg p-12 text-center border" style={{ borderColor: 'var(--color-border)' }}>
        <CheckCircle2 className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--color-success)' }} />
        <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>{t('supervisor.dashboard.reviewQueue.empty') || 'لا توجد تسليمات بانتظار المراجعة'}</h3>
        <p style={{ color: 'var(--color-muted)' }}>{t('supervisor.dashboard.reviewQueue.emptyDescription') || 'جميع التسليمات تم تقييمها'}</p>
      </div>
    )
  }

  return (
    <div className="card rounded-lg p-6 border" style={{ borderColor: 'var(--color-border)' }}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold" style={{ color: 'var(--color-text)' }}>{t('supervisor.dashboard.reviewQueue.title') || 'قائمة المراجعة'}</h2>
          <p className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>{t('supervisor.dashboard.reviewQueue.description') || 'التسليمات التي تحتاج إلى مراجعة وتقييم'}</p>
        </div>
        <span className="px-3 py-1 rounded-full text-sm font-semibold" style={{ backgroundColor: 'var(--color-warning)', color: 'white' }}>
          {deliverables.length} {t('supervisor.dashboard.reviewQueue.pending') || 'معلق'}
        </span>
      </div>

      <div className="space-y-4">
        {deliverables.map((deliverable) => (
          <div 
            key={deliverable.id} 
            className="border-2 rounded-lg p-4 transition-all" 
            style={{ 
              backgroundColor: 'rgba(249, 115, 22, 0.1)', 
              borderColor: 'var(--color-warning)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(249, 115, 22, 0.15)'
              e.currentTarget.style.boxShadow = 'var(--shadow-md)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(249, 115, 22, 0.1)'
              e.currentTarget.style.boxShadow = 'none'
            }}
          >
            <div className={`flex items-start justify-between gap-4 mb-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <div className="flex-1">
                <h4 className="text-base font-bold mb-1" style={{ color: 'var(--color-text)' }}>{deliverable.title}</h4>
                {deliverable.description && (
                  <p className="text-sm line-clamp-2" style={{ color: 'var(--color-muted)' }}>{deliverable.description}</p>
                )}
              </div>
              <div className={`flex items-center gap-2 flex-shrink-0 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <span className="px-2 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-primary-dark)' }}>
                  {getTypeLabel(deliverable.type)}
                </span>
                <span className="px-2 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: 'var(--color-warning)', color: 'white' }}>
                  {t('supervisor.dashboard.reviewQueue.pending') || 'معلق'}
                 
                </span>
              </div>
            </div>
            
            <div className={`flex items-center justify-between text-xs mb-3 ${isRTL ? 'flex-row-reverse' : ''}`} style={{ color: 'var(--color-muted)' }}>
              <span>{t('supervisor.dashboard.reviewQueue.submitted') || 'تم الرفع'}: {new Date(deliverable.submittedDate).toLocaleDateString('ar-SA')}</span>
            </div>

            <div className={`flex items-center gap-2 pt-3 border-t ${isRTL ? 'flex-row-reverse' : ''}`} style={{ borderColor: 'var(--color-warning)' }}>
              {isRTL ? (
                <>
                  <button
                    onClick={() => onEvaluate(deliverable)}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-white rounded-lg transition-colors font-semibold flex-row-reverse"
                    style={{ backgroundColor: 'var(--color-primary)' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--color-primary-dark)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--color-primary)'
                    }}
                  >
                    <span>{t('supervisor.dashboard.reviewQueue.evaluateNow') || 'تقييم الآن'}</span>
                    <Star className="w-4 h-4" />
                  </button>
                  <a
                    href={deliverable.fileLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 text-sm border rounded-lg transition-colors btn-secondary flex-row-reverse"
                  >
                    <span>{t('supervisor.dashboard.reviewQueue.viewFile') || 'عرض الملف'}</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </>
              ) : (
                <>
                  <a
                    href={deliverable.fileLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 text-sm border rounded-lg transition-colors font-medium"
                    style={{ 
                      backgroundColor: 'var(--color-primary-soft)', 
                      color: 'var(--color-primary-dark)',
                      borderColor: 'var(--color-primary)'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--color-primary-soft)'
                      e.currentTarget.style.opacity = '0.9'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--color-primary-soft)'
                      e.currentTarget.style.opacity = '1'
                    }}
                  >
                    <ExternalLink className="w-4 h-4" style={{ color: 'var(--color-primary-dark)' }} />
                    <span>{t('supervisor.dashboard.reviewQueue.viewFile') || 'عرض الملف'}</span>
                  </a>
                  <button
                    onClick={() => onEvaluate(deliverable)}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-white rounded-lg transition-colors font-semibold"
                    style={{ backgroundColor: 'var(--color-primary)' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--color-primary-dark)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--color-primary)'
                    }}
                  >
                    <Star className="w-4 h-4" />
                    <span>{t('supervisor.dashboard.reviewQueue.evaluateNow') || 'تقييم الآن'}</span>
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function RejectTab({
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
  const isRTL = dir === 'rtl'
  if (deliverables.length === 0) {
    return (
      <div className="card rounded-lg p-12 text-center border" style={{ borderColor: 'var(--color-border)' }}>
        <CheckCircle2 className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--color-success)' }} />
        <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>{t('supervisor.dashboard.reject.empty') }</h3>
        <p style={{ color: 'var(--color-muted)' }}>{t('supervisor.dashboard.reject.emptyDescription') }</p>
      </div>
    )
  }

  return (
    <div className="card rounded-lg p-6 border" style={{ borderColor: 'var(--color-border)' }}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold" style={{ color: 'var(--color-text)' }}>{t('supervisor.dashboard.reject.title') }</h2>
          <p className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>{t('supervisor.dashboard.reject.description')}</p>
        </div>
        <span className="px-3 py-1 rounded-full text-sm font-semibold" style={{ backgroundColor: 'var(--color-danger)', color: 'white' }}>
          {deliverables.length} {t('supervisor.dashboard.reject.pending')}
        </span>
      </div>

      <div className="space-y-4">
        {deliverables.map((deliverable) => (
          <div 
            key={deliverable.id} 
            className="border-2 rounded-lg p-4 transition-all" 
            style={{ 
              backgroundColor: 'var(--color-surface)', 
              borderColor: 'var(--color-danger)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
              e.currentTarget.style.boxShadow = 'var(--shadow-md)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--color-surface)'
              e.currentTarget.style.boxShadow = 'none'
            }}
          >
            <div className={`flex items-start justify-between gap-4 mb-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <div className="flex-1">
                <h4 className="text-base font-bold mb-1" style={{ color: 'var(--color-text)' }}>{deliverable.title}</h4>
                {deliverable.description && (
                  <p className="text-sm line-clamp-2" style={{ color: 'var(--color-muted)' }}>{deliverable.description}</p>
                )}
              </div>
              <div className={`flex items-center gap-2 flex-shrink-0 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <span className="px-2 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-primary-dark)' }}>
                  {getTypeLabel(deliverable.type)}
                </span>
                <span className="px-2 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: 'var(--color-danger)', color: 'white' }}>
                  {t('supervisor.dashboard.reject.pending')}
                  
                </span>
              </div>
            </div>
            
            <div className={`flex items-center justify-between text-xs mb-3 ${isRTL ? 'flex-row-reverse' : ''}`} style={{ color: 'var(--color-muted)' }}>
              <span>{t('supervisor.dashboard.reject.submitted')}: {new Date(deliverable.submittedDate).toLocaleDateString('ar-SA')}</span>
            </div>

            <div className={`flex items-center gap-2 pt-3 border-t ${isRTL ? 'flex-row-reverse' : ''}`} style={{ borderColor: 'var(--color-danger)' }}>
              {isRTL ? (
                <>
                  <button
                    disabled
                    onClick={() => onEvaluate(deliverable)}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-white rounded-lg transition-colors font-semibold flex-row-reverse"
                    style={{ backgroundColor: 'var(--color-warning)' }}
                   
                  >
                    <span>{t('supervisor.dashboard.reject.evaluateNow')}</span>
                    <X className="w-4 h-4" />
                  </button>
                  <a
                    href={deliverable.fileLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 text-sm border rounded-lg transition-colors btn-secondary flex-row-reverse"
                  >
                    <span>{t('supervisor.dashboard.reject.viewFile')}</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </>
              ) : (
                <>
                  <a
                    href={deliverable.fileLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 text-sm border rounded-lg transition-colors font-medium"
                    style={{ 
                      backgroundColor: 'var(--color-primary-soft)', 
                      color: 'var(--color-primary-dark)',
                      borderColor: 'var(--color-primary)'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--color-primary-soft)'
                      e.currentTarget.style.opacity = '0.9'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--color-primary-soft)'
                      e.currentTarget.style.opacity = '1'
                    }}
                  >
                    <ExternalLink className="w-4 h-4" style={{ color: 'var(--color-primary-dark)' }} />
                    <span>{t('supervisor.dashboard.reject.viewFile')}</span>
                  </a>
                  <button
                    onClick={() => onEvaluate(deliverable)}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-white rounded-lg transition-colors font-semibold"
                    style={{ backgroundColor: 'var(--color-primary)' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--color-primary-dark)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--color-primary)'
                    }}
                  >
                    <Star className="w-4 h-4" />
                    <span>{t('supervisor.dashboard.reject.evaluateNow')}</span>
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function RequestChangeTab({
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
  const isRTL = dir === 'rtl'
  if (deliverables.length === 0) {
    return (
      <div className="card rounded-lg p-12 text-center border" style={{ borderColor: 'var(--color-border)' }}>
        <CheckCircle2 className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--color-success)' }} />
        <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>{t('supervisor.dashboard.requestChange.empty') }</h3>
        <p style={{ color: 'var(--color-muted)' }}>{t('supervisor.dashboard.requestChange.emptyDescription') }</p>
      </div>
    )
  }

  return (
    <div className="card rounded-lg p-6 border" style={{ borderColor: 'var(--color-border)' }}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold" style={{ color: 'var(--color-text)' }}>{t('supervisor.dashboard.requestChange.title') }</h2>
          <p className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>{t('supervisor.dashboard.requestChange.description')}</p>
        </div>
        <span className="px-3 py-1 rounded-full text-sm font-semibold" style={{ backgroundColor: 'var(--color-danger)', color: 'white' }}>
          {deliverables.length} {t('supervisor.dashboard.requestChange.pending')}
        </span>
      </div>

      <div className="space-y-4">
        {deliverables.map((deliverable) => (
          <div 
            key={deliverable.id} 
            className="border-2 rounded-lg p-4 transition-all" 
            style={{ 
              backgroundColor: 'var(--color-surface)', 
              borderColor: 'var(--color-danger)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
              e.currentTarget.style.boxShadow = 'var(--shadow-md)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--color-surface)'
              e.currentTarget.style.boxShadow = 'none'
            }}
          >
            <div className={`flex items-start justify-between gap-4 mb-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <div className="flex-1">
                <h4 className="text-base font-bold mb-1" style={{ color: 'var(--color-text)' }}>{deliverable.title}</h4>
                {deliverable.description && (
                  <p className="text-sm line-clamp-2" style={{ color: 'var(--color-muted)' }}>{deliverable.description}</p>
                )}
              </div>
              <div className={`flex items-center gap-2 flex-shrink-0 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <span className="px-2 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-primary-dark)' }}>
                  {getTypeLabel(deliverable.type)}
                </span>
                <span className="px-2 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: 'var(--color-danger)', color: 'white' }}>
                  {t('supervisor.dashboard.requestChange.pending')}
                  
                </span>
              </div>
            </div>
            
            <div className={`flex items-center justify-between text-xs mb-3 ${isRTL ? 'flex-row-reverse' : ''}`} style={{ color: 'var(--color-muted)' }}>
              <span>{t('supervisor.dashboard.requestChange.submitted')}: {new Date(deliverable.submittedDate).toLocaleDateString('ar-SA')}</span>
            </div>

            <div className={`flex items-center gap-2 pt-3 border-t ${isRTL ? 'flex-row-reverse' : ''}`} style={{ borderColor: 'var(--color-danger)' }}>
              {isRTL ? (
                <>
                  <button
                    disabled
                    onClick={() => onEvaluate(deliverable)}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-white rounded-lg transition-colors font-semibold flex-row-reverse"
                    style={{ backgroundColor: 'var(--color-warning)' }}
                   
                  >
                    <span>{t('supervisor.dashboard.requestChange.evaluateNow')}</span>
                    <X className="w-4 h-4" />
                  </button>
                  <a
                    href={deliverable.fileLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 text-sm border rounded-lg transition-colors btn-secondary flex-row-reverse"
                  >
                    <span>{t('supervisor.dashboard.requestChange.viewFile')}</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </>
              ) : (
                <>
                  <a
                    href={deliverable.fileLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 text-sm border rounded-lg transition-colors font-medium"
                    style={{ 
                      backgroundColor: 'var(--color-primary-soft)', 
                      color: 'var(--color-primary-dark)',
                      borderColor: 'var(--color-primary)'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--color-primary-soft)'
                      e.currentTarget.style.opacity = '0.9'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--color-primary-soft)'
                      e.currentTarget.style.opacity = '1'
                    }}
                  >
                    <ExternalLink className="w-4 h-4" style={{ color: 'var(--color-primary-dark)' }} />
                    <span>{t('supervisor.dashboard.requestChange.viewFile')}</span>
                  </a>
                  <button
                    onClick={() => onEvaluate(deliverable)}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-white rounded-lg transition-colors font-semibold"
                    style={{ backgroundColor: 'var(--color-primary)' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--color-primary-dark)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--color-primary)'
                    }}
                  >
                    <Star className="w-4 h-4" />
                    <span>{t('supervisor.dashboard.requestChange.evaluateNow')}</span>
                  </button>
                </>
              )}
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
  filter: 'all' | 'pending' | 'evaluated' | 'reject' |'requestChanges'
  onFilterChange: (filter: 'all' | 'pending' | 'evaluated' | 'reject' |'requestChanges') => void
  onEvaluate: (deliverable: DeliverableDto) => void
  isLoading: boolean
  t: any
  dir: string
  getTypeLabel: (type: string) => string
}) {
  const isRTL = dir === 'rtl'
  if (isLoading) {
    return (
      <div className="card rounded-lg p-12 text-center border" style={{ borderColor: 'var(--color-border)' }}>
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto mb-4" style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }}></div>
        <p style={{ color: 'var(--color-muted)' }}>{t('supervisor.loading') || 'جاري التحميل...'}</p>
      </div>
    )
  }

  if (deliverables.length === 0) {
    return (
      <div className="card rounded-lg p-12 text-center border" style={{ borderColor: 'var(--color-border)' }}>
        <Package className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--color-border)' }} />
        <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>{t('supervisor.dashboard.allDeliverables.empty') || 'لا توجد تسليمات'}</h3>
        <p style={{ color: 'var(--color-muted)' }}>{t('supervisor.dashboard.allDeliverables.emptyDescription') || 'لم يتم تقديم أي تسليمات بعد'}</p>
      </div>
    )
  }

  return (
    <div className="card rounded-lg p-6 border" style={{ borderColor: 'var(--color-border)' }}>
      <div className={`flex flex-col sm:flex-row gap-4 mb-6 ${isRTL ? 'sm:flex-row-reverse' : ''}`}>
        <div className="flex-1 relative">
          <Search 
            className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 transform -translate-y-1/2 w-5 h-5`} 
            style={{ color: 'var(--color-muted)' }} 
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t('supervisor.dashboard.allDeliverables.searchPlaceholder') || 'بحث في التسليمات...'}
            className={`w-full py-2 border rounded-lg focus:ring-2 input-field ${isRTL ? '!pr-10 !pl-4' : '!pl-10 !pr-4'}`}
            style={{ 
              borderColor: 'var(--color-border)',
              backgroundColor: 'var(--color-surface)',
              color: 'var(--color-text)'
            }}
            dir={dir}
          />
        </div>
        <div className={`flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
          {isRTL ? (
            <>
              <select
                value={filter}
                onChange={(e) => onFilterChange(e.target.value as 'all' | 'pending' | 'evaluated'  | 'reject' | 'requestChanges' )}
                className="px-3 py-2 border rounded-lg focus:ring-2 input-field"
                style={{ 
                  borderColor: 'var(--color-border)',
                  backgroundColor: 'var(--color-surface)',
                  color: 'var(--color-text)'
                }}
                dir={dir}
              >
                <option value="all">{t('supervisor.dashboard.allDeliverables.filterAll') || 'الكل'}</option>
                <option value="pending">{t('supervisor.dashboard.allDeliverables.filterPending') || 'بانتظار التقييم'}</option>
                <option value="evaluated">{t('supervisor.dashboard.allDeliverables.filterEvaluated') || 'تم التقييم'}</option>
                <option value="reject">{t('supervisor.dashboard.allDeliverables.fillterRejected') || 'تم التقييم'}</option>
                <option value="requestChange">{t('supervisor.dashboard.allDeliverables.fillterEdited') || 'تم التقييم'}</option>
              </select>
              <Filter className="w-5 h-5 flex-shrink-0" style={{ color: 'var(--color-muted)' }} />
            </>
          ) : (
            <>
              <Filter className="w-5 h-5 flex-shrink-0" style={{ color: 'var(--color-muted)' }} />
              <select
                value={filter}
                onChange={(e) => onFilterChange(e.target.value as 'all' | 'pending' | 'evaluated' | 'reject' | 'requestChanges' )}
                className="px-3 py-2 border rounded-lg focus:ring-2 input-field"
                style={{ 
                  borderColor: 'var(--color-border)',
                  backgroundColor: 'var(--color-surface)',
                  color: 'var(--color-text)'
                }}
                dir={dir}
              >
                <option value="all">{t('supervisor.dashboard.allDeliverables.filterAll') || 'الكل'}</option>
                <option value="pending">{t('supervisor.dashboard.allDeliverables.filterPending') || 'بانتظار التقييم'}</option>
                <option value="evaluated">{t('supervisor.dashboard.allDeliverables.filterEvaluated') || 'تم التقييم'}</option>
                <option value="reject">{t('supervisor.dashboard.allDeliverables.fillterRejected') || 'تم التقييم'}</option>
                <option value="requestChanges">{t('supervisor.dashboard.allDeliverables.fillterEdited') || 'تم التقييم'}</option>
              </select>
            </>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {deliverables.map((deliverable) => {
          const latestEvaluation = deliverable.evaluations.length > 0 
            ? deliverable.evaluations[deliverable.evaluations.length - 1]
            : null
          const isEvaluated = latestEvaluation && latestEvaluation.score !== null && latestEvaluation.score !== undefined
            && !(latestEvaluation.status === 'Rejected' || latestEvaluation.status === 'RevisionRequested')
          
            const isReject = latestEvaluation?.status === 'Rejected'
            const isChangeRequest = latestEvaluation?.status === 'RevisionRequested'
          return (
            <div key={deliverable.id} className="border rounded-lg p-4 hover:shadow-md transition-all" style={{ borderColor: 'var(--color-border)' }} onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--color-primary)' }} onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--color-border)' }}>
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex-1">
                  <h4 className="text-base font-bold mb-1" style={{ color: 'var(--color-text)' }}>{deliverable.title}</h4>
                  {deliverable.description && (
                    <p className="text-sm line-clamp-2" style={{ color: 'var(--color-muted)' }}>{deliverable.description}</p>
                  )}
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="px-2 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-primary-dark)' }}>
                    {getTypeLabel(deliverable.type)}
                  </span>
                  {isEvaluated &&!(isReject || isChangeRequest) ? (
                    <span className="px-2 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: 'var(--color-success)', color: 'white' }}>
                      {t('supervisor.dashboard.allDeliverables.evaluated') || 'تم التقييم'}
                    </span>
                  ) : (
                    isReject ? (
                       <span className="px-2 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: 'var(--color-warning)', color: 'white' }}>
                      {t('supervisor.dashboard.allDeliverables.reject') || 'بانتظار التقييم'}
                    </span>
                    ):(
                    <span className="px-2 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: 'var(--color-warning)', color: 'white' }}>
                      {t('supervisor.dashboard.allDeliverables.pending') || 'بانتظار التقييم'}
                    </span>
                    )
                  )}
                </div>
              </div>
              
              <div className={`flex items-center justify-between text-xs mb-3 ${isRTL ? 'flex-row-reverse' : ''}`} style={{ color: 'var(--color-muted)' }}>
                <span>{new Date(deliverable.submittedDate).toLocaleDateString('ar-SA')}</span>
                {isEvaluated && latestEvaluation && (
                  <div className={`flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                    <Star className="w-4 h-4" style={{ color: 'var(--color-warning)', fill: 'var(--color-warning)' }} />
                    <span className="font-semibold" style={{ color: 'var(--color-primary)' }}>{latestEvaluation.score}/10</span>
                  </div>
                )}
              </div>

              {latestEvaluation && latestEvaluation.comments && (
                <div className="mb-3 p-2 rounded text-xs" style={{ backgroundColor: 'var(--color-surface-2)' }}>
                  <p className="font-semibold mb-1" style={{ color: 'var(--color-text)' }}>{t('supervisor.deliverables.comments') || 'التعليقات:'}</p>
                  <p style={{ color: 'var(--color-muted)' }}>{latestEvaluation.comments}</p>
                </div>
              )}

              <div className={`flex items-center gap-2 pt-3 border-t ${isRTL ? 'flex-row-reverse' : ''}`} style={{ borderColor: 'var(--color-border)' }}>
                {isRTL ? (
                  <>
                    {!isEvaluated && (
                      <button
                        onClick={() => onEvaluate(deliverable)}
                        className="flex items-center gap-2 px-3 py-2 text-sm text-white rounded-lg transition-colors"
                        style={{ backgroundColor: 'var(--color-primary)' }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = 'var(--color-primary-dark)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'var(--color-primary)'
                        }}
                      >
                        <span>{t('supervisor.deliverables.evaluate') || 'تقييم'}</span>
                        <Star className="w-4 h-4" />
                      </button>
                    )}
                    <a
                      href={deliverable.fileLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-3 py-2 text-sm border rounded-lg transition-colors btn-secondary"
                    >
                      <span>{t('supervisor.deliverables.viewFile') || 'عرض الملف'}</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </>
                ) : (
                  <>
                    <a
                      href={deliverable.fileLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-3 py-2 text-sm border rounded-lg transition-colors btn-secondary"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>{t('supervisor.deliverables.viewFile') || 'عرض الملف'}</span>
                    </a>
                    {!isEvaluated && (
                      <button
                        onClick={() => onEvaluate(deliverable)}
                        className="flex items-center gap-2 px-3 py-2 text-sm text-white rounded-lg transition-colors"
                        style={{ backgroundColor: 'var(--color-primary)' }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = 'var(--color-primary-dark)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'var(--color-primary)'
                        }}
                      >
                        <Star className="w-4 h-4" />
                        <span>{t('supervisor.deliverables.evaluate') || 'تقييم'}</span>
                      </button>
                    )}
                  </>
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
  const isRTL = dir === 'rtl'
  if (isLoading) {
    return (
      <div className="card rounded-lg p-12 text-center border" style={{ borderColor: 'var(--color-border)' }}>
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto mb-4" style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }}></div>
        <p style={{ color: 'var(--color-muted)' }}>{t('supervisor.loading') || 'جاري التحميل...'}</p>
      </div>
    )
  }

  if (!team) {
    return (
      <div className="card rounded-lg p-12 text-center border" style={{ borderColor: 'var(--color-border)' }}>
        <Users className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--color-border)' }} />
        <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>{t('supervisor.dashboard.team.noTeam') || 'لا توجد معلومات عن الفريق'}</h3>
        <p style={{ color: 'var(--color-muted)' }}>{t('supervisor.dashboard.team.noTeamDescription') || 'لم يتم ربط فريق بهذا المشروع'}</p>
      </div>
    )
  }

  return (
    <div className="card rounded-lg p-6 border" style={{ borderColor: 'var(--color-border)' }}>
      <h2 className="text-xl font-bold mb-6" style={{ color: 'var(--color-text)' }}>{t('supervisor.dashboard.team.title') || 'معلومات الفريق'}</h2>
      
      {/* Team Leader Card */}
      {teamLeader && (
        <div className="border-2 rounded-lg p-4 mb-6" style={{ backgroundColor: 'var(--color-primary-soft)', borderColor: 'var(--color-primary)' }}>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg" style={{ backgroundColor: 'var(--color-primary)' }}>
              {teamLeader.studentName?.[0] || 'L'}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h4 className="text-base font-bold" style={{ color: 'var(--color-text)' }}>{teamLeader.studentName || teamLeader.studentNumber}</h4>
                <span className="px-2 py-1 rounded-full text-xs font-semibold text-white" style={{ backgroundColor: 'var(--color-primary)' }}>
                  {t('supervisor.leader') || 'قائد'}
                </span>
              </div>
              {teamLeader.studentNumber && (
                <p className="text-sm" style={{ color: 'var(--color-muted)' }}>{teamLeader.studentNumber}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Team Members Table */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold" style={{ color: 'var(--color-text)' }}>{t('supervisor.dashboard.team.members') || 'أعضاء الفريق'}</h3>
          <span 
            className="px-3 py-1 rounded-full text-sm font-semibold"
            style={
              team.currentMemberCount === team.maxMembers 
                ? { backgroundColor: 'var(--color-success)', color: 'white' }
                : { backgroundColor: 'var(--color-warning)', color: 'white' }
            }
          >
            {team.currentMemberCount} / {team.maxMembers}
          </span>
        </div>

        {team.members && team.members.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b" style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
                <tr>
                  <th className={`px-4 py-3 text-xs font-semibold uppercase tracking-wider ${isRTL ? 'text-right' : 'text-left'}`} style={{ color: 'var(--color-text)' }}>
                    {t('supervisor.dashboard.team.memberName') || 'الاسم'}
                  </th>
                  <th className={`px-4 py-3 text-xs font-semibold uppercase tracking-wider ${isRTL ? 'text-right' : 'text-left'}`} style={{ color: 'var(--color-text)' }}>
                    {t('supervisor.dashboard.team.studentNumber') || 'الرقم الجامعي'}
                  </th>
                  <th className={`px-4 py-3 text-xs font-semibold uppercase tracking-wider ${isRTL ? 'text-right' : 'text-left'}`} style={{ color: 'var(--color-text)' }}>
                    {t('supervisor.dashboard.team.role') || 'الدور'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
                {team.members.map((member) => (
                  <tr key={member.id} className="transition-colors" onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--color-surface-2)' }} onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent' }}>
                    <td className="px-4 py-3 text-sm" style={{ color: 'var(--color-text)' }}>
                      {member.studentName || (t('supervisor.member') || 'عضو')}
                    </td>
                    <td className="px-4 py-3 text-sm" style={{ color: 'var(--color-muted)' }}>
                      {member.studentNumber || '-'}
                    </td>
                    <td className="px-4 py-3">
                      <span 
                        className="px-2 py-1 rounded-full text-xs font-semibold"
                        style={
                          member.role === 'Leader' 
                            ? { backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-primary-dark)' }
                            : { backgroundColor: 'var(--color-surface-2)', color: 'var(--color-muted)', border: '1px solid var(--color-border)' }
                        }
                      >
                        {member.role === 'Leader' ? (t('supervisor.leader') || 'قائد') : (t('supervisor.member') || 'عضو')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8" style={{ color: 'var(--color-muted)' }}>
            <Users className="w-12 h-12 mx-auto mb-2" style={{ color: 'var(--color-border)' }} />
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
  canMarkAsDefended,
  onMarkAsDefended,
  isMarkingAsDefended
}: {
  project: GraduationProjectDto
  proposal: ProjectProposalDto | null | undefined
  proposalStatusInfo: any
  isLoadingProposal: boolean
  expandedDescriptions: { [key: string]: boolean }
  toggleDescription: (key: string) => void
  statusInfo: any
  t: any
  canMarkAsDefended?: boolean
  onMarkAsDefended?: () => void
  isMarkingAsDefended?: boolean
}) {
  return (
    <div className="card rounded-lg p-6 space-y-6 border" style={{ borderColor: 'var(--color-border)' }}>
      {/* Project Information */}
      <div>
        <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--color-text)' }}>{t('supervisor.dashboard.projectInfo.title') || 'معلومات المشروع'}</h2>
        <div className="space-y-4">
          <div>
            <p className="text-sm font-semibold mb-1" style={{ color: 'var(--color-muted)' }}>{t('supervisor.projectTitle') || 'عنوان المشروع'}</p>
            <p className="text-base" style={{ color: 'var(--color-text)' }}>{project.title}</p>
          </div>
          {project.description && (
            <div>
              <p className="text-sm font-semibold mb-1" style={{ color: 'var(--color-muted)' }}>{t('supervisor.projectDescription') || 'وصف المشروع'}</p>
              <div>
                <p className={`text-sm ${expandedDescriptions.project ? '' : 'line-clamp-3'}`} style={{ color: 'var(--color-text)' }}>
                  {project.description}
                </p>
                {project.description.length > 150 && (
                  <button
                    onClick={() => toggleDescription('project')}
                    className="text-xs mt-2 focus:outline-none transition-colors"
                    style={{ color: 'var(--color-primary)' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = 'var(--color-primary-dark)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = 'var(--color-primary)'
                    }}
                  >
                    {expandedDescriptions.project ? (t('common.showLess') || 'عرض أقل') : (t('common.showMore') || 'عرض المزيد')}
                  </button>
                )}
              </div>
            </div>
          )}
          {statusInfo && (
            <div>
              <p className="text-sm font-semibold mb-1" style={{ color: 'var(--color-muted)' }}>{t('supervisor.dashboard.projectInfo.status') || 'حالة المشروع'}</p>
              <div className="flex items-center gap-3">
                <span 
                  className="px-3 py-1 rounded-full text-sm font-semibold"
                  style={
                    statusInfo.value === 'Draft' 
                      ? { backgroundColor: 'var(--color-surface-2)', color: 'var(--color-muted)', border: '1px solid var(--color-border)' }
                      : statusInfo.value === 'Submitted'
                      ? { backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-primary-dark)' }
                      : statusInfo.value === 'UnderReview'
                      ? { backgroundColor: 'var(--color-warning)', color: 'white' }
                      : statusInfo.value === 'Approved'
                      ? { backgroundColor: 'var(--color-success)', color: 'white' }
                      : statusInfo.value === 'InProgress'
                      ? { backgroundColor: 'var(--color-primary)', color: 'white' }
                      : statusInfo.value === 'Completed'
                      ? { backgroundColor: 'var(--color-success)', color: 'white' }
                      : { backgroundColor: 'var(--color-surface-2)', color: 'var(--color-muted)', border: '1px solid var(--color-border)' }
                  }
                >
                  {statusInfo.label}
                </span>
                {project.status === 'ScheduledForDiscussion' && canMarkAsDefended && (
                  <button
                    onClick={onMarkAsDefended}
                    disabled={isMarkingAsDefended}
                    className="px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
                    style={{ 
                      backgroundColor: 'var(--color-primary)', 
                      color: 'white' 
                    }}
                    onMouseEnter={(e) => {
                      if (!isMarkingAsDefended) {
                        e.currentTarget.style.backgroundColor = 'var(--color-primary-dark)'
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isMarkingAsDefended) {
                        e.currentTarget.style.backgroundColor = 'var(--color-primary)'
                      }
                    }}
                  >
                    <CheckCircle className="w-4 h-4" />
                    {isMarkingAsDefended 
                      ? (t('discussions.approved.markingAsDefended') || 'جاري التأكيد...')
                      : (t('discussions.approved.confirmDefended') || 'تأكيد إتمام المناقشة')}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Project Timeline */}
      <div>
        <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--color-text)' }}>{t('supervisor.projectTimeline') || 'مسار المشروع'}</h3>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <CheckCircle className="w-5 h-5" style={{ color: 'var(--color-success)' }} />
            <div>
              <p className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>{t('supervisor.created') || 'تم الإنشاء'}</p>
              <p className="text-xs" style={{ color: 'var(--color-muted)' }}>{new Date(project.createdDate).toLocaleDateString('ar-SA')}</p>
            </div>
          </div>
          {project.submissionDate && (
            <div className="flex items-center gap-3">
              <CheckCircle className="w-5 h-5" style={{ color: 'var(--color-success)' }} />
              <div>
                <p className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>{t('supervisor.submitted') || 'تم التقديم'}</p>
                <p className="text-xs" style={{ color: 'var(--color-muted)' }}>{new Date(project.submissionDate).toLocaleDateString('ar-SA')}</p>
              </div>
            </div>
          )}
          {project.startedDate && (
            <div className="flex items-center gap-3">
              <CheckCircle className="w-5 h-5" style={{ color: 'var(--color-success)' }} />
              <div>
                <p className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>{t('supervisor.started') || 'تم البدء'}</p>
                <p className="text-xs" style={{ color: 'var(--color-muted)' }}>{new Date(project.startedDate).toLocaleDateString('ar-SA')}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Proposal Information */}
      {project.projectProposalId && (
        <div>
          <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--color-text)' }}>{t('supervisor.proposalInformation') || 'معلومات الاقتراح'}</h3>
          {isLoadingProposal ? (
            <div className="text-sm" style={{ color: 'var(--color-muted)' }}>{t('supervisor.loading') || 'جاري التحميل...'}</div>
          ) : proposal ? (
            <div className="space-y-4">
              <div>
                <p className="text-sm font-semibold mb-1" style={{ color: 'var(--color-muted)' }}>{t('supervisor.proposalTitle') || 'عنوان الاقتراح'}</p>
                <p className="text-sm" style={{ color: 'var(--color-text)' }}>{proposal.title}</p>
              </div>
              {proposal.description && (
                <div>
                  <p className="text-sm font-semibold mb-1" style={{ color: 'var(--color-muted)' }}>{t('supervisor.proposalDescription') || 'وصف الاقتراح'}</p>
                  <div>
                    <p className={`text-sm ${expandedDescriptions.proposal ? '' : 'line-clamp-2'}`} style={{ color: 'var(--color-text)' }}>
                      {proposal.description}
                    </p>
                    {proposal.description.length > 100 && (
                      <button
                        onClick={() => toggleDescription('proposal')}
                        className="text-xs mt-2 focus:outline-none transition-colors"
                        style={{ color: 'var(--color-primary)' }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.color = 'var(--color-primary-dark)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.color = 'var(--color-primary)'
                        }}
                      >
                        {expandedDescriptions.proposal ? (t('common.showLess') || 'عرض أقل') : (t('common.showMore') || 'عرض المزيد')}
                      </button>
                    )}
                  </div>
                </div>
              )}
              {proposalStatusInfo && (
                <div>
                  <p className="text-sm font-semibold mb-1" style={{ color: 'var(--color-muted)' }}>{t('supervisor.proposalStatus') || 'حالة الاقتراح'}</p>
                  <span 
                    className="px-2 py-1 rounded-full text-xs font-semibold"
                    style={
                      proposalStatusInfo.value === 'Approved' 
                        ? { backgroundColor: 'var(--color-success)', color: 'white' }
                        : proposalStatusInfo.value === 'Rejected'
                        ? { backgroundColor: 'var(--color-danger)', color: 'white' }
                        : { backgroundColor: 'var(--color-warning)', color: 'white' }
                    }
                  >
                    {proposalStatusInfo.label}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className="text-sm" style={{ color: 'var(--color-muted)' }}>{t('supervisor.noProposalInfo') || 'لا توجد معلومات عن الاقتراح'}</div>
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
  const isRTL = dir === 'rtl'
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center sm:justify-center" style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}>
      <div 
        className="card rounded-t-2xl sm:rounded-2xl shadow-2xl w-full sm:w-full sm:max-w-2xl max-h-[90vh] overflow-y-auto transform transition-all border"
        style={{ borderColor: 'var(--color-border)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-6 py-4 rounded-t-2xl sticky top-0 z-10" style={{ backgroundColor: 'var(--color-primary)' }}>
          <div className={`flex justify-between items-center ${isRTL ? 'flex-row-reverse' : ''}`}>
            <div className={`flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
              {isRTL ? (
                <>
                  <h3 className="text-xl font-bold text-white">{t('supervisor.dashboard.evaluation.title') || 'تقييم التسليم'}</h3>
                  <Star className="w-5 h-5 text-white" />
                </>
              ) : (
                <>
                  <Star className="w-5 h-5 text-white" />
                  <h3 className="text-xl font-bold text-white">{t('supervisor.dashboard.evaluation.title') || 'تقييم التسليم'}</h3>
                </>
              )}
            </div>
            <button
              onClick={onClose}
              className="text-white rounded-xl p-2 transition-all"
              style={{ backgroundColor: 'rgba(255, 255, 255, 0.2)' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.3)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.2)'
              }}
              aria-label={t('common.close') || 'إغلاق'}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Deliverable Info */}
          <div className="rounded-lg p-4" style={{ backgroundColor: 'var(--color-surface-2)' }}>
            <div className="flex items-start justify-between gap-4 mb-2">
              <div className="flex-1">
                <h4 className="text-base font-bold" style={{ color: 'var(--color-text)' }}>{deliverable.title}</h4>
                {deliverable.description && (
                  <p className="text-sm mt-1 line-clamp-2" style={{ color: 'var(--color-muted)' }}>{deliverable.description}</p>
                )}
              </div>
              <span className="px-2 py-1 rounded-full text-xs font-semibold flex-shrink-0" style={{ backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-primary-dark)' }}>
                {getTypeLabel(deliverable.type)}
              </span>
            </div>
            <div className={`flex items-center gap-4 text-xs mt-3 ${isRTL ? 'flex-row-reverse' : ''}`} style={{ color: 'var(--color-muted)' }}>
              <span>{t('supervisor.dashboard.evaluation.submitted') || 'تم الرفع'}: {new Date(deliverable.submittedDate).toLocaleDateString('ar-SA')}</span>
              <a
                href={deliverable.fileLink}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center gap-1 transition-colors ${isRTL ? 'flex-row-reverse' : ''}`}
                style={{ color: 'var(--color-primary)' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = 'var(--color-primary-dark)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = 'var(--color-primary)'
                }}
              >
                {isRTL ? (
                  <>
                    <span>{t('supervisor.dashboard.evaluation.viewFile') || 'عرض الملف'}</span>
                    <ExternalLink className="w-3 h-3" />
                  </>
                ) : (
                  <>
                    <ExternalLink className="w-3 h-3" />
                    <span>{t('supervisor.dashboard.evaluation.viewFile') || 'عرض الملف'}</span>
                  </>
                )}
              </a>
            </div>
          </div>

          {/* Score (only for accept) */}
          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              {t('supervisor.dashboard.evaluation.score') || 'الدرجة'} {action === 'accept' && <span style={{ color: 'var(--color-danger)' }}>*</span>}
            </label>
            <div className={`flex items-center gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <input
                type="range"
                min="0"
                max="10"
                step="0.5"
                value={score}
                onChange={(e) => onScoreChange(parseFloat(e.target.value))}
                className="flex-1"
                disabled={action !== 'accept'}
                style={{ accentColor: 'var(--color-primary)' }}
              />
              <span className="text-2xl font-bold w-20 text-center" style={{ color: 'var(--color-primary)' }}>{score}/10</span>
            </div>
            {action !== 'accept' && (
              <p className="text-xs mt-1" style={{ color: 'var(--color-muted)' }}>{t('supervisor.dashboard.evaluation.scoreOnlyForAccept') || 'الدرجة مطلوبة فقط عند الاعتماد'}</p>
            )}
          </div>

          {/* Comments */}
          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              {t('supervisor.dashboard.evaluation.comments') || 'التعليقات'} <span style={{ color: 'var(--color-danger)' }}>*</span>
            </label>
            <textarea
              value={comments}
              onChange={(e) => onCommentsChange(e.target.value)}
              placeholder={t('supervisor.dashboard.evaluation.commentsPlaceholder') || 'أدخل تعليقاتك على التسليم...'}
              rows={4}
              className="input-field resize-none w-full px-4 py-2"
              style={{
                borderColor: 'var(--color-border)',
                backgroundColor: 'var(--color-surface)',
                color: 'var(--color-text)'
              }}
              dir={dir}
              required
            />
          </div>

          {/* Action Buttons */}
          <div>
            <label className="block text-sm font-semibold mb-3" style={{ color: 'var(--color-text)' }}>
              {t('supervisor.dashboard.evaluation.action') || 'الإجراء'} <span style={{ color: 'var(--color-danger)' }}>*</span>
            </label>
            <div className={`grid grid-cols-1 sm:grid-cols-3 gap-3 ${isRTL ? 'sm:grid-cols-3' : ''}`}>
              <button
                onClick={() => onActionChange('accept')}
                className="p-4 rounded-lg border-2 transition-all flex flex-col items-center gap-2"
                style={{
                  borderColor: action === 'accept' ? 'var(--color-success)' : 'var(--color-border)',
                  backgroundColor: action === 'accept' ? 'var(--color-success)' : 'transparent',
                  color: action === 'accept' ? 'white' : 'var(--color-muted)',
                  opacity: action === 'accept' ? 0.1 : 1
                }}
                onMouseEnter={(e) => {
                  if (action !== 'accept') {
                    e.currentTarget.style.borderColor = 'var(--color-success)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (action !== 'accept') {
                    e.currentTarget.style.borderColor = 'var(--color-border)'
                  }
                }}
              >
                <CheckCircle2 className="w-6 h-6" />
                <span className="text-sm font-medium">{t('supervisor.dashboard.evaluation.accept') || 'اعتماد'}</span>
              </button>
              <button
                onClick={() => onActionChange('requestChanges')}
                className="p-4 rounded-lg border-2 transition-all flex flex-col items-center gap-2"
                style={{
                  borderColor: action === 'requestChanges' ? 'var(--color-warning)' : 'var(--color-border)',
                  backgroundColor: action === 'requestChanges' ? 'var(--color-warning)' : 'transparent',
                  color: action === 'requestChanges' ? 'white' : 'var(--color-muted)',
                  opacity: action === 'requestChanges' ? 0.1 : 1
                }}
                onMouseEnter={(e) => {
                  if (action !== 'requestChanges') {
                    e.currentTarget.style.borderColor = 'var(--color-warning)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (action !== 'requestChanges') {
                    e.currentTarget.style.borderColor = 'var(--color-border)'
                  }
                }}
              >
                <RefreshCw className="w-6 h-6" />
                <span className="text-sm font-medium">{t('supervisor.dashboard.evaluation.requestChanges') || 'طلب تعديل'}</span>
              </button>
              <button
                onClick={() => onActionChange('reject')}
                className="p-4 rounded-lg border-2 transition-all flex flex-col items-center gap-2"
                style={{
                  borderColor: action === 'reject' ? 'var(--color-danger)' : 'var(--color-border)',
                  backgroundColor: action === 'reject' ? 'var(--color-danger)' : 'transparent',
                  color: action === 'reject' ? 'white' : 'var(--color-muted)',
                  opacity: action === 'reject' ? 0.1 : 1
                }}
                onMouseEnter={(e) => {
                  if (action !== 'reject') {
                    e.currentTarget.style.borderColor = 'var(--color-danger)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (action !== 'reject') {
                    e.currentTarget.style.borderColor = 'var(--color-border)'
                  }
                }}
              >
                <XCircle className="w-6 h-6" />
                <span className="text-sm font-medium">{t('supervisor.dashboard.evaluation.reject') || 'رفض'}</span>
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <div className={`flex justify-end gap-2 pt-4 border-t ${isRTL ? 'flex-row-reverse' : ''}`} style={{ borderColor: 'var(--color-border)' }}>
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
              className={`btn-primary px-6 flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}
            >
              {isRTL ? (
                <>
                  {isLoading 
                    ? (t('supervisor.dashboard.evaluation.submitting') || 'جاري الإرسال...')
                    : (t('supervisor.dashboard.evaluation.submit') || 'تقديم التقييم')}
                  <Star className="w-4 h-4" />
                </>
              ) : (
                <>
                  <Star className="w-4 h-4" />
                  {isLoading 
                    ? (t('supervisor.dashboard.evaluation.submitting') || 'جاري الإرسال...')
                    : (t('supervisor.dashboard.evaluation.submit') || 'تقديم التقييم')}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
