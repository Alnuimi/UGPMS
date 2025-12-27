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
  AlertCircle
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
  const { t } = useTranslation()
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
  const [showAllSteps, setShowAllSteps] = useState(false)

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
      // Keep previous data while loading new team's projects
      keepPreviousData: true
    }
  )

  // Auto-select first team if available and no team is selected
  React.useEffect(() => {
    if (myTeams && myTeams.length > 0 && !selectedTeam) {
      setSelectedTeam(myTeams[0])
    }
  }, [myTeams, selectedTeam])

  // Get deliverables for selected project (must be before determineCurrentStep)
  const { data: deliverables } = useQuery(
    ['deliverables', selectedProject?.id],
    () => deliverablesService.getByProject(selectedProject!.id),
    { enabled: !!selectedProject?.id }
  )

  // Auto-restore selected proposal and project from loaded data
  React.useEffect(() => {
    if (!selectedTeam || !proposals || !projects) return

    // Find proposal that is selected by this team
    const teamProposal = proposals.find(p => 
      p.assignedTeamId === selectedTeam.id && 
      (p.status === 'Selected' || p.status === 'Submitted' || p.status === 'UnderReview' || 
       p.status === 'DepartmentHeadApproved' || p.status === 'Approved')
    )

    if (teamProposal && !selectedProposal) {
      setSelectedProposal(teamProposal)
    }

    // Find project for this team and proposal
    if (teamProposal) {
      const teamProject = projects.find(p => 
        p.teamId === selectedTeam.id && 
        p.projectProposalId === teamProposal.id
      )

      if (teamProject && !selectedProject) {
        setSelectedProject(teamProject)
      }
    } else if (selectedTeam) {
      // If no proposal found, try to find any project for this team
      const teamProject = projects.find(p => p.teamId === selectedTeam.id)
      if (teamProject && !selectedProject) {
        setSelectedProject(teamProject)
        // Try to find the proposal for this project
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
    // If project is completed, show completion stage
    if (selectedProject?.status === 'Completed') {
      return 'completion'
    }

    // If project is in progress, check deliverables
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

    // Check proposal status to determine stage
    if (selectedProposal) {
      // If proposal is approved, check project status
      if (selectedProposal.status === 'Approved') {
        // Check if project exists
        if (selectedProject) {
          // If project is in progress, we're past supervisor approval
          if (selectedProject.status === 'InProgress' || selectedProject.status === 'Defended') {
            // Already handled above
            return 'startProject'
          }
          // If project exists but not started, check supervisor status
          // If proposal is Approved, supervisor must have approved
          // So we should be at startProject stage
          return 'startProject'
        }
        // Proposal approved but no project yet (shouldn't happen, but handle it)
        return 'supervisorApproval'
      }

      // If department head approved, waiting for supervisor approval
      if (selectedProposal.status === 'DepartmentHeadApproved') {
        return 'supervisorApproval'
      }

      // If submitted or under review, waiting for department head
      if (selectedProposal.status === 'Submitted' || selectedProposal.status === 'UnderReview') {
        return 'departmentHeadApproval'
      }

      // If proposal is selected but not submitted
      if (selectedProposal.status === 'Selected') {
        // Check if supervisor was proposed or skipped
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

    // If proposal is selected but no project yet
    if (selectedProposal) {
      return 'selectProposal'
    }

    // If team exists but no proposal selected
    if (selectedTeam) {
      return 'selectProposal'
    }

    // If proposals exist but no team
    if (proposals && proposals.length > 0) {
      return 'team'
    }

    // Default: start with proposal
    return 'proposal'
  }, [selectedProject, selectedProposal, selectedTeam, proposals, deliverables, supervisorProposalSkipped])

  // Auto-determine and set current step when data is loaded
  React.useEffect(() => {
    // Only auto-set step if we have loaded data
    if (projects !== undefined && proposals !== undefined && myTeams !== undefined) {
      const calculatedStep = determineCurrentStep
      // Only update if different from current to avoid infinite loops
      // Always allow update from initial 'proposal' state
      if (calculatedStep !== activeStep) {
        setActiveStep(calculatedStep)
        // Save to localStorage as backup
        localStorage.setItem('projectLifecycle_activeStep', calculatedStep)
      }
    }
  }, [determineCurrentStep, projects, proposals, myTeams])

  // Restore step from localStorage on mount (as fallback)
  React.useEffect(() => {
    const savedStep = localStorage.getItem('projectLifecycle_activeStep') as Step | null
    if (savedStep && STEPS.some(s => s.id === savedStep)) {
      // Only use saved step if we don't have data yet, otherwise use calculated step
      if (projects === undefined || proposals === undefined || myTeams === undefined) {
        setActiveStep(savedStep)
      }
    }
  }, []) // Only run on mount


  // Mutations
  const selectProposalMutation = useMutation(
    ({ proposalId, teamId }: { proposalId: string; teamId: string }) =>
      projectProposalsService.select(proposalId, { proposalId, teamId }),
    {
      onSuccess: async (_, variables) => {
        queryClient.invalidateQueries('proposals')
        queryClient.invalidateQueries(['graduationProjects', variables.teamId])
        toast.success('تم اختيار الاقتراح وإنشاء المشروع بنجاح')
        
        // Use getProjectsByTeam to get the newly created project
        // This is more reliable than searching by title/description
        try {
          const teamProjects = await graduationProjectsService.getProjectsByTeam(variables.teamId)
          if (teamProjects && teamProjects.length > 0 && selectedProposal) {
            // Find project by matching ProjectProposalId (most reliable)
            const teamProject = teamProjects.find(p => 
              p.projectProposalId === selectedProposal.id
            )
            if (teamProject) {
              setSelectedProject(teamProject)
            } else if (teamProjects.length === 1) {
              // If only one project, use it
              setSelectedProject(teamProjects[0])
            }
          }
        } catch (error) {
          console.error('Error fetching team projects:', error)
          // Fallback: try to fetch team projects again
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
      localStorage.setItem('projectLifecycle_activeStep', step)
    } else if (isTargetCompleted) {
      // السماح بالانتقال إلى أي مرحلة مكتملة
      setActiveStep(step)
      localStorage.setItem('projectLifecycle_activeStep', step)
    } else if (isNextStep && isCurrentCompleted) {
      // السماح بالانتقال للمرحلة التالية إذا كانت المرحلة الحالية مكتملة
      setActiveStep(step)
      localStorage.setItem('projectLifecycle_activeStep', step)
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
          <h2 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>دورة حياة مشروع التخرج</h2>
          <p style={{ color: 'var(--color-muted)' }}>إدارة مشروع التخرج من البداية حتى الإكمال</p>
        </div>
      </div>

      {/* Progress Steps - Responsive View */}
      <div className="card rounded-lg p-4">
        {/* Desktop: Show all steps compactly */}
        <div className="hidden md:block">
          <div className="flex items-center justify-center gap-2 flex-wrap">
            {STEPS.map((step, index) => {
              const Icon = step.icon
              const status = getStepStatus(step.id)
              const isActive = activeStep === step.id
              
              return (
                <div key={step.id} className="flex items-center flex-shrink-0">
                  <div className="flex flex-col items-center" style={{ minWidth: '100px' }}>
                    <button
                      onClick={() => handleStepClick(step.id)}
                      className="relative flex items-center justify-center w-10 h-10 rounded-full transition-all duration-300 focus:outline-none focus:ring-2"
                      style={{
                        backgroundColor: status === 'completed'
                          ? 'var(--color-success)'
                          : status === 'active'
                          ? 'var(--color-primary)'
                          : 'var(--color-border)',
                        color: status === 'upcoming' ? 'var(--color-muted)' : 'white',
                        boxShadow: status !== 'upcoming' ? 'var(--shadow-md)' : 'none',
                        '--tw-ring-color': 'var(--color-primary)',
                        outline: isActive ? '2px solid var(--color-primary)' : 'none',
                        outlineOffset: '2px'
                      } as React.CSSProperties}
                      aria-label={step.title}
                    >
                      <Icon className="w-5 h-5" aria-hidden="true" />
                      {status === 'completed' && (
                        <CheckCircle className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full" style={{ color: 'var(--color-success)', backgroundColor: 'var(--color-surface)' }} aria-hidden="true" />
                      )}
                    </button>
                    <div className="mt-1.5 text-center">
                      <p 
                        className="text-xs font-medium truncate max-w-[90px]"
                        style={{
                          color: isActive ? 'var(--color-primary)' : 'var(--color-muted)'
                        }}
                      >
                        {step.title}
                      </p>
                    </div>
                  </div>
                  {index < STEPS.length - 1 && (
                    <div 
                      className="w-6 h-0.5 mx-1 rounded-full transition-all"
                      style={{
                        backgroundColor: status === 'completed' ? 'var(--color-success)' : 'var(--color-border)'
                      }}
                      aria-hidden="true"
                    />
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Mobile: Show current + previous + next steps */}
        <div className="md:hidden">
          {!showAllSteps ? (
            <div className="flex items-center justify-between">
              {(() => {
                const currentIndex = STEPS.findIndex(s => s.id === activeStep)
                const visibleSteps = []
                
                // Previous step
                if (currentIndex > 0) {
                  visibleSteps.push({ step: STEPS[currentIndex - 1], index: currentIndex - 1 })
                }
                
                // Current step
                visibleSteps.push({ step: STEPS[currentIndex], index: currentIndex })
                
                // Next step
                if (currentIndex < STEPS.length - 1) {
                  visibleSteps.push({ step: STEPS[currentIndex + 1], index: currentIndex + 1 })
                }
                
                return visibleSteps.map(({ step, index }) => {
                  const Icon = step.icon
                  const status = getStepStatus(step.id)
                  const isActive = activeStep === step.id
                  
                  return (
                    <div key={step.id} className="flex items-center flex-1">
                      <div className="flex flex-col items-center flex-1">
                        <button
                          onClick={() => handleStepClick(step.id)}
                          className={`relative flex items-center justify-center w-10 h-10 rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                            status === 'completed'
                              ? 'bg-emerald-500 text-white shadow-md'
                              : status === 'active'
                              ? 'bg-indigo-500 text-white shadow-md'
                              : 'bg-gray-200 text-gray-500'
                          } ${isActive ? 'ring-2 ring-indigo-300' : ''}`}
                          aria-label={step.title}
                        >
                          <Icon className="w-5 h-5" aria-hidden="true" />
                          {status === 'completed' && (
                            <CheckCircle className="absolute -top-0.5 -right-0.5 w-4 h-4 text-emerald-600 bg-white rounded-full" aria-hidden="true" />
                          )}
                        </button>
                        <div className="mt-1.5 text-center">
                          <p className={`text-xs font-medium truncate ${
                            isActive ? 'text-indigo-600' : 'text-gray-600'
                          }`}>
                            {step.title}
                          </p>
                        </div>
                      </div>
                      {index < visibleSteps.length - 1 && (
                        <div className={`w-4 h-0.5 mx-1 rounded-full transition-all ${
                          status === 'completed' ? 'bg-emerald-500' : 'bg-gray-200'
                        }`} aria-hidden="true" />
                      )}
                    </div>
                  )
                })
              })()}
              
              {/* Button to show all steps */}
              <button
                onClick={() => setShowAllSteps(true)}
                className="ml-2 px-3 py-2 text-xs font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 btn-secondary"
                style={{ fontSize: '0.75rem', padding: '0.5rem 0.75rem' }}
                aria-label="عرض كل المراحل"
              >
                <ChevronDown className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>جميع المراحل</h3>
                <button
                  onClick={() => setShowAllSteps(false)}
                  className="text-xs font-medium rounded focus:outline-none focus:ring-2"
                  style={{ 
                    color: 'var(--color-primary)',
                    '--tw-ring-color': 'var(--color-primary)'
                  } as React.CSSProperties}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = 'var(--color-primary-dark)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = 'var(--color-primary)'
                  }}
                  aria-label="إخفاء المراحل"
                >
                  إخفاء
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {STEPS.map((step) => {
                  const Icon = step.icon
                  const status = getStepStatus(step.id)
                  const isActive = activeStep === step.id
                  
                  return (
                    <button
                      key={step.id}
                      onClick={() => {
                        handleStepClick(step.id)
                        setShowAllSteps(false)
                      }}
                      className="flex items-center gap-2 p-2 rounded-lg transition-colors focus:outline-none focus:ring-2 border"
                      style={{
                        backgroundColor: isActive ? 'var(--color-primary-soft)' : 'transparent',
                        borderColor: isActive ? 'var(--color-primary)' : 'var(--color-border)',
                        '--tw-ring-color': 'var(--color-primary)'
                      } as React.CSSProperties}
                      onMouseEnter={(e) => {
                        if (!isActive) {
                          e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isActive) {
                          e.currentTarget.style.backgroundColor = 'transparent'
                        }
                      }}
                    >
                      <div 
                        className="flex items-center justify-center w-8 h-8 rounded-full"
                        style={{
                          backgroundColor: status === 'completed'
                            ? 'var(--color-success)'
                            : status === 'active'
                            ? 'var(--color-primary)'
                            : 'var(--color-border)',
                          color: status === 'upcoming' ? 'var(--color-muted)' : 'white'
                        }}
                      >
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </div>
                      <div className="flex-1 text-right">
                        <p 
                          className="text-xs font-medium"
                          style={{
                            color: isActive ? 'var(--color-primary)' : 'var(--color-text)'
                          }}
                        >
                          {step.title}
                        </p>
                      </div>
                      {status === 'completed' && (
                        <CheckCircle className="w-4 h-4" style={{ color: 'var(--color-success)' }} aria-hidden="true" />
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          )}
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
            // Refresh project data after closing modal to ensure UI is updated
            if (selectedProject?.teamId) {
              await queryClient.invalidateQueries(['graduationProjects', selectedProject.teamId])
              await queryClient.invalidateQueries(['teamProjects', selectedProject.teamId])
              // Refetch to update selectedProject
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
              // Auto-navigate to next step (deliverables)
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
          <h3 className="text-2xl font-bold" style={{ color: 'var(--color-text)' }}>المرحلة 1: اقتراح المشروع</h3>
          <p className="mt-1" style={{ color: 'var(--color-muted)' }}>ابدأ بإنشاء اقتراح مشروع جديد</p>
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
      <div className="card rounded-xl shadow-lg p-4 space-y-4">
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
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>نوع الاقتراح</label>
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
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>الحالة</label>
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
        <div className="text-sm" style={{ color: 'var(--color-muted)' }}>
          عرض {filteredProposals.length} من {proposals.length} اقتراح
        </div>
      </div>

      {proposals.length === 0 ? (
        <div className="text-center py-12 rounded-xl border-2 border-dashed" style={{ backgroundColor: 'var(--color-accent)', opacity: 0.1, borderColor: 'var(--color-accent)' }}>
          <FileText className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--color-accent)' }} />
          <h4 className="text-xl font-semibold mb-2" style={{ color: 'var(--color-text)' }}>لا يوجد اقتراحات</h4>
          <p className="mb-6" style={{ color: 'var(--color-muted)' }}>ابدأ بإنشاء اقتراح مشروع جديد</p>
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
                  className="card hover:shadow-lg transition-all cursor-pointer border-2"
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'var(--color-accent)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'var(--color-border)'
                  }}
                >
                  <div className="flex justify-between items-start mb-3">
                    <h4 className="text-lg font-bold" style={{ color: 'var(--color-text)' }}>{proposal.title}</h4>
                    <span 
                      className="px-2 py-1 rounded-full text-xs font-semibold"
                      style={{
                        backgroundColor: proposal.proposalType === 'General' ? 'var(--color-accent)' : 'var(--color-primary)',
                        color: 'white',
                        opacity: 0.1
                      }}
                    >
                      {proposal.proposalType === 'General' ? 'عام' : 'خاص بالفريق'}
                    </span>
                  </div>
                  <p className="text-sm mb-4 line-clamp-3" style={{ color: 'var(--color-muted)' }}>{proposal.description}</p>
                  <div className="flex items-center justify-between">
                    <span 
                      className="px-2 py-1 rounded-full text-xs font-semibold"
                      style={
                        statusInfo?.color === 'green' 
                          ? { backgroundColor: 'var(--color-success)', color: 'white', opacity: 0.1 }
                          : statusInfo?.color === 'blue'
                          ? { backgroundColor: 'var(--color-primary)', color: 'white', opacity: 0.1 }
                          : statusInfo?.color === 'yellow'
                          ? { backgroundColor: 'var(--color-warning)', color: 'white', opacity: 0.1 }
                          : statusInfo?.color === 'red'
                          ? { backgroundColor: 'var(--color-danger)', color: 'white', opacity: 0.1 }
                          : { backgroundColor: 'var(--color-surface-2)', color: 'var(--color-muted)', border: '1px solid var(--color-border)' }
                      }
                    >
                      {statusInfo?.label || proposal.status}
                    </span>
                    <span className="text-xs" style={{ color: 'var(--color-muted)' }}>
                      {proposal.proposedByStaffName || proposal.proposedByName || 'غير محدد'}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
          
          {/* زر الانتقال للمرحلة التالية */}
          <div className="flex justify-end pt-6 border-t" style={{ borderColor: 'var(--color-border)' }}>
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
        <div className="card rounded-2xl shadow-lg border-2 overflow-hidden" style={{ borderColor: 'var(--color-primary-soft)' }}>
          {/* Team Header */}
          <div className="px-6 py-4" style={{ backgroundColor: 'var(--color-primary)' }}>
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
                    <p className="text-sm mt-1" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>{currentTeam.projectTitle}</p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span 
                  className="px-4 py-2 rounded-full text-sm font-semibold"
                  style={{
                    backgroundColor: isTeamComplete ? 'var(--color-success)' : 'rgba(255, 255, 255, 0.2)',
                    color: 'white',
                    backdropFilter: isTeamComplete ? 'none' : 'blur(4px)'
                  }}
                >
                  {currentTeam.currentMemberCount}/{currentTeam.maxMembers} عضو
                </span>
              </div>
            </div>
          </div>

          {/* Team Content */}
          <div className="p-6 space-y-6">
            {/* Members List */}
            <div>
              <h5 className="text-sm font-semibold mb-3 flex items-center gap-2" style={{ color: 'var(--color-text)' }}>
                <Users className="w-4 h-4" />
                أعضاء الفريق
              </h5>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentTeam.members.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center gap-3 p-3 rounded-lg border"
                    style={{
                      backgroundColor: member.role === 'Leader' ? 'var(--color-primary-soft)' : 'var(--color-surface-2)',
                      borderColor: member.role === 'Leader' ? 'var(--color-primary)' : 'var(--color-border)'
                    }}
                  >
                    <div 
                      className="w-10 h-10 rounded-full flex items-center justify-center font-semibold"
                      style={{
                        backgroundColor: member.role === 'Leader' ? 'var(--color-primary)' : 'var(--color-border)',
                        color: member.role === 'Leader' ? 'white' : 'var(--color-text)'
                      }}
                    >
                      {member.studentName?.[0] || '?'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate" style={{ color: 'var(--color-text)' }}>
                        {member.studentName || 'غير محدد'}
                      </p>
                      <p className="text-xs" style={{ color: 'var(--color-muted)' }}>
                        {member.studentNumber || 'N/A'}
                        {member.role === 'Leader' && (
                          <span className="mr-2 px-2 py-0.5 rounded-full text-xs font-semibold" style={{ backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-primary-dark)' }}>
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
            <div className="rounded-lg p-4 border" style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
              <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
                رابط الانضمام
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={currentTeam.joinLink}
                  readOnly
                  className="input-field flex-1 text-sm"
                />
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(currentTeam.joinLink)
                    toast.success('تم نسخ الرابط')
                  }}
                  className="btn-primary px-4 py-2 text-sm font-medium whitespace-nowrap"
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
  const queryClient = useQueryClient()

  // Fetch team projects if no project is selected
  const { data: teamProjects, isLoading: isLoadingProjects } = useQuery<GraduationProjectDto[]>(
    ['teamProjects', selectedTeam?.id],
    () => {
      if (!selectedTeam?.id) {
        throw new Error('Team ID is required')
      }
      return graduationProjectsService.getProjectsByTeam(selectedTeam.id)
    },
    {
      enabled: !project && !!selectedTeam?.id,
      onError: (error: any) => {
        console.error('Error fetching team projects:', error)
      },
    }
  )

  // If no project is selected, show list of available projects
  if (!project) {
    if (!selectedTeam) {
      return (
        <div className="text-center py-12">
          <GraduationCap className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h4 className="text-xl font-semibold text-gray-700 mb-2">يرجى اختيار فريق أولاً</h4>
          <p className="text-gray-500">اختر فريق من المرحلة السابقة</p>
        </div>
      )
    }

    if (isLoadingProjects) {
      return (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto mb-4"></div>
          <p className="text-gray-600">جاري تحميل المشاريع...</p>
        </div>
      )
    }

    if (!teamProjects || teamProjects.length === 0) {
      return (
        <div className="text-center py-12">
          <GraduationCap className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h4 className="text-xl font-semibold text-gray-700 mb-2">لا توجد مشاريع متاحة</h4>
          <p className="text-gray-500 mb-4">لم يتم إنشاء أي مشروع للفريق بعد</p>
          <p className="text-sm text-gray-400">يرجى اختيار اقتراح مشروع من المرحلة السابقة أولاً</p>
        </div>
      )
    }

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-2xl font-bold text-gray-900">المرحلة 4: اقتراح المشرف (اختياري)</h3>
            <p className="text-gray-600 mt-1">اختر مشروع لاقتراح مشرف له</p>
            <p className="text-sm text-gray-500 mt-1">يمكنك تخطي هذه المرحلة وترك اختيار المشرف لرئيس القسم</p>
          </div>
          <button
            onClick={onSkip}
            className="btn-secondary flex items-center space-x-2 space-x-reverse"
          >
            <span>تخطي</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(teamProjects || []).map((teamProject: GraduationProjectDto) => {
            const statusInfo = PROJECT_STATUSES.find(s => s.value === teamProject.status)
            const hasSupervisors = teamProject.supervisors && teamProject.supervisors.length > 0
            const isSelected = false // Always false when project is null (we're in the !project block)
            
            return (
              <div
                key={teamProject.id}
                onClick={() => onSelectProject(teamProject)}
                className={`card hover:shadow-lg transition-all cursor-pointer border-2 ${
                  isSelected
                    ? 'border-orange-500 bg-orange-50'
                    : 'hover:border-orange-300'
                }`}
              >
                <div className="flex justify-between items-start mb-3">
                  <h4 className="text-lg font-bold text-gray-900 line-clamp-2">{teamProject.title}</h4>
                  {hasSupervisors && (
                    <span className="px-2 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-700 whitespace-nowrap">
                      {teamProject.supervisors.length} مشرف
                    </span>
                  )}
                </div>
                <p className="text-gray-600 text-sm mb-4 line-clamp-3">{teamProject.description}</p>
                <div className="flex items-center justify-between mb-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                    statusInfo?.color === 'green' ? 'bg-green-100 text-green-700' :
                    statusInfo?.color === 'blue' ? 'bg-blue-100 text-blue-700' :
                    statusInfo?.color === 'yellow' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {statusInfo?.label || teamProject.status}
                  </span>
                  <span className="text-xs text-gray-500">
                    {new Date(teamProject.createdDate).toLocaleDateString('ar-SA')}
                  </span>
                </div>
                {hasSupervisors && (
                  <div className="mb-4 pt-4 border-t border-gray-200">
                    <p className="text-xs font-semibold text-gray-700 mb-2">المشرفون المقترحون:</p>
                    <div className="space-y-2">
                      {teamProject.supervisors.map((supervisor) => (
                        <div key={supervisor.id} className="flex items-center justify-between text-xs">
                          <span className="text-gray-700">{supervisor.staffName || 'غير محدد'}</span>
                          <span className="px-2 py-1 rounded-full bg-yellow-100 text-yellow-700">
                            في انتظار الموافقة
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onSelectProject(teamProject)
                    // Open propose supervisor modal after project is selected
                    setTimeout(() => {
                      onProposeSupervisor()
                    }, 100)
                  }}
                  className="btn-primary w-full mt-4"
                >
                  {hasSupervisors ? 'إضافة مشرف آخر' : 'اقتراح مشرف'}
                </button>
              </div>
            )
          })}
        </div>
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
        {project.supervisors.length === 0 && (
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
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-700">
                  في انتظار الموافقة
                </span>
              </div>
            </div>
          ))}
          
          {/* Action buttons when supervisor is proposed */}
          <div className="flex items-center justify-end space-x-2 space-x-reverse pt-4 border-t border-gray-200">
            <button
              onClick={onProposeSupervisor}
              className="btn-secondary flex items-center space-x-2 space-x-reverse"
            >
              <span>تغيير المشرف</span>
            </button>
            <button
              onClick={onSkip}
              className="btn-primary flex items-center space-x-2 space-x-reverse"
            >
              <span>الانتقال للمرحلة التالية</span>
            </button>
          </div>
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
  selectedTeam,
  selectedProposal,
  onStart,
  onNavigateToDeliverables
}: {
  project: GraduationProjectDto | null
  selectedTeam: TeamDto | null
  selectedProposal: ProjectProposalDto | null
  onStart: () => void
  onNavigateToDeliverables?: () => void
}) {
  const { t, dir } = useTranslation()
  const [activeTab, setActiveTab] = useState<'project' | 'team' | 'supervisor' | 'proposal'>('project')
  const [expandedAccordion, setExpandedAccordion] = useState<{ [key: string]: boolean }>({ project: true })
  const [expandedDescriptions, setExpandedDescriptions] = useState<{ [key: string]: boolean }>({})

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

  if (!project) {
    return (
      <div className="text-center py-12">
        <GraduationCap className="w-16 h-16 mx-auto text-gray-400 mb-4" aria-hidden="true" />
        <h4 className="text-xl font-semibold text-gray-700 mb-2">{t('startProject.selectProjectFirst')}</h4>
      </div>
    )
  }

  const statusInfo = PROJECT_STATUSES.find(s => s.value === project.status)
  const proposalStatusInfo = proposal ? PROPOSAL_STATUSES.find(s => s.value === proposal.status) : null
  const primarySupervisor = project.supervisors && project.supervisors.length > 0 ? project.supervisors[0] : null

  // Check if project is already started
  const isProjectStarted = project.status === 'InProgress' || project.status === 'Completed'
  
  // Check requirements
  // If project is already started (InProgress), consider it as "approved" for requirements display
  // This fixes the issue where InProgress projects show "project not approved" in requirements
  const isProjectApproved = project.status === 'Approved' || isProjectStarted
  const hasSupervisor = project.supervisors && project.supervisors.length > 0
  const isProposalApproved = proposal ? proposal.status === 'Approved' : true

  const requirements = [
    { id: 'projectApproved', label: t('startProject.requirementApproved'), met: isProjectApproved },
    { id: 'supervisor', label: t('startProject.requirementSupervisor'), met: hasSupervisor },
    { id: 'proposalApproved', label: t('startProject.requirementProposalApproved'), met: isProposalApproved }
  ]
  const completedCount = requirements.filter(r => r.met).length
  const totalCount = requirements.length
  
  // Can only start if project is Approved (not InProgress) and all requirements are met
  const canStart = !isProjectStarted && project.status === 'Approved' && hasSupervisor && isProposalApproved
  const missingRequirements = requirements.filter(r => !r.met).map(r => r.label)

  const toggleDescription = (key: string) => {
    setExpandedDescriptions(prev => ({ ...prev, [key]: !prev[key] }))
  }

  const toggleAccordion = (key: string) => {
    setExpandedAccordion(prev => ({ ...prev, [key]: !prev[key] }))
  }

  // Render content for each section (reusable for Tabs and Accordion)
  const renderProjectInfo = () => (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-2">
        <span className="text-sm font-semibold text-gray-600">{t('startProject.projectTitle')}:</span>
        <p className="text-sm font-medium text-gray-900 break-words">{project.title}</p>
      </div>
      {project.description && (
        <div>
          <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-2 mb-1">
            <span className="text-sm font-semibold text-gray-600">{t('startProject.projectDescription')}:</span>
            <div>
              <p className={`text-sm text-gray-700 break-words ${expandedDescriptions.project ? '' : 'line-clamp-2'}`}>
                {project.description}
              </p>
              {project.description.length > 100 && (
                <button
                  onClick={() => toggleDescription('project')}
                  className="text-xs text-indigo-600 hover:text-indigo-700 mt-1 focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded"
                  aria-label={expandedDescriptions.project ? t('common.collapse') : t('common.expand')}
                >
                  {expandedDescriptions.project ? t('common.showLess') : t('common.showMore')}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )

  const renderTeamInfo = () => {
    if (!project.teamId) return null
    if (isLoadingTeam) return <div className="text-sm text-gray-600">{t('startProject.loading')}</div>
    if (!team) return <div className="text-sm text-gray-600">{t('startProject.noTeamInfo')}</div>
    
    return (
      <div className="space-y-3">
        {team.leaderName && (
          <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-2">
            <span className="text-sm font-semibold text-gray-600">{t('startProject.teamLeader')}:</span>
            <span className="text-sm text-gray-900 break-words">{team.leaderName}</span>
          </div>
        )}
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-gray-600">{t('startProject.memberCount')}:</span>
          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
            team.currentMemberCount === team.maxMembers ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
          }`}>
            {team.currentMemberCount} / {team.maxMembers}
          </span>
        </div>
        {team.members && team.members.length > 0 && (
          <div>
            <p className="text-sm font-semibold text-gray-600 mb-2">{t('startProject.teamMembers')}:</p>
            <div className="space-y-2">
              {team.members.map((member) => (
                <div key={member.id} className="flex items-center justify-between bg-gray-50 rounded p-2">
                  <span className="text-sm text-gray-900 break-words">
                    {member.studentName || member.studentNumber || (dir === 'rtl' ? 'عضو' : 'Member')}
                  </span>
                  {member.role && (
                    <span className="px-2 py-0.5 rounded text-xs font-semibold bg-indigo-100 text-indigo-700">
                      {member.role === 'Leader' ? t('startProject.leader') : t('startProject.member')}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    )
  }

  const renderSupervisorInfo = () => {
    if (!primarySupervisor) return null
    
    return (
      <div className="space-y-3">
        {primarySupervisor.staffName && (
          <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-2">
            <span className="text-sm font-semibold text-gray-600">{t('startProject.supervisorName')}:</span>
            <p className="text-sm font-medium text-gray-900 break-words">{primarySupervisor.staffName}</p>
          </div>
        )}
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-gray-600">{t('startProject.supervisorRole')}:</span>
          <span className="px-2 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">
            {primarySupervisor.role === 'Primary' ? t('startProject.primary') : t('startProject.secondary')}
          </span>
        </div>
        {primarySupervisor.assignedDate && (
          <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-2">
            <span className="text-sm font-semibold text-gray-600">{t('startProject.supervisorAssignedDate')}:</span>
            <span className="text-sm text-gray-700">
              {new Date(primarySupervisor.assignedDate).toLocaleDateString('ar-SA')}
            </span>
          </div>
        )}
      </div>
    )
  }

  const renderProposalInfo = () => {
    if (!project.projectProposalId) return null
    if (isLoadingProposal) return <div className="text-sm text-gray-600">{t('startProject.loading')}</div>
    if (!proposal) return <div className="text-sm text-gray-600">{t('startProject.noProposalInfo')}</div>
    
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-2">
          <span className="text-sm font-semibold text-gray-600">{t('startProject.proposalTitle')}:</span>
          <p className="text-sm font-medium text-gray-900 break-words">{proposal.title}</p>
        </div>
        {proposal.description && (
          <div>
            <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-2 mb-1">
              <span className="text-sm font-semibold text-gray-600">{t('startProject.proposalDescription')}:</span>
              <div>
                <p className={`text-sm text-gray-700 break-words ${expandedDescriptions.proposal ? '' : 'line-clamp-2'}`}>
                  {proposal.description}
                </p>
                {proposal.description.length > 100 && (
                  <button
                    onClick={() => toggleDescription('proposal')}
                    className="text-xs text-purple-600 hover:text-purple-700 mt-1 focus:outline-none focus:ring-2 focus:ring-purple-500 rounded"
                    aria-label={expandedDescriptions.proposal ? t('common.collapse') : t('common.expand')}
                  >
                    {expandedDescriptions.proposal ? t('common.showLess') : t('common.showMore')}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          {proposalStatusInfo && (
            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
              proposal.status === 'Approved' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
            }`}>
              {proposalStatusInfo.label}
            </span>
          )}
          {proposal.proposalType && (
            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
              proposal.proposalType === 'General' ? 'bg-purple-100 text-purple-700' : 'bg-indigo-100 text-indigo-700'
            }`}>
              {proposal.proposalType === 'General' ? t('supervisorApproval.general') : t('supervisorApproval.teamSpecific')}
            </span>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* 1) Header with Summary Bar */}
      <div className="space-y-4">
        <div>
          <h2 className="text-3xl font-bold" style={{ color: 'var(--color-text)' }}>{t('startProject.title')}</h2>
          <p className="mt-2" style={{ color: 'var(--color-muted)' }}>{t('startProject.description')}</p>
        </div>

        {/* Summary Bar - 4 Key Fields */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="card rounded-lg p-3 shadow-sm border" style={{ borderColor: 'var(--color-border)' }}>
            <p className="text-xs mb-1" style={{ color: 'var(--color-muted)' }}>{t('startProject.projectStatus')}</p>
            {statusInfo && (
              <span 
                className="inline-block px-2 py-1 rounded-full text-xs font-semibold"
                style={
                  project.status === 'Approved' 
                    ? { backgroundColor: 'var(--color-success)', color: 'white', opacity: 0.1 }
                    : project.status === 'InProgress'
                    ? { backgroundColor: 'var(--color-primary)', color: 'white', opacity: 0.1 }
                    : { backgroundColor: 'var(--color-surface-2)', color: 'var(--color-muted)', border: '1px solid var(--color-border)' }
                }
              >
                {statusInfo.label}
              </span>
            )}
          </div>
          {proposal && (
            <div className="card rounded-lg p-3 shadow-sm border" style={{ borderColor: 'var(--color-border)' }}>
              <p className="text-xs mb-1" style={{ color: 'var(--color-muted)' }}>{t('startProject.proposalStatus')}</p>
              {proposalStatusInfo && (
                <span 
                  className="inline-block px-2 py-1 rounded-full text-xs font-semibold"
                  style={
                    proposal.status === 'Approved' 
                      ? { backgroundColor: 'var(--color-success)', color: 'white', opacity: 0.1 }
                      : { backgroundColor: 'var(--color-surface-2)', color: 'var(--color-muted)', border: '1px solid var(--color-border)' }
                  }
                >
                  {proposalStatusInfo.label}
                </span>
              )}
            </div>
          )}
          <div className="card rounded-lg p-3 shadow-sm border" style={{ borderColor: 'var(--color-border)' }}>
            <p className="text-xs mb-1" style={{ color: 'var(--color-muted)' }}>{t('startProject.createdDate')}</p>
            <p className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
              {new Date(project.createdDate).toLocaleDateString('ar-SA', { day: 'numeric', month: 'short', year: 'numeric' })}
            </p>
          </div>
          {project.submissionDate && (
            <div className="card rounded-lg p-3 shadow-sm border" style={{ borderColor: 'var(--color-border)' }}>
              <p className="text-xs mb-1" style={{ color: 'var(--color-muted)' }}>{t('startProject.submissionDate')}</p>
              <p className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
                {new Date(project.submissionDate).toLocaleDateString('ar-SA', { day: 'numeric', month: 'short', year: 'numeric' })}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* 3) Main Content: Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Mobile: Requirements + CTA (appear first) */}
        <div className="lg:col-span-1 md:hidden order-2 lg:order-1">
          <div className="space-y-4 mb-6">
            {/* Requirements Checklist */}
            <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">{t('startProject.requirements')}</h3>
                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                  completedCount === totalCount ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                }`}>
                  {completedCount} / {totalCount}
                </span>
              </div>
              
              {completedCount < totalCount && (
                <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-sm font-semibold text-yellow-800 mb-1">{t('startProject.missingRequirements')}:</p>
                  <ul className="space-y-1">
                    {missingRequirements.map((req, index) => (
                      <li key={index} className="flex items-center gap-2 text-sm text-yellow-700">
                        <XCircle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <ul className="space-y-3">
                {requirements.map((req) => (
                  <li key={req.id} className="flex items-start gap-3">
                    {req.met ? (
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" aria-hidden="true" />
                    ) : (
                      <Circle className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
                    )}
                    <span className={`text-sm flex-1 ${req.met ? 'text-gray-900' : 'text-gray-500'}`}>
                      {req.label}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Primary CTA Button - Mobile */}
            {isProjectStarted ? (
              <div className="space-y-3">
                <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle className="w-5 h-5 text-indigo-600 flex-shrink-0" aria-hidden="true" />
                    <p className="text-sm font-semibold text-indigo-900">
                      {t('startProject.projectInProgress') || 'المشروع قيد التنفيذ'}
                    </p>
                  </div>
                  <p className="text-xs text-indigo-700 mb-3">
                    {t('startProject.projectStartedMessage') || 'تم بدء المشروع بنجاح. يمكنك الآن البدء في تقديم التسليمات.'}
                  </p>
                  {onNavigateToDeliverables && (
                    <button
                      onClick={onNavigateToDeliverables}
                      className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md hover:shadow-lg transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                      aria-label={t('startProject.goToDeliverables') || 'الانتقال إلى تقديم التسليمات'}
                    >
                      <Package className="w-4 h-4" aria-hidden="true" />
                      <span>{t('startProject.goToDeliverables') || 'الانتقال إلى تقديم التسليمات'}</span>
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <>
                <button
                  onClick={onStart}
                  disabled={!canStart}
                  className={`w-full flex items-center justify-center gap-2 px-6 py-4 rounded-lg font-semibold text-white shadow-lg transition-all min-h-[44px] ${
                    canStart
                      ? 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2'
                      : 'bg-gray-400 cursor-not-allowed'
                  }`}
                  aria-label={t('startProject.startButton')}
                  aria-disabled={!canStart}
                >
                  <GraduationCap className="w-5 h-5" aria-hidden="true" />
                  <span>{t('startProject.startButton')}</span>
                </button>
                {!canStart && (
                  <p className="text-xs text-gray-500 text-center">
                    {t('startProject.completeRequirementsFirst')}
                  </p>
                )}
              </>
            )}
          </div>
        </div>

        {/* Main Content Column - Tabs (Desktop) / Accordion (Mobile) */}
        <div className="lg:col-span-2 order-1 lg:order-2">
          {/* Desktop: Tabs */}
          <div className="hidden md:block">
            <div className="border-b" style={{ borderColor: 'var(--color-border)' }} role="tablist" aria-label="تفاصيل المشروع">
              <div className={`flex ${dir === 'rtl' ? 'space-x-reverse' : ''} space-x-1 overflow-x-auto`}>
                {[
                  { id: 'project', label: t('startProject.projectInfo'), icon: GraduationCap },
                  { id: 'team', label: t('startProject.teamInfo'), icon: Users },
                  { id: 'supervisor', label: t('startProject.supervisorInfo'), icon: UserCheck },
                  { id: 'proposal', label: t('startProject.proposalInfo'), icon: FileText }
                ].map((tab) => {
                  const Icon = tab.icon
                  const isActive = activeTab === tab.id
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      role="tab"
                      aria-selected={isActive}
                      aria-controls={`tabpanel-${tab.id}`}
                      id={`tab-${tab.id}`}
                      className="px-4 py-3 text-sm font-medium border-b-2 transition-colors focus:outline-none focus:ring-2 rounded-t-lg"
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
                      <div className="flex items-center gap-2">
                        <Icon className="w-4 h-4 transition-colors" style={{ color: isActive ? 'var(--color-primary)' : 'var(--color-muted)' }} aria-hidden="true" />
                        <span>{tab.label}</span>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Tab Panels */}
            <div className="mt-4">
              <div
                role="tabpanel"
                id="tabpanel-project"
                aria-labelledby="tab-project"
                className={`card rounded-lg p-5 shadow-sm border ${activeTab === 'project' ? '' : 'hidden'}`}
                style={{ borderColor: 'var(--color-border)' }}
              >
                <div className={`flex items-center mb-4 ${dir === 'rtl' ? 'space-x-reverse space-x-2' : 'space-x-2'}`}>
                  <GraduationCap className="w-5 h-5 flex-shrink-0" style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
                  <h3 className="text-lg font-semibold" style={{ color: 'var(--color-text)' }}>{t('startProject.projectInfo')}</h3>
                </div>
                {renderProjectInfo()}
              </div>

              {project.teamId && (
                <div
                  role="tabpanel"
                  id="tabpanel-team"
                  aria-labelledby="tab-team"
                  className={`card rounded-lg p-5 shadow-sm border ${activeTab === 'team' ? '' : 'hidden'}`}
                  style={{ borderColor: 'var(--color-border)' }}
                >
                  <div className={`flex items-center mb-4 ${dir === 'rtl' ? 'space-x-reverse space-x-2' : 'space-x-2'}`}>
                    <Users className="w-5 h-5 flex-shrink-0" style={{ color: 'var(--color-accent)' }} aria-hidden="true" />
                    <h3 className="text-lg font-semibold" style={{ color: 'var(--color-text)' }}>{t('startProject.teamInfo')}</h3>
                  </div>
                  {renderTeamInfo()}
                </div>
              )}

              {primarySupervisor && (
                <div
                  role="tabpanel"
                  id="tabpanel-supervisor"
                  aria-labelledby="tab-supervisor"
                  className={`card rounded-lg p-5 shadow-sm border ${activeTab === 'supervisor' ? '' : 'hidden'}`}
                  style={{ borderColor: 'var(--color-border)' }}
                >
                  <div className={`flex items-center mb-4 ${dir === 'rtl' ? 'space-x-reverse space-x-2' : 'space-x-2'}`}>
                    <UserCheck className="w-5 h-5 flex-shrink-0" style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
                    <h3 className="text-lg font-semibold" style={{ color: 'var(--color-text)' }}>{t('startProject.supervisorInfo')}</h3>
                  </div>
                  {renderSupervisorInfo()}
                </div>
              )}

              {project.projectProposalId && (
                <div
                  role="tabpanel"
                  id="tabpanel-proposal"
                  aria-labelledby="tab-proposal"
                  className={`card rounded-lg p-5 shadow-sm border ${activeTab === 'proposal' ? '' : 'hidden'}`}
                  style={{ borderColor: 'var(--color-border)' }}
                >
                  <div className={`flex items-center mb-4 ${dir === 'rtl' ? 'space-x-reverse space-x-2' : 'space-x-2'}`}>
                    <FileText className="w-5 h-5 flex-shrink-0" style={{ color: 'var(--color-accent)' }} aria-hidden="true" />
                    <h3 className="text-lg font-semibold" style={{ color: 'var(--color-text)' }}>{t('startProject.proposalInfo')}</h3>
                  </div>
                  {renderProposalInfo()}
                </div>
              )}
            </div>
          </div>

          {/* Mobile: Accordion (appears after Requirements + CTA) */}
          <div className="md:hidden space-y-3">
            {[
              { id: 'project', label: t('startProject.projectInfo'), icon: GraduationCap, render: renderProjectInfo },
              { id: 'team', label: t('startProject.teamInfo'), icon: Users, render: renderTeamInfo, condition: project.teamId },
              { id: 'supervisor', label: t('startProject.supervisorInfo'), icon: UserCheck, render: renderSupervisorInfo, condition: primarySupervisor },
              { id: 'proposal', label: t('startProject.proposalInfo'), icon: FileText, render: renderProposalInfo, condition: project.projectProposalId }
            ].filter(item => {
              if (item.condition === undefined) return true
              return !!item.condition
            }).map((item) => {
              const Icon = item.icon
              const isExpanded = expandedAccordion[item.id]
              return (
                <div key={item.id} className="card rounded-lg shadow-sm border" style={{ borderColor: 'var(--color-border)' }}>
                  <button
                    onClick={() => toggleAccordion(item.id)}
                    className="w-full flex items-center justify-between p-4 min-h-[44px] focus:outline-none focus:ring-2 rounded-lg transition-colors"
                    style={{ focusRingColor: 'var(--color-primary)' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent'
                    }}
                    aria-expanded={isExpanded}
                    aria-controls={`accordion-content-${item.id}`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-5 h-5 flex-shrink-0" style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
                      <span className="text-lg font-semibold" style={{ color: 'var(--color-text)' }}>{item.label}</span>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="w-5 h-5 flex-shrink-0" style={{ color: 'var(--color-muted)' }} aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-5 h-5 flex-shrink-0" style={{ color: 'var(--color-muted)' }} aria-hidden="true" />
                    )}
                  </button>
                  {isExpanded && (
                    <div id={`accordion-content-${item.id}`} className="px-4 pb-4">
                      {item.render()}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Desktop: Sticky Sidebar */}
        <div className="lg:col-span-1 hidden md:block lg:sticky lg:top-6">
          <div className="space-y-4">
            {/* Requirements Checklist */}
            <div className="card rounded-lg p-5 shadow-sm border" style={{ borderColor: 'var(--color-border)' }}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold" style={{ color: 'var(--color-text)' }}>{t('startProject.requirements')}</h3>
                <span 
                  className="px-2 py-1 rounded-full text-xs font-semibold"
                  style={{
                    backgroundColor: completedCount === totalCount ? 'var(--color-success)' : 'var(--color-warning)',
                    color: 'white',
                    opacity: completedCount === totalCount ? 0.1 : 0.1
                  }}
                >
                  {completedCount} / {totalCount}
                </span>
              </div>
              
              {completedCount < totalCount && (
                <div className="mb-4 p-3 rounded-lg border" style={{ backgroundColor: 'var(--color-warning)', opacity: 0.1, borderColor: 'var(--color-warning)' }}>
                  <p className="text-sm font-semibold mb-1" style={{ color: 'var(--color-warning)' }}>{t('startProject.missingRequirements')}:</p>
                  <ul className="space-y-1">
                    {missingRequirements.map((req, index) => (
                      <li key={index} className="flex items-center gap-2 text-sm" style={{ color: 'var(--color-warning)' }}>
                        <XCircle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <ul className="space-y-3">
                {requirements.map((req) => (
                  <li key={req.id} className="flex items-start gap-3">
                    {req.met ? (
                      <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: 'var(--color-success)' }} aria-hidden="true" />
                    ) : (
                      <Circle className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: 'var(--color-border)' }} aria-hidden="true" />
                    )}
                    <span className="text-sm flex-1" style={{ color: req.met ? 'var(--color-text)' : 'var(--color-muted)' }}>
                      {req.label}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Primary CTA Button - Desktop */}
            {isProjectStarted ? (
              <div className="space-y-3">
                <div className="rounded-lg p-4 border" style={{ backgroundColor: 'var(--color-primary-soft)', borderColor: 'var(--color-primary)' }}>
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle className="w-5 h-5 flex-shrink-0" style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
                    <p className="text-sm font-semibold" style={{ color: 'var(--color-primary-dark)' }}>
                      {t('startProject.projectInProgress') || 'المشروع قيد التنفيذ'}
                    </p>
                  </div>
                  <p className="text-xs mb-3" style={{ color: 'var(--color-primary-dark)' }}>
                    {t('startProject.projectStartedMessage') || 'تم بدء المشروع بنجاح. يمكنك الآن البدء في تقديم التسليمات.'}
                  </p>
                  {onNavigateToDeliverables && (
                    <button
                      onClick={onNavigateToDeliverables}
                      className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-semibold text-white shadow-md hover:shadow-lg transition-all focus:outline-none focus:ring-2 focus:ring-offset-2"
                      style={{ 
                        backgroundColor: 'var(--color-primary)',
                        focusRingColor: 'var(--color-primary)'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'var(--color-primary-dark)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'var(--color-primary)'
                      }}
                      aria-label={t('startProject.goToDeliverables') || 'الانتقال إلى تقديم التسليمات'}
                    >
                      <Package className="w-4 h-4" aria-hidden="true" />
                      <span>{t('startProject.goToDeliverables') || 'الانتقال إلى تقديم التسليمات'}</span>
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <>
                <button
                  onClick={onStart}
                  disabled={!canStart}
                  className="w-full flex items-center justify-center gap-2 px-6 py-4 rounded-lg font-semibold text-white shadow-lg transition-all min-h-[44px]"
                  style={{
                    backgroundColor: canStart ? 'var(--color-primary)' : 'var(--color-muted)',
                    cursor: canStart ? 'pointer' : 'not-allowed'
                  }}
                  onMouseEnter={(e) => {
                    if (canStart) {
                      e.currentTarget.style.backgroundColor = 'var(--color-primary-dark)'
                      e.currentTarget.style.boxShadow = 'var(--shadow-xl)'
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (canStart) {
                      e.currentTarget.style.backgroundColor = 'var(--color-primary)'
                      e.currentTarget.style.boxShadow = 'var(--shadow-lg)'
                    }
                  }}
                  aria-label={t('startProject.startButton')}
                  aria-disabled={!canStart}
                >
                  <GraduationCap className="w-5 h-5" aria-hidden="true" />
                  <span>{t('startProject.startButton')}</span>
                </button>
                {!canStart && (
                  <p className="text-xs text-center" style={{ color: 'var(--color-muted)' }}>
                    {t('startProject.completeRequirementsFirst')}
                  </p>
                )}
              </>
            )}
          </div>
        </div>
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
  const { t, dir } = useTranslation()
  const [expandedDeliverable, setExpandedDeliverable] = useState<string | null>(null)

  if (!project) {
    return (
      <div className="text-center py-12">
        <Package className="w-16 h-16 mx-auto text-gray-400 mb-4" aria-hidden="true" />
        <h4 className="text-xl font-semibold text-gray-700 mb-2">{t('deliverables.selectProjectFirst') || 'يرجى اختيار مشروع أولاً'}</h4>
        <p className="text-gray-500">{t('deliverables.selectProjectDescription') || 'اختر مشروع من المرحلة السابقة لعرض التسليمات'}</p>
      </div>
    )
  }

  // Calculate summary data
  const deliverablesCount = deliverables.length
  const lastDeliverable = deliverables.length > 0 ? deliverables[deliverables.length - 1] : null
  const lastStatus = lastDeliverable 
    ? (lastDeliverable.evaluations.length > 0 
        ? (lastDeliverable.evaluations.some(e => e.score !== null && e.score !== undefined) ? 'accepted' : 'pending')
        : 'pending')
    : 'noDeliverables'
  
  // Get deliverable type label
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

  // Get status badge info
  const getStatusBadge = (deliverable: DeliverableDto) => {
    if (deliverable.evaluations.length === 0) {
      return { label: t('deliverables.summary.pending') || 'بانتظار التقييم', className: 'bg-yellow-100 text-yellow-700' }
    }
    const hasScore = deliverable.evaluations.some(e => e.score !== null && e.score !== undefined)
    if (hasScore) {
      return { label: t('deliverables.summary.accepted') || 'مقبول', className: 'bg-green-100 text-green-700' }
    }
    return { label: t('deliverables.summary.pending') || 'بانتظار التقييم', className: 'bg-yellow-100 text-yellow-700' }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold text-gray-900">{t('deliverables.stage9Title') || 'المرحلة 9: تقديم التسليمات'}</h3>
          <p className="text-gray-600 mt-1">{t('deliverables.stage9Description') || 'قم برفع تسليمك قبل الموعد ليتم تقييمه.'}</p>
        </div>
        <button
          onClick={onCreateDeliverable}
          className={`btn-primary flex items-center gap-2 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}
          aria-label={t('deliverables.submitNew') || 'تقديم تسليم جديد'}
        >
          <Plus className="w-5 h-5" aria-hidden="true" />
          <span>{t('deliverables.submitNew') || 'تقديم تسليم جديد'}</span>
        </button>
      </div>

      {/* Summary Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <Package className="w-5 h-5 text-indigo-600 flex-shrink-0" aria-hidden="true" />
            <div>
              <p className="text-xs text-gray-500">{t('deliverables.summary.deliverables') || 'التسليمات'}</p>
              <p className="text-sm font-semibold text-gray-900">{deliverablesCount}</p>
            </div>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-blue-600 flex-shrink-0" aria-hidden="true" />
            <div>
              <p className="text-xs text-gray-500">{t('deliverables.summary.nextDeadline') || 'أقرب موعد'}</p>
              <p className="text-sm font-semibold text-gray-900">{t('deliverables.summary.notSpecified') || 'غير محدد'}</p>
            </div>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <FileCheck className="w-5 h-5 text-purple-600 flex-shrink-0" aria-hidden="true" />
            <div>
              <p className="text-xs text-gray-500">{t('deliverables.summary.lastStatus') || 'حالة آخر تسليم'}</p>
              {lastStatus === 'noDeliverables' ? (
                <p className="text-sm font-semibold text-gray-500">{t('deliverables.summary.noDeliverables') || 'لا يوجد'}</p>
              ) : (
                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                  lastStatus === 'accepted' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                }`}>
                  {lastStatus === 'accepted' 
                    ? (t('deliverables.summary.accepted') || 'مقبول')
                    : (t('deliverables.summary.pending') || 'بانتظار التقييم')}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-gray-600 flex-shrink-0" aria-hidden="true" />
            <div>
              <p className="text-xs text-gray-500">{t('deliverables.summary.remaining') || 'المتبقي'}</p>
              <p className="text-sm font-semibold text-gray-500">{t('deliverables.summary.notSpecified') || 'غير محدد'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      {deliverables.length === 0 ? (
        <div className="text-center py-8 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border-2 border-dashed border-green-200">
          <Package className="w-12 h-12 mx-auto text-green-400 mb-3" aria-hidden="true" />
          <h4 className="text-lg font-semibold text-gray-700 mb-2">{t('deliverables.emptyState.title') || 'لا يوجد تسليمات بعد'}</h4>
          <p className="text-sm text-gray-500 mb-4">{t('deliverables.emptyState.description') || 'ابدأ برفع أول تسليم. يمكنك إعادة الرفع قبل الموعد.'}</p>
          <button 
            onClick={onCreateDeliverable} 
            className="btn-secondary text-sm px-4 py-2"
            aria-label={t('deliverables.emptyState.submitNow') || 'رفع تسليم الآن'}
          >
            {t('deliverables.emptyState.submitNow') || 'رفع تسليم الآن'}
          </button>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className={`px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>
                    {t('deliverables.table.title') || 'العنوان'}
                  </th>
                  <th className={`px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>
                    {t('deliverables.table.type') || 'النوع'}
                  </th>
                  <th className={`px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>
                    {t('deliverables.table.submittedDate') || 'تاريخ الرفع'}
                  </th>
                  <th className={`px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>
                    {t('deliverables.table.status') || 'الحالة'}
                  </th>
                  <th className={`px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>
                    {t('deliverables.table.evaluation') || 'التقييم'}
                  </th>
                  <th className={`px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>
                    {t('deliverables.table.actions') || 'الإجراءات'}
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {deliverables.map((deliverable) => {
                  const statusBadge = getStatusBadge(deliverable)
                  const latestEvaluation = deliverable.evaluations.length > 0 
                    ? deliverable.evaluations[deliverable.evaluations.length - 1]
                    : null
                  
                  return (
                    <tr key={deliverable.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <div>
                          <p className="text-sm font-medium text-gray-900">{deliverable.title}</p>
                          {deliverable.description && (
                            <p className="text-xs text-gray-500 mt-1 line-clamp-1">{deliverable.description}</p>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-1 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700">
                          {getTypeLabel(deliverable.type)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {new Date(deliverable.submittedDate).toLocaleDateString('ar-SA')}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${statusBadge.className}`}>
                          {statusBadge.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {latestEvaluation && latestEvaluation.score !== null && latestEvaluation.score !== undefined ? (
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-indigo-600">{latestEvaluation.score}/10</span>
                            {latestEvaluation.evaluatedByName && (
                              <span className="text-xs text-gray-500">({latestEvaluation.evaluatedByName})</span>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400">{t('deliverables.table.noEvaluation') || 'لم يتم التقييم'}</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className={`flex items-center gap-2 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                          <button
                            onClick={() => onSelectDeliverable(deliverable)}
                            className="p-2 text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                            aria-label={t('deliverables.actions.view') || 'عرض'}
                            title={t('deliverables.actions.view') || 'عرض'}
                          >
                            <Eye className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <a
                            href={deliverable.fileLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            aria-label={t('deliverables.actions.download') || 'تحميل الملفات'}
                            title={t('deliverables.actions.download') || 'تحميل الملفات'}
                          >
                            <ExternalLink className="w-4 h-4" aria-hidden="true" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden divide-y divide-gray-200">
            {deliverables.map((deliverable) => {
              const statusBadge = getStatusBadge(deliverable)
              const latestEvaluation = deliverable.evaluations.length > 0 
                ? deliverable.evaluations[deliverable.evaluations.length - 1]
                : null
              const isExpanded = expandedDeliverable === deliverable.id
              
              return (
                <div key={deliverable.id} className="p-4">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex-1">
                      <h4 className="text-sm font-bold text-gray-900 mb-1">{deliverable.title}</h4>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2 py-1 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700">
                          {getTypeLabel(deliverable.type)}
                        </span>
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${statusBadge.className}`}>
                          {statusBadge.label}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => setExpandedDeliverable(isExpanded ? null : deliverable.id)}
                      className="p-1 text-gray-400 hover:text-gray-600"
                      aria-label={isExpanded ? (t('common.collapse') || 'طي') : (t('common.expand') || 'توسيع')}
                    >
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  
                  {isExpanded && (
                    <div className="mt-3 space-y-2 pt-3 border-t border-gray-200">
                      {deliverable.description && (
                        <p className="text-xs text-gray-600">{deliverable.description}</p>
                      )}
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>{new Date(deliverable.submittedDate).toLocaleDateString('ar-SA')}</span>
                        {latestEvaluation && latestEvaluation.score !== null && latestEvaluation.score !== undefined && (
                          <span className="text-sm font-semibold text-indigo-600">
                            {latestEvaluation.score}/10
                          </span>
                        )}
                      </div>
                      <div className={`flex items-center gap-2 pt-2 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                        <button
                          onClick={() => onSelectDeliverable(deliverable)}
                          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                          <Eye className="w-4 h-4" aria-hidden="true" />
                          <span>{t('deliverables.actions.view') || 'عرض'}</span>
                        </button>
                        <a
                          href={deliverable.fileLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                          <ExternalLink className="w-4 h-4" aria-hidden="true" />
                          <span>{t('deliverables.actions.download') || 'تحميل'}</span>
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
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
