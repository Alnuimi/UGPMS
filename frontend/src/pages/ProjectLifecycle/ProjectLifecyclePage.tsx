import React, { useState, useEffect, useMemo } from 'react'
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
  XCircle,
  Circle,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Eye,
  AlertCircle,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'
import ProposalModal from './ProposalModal'
import TeamModal from './TeamModal'
import ProjectModal from './ProjectModal'
import SubmitDeliverableModal from '../Deliverables/SubmitDeliverableModal'
import ProposeSupervisorModal from './ProposeSupervisorModal'
import DepartmentHeadApprovalModal from './DepartmentHeadApprovalModal'
import SupervisorApprovalModal from './SupervisorApprovalModal'
import ScheduleDiscussionModal from './ScheduleDiscussionModal'
import StartProjectConfirmationModal from './StartProjectConfirmationModal'

type Step = 'proposal' | 'team' | 'selectProposal' | 'submitProposal' | 'proposeSupervisor' | 'departmentHeadApproval' | 'supervisorApproval' | 'startProject' | 'deliverables' | 'evaluation' | 'scheduleDiscussion' | 'completion'

interface StepInfo {
  id: Step
  title: string
  shortTitle: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  phase: number
}

const STEPS: StepInfo[] = [
  {
    id: 'proposal',
    title: 'اقتراح المشروع',
    shortTitle: 'الاقتراح',
    description: 'إنشاء اقتراح مشروع',
    icon: Lightbulb,
    phase: 1
  },
  {
    id: 'team',
    title: 'تشكيل الفريق',
    shortTitle: 'الفريق',
    description: 'إنشاء أو الانضمام لفريق',
    icon: Users,
    phase: 1
  },
  {
    id: 'selectProposal',
    title: 'اختيار المشروع',
    shortTitle: 'الاختيار',
    description: 'تصفح واختيار مشروع',
    icon: FileText,
    phase: 1
  },
  {
    id: 'proposeSupervisor',
    title: 'اقتراح المشرف',
    shortTitle: 'المشرف',
    description: 'اقتراح مشرف للفريق',
    icon: UserCheck,
    phase: 2
  },
  {
    id: 'submitProposal',
    title: 'تقديم الفكرة',
    shortTitle: 'التقديم',
    description: 'تقديم لرئيس القسم',
    icon: Send,
    phase: 2
  },
  {
    id: 'departmentHeadApproval',
    title: 'موافقة رئيس القسم',
    shortTitle: 'القسم',
    description: 'انتظار الموافقة',
    icon: CheckCircle,
    phase: 2
  },
  {
    id: 'supervisorApproval',
    title: 'موافقة المشرف',
    shortTitle: 'الموافقة',
    description: 'موافقة المشرف',
    icon: UserCheck,
    phase: 2
  },
  {
    id: 'startProject',
    title: 'بدء المشروع',
    shortTitle: 'البدء',
    description: 'بدء العمل',
    icon: GraduationCap,
    phase: 3
  },
  {
    id: 'deliverables',
    title: 'تقديم التسليمات',
    shortTitle: 'التسليمات',
    description: 'تقديم الأعمال',
    icon: Package,
    phase: 3
  },
  {
    id: 'evaluation',
    title: 'التقييم',
    shortTitle: 'التقييم',
    description: 'تقييم المشرفين',
    icon: FileCheck,
    phase: 3
  },
  {
    id: 'scheduleDiscussion',
    title: 'موعد المناقشة',
    shortTitle: 'المناقشة',
    description: 'تحديد موعد المناقشة',
    icon: Clock,
    phase: 4
  },
  {
    id: 'completion',
    title: 'الإكمال',
    shortTitle: 'الإكمال',
    description: 'إكمال المشروع',
    icon: Award,
    phase: 4
  }
]

// Group steps by phase
const PHASES = [
  { id: 1, title: 'التأسيس', steps: ['proposal', 'team', 'selectProposal'] },
  { id: 2, title: 'الموافقات', steps: ['proposeSupervisor', 'submitProposal', 'departmentHeadApproval', 'supervisorApproval'] },
  { id: 3, title: 'التنفيذ', steps: ['startProject', 'deliverables', 'evaluation'] },
  { id: 4, title: 'الإنهاء', steps: ['scheduleDiscussion', 'completion'] }
]

export default function ProjectLifecyclePage() {
  const { t, dir } = useTranslation()
  const isRTL = dir === 'rtl'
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
  const [isStartProjectConfirmationModalOpen, setIsStartProjectConfirmationModalOpen] = useState(false)
  const [isStartingProject, setIsStartingProject] = useState(false)

  const queryClient = useQueryClient()

  // Fetch data
  const { data: proposals } = useQuery('proposals', projectProposalsService.getAll)
  const { data: students } = useQuery('students', studentsService.getAll)
  const { data: staff } = useQuery('universityStaff', universityStaffService.getAll)
  
  // Get teams (automatically from current user's JWT token)
  const { data: myTeams } = useQuery('myTeams', teamsService.getMyTeams)
  
  // Fetch projects for selected team (more efficient than getAll)
  const { data: projects } = useQuery(
    ['graduationProjects', selectedTeam?.id],
    () => {
      if (!selectedTeam?.id) {
        return Promise.resolve([] as GraduationProjectDto[])
      }
      return graduationProjectsService.getProjectsByTeam(selectedTeam.id)
    },
    {
      enabled: !!selectedTeam?.id,
      keepPreviousData: true
    }
  )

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

  // Auto-restore selected proposal and project from loaded data
  React.useEffect(() => {
    if (!selectedTeam || !proposals || !projects) return

    const teamProposal = proposals.find(p => 
      p.assignedTeamId === selectedTeam.id && 
      (p.status === 'Selected' || p.status === 'Submitted' || p.status === 'UnderReview' || 
       p.status === 'DepartmentHeadApproved' || p.status === 'Approved')
    )

    if (teamProposal && !selectedProposal) {
      setSelectedProposal(teamProposal)
    }

    if (teamProposal) {
      const teamProject = projects.find(p => 
        p.teamId === selectedTeam.id && 
        p.projectProposalId === teamProposal.id
      )

      if (teamProject && !selectedProject) {
        setSelectedProject(teamProject)
      }
    } else if (selectedTeam) {
      const teamProject = projects.find(p => p.teamId === selectedTeam.id)
      if (teamProject && !selectedProject) {
        setSelectedProject(teamProject)
        if (teamProject.projectProposalId) {
          const projectProposal = proposals.find(p => p.id === teamProject.projectProposalId)
          if (projectProposal && !selectedProposal) {
            setSelectedProposal(projectProposal)
          }
        }
      }
    }
  }, [selectedTeam, proposals, projects, selectedProposal, selectedProject])

  // Determine current step based on project and proposal status
  const determineCurrentStep = useMemo((): Step => {
    if (selectedProject?.status === 'Completed') {
      return 'completion'
    }

    if (selectedProject?.status === 'InProgress') {
      if (deliverables && deliverables.length > 0) {
        const hasEvaluations = deliverables.some(d => d.evaluations && d.evaluations.length > 0)
        if (hasEvaluations) {
          return 'evaluation'
        }
        return 'deliverables'
      }
      return 'startProject'
    }

    if (selectedProposal) {
      if (selectedProposal.status === 'Approved') {
        if (selectedProject) {
          if (selectedProject.status === 'InProgress' || selectedProject.status === 'Defended') {
            return 'startProject'
          }
          return 'startProject'
        }
        return 'supervisorApproval'
      }

      if (selectedProposal.status === 'DepartmentHeadApproved') {
        return 'supervisorApproval'
      }

      if (selectedProposal.status === 'Submitted' || selectedProposal.status === 'UnderReview') {
        return 'departmentHeadApproval'
      }

      if (selectedProposal.status === 'Selected') {
        if (selectedProject) {
          const hasSupervisor = selectedProject.supervisors && selectedProject.supervisors.length > 0
          if (hasSupervisor || supervisorProposalSkipped) {
            return 'submitProposal'
          }
          return 'proposeSupervisor'
        }
        return 'proposeSupervisor'
      }
    }

    if (selectedProposal) {
      return 'selectProposal'
    }

    if (selectedTeam) {
      return 'selectProposal'
    }

    if (proposals && proposals.length > 0) {
      return 'team'
    }

    return 'proposal'
  }, [selectedProject, selectedProposal, selectedTeam, proposals, deliverables, supervisorProposalSkipped])

  // Auto-determine and set current step when data is loaded
  React.useEffect(() => {
    if (projects !== undefined && proposals !== undefined && myTeams !== undefined) {
      const calculatedStep = determineCurrentStep
      if (calculatedStep !== activeStep) {
        setActiveStep(calculatedStep)
        localStorage.setItem('projectLifecycle_activeStep', calculatedStep)
      }
    }
  }, [determineCurrentStep, projects, proposals, myTeams])

  // Restore step from localStorage on mount
  React.useEffect(() => {
    const savedStep = localStorage.getItem('projectLifecycle_activeStep') as Step | null
    if (savedStep && STEPS.some(s => s.id === savedStep)) {
      if (projects === undefined || proposals === undefined || myTeams === undefined) {
        setActiveStep(savedStep)
      }
    }
  }, [])


  // Mutations
  const selectProposalMutation = useMutation(
    ({ proposalId, teamId }: { proposalId: string; teamId: string }) =>
      projectProposalsService.select(proposalId, { proposalId, teamId }),
    {
      onSuccess: async (_, variables) => {
        queryClient.invalidateQueries('proposals')
        queryClient.invalidateQueries(['graduationProjects', variables.teamId])
        toast.success('تم اختيار الاقتراح وإنشاء المشروع بنجاح')
        
        try {
          const teamProjects = await graduationProjectsService.getProjectsByTeam(variables.teamId)
          if (teamProjects && teamProjects.length > 0 && selectedProposal) {
            const teamProject = teamProjects.find(p => 
              p.projectProposalId === selectedProposal.id
            )
            if (teamProject) {
              setSelectedProject(teamProject)
            } else if (teamProjects.length === 1) {
              setSelectedProject(teamProjects[0])
            }
          }
        } catch (error) {
          console.error('Error fetching team projects:', error)
          try {
            const updatedProjects = await queryClient.fetchQuery(
              ['graduationProjects', variables.teamId],
              () => graduationProjectsService.getProjectsByTeam(variables.teamId)
            )
            if (updatedProjects && updatedProjects.length > 0 && selectedProposal) {
              const teamProject = updatedProjects.find(p => 
                p.projectProposalId === selectedProposal.id
              )
              if (teamProject) {
                setSelectedProject(teamProject)
              }
            }
          } catch (fallbackError) {
            console.error('Error in fallback fetch:', fallbackError)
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
        if (selectedTeam?.id) {
          queryClient.invalidateQueries(['graduationProjects', selectedTeam.id])
        }
        queryClient.invalidateQueries(['teamProjects', selectedProject?.teamId])
        toast.success('تم اقتراح المشرف بنجاح')
        setIsProposeSupervisorModalOpen(false)
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.message || 'حدث خطأ أثناء اقتراح المشرف')
      },
    }
  )

  const handleStepClick = (step: Step) => {
    const currentStepIndex = STEPS.findIndex(s => s.id === activeStep)
    const targetStepIndex = STEPS.findIndex(s => s.id === step)
    const currentStatus = getStepStatus(activeStep)
    const targetStatus = getStepStatus(step)
    
    const isCurrentStep = step === activeStep
    const isTargetCompleted = targetStatus === 'completed'
    const isCurrentCompleted = currentStatus === 'completed'
    const isNextStep = targetStepIndex === currentStepIndex + 1
    
    if (isCurrentStep) {
      setActiveStep(step)
      localStorage.setItem('projectLifecycle_activeStep', step)
    } else if (isTargetCompleted) {
      setActiveStep(step)
      localStorage.setItem('projectLifecycle_activeStep', step)
    } else if (isNextStep && isCurrentCompleted) {
      setActiveStep(step)
      localStorage.setItem('projectLifecycle_activeStep', step)
    } else {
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

  // Get current step index and phase
  const currentStepIndex = STEPS.findIndex(s => s.id === activeStep)
  const currentStep = STEPS[currentStepIndex]
  const currentPhase = PHASES.find(p => p.steps.includes(activeStep))

  // Calculate overall progress
  const completedSteps = STEPS.filter(s => getStepStatus(s.id) === 'completed').length
  const progressPercentage = Math.round((completedSteps / STEPS.length) * 100)

  return (
    <div className="space-y-6">
      {/* Compact Header with Progress */}
      <div 
        className="rounded-2xl p-6"
        style={{ 
          background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-dark) 100%)',
          boxShadow: 'var(--shadow-xl)'
        }}
      >
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="text-white">
            <h1 className="text-2xl font-bold mb-1">دورة حياة مشروع التخرج</h1>
            <p className="text-white/80 text-sm">
              {currentPhase?.title} • المرحلة {currentStepIndex + 1} من {STEPS.length}
            </p>
          </div>
          
          {/* Progress Ring */}
          <div className="flex items-center gap-4">
            <div className="relative w-16 h-16">
              <svg className="w-16 h-16 transform -rotate-90">
                <circle
                  cx="32"
                  cy="32"
                  r="28"
                  stroke="rgba(255,255,255,0.2)"
                  strokeWidth="4"
                  fill="none"
                />
                <circle
                  cx="32"
                  cy="32"
                  r="28"
                  stroke="white"
                  strokeWidth="4"
                  fill="none"
                  strokeDasharray={`${2 * Math.PI * 28}`}
                  strokeDashoffset={`${2 * Math.PI * 28 * (1 - progressPercentage / 100)}`}
                  strokeLinecap="round"
                  className="transition-all duration-500"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-white font-bold text-sm">{progressPercentage}%</span>
              </div>
            </div>
            <div className="text-white text-sm">
              <div className="font-semibold">{completedSteps} / {STEPS.length}</div>
              <div className="text-white/70">مراحل مكتملة</div>
            </div>
          </div>
        </div>
      </div>

      {/* Compact Stepper */}
      <div 
        className="rounded-xl p-4 overflow-x-auto"
        style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
      >
        <div 
          //className={`flex items-center gap-1 min-w-max ${isRTL ? 'flex-row-reverse' : ''}`}
          className={`flex items-center gap-1 min-w-max`}
          style={{ color: 'var(--color-text)' }}
        >
          {STEPS.map((step, index) => {
            const Icon = step.icon
            const status = getStepStatus(step.id)
            const isActive = activeStep === step.id
            const isCompleted = status === 'completed'
            
            return (
              <React.Fragment key={step.id}>
                <button
                  onClick={() => handleStepClick(step.id)}
                  className={`group relative flex flex-col items-center transition-all duration-200 focus:outline-none ${
                    isActive ? 'scale-105' : 'hover:scale-102'
                  }`}
                  style={{ minWidth: '70px' }}
                  title={step.title}
                >
                  {/* Step Circle */}
                  <div 
                    className="relative w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200"
                    style={{
                      backgroundColor: isCompleted 
                        ? 'var(--color-success)' 
                        : isActive 
                        ? 'var(--color-primary)'
                        : 'var(--color-surface-2)',
                      color: isCompleted || isActive ? 'white' : 'var(--color-muted)',
                      boxShadow: isActive 
                        ? '0 0 0 3px var(--color-primary-soft), var(--shadow-md)' 
                        : 'none',
                      border: isActive 
                        ? '2px solid var(--color-primary-dark)' 
                        : '2px solid transparent'
                    }}
                  >
                    {isCompleted ? (
                      <CheckCircle className="w-5 h-5" />
                    ) : (
                      <Icon className="w-5 h-5" />
                    )}
                  </div>
                  
                  {/* Step Label */}
                  <span 
                    className={`mt-1.5 text-xs font-medium text-center whitespace-nowrap transition-colors ${
                      isActive ? 'font-semibold' : ''
                    }`}
                    style={{ 
                      color: isActive 
                        ? 'var(--color-primary-dark)' 
                        : isCompleted 
                        ? 'var(--color-success)' 
                        : 'var(--color-muted)',
                      maxWidth: '65px',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}
                  >
                    {step.shortTitle}
                  </span>
                </button>
                
                {/* Connector Line */}
                {index < STEPS.length - 1 && (
                  <div 
                    className="flex-shrink-0 h-0.5 transition-all duration-200"
                    style={{
                      width: '20px',
                      backgroundColor: isCompleted ? 'var(--color-success)' : 'var(--color-border)'
                    }}
                  />
                )}
              </React.Fragment>
            )
          })}
        </div>
      </div>

      {/* Current Step Info Bar */}
      <div 
        className="rounded-xl p-4 flex items-center justify-between"
        style={{ 
          backgroundColor: 'var(--color-primary-soft)',
          border: '1px solid var(--color-primary)'
        }}
      >
        <div className="flex items-center gap-3">
          <div 
            className="w-10 h-10 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: 'var(--color-primary)', color: 'white' }}
          >
            {currentStep && <currentStep.icon className="w-5 h-5" />}
          </div>
          <div>
            <h2 className="font-bold" style={{ color: 'var(--color-primary-dark)' }}>
              المرحلة {currentStepIndex + 1}: {currentStep?.title}
            </h2>
            <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
              {currentStep?.description}
            </p>
          </div>
        </div>
        
        {/* Navigation Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              if (currentStepIndex > 0) {
                handleStepClick(STEPS[currentStepIndex - 1].id)
              }
            }}
            disabled={currentStepIndex === 0}
            className="p-2 rounded-lg transition-colors disabled:opacity-50"
            style={{ 
              backgroundColor: 'var(--color-surface)',
              color: 'var(--color-text)',
              border: '1px solid var(--color-border)'
            }}
          >
            {isRTL ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </button>
          <button
            onClick={() => {
              if (currentStepIndex < STEPS.length - 1) {
                handleStepClick(STEPS[currentStepIndex + 1].id)
              }
            }}
            disabled={currentStepIndex === STEPS.length - 1}
            className="p-2 rounded-lg transition-colors disabled:opacity-50"
            style={{ 
              backgroundColor: 'var(--color-surface)',
              color: 'var(--color-text)',
              border: '1px solid var(--color-border)'
            }}
          >
            {isRTL ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Step Content */}
      <div 
        className="rounded-xl p-6"
        style={{ 
          backgroundColor: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          boxShadow: 'var(--shadow-lg)'
        }}
      >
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
            selectedTeam={selectedTeam}
            staff={staff || []}
            onSelectProject={setSelectedProject}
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
            selectedTeam={selectedTeam}
            selectedProposal={selectedProposal}
            onStart={() => setIsStartProjectConfirmationModalOpen(true)}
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
        <SubmitDeliverableModal
          projectId={selectedProject.id}
          onClose={() => setIsDeliverableModalOpen(false)}
          onSuccess={() => {
            queryClient.invalidateQueries(['deliverables', selectedProject.id])
          }}
        />
      )}

      {isProposeSupervisorModalOpen && selectedProject && (
        <ProposeSupervisorModal
          project={selectedProject}
          staff={staff || []}
          onClose={async () => {
            setIsProposeSupervisorModalOpen(false)
            if (selectedProject?.teamId) {
              await queryClient.invalidateQueries(['graduationProjects', selectedProject.teamId])
              await queryClient.invalidateQueries(['teamProjects', selectedProject.teamId])
              const updatedProjects = await queryClient.fetchQuery(
                ['graduationProjects', selectedProject.teamId],
                () => graduationProjectsService.getProjectsByTeam(selectedProject.teamId!)
              )
              if (updatedProjects && selectedProject) {
                const updatedProject = updatedProjects.find(p => p.id === selectedProject.id)
                if (updatedProject) {
                  setSelectedProject(updatedProject)
                }
              }
            }
          }}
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

      {isStartProjectConfirmationModalOpen && selectedProject && (
        <StartProjectConfirmationModal
          project={selectedProject}
          onConfirm={async () => {
            if (!selectedProject) return
            setIsStartingProject(true)
            try {
              await graduationProjectsService.start(selectedProject.id, { projectId: selectedProject.id })
              if (selectedProject.teamId) {
                queryClient.invalidateQueries(['graduationProjects', selectedProject.teamId])
              }
              queryClient.invalidateQueries('proposals')
              setIsStartProjectConfirmationModalOpen(false)
              toast.success(t('startProject.successMessage'))
              setActiveStep('deliverables')
            } catch (error: any) {
              toast.error(error?.response?.data?.message || t('startProject.errorMessage'))
            } finally {
              setIsStartingProject(false)
            }
          }}
          onCancel={() => setIsStartProjectConfirmationModalOpen(false)}
          isLoading={isStartingProject}
        />
      )}
    </div>
  )
}

// ============================================================================
// Section Components
// ============================================================================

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

  const filteredProposals = proposals.filter(proposal => {
    const matchesSearch = proposal.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         proposal.description?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = filterType === 'all' || proposal.proposalType === filterType
    return matchesSearch && matchesType
  })

  return (
    <div className="space-y-6">
      {/* Actions Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex-1 flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <input
            type="text"
            placeholder="ابحث في الاقتراحات..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field px-4 py-2 flex-1"
          />
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as any)}
            className="input-field px-4 py-2"
          >
            <option value="all">كل الأنواع</option>
            <option value="General">عام</option>
            <option value="TeamSpecific">خاص بالفريق</option>
          </select>
        </div>
        <button
          onClick={onCreateProposal}
          className="btn-primary flex items-center gap-2 whitespace-nowrap"
        >
          <Plus className="w-5 h-5" />
          <span>إنشاء اقتراح</span>
        </button>
      </div>

      {/* Proposals Grid */}
      {filteredProposals.length === 0 ? (
        <div 
          className="text-center py-12 rounded-xl border-2 border-dashed"
          style={{ backgroundColor: 'rgba(167, 139, 250, 0.1)', borderColor: 'var(--color-accent)' }}
        >
          <Lightbulb className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--color-accent)' }} />
          <h4 className="text-lg font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
            لا يوجد اقتراحات
          </h4>
          <p className="text-sm mb-4" style={{ color: 'var(--color-muted)' }}>
            ابدأ بإنشاء اقتراح مشروع جديد
          </p>
          <button onClick={onCreateProposal} className="btn-primary">
            إنشاء اقتراح جديد
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProposals.slice(0, 6).map((proposal) => {
            const statusInfo = PROPOSAL_STATUSES.find(s => s.value === proposal.status)
            return (
              <div
                key={proposal.id}
                onClick={() => onSelectProposal(proposal)}
                className="p-4 rounded-xl cursor-pointer transition-all hover:shadow-lg border-2"
                style={{ 
                  backgroundColor: 'var(--color-surface)',
                  borderColor: 'var(--color-border)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--color-primary)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--color-border)'
                }}
              >
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-semibold line-clamp-1" style={{ color: 'var(--color-text)' }}>
                    {proposal.title}
                  </h4>
                  <span 
                    className="px-2 py-0.5 rounded-full text-xs font-medium flex-shrink-0 mr-2"
                    style={{
                      backgroundColor: proposal.proposalType === 'General' ? 'var(--color-accent)' : 'var(--color-primary)',
                      color: 'white'
                    }}
                  >
                    {proposal.proposalType === 'General' ? 'عام' : 'خاص'}
                  </span>
                </div>
                <p className="text-sm mb-3 line-clamp-2" style={{ color: 'var(--color-muted)' }}>
                  {proposal.description}
                </p>
                <div className="flex items-center justify-between">
                  <span 
                    className="px-2 py-0.5 rounded-full text-xs font-medium"
                    style={
                      statusInfo?.color === 'green' 
                        ? { backgroundColor: 'rgba(16, 185, 129, 0.15)', color: 'var(--color-success)' }
                        : statusInfo?.color === 'blue'
                        ? { backgroundColor: 'rgba(59, 130, 246, 0.15)', color: 'var(--color-primary)' }
                        : statusInfo?.color === 'yellow'
                        ? { backgroundColor: 'rgba(249, 115, 22, 0.15)', color: 'var(--color-warning)' }
                        : { backgroundColor: 'var(--color-surface-2)', color: 'var(--color-muted)' }
                    }
                  >
                    {statusInfo?.label || proposal.status}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Show more link if there are more proposals */}
      {filteredProposals.length > 6 && (
        <div className="text-center">
          <span className="text-sm" style={{ color: 'var(--color-muted)' }}>
            عرض {6} من {filteredProposals.length} اقتراح
          </span>
        </div>
      )}

      {/* Next Step Button */}
      {proposals.length > 0 && (
        <div className="flex justify-end pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
          <button
            onClick={onNextStep}
            className="btn-primary flex items-center gap-2"
          >
            <span>المرحلة التالية</span>
            <Users className="w-5 h-5" />
          </button>
        </div>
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
      toast.error(error?.response?.data?.message || 'رابط الانضمام غير صحيح')
    }
  }

  return (
    <div className="space-y-6">
      {/* Actions */}
      <div className="flex flex-wrap gap-3">
        <button
          onClick={onCreateTeam}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          <span>إنشاء فريق جديد</span>
        </button>
        <button
          onClick={() => setShowJoinInput(!showJoinInput)}
          className="btn-secondary flex items-center gap-2"
        >
          <Users className="w-5 h-5" />
          <span>الانضمام بالرابط</span>
        </button>
      </div>

      {/* Join by Link Input */}
      {showJoinInput && (
        <div 
          className="p-4 rounded-xl"
          style={{ backgroundColor: 'var(--color-surface-2)', border: '1px solid var(--color-border)' }}
        >
          <div className="flex gap-3">
            <input
              type="text"
              value={joinLink}
              onChange={(e) => setJoinLink(e.target.value)}
              placeholder="الصق رابط الانضمام هنا..."
              className="input-field px-4 py-2 flex-1"
            />
            <button onClick={handleJoinByLink} className="btn-primary">
              انضمام
            </button>
          </div>
        </div>
      )}

      {/* Teams Grid */}
      {teams.length === 0 ? (
        <div 
          className="text-center py-12 rounded-xl border-2 border-dashed"
          style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)', borderColor: 'var(--color-primary)' }}
        >
          <Users className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--color-primary)' }} />
          <h4 className="text-lg font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
            لا يوجد فريق
          </h4>
          <p className="text-sm mb-4" style={{ color: 'var(--color-muted)' }}>
            أنشئ فريقك أو انضم لفريق موجود
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {teams.map((team) => (
            <div
              key={team.id}
              onClick={() => onSelectTeam(team)}
              className={`p-4 rounded-xl cursor-pointer transition-all border-2 ${
                selectedTeam?.id === team.id ? 'ring-2 ring-offset-2' : ''
              }`}
              style={{ 
                backgroundColor: selectedTeam?.id === team.id ? 'var(--color-primary-soft)' : 'var(--color-surface)',
                borderColor: selectedTeam?.id === team.id ? 'var(--color-primary)' : 'var(--color-border)',
                ringColor: 'var(--color-primary)'
              }}
            >
              <div className="flex items-center gap-3">
                <div 
                  className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: 'var(--color-primary)', color: 'white' }}
                >
                  <Users className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold" style={{ color: 'var(--color-text)' }}>{team.name}</h4>
                  <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
                    {team.members?.length || 0} أعضاء
                  </p>
                </div>
                {selectedTeam?.id === team.id && (
                  <CheckCircle className="w-6 h-6" style={{ color: 'var(--color-success)' }} />
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Next Step Button */}
      {selectedTeam && (
        <div className="flex justify-end pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
          <button
            onClick={onNextStep}
            className="btn-primary flex items-center gap-2"
          >
            <span>المرحلة التالية</span>
            <FileText className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  )
}

// Select Proposal Section Component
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
  const [searchTerm, setSearchTerm] = useState('')

  const filteredProposals = proposals.filter(proposal => 
    proposal.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    proposal.description?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="space-y-6">
      {/* Search */}
      <input
        type="text"
        placeholder="ابحث عن مشروع..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="input-field px-4 py-2 w-full"
      />

      {/* Proposals Grid */}
      {filteredProposals.length === 0 ? (
        <div 
          className="text-center py-12 rounded-xl border-2 border-dashed"
          style={{ backgroundColor: 'rgba(167, 139, 250, 0.1)', borderColor: 'var(--color-accent)' }}
        >
          <FileText className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--color-accent)' }} />
          <h4 className="text-lg font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
            لا توجد مشاريع متاحة
          </h4>
          <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
            لا توجد مشاريع متاحة للاختيار حالياً
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredProposals.map((proposal) => {
            const isSelected = selectedProposal?.id === proposal.id
            return (
              <div
                key={proposal.id}
                className={`p-4 rounded-xl border-2 transition-all ${
                  isSelected ? 'ring-2 ring-offset-2' : 'hover:shadow-lg cursor-pointer'
                }`}
                style={{ 
                  backgroundColor: isSelected ? 'var(--color-primary-soft)' : 'var(--color-surface)',
                  borderColor: isSelected ? 'var(--color-primary)' : 'var(--color-border)',
                  ringColor: 'var(--color-primary)'
                }}
              >
                <h4 className="font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
                  {proposal.title}
                </h4>
                <p className="text-sm mb-4 line-clamp-2" style={{ color: 'var(--color-muted)' }}>
                  {proposal.description}
                </p>
                <div className="flex items-center justify-between">
                  <span 
                    className="px-2 py-0.5 rounded-full text-xs font-medium"
                    style={{
                      backgroundColor: proposal.proposalType === 'General' ? 'var(--color-accent)' : 'var(--color-primary)',
                      color: 'white'
                    }}
                  >
                    {proposal.proposalType === 'General' ? 'عام' : 'خاص بالفريق'}
                  </span>
                  {selectedTeam && !isSelected && (
                    <button
                      onClick={() => onSelectProposalForTeam(proposal, selectedTeam)}
                      className="btn-primary text-sm py-1 px-3"
                    >
                      اختيار
                    </button>
                  )}
                  {isSelected && (
                    <CheckCircle className="w-6 h-6" style={{ color: 'var(--color-success)' }} />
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

// Submit Proposal Section Component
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
        <AlertCircle className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--color-warning)' }} />
        <p style={{ color: 'var(--color-muted)' }}>يرجى اختيار اقتراح أولاً</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Proposal Info */}
      <div 
        className="p-4 rounded-xl"
        style={{ backgroundColor: 'var(--color-surface-2)', border: '1px solid var(--color-border)' }}
      >
        <h4 className="font-semibold mb-2" style={{ color: 'var(--color-text)' }}>{proposal.title}</h4>
        <p className="text-sm" style={{ color: 'var(--color-muted)' }}>{proposal.description}</p>
      </div>

      {/* Submit Button */}
      <div className="flex justify-center">
        <button
          onClick={onSubmit}
          disabled={isLoading || proposal.status !== 'Selected'}
          className="btn-primary flex items-center gap-2 px-8"
        >
          {isLoading ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              <span>جاري التقديم...</span>
            </>
          ) : (
            <>
              <Send className="w-5 h-5" />
              <span>تقديم لرئيس القسم</span>
            </>
          )}
        </button>
      </div>

      {proposal.status !== 'Selected' && (
        <p className="text-center text-sm" style={{ color: 'var(--color-warning)' }}>
          تم تقديم هذا الاقتراح بالفعل أو في حالة أخرى
        </p>
      )}
    </div>
  )
}

// Propose Supervisor Section Component
function ProposeSupervisorSection({
  project,
  selectedTeam,
  staff,
  onSelectProject,
  onProposeSupervisor,
  onSkip
}: {
  project: GraduationProjectDto | null
  selectedTeam: TeamDto | null
  staff: any[]
  onSelectProject: (project: GraduationProjectDto) => void
  onProposeSupervisor: () => void
  onSkip: () => void
}) {
  if (!project) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--color-warning)' }} />
        <p style={{ color: 'var(--color-muted)' }}>لم يتم إنشاء مشروع بعد. يرجى اختيار اقتراح أولاً.</p>
      </div>
    )
  }

  const hasSupervisor = project.supervisors && project.supervisors.length > 0

  return (
    <div className="space-y-6">
      {/* Project Info */}
      <div 
        className="p-4 rounded-xl"
        style={{ backgroundColor: 'var(--color-surface-2)', border: '1px solid var(--color-border)' }}
      >
        <h4 className="font-semibold mb-2" style={{ color: 'var(--color-text)' }}>{project.title}</h4>
        <p className="text-sm" style={{ color: 'var(--color-muted)' }}>{project.description}</p>
      </div>

      {hasSupervisor ? (
        <div 
          className="p-4 rounded-xl flex items-center gap-3"
          style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', border: '1px solid var(--color-success)' }}
        >
          <CheckCircle className="w-6 h-6" style={{ color: 'var(--color-success)' }} />
          <div>
            <p className="font-semibold" style={{ color: 'var(--color-text)' }}>تم اقتراح المشرف</p>
            <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
              {project.supervisors?.[0]?.staffName || 'المشرف'}
            </p>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-3 justify-center">
          <button
            onClick={onProposeSupervisor}
            className="btn-primary flex items-center gap-2"
          >
            <UserCheck className="w-5 h-5" />
            <span>اقتراح مشرف</span>
          </button>
          <button
            onClick={onSkip}
            className="btn-secondary flex items-center gap-2"
          >
            <span>تخطي هذه الخطوة</span>
          </button>
        </div>
      )}
    </div>
  )
}

// Department Head Approval Section Component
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
        <AlertCircle className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--color-warning)' }} />
        <p style={{ color: 'var(--color-muted)' }}>يرجى اختيار اقتراح أولاً</p>
      </div>
    )
  }

  const isApproved = proposal.status === 'DepartmentHeadApproved' || proposal.status === 'Approved'
  const isUnderReview = proposal.status === 'Submitted' || proposal.status === 'UnderReview'

  return (
    <div className="space-y-6">
      {/* Status */}
      <div 
        className="p-6 rounded-xl text-center"
        style={{ 
          backgroundColor: isApproved ? 'rgba(16, 185, 129, 0.1)' : 'rgba(249, 115, 22, 0.1)',
          border: `1px solid ${isApproved ? 'var(--color-success)' : 'var(--color-warning)'}`
        }}
      >
        {isApproved ? (
          <>
            <CheckCircle className="w-16 h-16 mx-auto mb-3" style={{ color: 'var(--color-success)' }} />
            <h4 className="text-xl font-bold mb-2" style={{ color: 'var(--color-success)' }}>
              تمت الموافقة
            </h4>
            <p style={{ color: 'var(--color-muted)' }}>
              تمت موافقة رئيس القسم على الاقتراح
            </p>
          </>
        ) : isUnderReview ? (
          <>
            <Clock className="w-16 h-16 mx-auto mb-3" style={{ color: 'var(--color-warning)' }} />
            <h4 className="text-xl font-bold mb-2" style={{ color: 'var(--color-warning)' }}>
              قيد المراجعة
            </h4>
            <p style={{ color: 'var(--color-muted)' }}>
              الاقتراح قيد مراجعة رئيس القسم
            </p>
          </>
        ) : (
          <>
            <AlertCircle className="w-16 h-16 mx-auto mb-3" style={{ color: 'var(--color-muted)' }} />
            <p style={{ color: 'var(--color-muted)' }}>
              يرجى تقديم الاقتراح لرئيس القسم أولاً
            </p>
          </>
        )}
      </div>
    </div>
  )
}

// Supervisor Approval Section Component
function SupervisorApprovalSection({
  project,
  proposal,
  onApprove
}: {
  project: GraduationProjectDto | null
  proposal: ProjectProposalDto | null
  onApprove: () => void
}) {
  const isApproved = proposal?.status === 'Approved'
  const isPending = proposal?.status === 'DepartmentHeadApproved'

  return (
    <div className="space-y-6">
      <div 
        className="p-6 rounded-xl text-center"
        style={{ 
          backgroundColor: isApproved ? 'rgba(16, 185, 129, 0.1)' : 'rgba(45, 212, 191, 0.1)',
          border: `1px solid ${isApproved ? 'var(--color-success)' : 'var(--color-accent-2)'}`
        }}
      >
        {isApproved ? (
          <>
            <CheckCircle className="w-16 h-16 mx-auto mb-3" style={{ color: 'var(--color-success)' }} />
            <h4 className="text-xl font-bold mb-2" style={{ color: 'var(--color-success)' }}>
              تمت موافقة المشرف
            </h4>
            <p style={{ color: 'var(--color-muted)' }}>
              المشروع جاهز للبدء
            </p>
          </>
        ) : isPending ? (
          <>
            <Clock className="w-16 h-16 mx-auto mb-3" style={{ color: 'var(--color-accent-2)' }} />
            <h4 className="text-xl font-bold mb-2" style={{ color: 'var(--color-accent-2)' }}>
              بانتظار موافقة المشرف
            </h4>
            <p style={{ color: 'var(--color-muted)' }}>
              تم إرسال طلب الإشراف للمشرف المقترح
            </p>
          </>
        ) : (
          <>
            <AlertCircle className="w-16 h-16 mx-auto mb-3" style={{ color: 'var(--color-muted)' }} />
            <p style={{ color: 'var(--color-muted)' }}>
              يجب الحصول على موافقة رئيس القسم أولاً
            </p>
          </>
        )}
      </div>
    </div>
  )
}

// Start Project Section Component
function StartProjectSection({
  project,
  selectedTeam,
  selectedProposal,
  onStart
}: {
  project: GraduationProjectDto | null
  selectedTeam: TeamDto | null
  selectedProposal: ProjectProposalDto | null
  onStart: () => void
}) {
  if (!project) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--color-warning)' }} />
        <p style={{ color: 'var(--color-muted)' }}>لم يتم إنشاء مشروع بعد</p>
      </div>
    )
  }

  const isInProgress = project.status === 'InProgress'
  const canStart = selectedProposal?.status === 'Approved' && project.status !== 'InProgress'

  return (
    <div className="space-y-6">
      {/* Project Summary */}
      <div 
        className="p-4 rounded-xl"
        style={{ backgroundColor: 'var(--color-surface-2)', border: '1px solid var(--color-border)' }}
      >
        <h4 className="font-semibold mb-2" style={{ color: 'var(--color-text)' }}>{project.title}</h4>
        <div className="grid grid-cols-2 gap-4 mt-4 text-sm">
          <div>
            <span style={{ color: 'var(--color-muted)' }}>الفريق: </span>
            <span style={{ color: 'var(--color-text)' }}>{selectedTeam?.name || '-'}</span>
          </div>
          <div>
            <span style={{ color: 'var(--color-muted)' }}>الحالة: </span>
            <span style={{ color: isInProgress ? 'var(--color-success)' : 'var(--color-warning)' }}>
              {isInProgress ? 'قيد التنفيذ' : 'جاهز للبدء'}
            </span>
          </div>
        </div>
      </div>

      {/* Start Button or Status */}
      <div className="flex justify-center">
        {isInProgress ? (
          <div 
            className="flex items-center gap-3 px-6 py-3 rounded-xl"
            style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', border: '1px solid var(--color-success)' }}
          >
            <CheckCircle className="w-6 h-6" style={{ color: 'var(--color-success)' }} />
            <span className="font-semibold" style={{ color: 'var(--color-success)' }}>
              المشروع قيد التنفيذ
            </span>
          </div>
        ) : canStart ? (
          <button onClick={onStart} className="btn-primary flex items-center gap-2 px-8">
            <GraduationCap className="w-5 h-5" />
            <span>بدء المشروع</span>
          </button>
        ) : (
          <p className="text-center" style={{ color: 'var(--color-warning)' }}>
            يجب الحصول على جميع الموافقات قبل بدء المشروع
          </p>
        )}
      </div>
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
        <AlertCircle className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--color-warning)' }} />
        <p style={{ color: 'var(--color-muted)' }}>لم يتم اختيار مشروع</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Add Deliverable Button */}
      <div className="flex justify-end">
        <button
          onClick={onCreateDeliverable}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          <span>تقديم تسليم جديد</span>
        </button>
      </div>

      {/* Deliverables List */}
      {deliverables.length === 0 ? (
        <div 
          className="text-center py-12 rounded-xl border-2 border-dashed"
          style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', borderColor: 'var(--color-success)' }}
        >
          <Package className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--color-success)' }} />
          <h4 className="text-lg font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
            لا توجد تسليمات
          </h4>
          <p className="text-sm mb-4" style={{ color: 'var(--color-muted)' }}>
            ابدأ بتقديم أول تسليم لمشروعك
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {deliverables.map((deliverable) => {
            const hasEvaluations = deliverable.evaluations && deliverable.evaluations.length > 0
            return (
              <div
                key={deliverable.id}
                onClick={() => onSelectDeliverable(deliverable)}
                className="p-4 rounded-xl cursor-pointer transition-all hover:shadow-md border"
                style={{ 
                  backgroundColor: 'var(--color-surface)',
                  borderColor: 'var(--color-border)'
                }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-10 h-10 rounded-lg flex items-center justify-center"
                      style={{ 
                        backgroundColor: hasEvaluations ? 'var(--color-success)' : 'var(--color-primary)',
                        color: 'white'
                      }}
                    >
                      {hasEvaluations ? <CheckCircle className="w-5 h-5" /> : <Package className="w-5 h-5" />}
                    </div>
                    <div>
                      <h4 className="font-semibold" style={{ color: 'var(--color-text)' }}>{deliverable.title}</h4>
                      <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
                        {new Date(deliverable.submittedDate).toLocaleDateString('ar-SA')}
                      </p>
                    </div>
                  </div>
                  <span 
                    className="px-3 py-1 rounded-full text-xs font-medium"
                    style={{
                      backgroundColor: hasEvaluations ? 'rgba(16, 185, 129, 0.15)' : 'rgba(249, 115, 22, 0.15)',
                      color: hasEvaluations ? 'var(--color-success)' : 'var(--color-warning)'
                    }}
                  >
                    {hasEvaluations ? 'تم التقييم' : 'بانتظار التقييم'}
                  </span>
                </div>
              </div>
            )
          })}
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
  const evaluatedDeliverables = deliverables.filter(d => d.evaluations && d.evaluations.length > 0)

  return (
    <div className="space-y-6">
      {evaluatedDeliverables.length === 0 ? (
        <div 
          className="text-center py-12 rounded-xl border-2 border-dashed"
          style={{ backgroundColor: 'rgba(249, 115, 22, 0.1)', borderColor: 'var(--color-warning)' }}
        >
          <FileCheck className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--color-warning)' }} />
          <h4 className="text-lg font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
            لا توجد تقييمات
          </h4>
          <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
            لم يتم تقييم أي تسليمات بعد
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {evaluatedDeliverables.map((deliverable) => (
            <div
              key={deliverable.id}
              className="p-4 rounded-xl border"
              style={{ 
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)'
              }}
            >
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold" style={{ color: 'var(--color-text)' }}>{deliverable.title}</h4>
                <span 
                  className="px-3 py-1 rounded-full text-xs font-semibold"
                  style={{ backgroundColor: 'var(--color-success)', color: 'white' }}
                >
                  تم التقييم
                </span>
              </div>
              {deliverable.evaluations?.map((evaluation, index) => (
                <div 
                  key={index}
                  className="p-3 rounded-lg mt-2"
                  style={{ backgroundColor: 'var(--color-surface-2)' }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
                      الدرجة: {evaluation.score}%
                    </span>
                  </div>
                  {evaluation.comments && (
                    <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
                      {evaluation.comments}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// Schedule Discussion Section Component
function ScheduleDiscussionSection({
  project,
  onSchedule
}: {
  project: GraduationProjectDto | null
  onSchedule: () => void
}) {
  return (
    <div className="space-y-6">
      <div 
        className="p-6 rounded-xl text-center"
        style={{ backgroundColor: 'rgba(167, 139, 250, 0.1)', border: '1px solid var(--color-accent)' }}
      >
        <Clock className="w-16 h-16 mx-auto mb-3" style={{ color: 'var(--color-accent)' }} />
        <h4 className="text-xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>
          تحديد موعد المناقشة
        </h4>
        <p className="text-sm mb-4" style={{ color: 'var(--color-muted)' }}>
          حدد موعداً لمناقشة مشروعك مع لجنة التحكيم
        </p>
        <button onClick={onSchedule} className="btn-primary">
          تحديد الموعد
        </button>
      </div>
    </div>
  )
}

// Completion Section Component
function CompletionSection({
  project
}: {
  project: GraduationProjectDto | null
}) {
  const isCompleted = project?.status === 'Completed'

  return (
    <div className="space-y-6">
      <div 
        className="p-8 rounded-xl text-center"
        style={{ 
          backgroundColor: isCompleted ? 'rgba(16, 185, 129, 0.1)' : 'rgba(167, 139, 250, 0.1)',
          border: `1px solid ${isCompleted ? 'var(--color-success)' : 'var(--color-accent)'}`
        }}
      >
        {isCompleted ? (
          <>
            <Award className="w-20 h-20 mx-auto mb-4" style={{ color: 'var(--color-success)' }} />
            <h4 className="text-2xl font-bold mb-2" style={{ color: 'var(--color-success)' }}>
              🎉 تهانينا!
            </h4>
            <p className="text-lg" style={{ color: 'var(--color-text)' }}>
              تم إكمال مشروع التخرج بنجاح
            </p>
          </>
        ) : (
          <>
            <Award className="w-20 h-20 mx-auto mb-4" style={{ color: 'var(--color-accent)' }} />
            <h4 className="text-xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>
              المرحلة النهائية
            </h4>
            <p style={{ color: 'var(--color-muted)' }}>
              أكمل جميع المراحل السابقة لإتمام مشروعك
            </p>
          </>
        )}
      </div>
    </div>
  )
}
