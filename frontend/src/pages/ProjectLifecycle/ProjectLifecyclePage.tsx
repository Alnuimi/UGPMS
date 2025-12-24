import React, { useState, useEffect } from 'react'
import ProjectTimeline, { TimelineStep } from '../../components/ProjectTimeline'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { projectProposalsService } from '../../services/projectProposalsService'
import { teamsService } from '../../services/teamsService'
import { graduationProjectsService } from '../../services/graduationProjectsService'
import { deliverablesService } from '../../services/deliverablesService'
import { studentsService } from '../../services/studentsService'
import { universityStaffService } from '../../services/universityStaffService'
import { ProjectProposalDto, PROPOSAL_STATUSES } from '../../types/projectProposal'
import { TeamDto } from '../../types/team'
import { GraduationProjectDto, PROJECT_STATUSES } from '../../types/graduationProject'
import { DeliverableDto } from '../../types/deliverable'
import { 
  FileText, 
  Users, 
  GraduationCap, 
  Package, 
  CheckCircle, 
  Plus,
  Lightbulb,
  FileCheck,
  Award,
  UserCheck,
  Send,
  Clock,
  XCircle
} from 'lucide-react'
import ProposalModal from './ProposalModal'
import TeamModal from './TeamModal'
import ProjectModal from './ProjectModal'
import DeliverableModal from './DeliverableModal'
import ProposeSupervisorModal from './ProposeSupervisorModal'
import DepartmentHeadApprovalModal from './DepartmentHeadApprovalModal'
import SupervisorApprovalModal from './SupervisorApprovalModal'
import ScheduleDiscussionModal from './ScheduleDiscussionModal'

type Step = 'proposal' | 'team' | 'selectProposal' | 'submitProposal' | 'proposeSupervisor' | 'departmentHeadApproval' | 'supervisorApproval' | 'startProject' | 'deliverables' | 'evaluation' | 'scheduleDiscussion' | 'completion'

interface StepInfo {
  id: Step
  title: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  color: string
}

const STEPS: StepInfo[] = [
  {
    id: 'proposal',
    title: 'الاقتراح',
    description: 'إنشاء اقتراح مشروع (عام أو خاص بالفريق)',
    icon: Lightbulb,
    color: 'purple'
  },
  {
    id: 'team',
    title: 'تشكيل الفريق',
    description: 'إنشاء فريق أو الانضمام لفريق موجود',
    icon: Users,
    color: 'indigo'
  },
  {
    id: 'selectProposal',
    title: 'اختيار المشروع',
    description: 'تصفح واختيار مشروع مقترح',
    icon: FileText,
    color: 'blue'
  },
  {
    id: 'proposeSupervisor',
    title: 'اقتراح المشرف',
    description: 'اقتراح مشرف للفريق (اختياري)',
    icon: UserCheck,
    color: 'orange'
  },
  {
    id: 'submitProposal',
    title: 'تقديم الفكرة',
    description: 'تقديم الفكرة لرئيس القسم',
    icon: Send,
    color: 'yellow'
  },
  {
    id: 'departmentHeadApproval',
    title: 'موافقة رئيس القسم',
    description: 'مراجعة وموافقة رئيس القسم',
    icon: CheckCircle,
    color: 'green'
  },
  {
    id: 'supervisorApproval',
    title: 'موافقة المشرف',
    description: 'موافقة المشرف على الإشراف',
    icon: UserCheck,
    color: 'teal'
  },
  {
    id: 'startProject',
    title: 'بدء المشروع',
    description: 'بدء العمل على المشروع',
    icon: GraduationCap,
    color: 'indigo'
  },
  {
    id: 'deliverables',
    title: 'تقديم التسليمات',
    description: 'تقديم وتسليم Deliverables',
    icon: Package,
    color: 'green'
  },
  {
    id: 'evaluation',
    title: 'التقييم',
    description: 'تقييم التسليمات من قبل المشرفين',
    icon: FileCheck,
    color: 'yellow'
  },
  {
    id: 'scheduleDiscussion',
    title: 'تحديد موعد المناقشة',
    description: 'تحديد موعد مناقشة المشروع',
    icon: Clock,
    color: 'purple'
  },
  {
    id: 'completion',
    title: 'الإكمال',
    description: 'إكمال المشروع بعد المناقشة',
    icon: Award,
    color: 'emerald'
  }
]

export default function ProjectLifecyclePage() {
  const [activeStep, setActiveStep] = useState<Step>('proposal')
  const [selectedProposal, setSelectedProposal] = useState<ProjectProposalDto | null>(null)
  const [supervisorProposalSkipped, setSupervisorProposalSkipped] = useState(false)
  const [selectedTeam, setSelectedTeam] = useState<TeamDto | null>(null)
  const [selectedProject, setSelectedProject] = useState<GraduationProjectDto | null>(null)
  const [selectedDeliverable, setSelectedDeliverable] = useState<DeliverableDto | null>(null)
  
  const [isProposalModalOpen, setIsProposalModalOpen] = useState(false)
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false)
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false)
  const [isDeliverableModalOpen, setIsDeliverableModalOpen] = useState(false)
  const [isProposeSupervisorModalOpen, setIsProposeSupervisorModalOpen] = useState(false)
  const [isDepartmentHeadApprovalModalOpen, setIsDepartmentHeadApprovalModalOpen] = useState(false)
  const [isSupervisorApprovalModalOpen, setIsSupervisorApprovalModalOpen] = useState(false)
  const [isScheduleDiscussionModalOpen, setIsScheduleDiscussionModalOpen] = useState(false)

  const queryClient = useQueryClient()

  // Fetch data
  const { data: proposals } = useQuery('proposals', projectProposalsService.getAll)
  const { data: students } = useQuery('students', studentsService.getAll)
  const { data: staff } = useQuery('universityStaff', universityStaffService.getAll)
  const { data: projects } = useQuery('graduationProjects', graduationProjectsService.getAll)
  
  // Get teams (automatically from current user's JWT token)
  const { data: myTeams } = useQuery('myTeams', teamsService.getMyTeams)

  // Auto-select first team if available and no team is selected
  React.useEffect(() => {
    if (myTeams && myTeams.length > 0 && !selectedTeam) {
      setSelectedTeam(myTeams[0])
    }
  }, [myTeams, selectedTeam])

  // Get deliverables for selected project
  const { data: deliverables } = useQuery(
    ['deliverables', selectedProject?.id],
    () => deliverablesService.getByProject(selectedProject!.id),
    { enabled: !!selectedProject?.id }
  )

  // Mutations
  const selectProposalMutation = useMutation(
    ({ proposalId, teamId }: { proposalId: string; teamId: string }) =>
      projectProposalsService.select(proposalId, { proposalId, teamId }),
    {
      onSuccess: async () => {
        queryClient.invalidateQueries('proposals')
        queryClient.invalidateQueries('graduationProjects')
        toast.success('تم اختيار الاقتراح وإنشاء المشروع بنجاح')
        
        // Reload projects to get the newly created project
        const updatedProjects = await queryClient.fetchQuery('graduationProjects', graduationProjectsService.getAll)
        if (updatedProjects && updatedProjects.length > 0 && selectedProposal) {
          // Find project by matching the proposal title (since project is created from proposal)
          const teamProject = updatedProjects.find(p => 
            p.title === selectedProposal.title && 
            p.description === selectedProposal.description
          )
          if (teamProject) {
            setSelectedProject(teamProject)
          }
        }
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.message || 'حدث خطأ أثناء اختيار الاقتراح')
      },
    }
  )

  const submitProposalMutation = useMutation(
    (proposalId: string) => projectProposalsService.submitToDepartmentHead(proposalId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('proposals')
        toast.success('تم تقديم الفكرة لرئيس القسم بنجاح')
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.message || 'حدث خطأ أثناء تقديم الفكرة')
      },
    }
  )

  const proposeSupervisorMutation = useMutation(
    ({ projectId, supervisorStaffId }: { projectId: string; supervisorStaffId: string }) =>
      graduationProjectsService.proposeSupervisor(projectId, { projectId, supervisorStaffId }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('graduationProjects')
        toast.success('تم اقتراح المشرف بنجاح')
        setIsProposeSupervisorModalOpen(false)
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.message || 'حدث خطأ أثناء اقتراح المشرف')
      },
    }
  )

  const handleStepClick = (step: Step) => {
    // التحقق من اكتمال المرحلة قبل الانتقال
    const currentStepIndex = STEPS.findIndex(s => s.id === activeStep)
    const targetStepIndex = STEPS.findIndex(s => s.id === step)
    const currentStatus = getStepStatus(activeStep)
    const targetStatus = getStepStatus(step)
    
    // السماح بالانتقال إذا:
    // 1. المرحلة المستهدفة هي المرحلة الحالية
    // 2. أو المرحلة المستهدفة مكتملة (يمكن التنقل بين المراحل المكتملة)
    // 3. أو المرحلة المستهدفة هي المرحلة التالية مباشرة والمرحلة الحالية مكتملة
    const isCurrentStep = step === activeStep
    const isTargetCompleted = targetStatus === 'completed'
    const isCurrentCompleted = currentStatus === 'completed'
    const isNextStep = targetStepIndex === currentStepIndex + 1
    
    if (isCurrentStep) {
      // السماح بالبقاء في نفس المرحلة
      setActiveStep(step)
    } else if (isTargetCompleted) {
      // السماح بالانتقال إلى أي مرحلة مكتملة
      setActiveStep(step)
    } else if (isNextStep && isCurrentCompleted) {
      // السماح بالانتقال للمرحلة التالية إذا كانت المرحلة الحالية مكتملة
      setActiveStep(step)
    } else {
      // منع الانتقال للمراحل غير المكتملة
      toast.error('يجب إكمال المرحلة الحالية أولاً قبل الانتقال إلى هذه المرحلة')
    }
  }

  const getStepStatus = (step: Step): 'completed' | 'active' | 'pending' => {
    if (step === 'proposal') {
      return proposals && proposals.length > 0 ? 'completed' : 'active'
    }
    if (step === 'team') {
      return myTeams && myTeams.length > 0 ? 'completed' : 'pending'
    }
    if (step === 'selectProposal') {
      return selectedProposal ? 'completed' : 'pending'
    }
    if (step === 'proposeSupervisor') {
      // المرحلة اختيارية - تعتبر مكتملة إذا كان هناك مشرف أو تم تخطيها
      return selectedProject?.supervisors && selectedProject.supervisors.length > 0 ? 'completed' : 
             supervisorProposalSkipped ? 'completed' : 'pending'
    }
    if (step === 'submitProposal') {
      return selectedProposal?.status === 'Submitted' || selectedProposal?.status === 'UnderReview' ? 'completed' : 'pending'
    }
    if (step === 'departmentHeadApproval') {
      return selectedProposal?.status === 'DepartmentHeadApproved' || selectedProposal?.status === 'Approved' ? 'completed' : 'pending'
    }
    if (step === 'supervisorApproval') {
      // Supervisor approval is completed when proposal is finally Approved (after supervisor approves)
      return selectedProposal?.status === 'Approved' ? 'completed' : 'pending'
    }
    if (step === 'startProject') {
      return selectedProject?.status === 'InProgress' ? 'completed' : 'pending'
    }
    if (step === 'deliverables') {
      return deliverables && deliverables.length > 0 ? 'completed' : 'pending'
    }
    if (step === 'evaluation') {
      return deliverables?.some(d => d.evaluations && d.evaluations.length > 0) ? 'completed' : 'pending'
    }
    if (step === 'completion') {
      return selectedProject?.status === 'Completed' ? 'completed' : 'pending'
    }
    return 'pending'
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">دورة حياة مشروع التخرج</h2>
          <p className="text-gray-600">إدارة مشروع التخرج من البداية حتى الإكمال</p>
        </div>
      </div>

      {/* Progress Steps - Compact Horizontal View */}
      <div className="card overflow-x-auto">
        <div className="flex items-center justify-between min-w-max pb-4">
          {STEPS.map((step, index) => {
            const Icon = step.icon
            const status = getStepStatus(step.id)
            const isActive = activeStep === step.id
            
            return (
              <div key={step.id} className="flex items-center flex-shrink-0">
                <div className="flex flex-col items-center" style={{ minWidth: '120px' }}>
                  <button
                    onClick={() => handleStepClick(step.id)}
                    className={`relative flex items-center justify-center w-12 h-12 rounded-full transition-all duration-300 ${
                      status === 'completed'
                        ? 'bg-emerald-500 text-white shadow-lg hover:shadow-xl scale-110'
                        : status === 'active'
                        ? 'bg-indigo-500 text-white shadow-lg hover:shadow-xl scale-110'
                        : 'bg-gray-200 text-gray-500 hover:bg-gray-300'
                    } ${isActive ? 'ring-4 ring-indigo-200' : ''}`}
                  >
                    <Icon className="w-6 h-6" />
                    {status === 'completed' && (
                      <CheckCircle className="absolute -top-1 -right-1 w-5 h-5 text-emerald-600 bg-white rounded-full" />
                    )}
                  </button>
                  <div className="mt-2 text-center">
                    <p className={`text-xs font-semibold ${
                      isActive ? 'text-indigo-600' : 'text-gray-600'
                    }`}>
                      {step.title}
                    </p>
                  </div>
                </div>
                {index < STEPS.length - 1 && (
                  <div className={`w-8 h-1 mx-2 rounded-full transition-all ${
                    status === 'completed' ? 'bg-emerald-500' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Step Content */}
      <div className="card">
        {activeStep === 'proposal' && (
          <ProposalSection
            proposals={proposals || []}
            onSelectProposal={setSelectedProposal}
            onCreateProposal={() => setIsProposalModalOpen(true)}
            onNextStep={() => setActiveStep('team')}
          />
        )}

        {activeStep === 'team' && (
          <TeamSection
            teams={myTeams || []}
            selectedTeam={selectedTeam}
            onSelectTeam={setSelectedTeam}
            onCreateTeam={() => setIsTeamModalOpen(true)}
            onNextStep={() => setActiveStep('selectProposal')}
          />
        )}

        {activeStep === 'selectProposal' && (
          <SelectProposalSection
            proposals={proposals?.filter(p => p.status === 'Active') || []}
            selectedProposal={selectedProposal}
            selectedTeam={selectedTeam}
            onSelectProposal={setSelectedProposal}
            onSelectProposalForTeam={(proposal, team) => {
              selectProposalMutation.mutate({ proposalId: proposal.id, teamId: team.id })
              setSelectedProposal(proposal)
            }}
          />
        )}

        {activeStep === 'submitProposal' && (
          <SubmitProposalSection
            proposal={selectedProposal}
            onSubmit={() => {
              if (selectedProposal) {
                submitProposalMutation.mutate(selectedProposal.id)
              }
            }}
            isLoading={submitProposalMutation.isLoading}
          />
        )}

        {activeStep === 'proposeSupervisor' && (
          <ProposeSupervisorSection
            project={selectedProject}
            staff={staff || []}
            onProposeSupervisor={() => setIsProposeSupervisorModalOpen(true)}
            onSkip={() => {
              setSupervisorProposalSkipped(true)
              setActiveStep('submitProposal')
              toast.success('تم تخطي اقتراح المشرف. سيتم ترك اختيار المشرف لرئيس القسم.')
            }}
          />
        )}

        {activeStep === 'departmentHeadApproval' && (
          <DepartmentHeadApprovalSection
            proposal={selectedProposal}
            onApprove={() => setIsDepartmentHeadApprovalModalOpen(true)}
          />
        )}

        {activeStep === 'supervisorApproval' && (
          <SupervisorApprovalSection
            project={selectedProject}
            proposal={selectedProposal}
            onApprove={() => setIsSupervisorApprovalModalOpen(true)}
          />
        )}

        {activeStep === 'startProject' && (
          <StartProjectSection
            project={selectedProject}
            onStart={async () => {
              if (!selectedProject) return
              try {
                await graduationProjectsService.start(selectedProject.id, { projectId: selectedProject.id })
                queryClient.invalidateQueries('graduationProjects')
                queryClient.invalidateQueries('proposals')
                toast.success('تم بدء المشروع بنجاح')
              } catch (error: any) {
                toast.error(error?.response?.data?.message || 'حدث خطأ أثناء بدء المشروع')
              }
            }}
          />
        )}

        {activeStep === 'deliverables' && (
          <DeliverablesSection
            deliverables={deliverables || []}
            project={selectedProject}
            onCreateDeliverable={() => setIsDeliverableModalOpen(true)}
            onSelectDeliverable={setSelectedDeliverable}
          />
        )}

        {activeStep === 'evaluation' && (
          <EvaluationSection
            deliverables={deliverables || []}
            selectedDeliverable={selectedDeliverable}
          />
        )}

        {activeStep === 'scheduleDiscussion' && (
          <ScheduleDiscussionSection
            project={selectedProject}
            onSchedule={() => setIsScheduleDiscussionModalOpen(true)}
          />
        )}

        {activeStep === 'completion' && (
          <CompletionSection
            project={selectedProject}
          />
        )}
      </div>

      {/* Modals */}
      {isProposalModalOpen && (
        <ProposalModal
          onClose={() => setIsProposalModalOpen(false)}
        />
      )}

      {isTeamModalOpen && (
        <TeamModal
          onClose={() => setIsTeamModalOpen(false)}
        />
      )}

      {isProjectModalOpen && (
        <ProjectModal
          proposal={selectedProposal}
          team={selectedTeam}
          onClose={() => setIsProjectModalOpen(false)}
        />
      )}

      {isDeliverableModalOpen && selectedProject && (
        <DeliverableModal
          projectId={selectedProject.id}
          onClose={() => setIsDeliverableModalOpen(false)}
        />
      )}

      {isProposeSupervisorModalOpen && selectedProject && (
        <ProposeSupervisorModal
          project={selectedProject}
          staff={staff || []}
          onClose={() => setIsProposeSupervisorModalOpen(false)}
        />
      )}

      {isDepartmentHeadApprovalModalOpen && selectedProposal && (
        <DepartmentHeadApprovalModal
          proposal={selectedProposal}
          onClose={() => setIsDepartmentHeadApprovalModalOpen(false)}
        />
      )}

      {isSupervisorApprovalModalOpen && selectedProject && (
        <SupervisorApprovalModal
          project={selectedProject}
          onClose={() => setIsSupervisorApprovalModalOpen(false)}
        />
      )}

      {isScheduleDiscussionModalOpen && selectedProject && (
        <ScheduleDiscussionModal
          project={selectedProject}
          staff={staff || []}
          onClose={() => setIsScheduleDiscussionModalOpen(false)}
        />
      )}
    </div>
  )
}

// Proposal Section Component
function ProposalSection({
  proposals,
  onSelectProposal,
  onCreateProposal,
  onNextStep
}: {
  proposals: ProjectProposalDto[]
  onSelectProposal: (proposal: ProjectProposalDto) => void
  onCreateProposal: () => void
  onNextStep: () => void
}) {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState<'all' | 'General' | 'TeamSpecific'>('all')
  const [filterStatus, setFilterStatus] = useState<'all' | string>('all')

  const filteredProposals = proposals.filter(proposal => {
    const matchesSearch = proposal.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         proposal.description?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = filterType === 'all' || proposal.proposalType === filterType
    const matchesStatus = filterStatus === 'all' || proposal.status === filterStatus
    
    return matchesSearch && matchesType && matchesStatus
  })

  const uniqueStatuses = Array.from(new Set(proposals.map(p => p.status)))

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold text-gray-900">المرحلة 1: اقتراح المشروع</h3>
          <p className="text-gray-600 mt-1">ابدأ بإنشاء اقتراح مشروع جديد</p>
        </div>
        <button
          onClick={onCreateProposal}
          className="btn-primary flex items-center space-x-2 space-x-reverse"
        >
          <Plus className="w-5 h-5" />
          <span>إنشاء اقتراح جديد</span>
        </button>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-xl shadow-lg p-4 space-y-4">
        {/* Search */}
        <div>
          <input
            type="text"
            placeholder="ابحث في الاقتراحات..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field w-full"
          />
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Type Filter */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">نوع الاقتراح</label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="input-field"
            >
              <option value="all">الكل</option>
              <option value="General">عام</option>
              <option value="TeamSpecific">خاص بالفريق</option>
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">الحالة</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="input-field"
            >
              <option value="all">الكل</option>
              {uniqueStatuses.map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Results Count */}
        <div className="text-sm text-gray-600">
          عرض {filteredProposals.length} من {proposals.length} اقتراح
        </div>
      </div>

      {proposals.length === 0 ? (
        <div className="text-center py-12 bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl border-2 border-dashed border-purple-200">
          <FileText className="w-16 h-16 mx-auto text-purple-400 mb-4" />
          <h4 className="text-xl font-semibold text-gray-700 mb-2">لا يوجد اقتراحات</h4>
          <p className="text-gray-500 mb-6">ابدأ بإنشاء اقتراح مشروع جديد</p>
          <button onClick={onCreateProposal} className="btn-primary">
            إنشاء اقتراح جديد
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {proposals.map((proposal) => {
              const statusInfo = PROPOSAL_STATUSES.find(s => s.value === proposal.status)
              return (
                <div
                  key={proposal.id}
                  onClick={() => onSelectProposal(proposal)}
                  className="card hover:shadow-lg transition-all cursor-pointer border-2 hover:border-purple-300"
                >
                  <div className="flex justify-between items-start mb-3">
                    <h4 className="text-lg font-bold text-gray-900">{proposal.title}</h4>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      proposal.proposalType === 'General'
                        ? 'bg-purple-100 text-purple-700'
                        : 'bg-indigo-100 text-indigo-700'
                    }`}>
                      {proposal.proposalType === 'General' ? 'عام' : 'خاص بالفريق'}
                    </span>
                  </div>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-3">{proposal.description}</p>
                  <div className="flex items-center justify-between">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      statusInfo?.color === 'green' ? 'bg-green-100 text-green-700' :
                      statusInfo?.color === 'blue' ? 'bg-blue-100 text-blue-700' :
                      statusInfo?.color === 'yellow' ? 'bg-yellow-100 text-yellow-700' :
                      statusInfo?.color === 'red' ? 'bg-red-100 text-red-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {statusInfo?.label || proposal.status}
                    </span>
                    <span className="text-xs text-gray-500">
                      {proposal.proposedByStaffName || proposal.proposedByName || 'غير محدد'}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
          
          {/* زر الانتقال للمرحلة التالية */}
          <div className="flex justify-end pt-6 border-t border-gray-200">
            <button
              onClick={onNextStep}
              className="btn-primary flex items-center space-x-2 space-x-reverse"
            >
              <Users className="w-5 h-5" />
              <span>الانتقال إلى المرحلة التالية: تشكيل الفريق</span>
            </button>
          </div>
        </>
      )}
    </div>
  )
}

// Team Section Component
function TeamSection({
  teams,
  selectedTeam,
  onSelectTeam,
  onCreateTeam,
  onNextStep
}: {
  teams: TeamDto[]
  selectedTeam: TeamDto | null
  onSelectTeam: (team: TeamDto) => void
  onCreateTeam: () => void
  onNextStep: () => void
}) {
  const [joinLink, setJoinLink] = useState('')
  const [showJoinInput, setShowJoinInput] = useState(false)
  const queryClient = useQueryClient()

  const handleJoinByLink = async () => {
    if (!joinLink.trim()) {
      toast.error('يرجى إدخال رابط الانضمام')
      return
    }

    try {
      const team = await teamsService.getByJoinLink(joinLink.trim())
      if (team) {
        toast.success('تم العثور على الفريق بنجاح')
        queryClient.invalidateQueries('myTeams')
        setShowJoinInput(false)
        setJoinLink('')
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'فريق غير موجود أو الرابط غير صحيح')
    }
  }

  const currentTeam = teams.length > 0 ? teams[0] : null
  const isTeamComplete = currentTeam?.currentMemberCount === currentTeam?.maxMembers
  const hasPendingRequests = currentTeam?.joinRequests?.some(r => r.status === 'Pending') || false

  // إذا كان الطالب في فريق
  if (currentTeam) {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">المرحلة 2: تشكيل الفريق</h3>
            <p className="text-gray-600 text-sm sm:text-base">فريقك الحالي</p>
          </div>
        </div>

        {/* Team Card */}
        <div className="bg-white rounded-2xl shadow-lg border-2 border-indigo-100 overflow-hidden">
          {/* Team Header */}
          <div className="bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="bg-white/20 backdrop-blur-sm rounded-full p-3">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h4 className="text-xl font-bold text-white">
                    {currentTeam.leaderName ? `فريق ${currentTeam.leaderName}` : 'فريق بدون قائد'}
                  </h4>
                  {currentTeam.projectTitle && (
                    <p className="text-indigo-100 text-sm mt-1">{currentTeam.projectTitle}</p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
                  isTeamComplete 
                    ? 'bg-emerald-500 text-white' 
                    : 'bg-white/20 backdrop-blur-sm text-white'
                }`}>
                  {currentTeam.currentMemberCount}/{currentTeam.maxMembers} عضو
                </span>
              </div>
            </div>
          </div>

          {/* Team Content */}
          <div className="p-6 space-y-6">
            {/* Members List */}
            <div>
              <h5 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <Users className="w-4 h-4" />
                أعضاء الفريق
              </h5>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentTeam.members.map((member) => (
                  <div
                    key={member.id}
                    className={`flex items-center gap-3 p-3 rounded-lg border ${
                      member.role === 'Leader'
                        ? 'bg-indigo-50 border-indigo-200'
                        : 'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                      member.role === 'Leader'
                        ? 'bg-indigo-500 text-white'
                        : 'bg-gray-300 text-gray-700'
                    }`}>
                      {member.studentName?.[0] || '?'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {member.studentName || 'غير محدد'}
                      </p>
                      <p className="text-xs text-gray-500">
                        {member.studentNumber || 'N/A'}
                        {member.role === 'Leader' && (
                          <span className="mr-2 px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded-full text-xs font-semibold">
                            قائد
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Join Link */}
            <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                رابط الانضمام
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={currentTeam.joinLink}
                  readOnly
                  className="flex-1 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(currentTeam.joinLink)
                    toast.success('تم نسخ الرابط')
                  }}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium whitespace-nowrap"
                >
                  نسخ الرابط
                </button>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                شارك هذا الرابط مع الطلاب الآخرين للانضمام إلى فريقك
              </p>
            </div>

            {/* Pending Requests Warning */}
            {hasPendingRequests && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-yellow-600 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-yellow-800">
                      يوجد طلبات انضمام قيد الانتظار
                    </p>
                    <p className="text-xs text-yellow-700 mt-1">
                      يجب الموافقة أو رفض جميع طلبات الانضمام قبل المتابعة
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Next Step Button */}
            {isTeamComplete && !hasPendingRequests && (
              <div className="pt-4 border-t border-gray-200">
                <button
                  onClick={onNextStep}
                  className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-lg hover:from-emerald-600 hover:to-teal-700 transition-all shadow-lg hover:shadow-xl font-semibold flex items-center justify-center gap-2"
                >
                  <CheckCircle className="w-5 h-5" />
                  الفريق مكتمل - الانتقال للمرحلة التالية
                </button>
              </div>
            )}

            {/* Incomplete Team Message */}
            {!isTeamComplete && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <Users className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-blue-800">
                      الفريق غير مكتمل
                    </p>
                    <p className="text-xs text-blue-700 mt-1">
                      يحتاج الفريق إلى {currentTeam.maxMembers - currentTeam.currentMemberCount} عضو/أعضاء إضافيين
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  // إذا لم يكن الطالب في فريق - عرض خيارين
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center sm:text-right">
        <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">المرحلة 2: تشكيل الفريق</h3>
        <p className="text-gray-600 text-sm sm:text-base">أنشئ فريق جديد أو انضم إلى فريق موجود</p>
      </div>

      {/* Options Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Create Team Option */}
        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl border-2 border-indigo-200 p-8 hover:shadow-xl transition-all">
          <div className="text-center">
            <div className="bg-indigo-500 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <Plus className="w-8 h-8 text-white" />
            </div>
            <h4 className="text-xl font-bold text-gray-900 mb-2">إنشاء فريق جديد</h4>
            <p className="text-gray-600 text-sm mb-6">
              ابدأ بإنشاء فريق جديد وادعُ زملاءك للانضمام إليه
            </p>
            <button
              onClick={onCreateTeam}
              className="w-full px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-semibold shadow-lg hover:shadow-xl"
            >
              إنشاء فريق جديد
            </button>
          </div>
        </div>

        {/* Join Team Option */}
        <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl border-2 border-emerald-200 p-8 hover:shadow-xl transition-all">
          <div className="text-center">
            <div className="bg-emerald-500 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <Users className="w-8 h-8 text-white" />
            </div>
            <h4 className="text-xl font-bold text-gray-900 mb-2">الانضمام إلى فريق</h4>
            <p className="text-gray-600 text-sm mb-6">
              انضم إلى فريق موجود باستخدام رابط الانضمام
            </p>
            {!showJoinInput ? (
              <button
                onClick={() => setShowJoinInput(true)}
                className="w-full px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-semibold shadow-lg hover:shadow-xl"
              >
                الانضمام برابط
              </button>
            ) : (
              <div className="space-y-3">
                <input
                  type="text"
                  value={joinLink}
                  onChange={(e) => setJoinLink(e.target.value)}
                  placeholder="أدخل رابط الانضمام"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  onKeyPress={(e) => e.key === 'Enter' && handleJoinByLink()}
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleJoinByLink}
                    className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-semibold"
                  >
                    انضم
                  </button>
                  <button
                    onClick={() => {
                      setShowJoinInput(false)
                      setJoinLink('')
                    }}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-semibold"
                  >
                    إلغاء
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// Select Proposal Section
function SelectProposalSection({
  proposals,
  selectedProposal,
  selectedTeam,
  onSelectProposal,
  onSelectProposalForTeam
}: {
  proposals: ProjectProposalDto[]
  selectedProposal: ProjectProposalDto | null
  selectedTeam: TeamDto | null
  onSelectProposal: (proposal: ProjectProposalDto) => void
  onSelectProposalForTeam: (proposal: ProjectProposalDto, team: TeamDto) => void
}) {
  if (!selectedTeam) {
    return (
      <div className="text-center py-12">
        <Users className="w-16 h-16 mx-auto text-gray-400 mb-4" />
        <h4 className="text-xl font-semibold text-gray-700 mb-2">يرجى اختيار فريق أولاً</h4>
        <p className="text-gray-500">اختر فريق من المرحلة السابقة لاختيار مشروع</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-bold text-gray-900">المرحلة 3: اختيار المشروع المقترح</h3>
        <p className="text-gray-600 mt-1">الفريق: {selectedTeam.leaderName || 'غير محدد'}</p>
      </div>

      {proposals.length === 0 ? (
        <div className="text-center py-12 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl border-2 border-dashed border-blue-200">
          <FileText className="w-16 h-16 mx-auto text-blue-400 mb-4" />
          <h4 className="text-xl font-semibold text-gray-700 mb-2">لا يوجد مشاريع مقترحة متاحة</h4>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {proposals.map((proposal) => (
            <div
              key={proposal.id}
              onClick={() => {
                onSelectProposal(proposal)
                onSelectProposalForTeam(proposal, selectedTeam)
              }}
              className={`card hover:shadow-lg transition-all cursor-pointer border-2 ${
                selectedProposal?.id === proposal.id
                  ? 'border-blue-500 bg-blue-50'
                  : 'hover:border-blue-300'
              }`}
            >
              <div className="flex justify-between items-start mb-3">
                <h4 className="text-lg font-bold text-gray-900">{proposal.title}</h4>
                <span className="px-2 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                  متاح
                </span>
              </div>
              <p className="text-gray-600 text-sm mb-4 line-clamp-3">{proposal.description}</p>
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>{proposal.proposedByStaffName || proposal.proposedByName || 'غير محدد'}</span>
                <span>{new Date(proposal.createdDate).toLocaleDateString('ar-SA')}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// Submit Proposal Section
function SubmitProposalSection({
  proposal,
  onSubmit,
  isLoading
}: {
  proposal: ProjectProposalDto | null
  onSubmit: () => void
  isLoading: boolean
}) {
  if (!proposal) {
    return (
      <div className="text-center py-12">
        <FileText className="w-16 h-16 mx-auto text-gray-400 mb-4" />
        <h4 className="text-xl font-semibold text-gray-700 mb-2">يرجى اختيار اقتراح أولاً</h4>
        <p className="text-gray-500">اختر اقتراح من المرحلة السابقة لتقديمه</p>
      </div>
    )
  }

  if (proposal.status === 'Submitted' || proposal.status === 'UnderReview') {
    return (
      <div className="text-center py-12 bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl border-2 border-yellow-200">
        <CheckCircle className="w-16 h-16 mx-auto text-yellow-500 mb-4" />
        <h4 className="text-xl font-semibold text-gray-700 mb-2">تم تقديم الفكرة</h4>
        <p className="text-gray-600">الفكرة '{proposal.title}' قيد المراجعة من قبل رئيس القسم</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-bold text-gray-900">المرحلة 4: تقديم الفكرة لرئيس القسم</h3>
        <p className="text-gray-600 mt-1">الاقتراح: {proposal.title}</p>
      </div>

      <div className="card bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-200">
        <div className="space-y-4">
          <div>
            <h4 className="text-lg font-bold text-gray-900 mb-2">{proposal.title}</h4>
            <p className="text-gray-700">{proposal.description}</p>
          </div>
          <div className="flex items-center justify-between pt-4 border-t border-yellow-200">
            <span className="text-sm text-gray-600">
              النوع: {proposal.proposalType === 'General' ? 'عام' : 'خاص بالفريق'}
            </span>
            <button
              onClick={onSubmit}
              disabled={isLoading}
              className="btn-primary flex items-center space-x-2 space-x-reverse"
            >
              <Send className="w-5 h-5" />
              <span>{isLoading ? 'جاري التقديم...' : 'تقديم لرئيس القسم'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// Propose Supervisor Section
function ProposeSupervisorSection({
  project,
  staff,
  onProposeSupervisor,
  onSkip
}: {
  project: GraduationProjectDto | null
  staff: any[]
  onProposeSupervisor: () => void
  onSkip: () => void
}) {
  if (!project) {
    return (
      <div className="text-center py-12">
        <GraduationCap className="w-16 h-16 mx-auto text-gray-400 mb-4" />
        <h4 className="text-xl font-semibold text-gray-700 mb-2">يرجى اختيار مشروع أولاً</h4>
        <p className="text-gray-500">اختر مشروع من المرحلة السابقة</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-2xl font-bold text-gray-900">المرحلة 6: اقتراح المشرف (اختياري)</h3>
          <p className="text-gray-600 mt-1">المشروع: {project.title}</p>
          <p className="text-sm text-gray-500 mt-1">يمكنك تخطي هذه المرحلة وترك اختيار المشرف لرئيس القسم</p>
        </div>
        <div className="flex items-center space-x-2 space-x-reverse">
          <button
            onClick={onSkip}
            className="btn-secondary flex items-center space-x-2 space-x-reverse"
          >
            <span>تخطي</span>
          </button>
          <button
            onClick={onProposeSupervisor}
            className="btn-primary flex items-center space-x-2 space-x-reverse"
          >
            <Plus className="w-5 h-5" />
            <span>اقتراح مشرف</span>
          </button>
        </div>
      </div>

      {project.supervisors.length > 0 ? (
        <div className="space-y-4">
          {project.supervisors.map((supervisor) => (
            <div key={supervisor.id} className="card">
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="text-lg font-bold text-gray-900">{supervisor.staffName || 'غير محدد'}</h4>
                  <p className="text-sm text-gray-600">تم الاقتراح في {new Date(supervisor.assignedDate).toLocaleDateString('ar-SA')}</p>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-700">
                  في انتظار الموافقة
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-gradient-to-br from-orange-50 to-yellow-50 rounded-xl border-2 border-dashed border-orange-200">
          <UserCheck className="w-16 h-16 mx-auto text-orange-400 mb-4" />
          <h4 className="text-xl font-semibold text-gray-700 mb-2">لم يتم اقتراح مشرف بعد</h4>
          <p className="text-gray-500 mb-6">يمكنك اقتراح مشرف للفريق أو تخطي هذه المرحلة</p>
          <div className="flex justify-center items-center space-x-2 space-x-reverse">
            <button onClick={onSkip} className="btn-secondary">
              تخطي
            </button>
            <button onClick={onProposeSupervisor} className="btn-primary">
              اقتراح مشرف
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// Department Head Approval Section
function DepartmentHeadApprovalSection({
  proposal,
  onApprove
}: {
  proposal: ProjectProposalDto | null
  onApprove: () => void
}) {
  if (!proposal) {
    return (
      <div className="text-center py-12">
        <FileText className="w-16 h-16 mx-auto text-gray-400 mb-4" />
        <h4 className="text-xl font-semibold text-gray-700 mb-2">يرجى اختيار اقتراح أولاً</h4>
      </div>
    )
  }

  const statusInfo = PROPOSAL_STATUSES.find(s => s.value === proposal.status)

  // Create timeline steps
  const timelineSteps: TimelineStep[] = [
    {
      id: 'submitted',
      title: 'تم التقديم',
      description: 'تم تقديم الاقتراح لرئيس القسم',
      status: proposal.status === 'Submitted' || proposal.status === 'UnderReview' || proposal.status === 'DepartmentHeadApproved' || proposal.status === 'Approved' ? 'completed' : 'upcoming',
      date: proposal.createdDate ? new Date(proposal.createdDate) : undefined
    },
    {
      id: 'underReview',
      title: 'قيد المراجعة',
      description: 'رئيس القسم يراجع الاقتراح',
      status: proposal.status === 'UnderReview' ? 'current' : 
              proposal.status === 'DepartmentHeadApproved' || proposal.status === 'Approved' ? 'completed' :
              proposal.status === 'Rejected' ? 'failed' : 'upcoming'
    },
    {
      id: 'departmentHeadApproved',
      title: 'موافقة رئيس القسم',
      description: 'تمت الموافقة المبدئية من رئيس القسم',
      status: proposal.status === 'DepartmentHeadApproved' ? 'current' :
              proposal.status === 'Approved' ? 'completed' :
              proposal.status === 'Rejected' ? 'failed' : 'upcoming'
    },
    {
      id: 'approved',
      title: 'الموافقة النهائية',
      description: 'تمت الموافقة النهائية على الاقتراح',
      status: proposal.status === 'Approved' ? 'completed' :
              proposal.status === 'Rejected' ? 'failed' : 'upcoming'
    }
  ]

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-bold text-gray-900">المرحلة 6: موافقة رئيس القسم</h3>
        <p className="text-gray-600 mt-1">الاقتراح: {proposal.title}</p>
      </div>

      {/* Timeline */}
      <div className="card">
        <h4 className="text-lg font-bold text-gray-900 mb-4">سير العمل</h4>
        <ProjectTimeline steps={timelineSteps} orientation="vertical" showDates={true} />
      </div>

      {/* Proposal Details */}
      <div className="card">
        <div className="space-y-4">
          <div>
            <h4 className="text-lg font-bold text-gray-900 mb-2">{proposal.title}</h4>
            <p className="text-gray-700">{proposal.description}</p>
          </div>
          <div className="flex items-center justify-between pt-4 border-t border-gray-200">
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
              proposal.status === 'Approved' ? 'bg-emerald-100 text-emerald-700' :
              proposal.status === 'DepartmentHeadApproved' ? 'bg-teal-100 text-teal-700' :
              proposal.status === 'Rejected' ? 'bg-red-100 text-red-700' :
              'bg-yellow-100 text-yellow-700'
            }`}>
              {statusInfo?.label || proposal.status}
            </span>
            {(proposal.status === 'Submitted' || proposal.status === 'UnderReview') && (
              <button
                onClick={onApprove}
                className="btn-primary"
              >
                مراجعة وموافقة/رفض
              </button>
            )}
            {proposal.status === 'DepartmentHeadApproved' && (
              <span className="text-sm text-gray-600">
                في انتظار موافقة المشرف
              </span>
            )}
            {proposal.status === 'Rejected' && (
              <span className="text-sm text-red-600">
                تم رفض الاقتراح
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// Supervisor Approval Section
function SupervisorApprovalSection({
  project,
  proposal,
  onApprove
}: {
  project: GraduationProjectDto | null
  proposal: ProjectProposalDto | null
  onApprove: () => void
}) {
  if (!project) {
    return (
      <div className="text-center py-12">
        <GraduationCap className="w-16 h-16 mx-auto text-gray-400 mb-4" />
        <h4 className="text-xl font-semibold text-gray-700 mb-2">يرجى اختيار مشروع أولاً</h4>
      </div>
    )
  }

  const proposalStatusInfo = proposal ? PROPOSAL_STATUSES.find(s => s.value === proposal.status) : null

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-bold text-gray-900">المرحلة 7: موافقة المشرف</h3>
        <p className="text-gray-600 mt-1">المشروع: {project.title}</p>
        {proposal && (
          <div className="mt-2">
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
              proposal.status === 'Approved' ? 'bg-emerald-100 text-emerald-700' :
              proposal.status === 'DepartmentHeadApproved' ? 'bg-teal-100 text-teal-700' :
              'bg-gray-100 text-gray-700'
            }`}>
              حالة الاقتراح: {proposalStatusInfo?.label || proposal.status}
            </span>
          </div>
        )}
      </div>

      {project.supervisors.length > 0 ? (
        <div className="space-y-4">
          {project.supervisors.map((supervisor) => (
            <div key={supervisor.id} className="card">
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="text-lg font-bold text-gray-900">{supervisor.staffName || 'غير محدد'}</h4>
                  <p className="text-sm text-gray-600">تم الاقتراح في {new Date(supervisor.assignedDate).toLocaleDateString('ar-SA')}</p>
                  {proposal?.status === 'DepartmentHeadApproved' && (
                    <p className="text-xs text-teal-600 mt-1">⚠️ موافقة المشرف ستؤدي إلى الموافقة النهائية على الاقتراح</p>
                  )}
                </div>
                <button
                  onClick={onApprove}
                  className="btn-primary"
                >
                  مراجعة وموافقة/رفض
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <UserCheck className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h4 className="text-xl font-semibold text-gray-700 mb-2">لا يوجد مشرفين مقترحين</h4>
          {proposal?.status === 'DepartmentHeadApproved' && (
            <p className="text-sm text-gray-500 mb-4">يرجى اقتراح مشرف لاستكمال الموافقة</p>
          )}
        </div>
      )}
    </div>
  )
}

// Start Project Section
function StartProjectSection({
  project,
  onStart
}: {
  project: GraduationProjectDto | null
  onStart: () => void
}) {
  if (!project) {
    return (
      <div className="text-center py-12">
        <GraduationCap className="w-16 h-16 mx-auto text-gray-400 mb-4" />
        <h4 className="text-xl font-semibold text-gray-700 mb-2">يرجى اختيار مشروع أولاً</h4>
      </div>
    )
  }

  const canStart = project.status === 'Approved' && project.supervisors.length > 0

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-bold text-gray-900">المرحلة 8: بدء المشروع</h3>
        <p className="text-gray-600 mt-1">المشروع: {project.title}</p>
      </div>

      {canStart ? (
        <div className="card bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-indigo-200">
          <div className="space-y-4">
            <div>
              <h4 className="text-lg font-bold text-gray-900 mb-2">{project.title}</h4>
              <p className="text-gray-700">{project.description}</p>
            </div>
            <div className="flex items-center justify-between pt-4 border-t border-indigo-200">
              <div className="space-y-1">
                <p className="text-sm text-gray-600">المشرفين: {project.supervisors.length}</p>
                <p className="text-sm text-gray-600">الحالة: {PROJECT_STATUSES.find(s => s.value === project.status)?.label}</p>
              </div>
              <button
                onClick={onStart}
                className="btn-primary flex items-center space-x-2 space-x-reverse"
              >
                <GraduationCap className="w-5 h-5" />
                <span>بدء المشروع</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-12 bg-gradient-to-br from-gray-50 to-blue-50 rounded-xl border-2 border-dashed border-gray-200">
          <GraduationCap className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h4 className="text-xl font-semibold text-gray-700 mb-2">المشروع غير جاهز للبدء</h4>
          <p className="text-gray-500">
            {project.status !== 'Approved' && 'يجب أن يكون المشروع مقبولاً أولاً'}
            {project.status === 'Approved' && project.supervisors.length === 0 && 'يجب أن يكون هناك مشرف موافق'}
          </p>
        </div>
      )}
    </div>
  )
}

// Deliverables Section Component
function DeliverablesSection({
  deliverables,
  project,
  onCreateDeliverable,
  onSelectDeliverable
}: {
  deliverables: DeliverableDto[]
  project: GraduationProjectDto | null
  onCreateDeliverable: () => void
  onSelectDeliverable: (deliverable: DeliverableDto) => void
}) {
  if (!project) {
    return (
      <div className="text-center py-12">
        <Package className="w-16 h-16 mx-auto text-gray-400 mb-4" />
        <h4 className="text-xl font-semibold text-gray-700 mb-2">يرجى اختيار مشروع أولاً</h4>
        <p className="text-gray-500">اختر مشروع من المرحلة السابقة لعرض التسليمات</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-2xl font-bold text-gray-900">المرحلة 9: تقديم التسليمات</h3>
          <p className="text-gray-600 mt-1">المشروع: {project.title}</p>
        </div>
        <button
          onClick={onCreateDeliverable}
          className="btn-primary flex items-center space-x-2 space-x-reverse"
        >
          <Plus className="w-5 h-5" />
          <span>تقديم تسليم جديد</span>
        </button>
      </div>

      {deliverables.length === 0 ? (
        <div className="text-center py-12 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border-2 border-dashed border-green-200">
          <Package className="w-16 h-16 mx-auto text-green-400 mb-4" />
          <h4 className="text-xl font-semibold text-gray-700 mb-2">لا يوجد تسليمات</h4>
          <p className="text-gray-500 mb-6">ابدأ بتقديم تسليم جديد</p>
          <button onClick={onCreateDeliverable} className="btn-primary">
            تقديم تسليم جديد
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {deliverables.map((deliverable) => (
            <div
              key={deliverable.id}
              onClick={() => onSelectDeliverable(deliverable)}
              className="card hover:shadow-lg transition-all cursor-pointer border-2 hover:border-green-300"
            >
              <div className="flex justify-between items-start mb-3">
                <h4 className="text-lg font-bold text-gray-900">{deliverable.title}</h4>
                <span className="px-2 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                  {deliverable.type}
                </span>
              </div>
              <p className="text-gray-600 text-sm mb-4">{deliverable.description}</p>
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>{new Date(deliverable.submittedDate).toLocaleDateString('ar-SA')}</span>
                {deliverable.evaluations.length > 0 && (
                  <span className="text-green-600">تم التقييم</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// Evaluation Section Component
function EvaluationSection({
  deliverables,
  selectedDeliverable
}: {
  deliverables: DeliverableDto[]
  selectedDeliverable: DeliverableDto | null
}) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-bold text-gray-900">المرحلة 10: التقييم</h3>
        <p className="text-gray-600 mt-1">تقييم التسليمات من قبل المشرفين</p>
      </div>

      {deliverables.length === 0 ? (
        <div className="text-center py-12">
          <FileCheck className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h4 className="text-xl font-semibold text-gray-700 mb-2">لا يوجد تسليمات للتقييم</h4>
        </div>
      ) : (
        <div className="space-y-4">
          {deliverables.map((deliverable) => (
            <div key={deliverable.id} className="card">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h4 className="text-lg font-bold text-gray-900">{deliverable.title}</h4>
                  <p className="text-gray-600 text-sm mt-1">{deliverable.description}</p>
                </div>
                <span className="px-2 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-700">
                  {deliverable.type}
                </span>
              </div>
              
              {deliverable.evaluations.length > 0 ? (
                <div className="space-y-3">
                  <p className="text-sm font-semibold text-gray-700">التقييمات:</p>
                  {deliverable.evaluations.map((evaluation) => (
                    <div key={evaluation.id} className="bg-gray-50 p-3 rounded-lg">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium text-gray-900">
                          {evaluation.evaluatedByName || 'غير محدد'}
                        </span>
                        {evaluation.score !== null && (
                          <span className="text-lg font-bold text-indigo-600">
                            {evaluation.score}/10
                          </span>
                        )}
                      </div>
                      {evaluation.comments && (
                        <p className="text-sm text-gray-600">{evaluation.comments}</p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">لم يتم التقييم بعد</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// Schedule Discussion Section
function ScheduleDiscussionSection({
  project,
  onSchedule
}: {
  project: GraduationProjectDto | null
  onSchedule: () => void
}) {
  if (!project) {
    return (
      <div className="text-center py-12">
        <Clock className="w-16 h-16 mx-auto text-gray-400 mb-4" />
        <h4 className="text-xl font-semibold text-gray-700 mb-2">يرجى اختيار مشروع أولاً</h4>
      </div>
    )
  }

  const hasScheduledDiscussion = project.discussionCommittees && project.discussionCommittees.length > 0 && 
                                 project.discussionCommittees[0].scheduledDate
  const canSchedule = project.status === 'InProgress' || project.status === 'Defended'

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-bold text-gray-900">المرحلة 11: تحديد موعد المناقشة</h3>
        <p className="text-gray-600 mt-1">المشروع: {project.title}</p>
      </div>

      {hasScheduledDiscussion ? (
        <div className="card bg-gradient-to-br from-purple-50 to-indigo-50 border-2 border-purple-200">
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-5 h-5 text-purple-600" />
              <h4 className="text-lg font-bold text-gray-900">تم تحديد موعد المناقشة</h4>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-gray-600">
                <span className="font-semibold">التاريخ والوقت:</span>{' '}
                {project.discussionCommittees[0].scheduledDate && 
                  new Date(project.discussionCommittees[0].scheduledDate).toLocaleString('ar-SA')}
              </p>
              {project.discussionCommittees[0].chairpersonName && (
                <p className="text-sm text-gray-600">
                  <span className="font-semibold">رئيس اللجنة:</span> {project.discussionCommittees[0].chairpersonName}
                </p>
              )}
              {project.discussionCommittees[0].memberNames && project.discussionCommittees[0].memberNames.length > 0 && (
                <p className="text-sm text-gray-600">
                  <span className="font-semibold">الأعضاء:</span> {project.discussionCommittees[0].memberNames.join(', ')}
                </p>
              )}
            </div>
          </div>
        </div>
      ) : canSchedule ? (
        <div className="card">
          <div className="space-y-4">
            <p className="text-gray-700">يمكنك الآن تحديد موعد مناقشة المشروع</p>
            <button
              onClick={onSchedule}
              className="btn-primary flex items-center gap-2"
            >
              <Clock className="w-5 h-5" />
              <span>تحديد موعد المناقشة</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="card bg-gray-50 border-2 border-dashed border-gray-200">
          <p className="text-gray-600 text-center">
            يجب أن يكون المشروع في حالة "قيد التنفيذ" أو "تمت المناقشة" لتحديد موعد المناقشة
          </p>
        </div>
      )}
    </div>
  )
}

// Completion Section Component
function CompletionSection({
  project
}: {
  project: GraduationProjectDto | null
}) {
  if (!project) {
    return (
      <div className="text-center py-12">
        <Award className="w-16 h-16 mx-auto text-gray-400 mb-4" />
        <h4 className="text-xl font-semibold text-gray-700 mb-2">يرجى اختيار مشروع أولاً</h4>
      </div>
    )
  }

  const isCompleted = project.status === 'Completed'

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-bold text-gray-900">المرحلة 12: الإكمال</h3>
        <p className="text-gray-600 mt-1">المشروع: {project.title}</p>
      </div>

      {isCompleted ? (
        <div className="text-center py-12 bg-gradient-to-br from-emerald-50 to-green-50 rounded-xl border-2 border-emerald-200">
          <Award className="w-20 h-20 mx-auto text-emerald-500 mb-4" />
          <h4 className="text-2xl font-bold text-emerald-700 mb-2">تهانينا! 🎉</h4>
          <p className="text-lg text-gray-700 mb-4">تم إكمال المشروع بنجاح</p>
          <div className="space-y-2 text-sm text-gray-600">
            <p>تاريخ الإنشاء: {new Date(project.createdDate).toLocaleDateString('ar-SA')}</p>
            {project.submissionDate && (
              <p>تاريخ التقديم: {new Date(project.submissionDate).toLocaleDateString('ar-SA')}</p>
            )}
          </div>
        </div>
      ) : (
        <div className="text-center py-12 bg-gradient-to-br from-gray-50 to-blue-50 rounded-xl border-2 border-dashed border-gray-200">
          <Award className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h4 className="text-xl font-semibold text-gray-700 mb-2">المشروع لم يكتمل بعد</h4>
          <p className="text-gray-500">الحالة الحالية: {PROJECT_STATUSES.find(s => s.value === project.status)?.label || project.status}</p>
        </div>
      )}
    </div>
  )
}
