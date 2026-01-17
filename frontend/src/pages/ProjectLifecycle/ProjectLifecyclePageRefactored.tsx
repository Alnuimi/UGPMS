import React, { useState, useEffect, useMemo, useCallback } from 'react'
import ProjectTimeline, { TimelineStep } from '../../components/ProjectTimeline'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { projectProposalsService } from '../../services/projectProposalsService'
import { teamsService } from '../../services/teamsService'
import { graduationProjectsService } from '../../services/graduationProjectsService'
import ConfirmModal from '../../components/ConfirmModal'
import { deliverablesService } from '../../services/deliverablesService'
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
  ChevronRight,
  Calendar,
  MapPin,
  Archive
} from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'
import { getStaffIdFromToken, getStudentIdFromToken } from '../../utils/jwtUtils'
import { useAuth } from '../../auth/useAuth'
import ProposalModal from './ProposalModal'
import TeamModal from './TeamModal'
import ProjectModal from './ProjectModal'
import SubmitDeliverableModal from '../Deliverables/SubmitDeliverableModal'
import ProposeSupervisorModal from './ProposeSupervisorModal'
import DepartmentHeadApprovalModal from './DepartmentHeadApprovalModal'
import SupervisorApprovalModal from './SupervisorApprovalModal'
import ProposeDiscussionModal from './ProposeDiscussionModal'
import ChangeDiscussionModal from './ChangeDiscussionModal'
import StartProjectConfirmationModal from './StartProjectConfirmationModal'


type Step = 'proposal' | 'team' | 'selectProposal' | 'submitProposal' | 'proposeSupervisor' | 'departmentHeadApproval' | 'supervisorApproval' | 'startProject' | 'deliverables' | 'evaluation' | 'scheduleDiscussion' | 'completion' | 'archived'

interface StepInfo {
  id: Step
  title: string
  shortTitle: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  phase: number
}

const buildSteps = (tr?: (key: string) => string): StepInfo[] => {
  const translate = typeof tr === 'function' ? tr : (key: string) => key

  return [
    {
      id: 'proposal',
      title: translate('projectLifecycle.step.proposal.title'),
      shortTitle: translate('projectLifecycle.step.proposal.shortTitle'),
      description: translate('projectLifecycle.step.proposal.description'),
      icon: Lightbulb,
      phase: 1
    },
    {
      id: 'team',
      title: translate('projectLifecycle.step.team.title'),
      shortTitle: translate('projectLifecycle.step.team.shortTitle'),
      description: translate('projectLifecycle.step.team.description'),
      icon: Users,
      phase: 1
    },
    {
      id: 'selectProposal',
      title: translate('projectLifecycle.step.selectProposal.title'),
      shortTitle: translate('projectLifecycle.step.selectProposal.shortTitle'),
      description: translate('projectLifecycle.step.selectProposal.description'),
      icon: FileText,
      phase: 1
    },
    {
      id: 'proposeSupervisor',
      title: translate('projectLifecycle.step.proposeSupervisor.title'),
      shortTitle: translate('projectLifecycle.step.proposeSupervisor.shortTitle'),
      description: translate('projectLifecycle.step.proposeSupervisor.description'),
      icon: UserCheck,
      phase: 2
    },
    {
      id: 'submitProposal',
      title: translate('projectLifecycle.step.submitProposal.title'),
      shortTitle: translate('projectLifecycle.step.submitProposal.shortTitle'),
      description: translate('projectLifecycle.step.submitProposal.description'),
      icon: Send,
      phase: 2
    },
    {
      id: 'departmentHeadApproval',
      title: translate('projectLifecycle.step.departmentHeadApproval.title'),
      shortTitle: translate('projectLifecycle.step.departmentHeadApproval.shortTitle'),
      description: translate('projectLifecycle.step.departmentHeadApproval.description'),
      icon: CheckCircle,
      phase: 2
    },
    {
      id: 'supervisorApproval',
      title: translate('projectLifecycle.step.supervisorApproval.title'),
      shortTitle: translate('projectLifecycle.step.supervisorApproval.shortTitle'),
      description: translate('projectLifecycle.step.supervisorApproval.description'),
      icon: UserCheck,
      phase: 2
    },
    {
      id: 'startProject',
      title: translate('projectLifecycle.step.startProject.title'),
      shortTitle: translate('projectLifecycle.step.startProject.shortTitle'),
      description: translate('projectLifecycle.step.startProject.description'),
      icon: GraduationCap,
      phase: 3
    },
    {
      id: 'deliverables',
      title: translate('projectLifecycle.step.deliverables.title'),
      shortTitle: translate('projectLifecycle.step.deliverables.shortTitle'),
      description: translate('projectLifecycle.step.deliverables.description'),
      icon: Package,
      phase: 3
    },
    {
      id: 'evaluation',
      title: translate('projectLifecycle.step.evaluation.title'),
      shortTitle: translate('projectLifecycle.step.evaluation.shortTitle'),
      description: translate('projectLifecycle.step.evaluation.description'),
      icon: FileCheck,
      phase: 3
    },
    {
      id: 'scheduleDiscussion',
      title: translate('projectLifecycle.step.scheduleDiscussion.title'),
      shortTitle: translate('projectLifecycle.step.scheduleDiscussion.shortTitle'),
      description: translate('projectLifecycle.step.scheduleDiscussion.description'),
      icon: Clock,
      phase: 4
    },
    {
      id: 'completion',
      title: translate('projectLifecycle.step.completion.title'),
      shortTitle: translate('projectLifecycle.step.completion.shortTitle'),
      description: translate('projectLifecycle.step.completion.description'),
      icon: Award,
      phase: 5
    },
    {
      id: 'archived',
      title: translate('projectLifecycle.step.archived.title'),
      shortTitle: translate('projectLifecycle.step.archived.shortTitle'),
      description: translate('projectLifecycle.step.archived.description'),
      icon: Archive,
      phase: 6
    }
  ]
}

// Default STEPS (keeps existing behavior when no translator is available)

// Default STEPS (keeps existing behavior when no translator is available)
let STEPS: StepInfo[] = buildSteps()

// To pass `t` from useTranslation, inside ProjectLifecyclePage (after `const { t } = useTranslation()`)
// add this line to get translated steps:
// const STEPS = React.useMemo(() => buildSteps(t), [t])

// Group steps by phase
const PHASES = [
  { key: 'building', id: 1, title: 'التأسيس', steps: ['proposal', 'team', 'selectProposal'] },
  { key: 'approvals', id: 2, title: 'الموافقات', steps: ['proposeSupervisor', 'submitProposal', 'departmentHeadApproval', 'supervisorApproval'] },
  { key: 'implementation', id: 3, title: 'التنفيذ', steps: ['startProject', 'deliverables', 'evaluation'] },
  { key: 'discussion', id: 4, title: 'المناقشة', steps: ['scheduleDiscussion'] },
  { key: 'building', id: 5, title: 'الإنهاء', steps: ['scheduleDiscussion', 'completion'] },
  { key: 'archive', id: 6, title: 'الأرشيف', steps: ['archived'] }
]
// Utilities to allow injecting a translator at runtime and to update STEPS/PHASES
export function initializeProjectLifecycleTranslations(t?: (key: string) => string) {

  // Rebuild STEPS using provided translator (or default fallback)
  STEPS = buildSteps(typeof t === 'function' ? t : undefined)

  // If a translator is provided, try to translate PHASES titles too.
  // if (typeof t === 'function') {
  //   PHASES.forEach((phase) => {
  //     const key = `projectLifecycle.step.phase.${phase.id}.title`
  //     try {
  //       const translated = t(key)
  //       if (translated && translated !== key) {
  //         phase.title = translated
  //       }
  //     } catch {
  //       // ignore translation failures
  //     }
  //   })
  // }
}

// Small helper to get current STEPS snapshot
export function getProjectLifecycleSteps() {
  return STEPS.slice()
}

// Reset to default (non-translated) steps
export function resetProjectLifecycleStepsToDefault() {
  STEPS = buildSteps()
}

export default function ProjectLifecyclePage() {
     const messagesSystem = {
        command: {
            proposeSupervisor: 'messagesSystem.projects.graduationProjects.command.ProposeSupervisor.'
        },
        query: {
            proposeSupervisor: 'messagesSystem.projects.graduationProjects.query.ProposeSupervisor'
        }
    }
  const { t, dir } = useTranslation()
  initializeProjectLifecycleTranslations(t)
  const isRTL = dir === 'rtl'
  const [activeStep, setActiveStep] = useState<Step>('proposal')
  
  // ✅ إضافة activeProposalId كحالة رئيسية تحكم جميع المراحل
  const [activeProposalId, setActiveProposalId] = useState<string | null>(null)
  
  const [selectedProposal, setSelectedProposal] = useState<ProjectProposalDto | null>(null)
  const [supervisorProposalSkipped, setSupervisorProposalSkipped] = useState(false)
  const [selectedTeam, setSelectedTeam] = useState<TeamDto | null>(null)
  const [selectedProject, setSelectedProject] = useState<GraduationProjectDto | null>(null)
  const [selectedDeliverable, setSelectedDeliverable] = useState<DeliverableDto | null>(null)
  const [availableProjects, setAvailableProjects] = useState<GraduationProjectDto[]>([])

  const [isProposalModalOpen, setIsProposalModalOpen] = useState(false)
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false)
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false)
  const [isDeliverableModalOpen, setIsDeliverableModalOpen] = useState(false)
  const [isProposeSupervisorModalOpen, setIsProposeSupervisorModalOpen] = useState(false)
  const [isDepartmentHeadApprovalModalOpen, setIsDepartmentHeadApprovalModalOpen] = useState(false)
  const [isSupervisorApprovalModalOpen, setIsSupervisorApprovalModalOpen] = useState(false)
  const [isProposeDiscussionModalOpen, setIsProposeDiscussionModalOpen] = useState(false)
  const [isStartProjectConfirmationModalOpen, setIsStartProjectConfirmationModalOpen] = useState(false)
  const [isStartingProject, setIsStartingProject] = useState(false)
  const [isManualStepChange, setIsManualStepChange] = useState(false) // ✅ لتتبع التغيير اليدوي
  const [showCompleteProjectConfirm, setShowCompleteProjectConfirm] = useState(false)
  const [showDeleteProposalConfirm, setShowDeleteProposalConfirm] = useState(false)

  const queryClient = useQueryClient()

  // ============================================================================
  // Helper Functions - الدوال المساعدة
  // ============================================================================

  // ✅ دالة للتحقق من شروط المراحل
  const canProceedToStep = useCallback((step: Step): { canProceed: boolean; reason?: string } => {
    // المرحلة الأولى (proposal) - يجب اختيار مقترح قبل الانتقال
    if (step === 'team') {
      if (!selectedProposal) {
        return { canProceed: false, reason: t('projectLifecycle.step.proposal.mustSelectProposal') }
      }
      return { canProceed: true }
    }

    // المرحلة الثانية (team) - يجب وجود فريق مكتمل مع قائد
    if (step === 'selectProposal') {
      if (!selectedTeam) {
        return { canProceed: false, reason: t('projectLifecycle.step.team.messages.noTeam') }
      }
      if (!selectedTeam.leaderId) {
        return { canProceed: false, reason: t('projectLifecycle.step.team.messages.noLeader') }
      }
      if (selectedTeam.currentMemberCount < selectedTeam.maxMembers) {
        return { canProceed: false, reason: `${t('projectLifecycle.step.team.messages.errorNotFinshedPart1')} ${selectedTeam.maxMembers - selectedTeam.currentMemberCount} ${t('projectLifecycle.step.team.messages.errorNotFinshedPart2')}` }
      }
      return { canProceed: true }
    }

    // المرحلة الثالثة (selectProposal) - يجب تأكيد المقترح (تحويله لمشروع)
    if (step === 'proposeSupervisor') {
      if (!selectedProposal || selectedProposal?.status !== 'Selected' && selectedProposal?.status !== 'Approved'
        && selectedProposal?.status !== 'DepartmentHeadApproved'
        && selectedProposal?.status !== 'Rejected'
        && selectedProposal?.status !== 'Archived'
        && selectedProposal?.status !== 'Active'
        && selectedProposal?.status !== 'Selected'
        && selectedProposal?.status !== 'UnderReview'
        && selectedProposal?.status !== 'Submitted'
      ) {
        return { canProceed: false, reason: t('projectLifecycle.step.selectProposal.mustConfirm') }
      }
      if (!selectedProject) {
        return { canProceed: false, reason: t('projectLifecycle.step.selectProposal.projectNotCreated') }
      }
      return { canProceed: true }
    }

    // المرحلة الرابعة (proposeSupervisor) - يجب اختيار مشرف أو تخطي
    if (step === 'submitProposal') {
      const hasSupervisor = selectedProject?.supervisors && selectedProject.supervisors.length > 0
      if (!hasSupervisor && !supervisorProposalSkipped && selectedProposal?.status !== 'Approved'
        && selectedProposal?.status !== 'DepartmentHeadApproved'
        && selectedProposal?.status !== 'Rejected'
        && selectedProposal?.status !== 'Archived'
        && selectedProposal?.status !== 'Active'
        && selectedProposal?.status !== 'Selected'
      ) {
        return { canProceed: false, reason: t('projectLifecycle.step.proposeSupervisor.mustProposeOrSkip') }
      }
      return { canProceed: true }
    }

    // المرحلة الخامسة (submitProposal) - يجب تقديم المقترح
    if (step === 'departmentHeadApproval') {
      console.log(selectedProposal?.status)
      console.log(selectedProposal)
      if (!selectedProposal || (selectedProposal.status !== 'Submitted' && selectedProposal.status !== 'UnderReview'
         && selectedProposal.status !== 'DepartmentHeadApproved' && selectedProposal.status !== 'Approved' 
         && selectedProposal.status !== 'Rejected'
         && selectedProposal.status !== 'Archived'
         && selectedProposal.status !== 'Active'
         && selectedProposal.status !== 'Selected'
        )) {
        return { canProceed: false, reason: t('projectLifecycle.step.submitProposal.mustSubmit') }
      }
      return { canProceed: true }
    }

    // المرحلة السادسة (departmentHeadApproval) - يجب موافقة رئيس القسم
    if (step === 'supervisorApproval') {
      if (!selectedProposal || (selectedProposal.status !== 'DepartmentHeadApproved' && selectedProposal.status !== 'Approved')) {
        return { canProceed: false, reason: t('projectLifecycle.step.departmentHeadApproval.mustApprove') }
      }
      return { canProceed: true }
    }

    // المرحلة السابعة (supervisorApproval) - يجب موافقة المشرف
    if (step === 'startProject') {
      console.log(selectedProposal?.status)
      console.log(selectedProposal)
      if (!selectedProposal || selectedProposal.status !== 'Approved' && selectedProposal.status !== 'DepartmentHeadApproved'
        && selectedProposal.status !== 'Rejected'
        && selectedProposal.status !== 'Archived'
        && selectedProposal.status !== 'Active'
        && selectedProposal.status !== 'Selected'
        && selectedProposal.status !== 'UnderReview'
        && selectedProposal.status !== 'Submitted'
        && selectedProposal.status !== 'Assigned'
      ) {
        return { canProceed: false, reason: t('projectLifecycle.step.supervisorApproval.mustApprove') }
      }
      return { canProceed: true }
    }

    // المرحلة الثامنة (startProject) - يجب بدء المشروع
    if (step === 'deliverables') {
      if (!selectedProject || selectedProject.status !== 'InProgress' && selectedProject.status !== 'Defended'
        && selectedProject.status !== 'ScheduledForDiscussion'
        && selectedProject.status !== 'Completed'
        && selectedProject.status !== 'Archived'
        && selectedProject.status !== 'Active'
        && selectedProject.status !== 'Assigned'
      ) {
        return { canProceed: false, reason: t('projectLifecycle.step.startProject.mustStart') }
      }
      return { canProceed: true }
    }

    // المراحل الأخرى - لا قيود إضافية
    return { canProceed: true }
  }, [selectedProposal, selectedTeam, selectedProject, supervisorProposalSkipped, t])

  // ✅ جلب المقترحات فقط عند الحاجة:
  // 1. في مراحل proposal و selectProposal (للعرض)
  // 2. عندما يكون selectedTeam موجود (للاستخدام في useEffect للـ auto-restore)
  const needsProposals = activeStep === 'proposal' || activeStep === 'selectProposal' || !!selectedTeam || !!activeProposalId
  const { data: proposals } = useQuery('proposals', projectProposalsService.getAll, {
    enabled: needsProposals,
    // refetchInterval: 30000, // ✅ تحديث كل 30 ثانية
    onError: (error: any) => {
      console.error('Error fetching proposals:', error)
    }
  })

  // ✅ جلب الأكاديميين فقط عند الحاجة + فقط من قسم الفريق:
  // 1. في مراحل proposeSupervisor و scheduleDiscussion (لضمان جاهزيتها عند فتح Modal)
  // 2. عند فتح Modal
  // ✅ استخدام departmentId مباشرة من selectedTeam (لا يحتاج صلاحية قراءة الطلاب)
  const needsStaff =
    activeStep === 'proposeSupervisor' ||
    activeStep === 'scheduleDiscussion' ||
    isProposeSupervisorModalOpen ||
    isProposeDiscussionModalOpen
  const { data: staff } = useQuery(
    ['universityStaffByDepartment', selectedTeam?.departmentId],
    () => universityStaffService.getByDepartmentId(selectedTeam!.departmentId!),
    {
      enabled: needsStaff && !!selectedTeam?.departmentId,
      onError: (error: any) => {
        console.error('Error fetching staff:', error)
      }
    }
  )

  // Get teams (automatically from current user's JWT token)
  const { data: myTeams } = useQuery('myTeams', teamsService.getMyTeams, {
    refetchInterval: 30000, // ✅ تحديث كل 30 ثانية
    onError: (error: any) => {
      console.error('Error fetching teams:', error)
    }
  })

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
      placeholderData: [] as GraduationProjectDto[],
      refetchInterval: 30000 // ✅ تحديث كل 30 ثانية
    }
  )
console.log(staff)
console.log(selectedTeam?.departmentId)
console.log(projects)

  // جمع جميع المشاريع من جميع الفرق
  React.useEffect(() => {
    if (myTeams && myTeams.length > 0) {
      const allProjectsPromises = myTeams.map(team => 
        graduationProjectsService.getProjectsByTeam(team.id)
      )
      
      Promise.all(allProjectsPromises).then(results => {
        const allProjects = results.flat()
        setAvailableProjects(allProjects)
      }).catch(error => {
        console.error('Error fetching all projects:', error)
      })
    }
  }, [myTeams])

  // Auto-select team based on last active project or first team
  React.useEffect(() => {
    if (myTeams && myTeams.length > 0 && !selectedTeam) {
      // محاولة استعادة آخر مشروع نشط
      const lastActiveProjectId = localStorage.getItem('projectLifecycle_lastActiveProjectId')
      
      if (lastActiveProjectId && availableProjects.length > 0) {
        const lastProject = availableProjects.find(p => p.id === lastActiveProjectId)
        if (lastProject?.teamId) {
          const lastTeam = myTeams.find(t => t.id === lastProject.teamId)
          if (lastTeam) {
            setSelectedTeam(lastTeam)
            return
          }
        }
      }
      
      // إذا لم يتم العثور على آخر فريق، اختر أول فريق
      setSelectedTeam(myTeams[0])
    }
  }, [myTeams, selectedTeam, availableProjects])

  // ✅ تحديث selectedTeam من myTeams عند تغيير بيانات الفريق (مثل تعيين القائد)
  React.useEffect(() => {
    if (myTeams && selectedTeam) {
      const updatedTeam = myTeams.find(t => t.id === selectedTeam.id)
      if (updatedTeam) {
        // تحديث فقط إذا تغيرت البيانات الفعلية (مثل leaderId أو currentMemberCount)
        const leaderChanged = updatedTeam.leaderId !== selectedTeam.leaderId
        const memberCountChanged = updatedTeam.currentMemberCount !== selectedTeam.currentMemberCount
        const teamChanged = JSON.stringify(updatedTeam) !== JSON.stringify(selectedTeam)
        
        if (leaderChanged || memberCountChanged || teamChanged) {
          setSelectedTeam(updatedTeam)
        }
      }
    }
  }, [myTeams, selectedTeam])

  // Get deliverables for selected project
  const { data: deliverables } = useQuery(
    ['deliverables', selectedProject?.id],
    () => deliverablesService.getByProject(selectedProject!.id),
    { 
      enabled: !!selectedProject?.id,
      refetchInterval: 30000 // ✅ تحديث كل 30 ثانية
    }
  )

  // ✅ دالة للتبديل بين المقترحات (بعد تعريف useQuery)
  const switchToProposal = useCallback((proposalId: string) => {
    if (!proposals) return
    
    const proposal = proposals.find(p => p.id === proposalId)
    if (!proposal) return

    setActiveProposalId(proposalId)
    setSelectedProposal(proposal)
    
    // البحث عن المشروع المرتبط بهذا المقترح
    if (availableProjects.length > 0) {
      const relatedProject = availableProjects.find(p => p.projectProposalId === proposalId)
      if (relatedProject) {
        setSelectedProject(relatedProject)
        // تحديث الفريق المحدد
        const projectTeam = myTeams?.find(t => t.id === relatedProject.teamId)
        if (projectTeam) {
          setSelectedTeam(projectTeam)
        }
        localStorage.setItem('projectLifecycle_lastActiveProjectId', relatedProject.id)
      } else {
        setSelectedProject(null)
      }
    }
    
    // العودة للمرحلة الأولى عند التبديل
    setActiveStep('proposal')
    setIsManualStepChange(false)
  }, [proposals, availableProjects, myTeams])

  // ✅ Auto-restore selected proposal and project from loaded data based on activeProposalId
  React.useEffect(() => {
    if (!proposals || !availableProjects) return

    // إذا كان activeProposalId موجود، استخدمه
    if (activeProposalId) {
      const proposal = proposals.find(p => p.id === activeProposalId)
      if (proposal) {
        setSelectedProposal(proposal)
        
        // البحث عن المشروع المرتبط
        const relatedProject = availableProjects.find(p => p.projectProposalId === activeProposalId)
        if (relatedProject) {
          setSelectedProject(relatedProject)
          const projectTeam = myTeams?.find(t => t.id === relatedProject.teamId)
          if (projectTeam) {
            setSelectedTeam(projectTeam)
          }
        }
      }
      return
    }

    // إذا لم يكن activeProposalId موجود، استخدم المنطق الأصلي
    if (!selectedTeam || !projects) return

    // محاولة استعادة آخر مشروع نشط من localStorage
    const lastActiveProjectId = localStorage.getItem('projectLifecycle_lastActiveProjectId')
    
    if (lastActiveProjectId && projects.length > 0) {
      const lastProject = projects.find(p => p.id === lastActiveProjectId)
      if (lastProject && lastProject.teamId === selectedTeam.id) {
        // إذا كان آخر مشروع نشط موجود في الفريق الحالي
        setSelectedProject(lastProject)
        if (lastProject.projectProposalId) {
          const projectProposal = proposals.find(p => p.id === lastProject.projectProposalId)
          if (projectProposal && !selectedProposal) {
            setSelectedProposal(projectProposal)
            setActiveProposalId(projectProposal.id)
          }
        }
        return
      }
    }

    // إذا لم يتم العثور على آخر مشروع نشط، استخدم المنطق الأصلي
    // ✅ البحث عن المقترح المرتبط بالفريق (يشمل المقترحات العامة والخاصة)
    // أولاً: البحث عن المشروع المرتبط بالفريق
    const teamProject = projects.find(p => p.teamId === selectedTeam.id)
    
    if (teamProject && teamProject.projectProposalId) {
      // إذا كان هناك مشروع مرتبط بالفريق، ابحث عن المقترح المرتبط به
      const relatedProposal = proposals.find(p => p.id === teamProject.projectProposalId)
      if (relatedProposal && !selectedProposal) {
        setSelectedProposal(relatedProposal)
        setActiveProposalId(relatedProposal.id)
      }
      if (!selectedProject) {
        setSelectedProject(teamProject)
      }
    } else {
      // إذا لم يكن هناك مشروع، ابحث عن المقترح المرتبط بالفريق
      // المقترحات الخاصة (TeamSpecific) التي لها assignedTeamId
      const teamSpecificProposal = proposals.find(p =>
        p.proposalType === 'TeamSpecific' &&
        p.assignedTeamId === selectedTeam.id &&
        (p.status === 'Selected' || p.status === 'Submitted' || p.status === 'UnderReview' ||
          p.status === 'DepartmentHeadApproved' || p.status === 'Approved')
      )
      
      // المقترحات العامة (General) - متاحة لجميع الفرق
      // لكن نبحث فقط عن المقترحات التي لها حالة نشطة
      const generalProposal = proposals.find(p =>
        p.proposalType === 'General' &&
        (p.status === 'Selected' || p.status === 'Submitted' || p.status === 'UnderReview' ||
          p.status === 'DepartmentHeadApproved' || p.status === 'Approved')
      )
      
      // الأفضلية للمقترحات الخاصة بالفريق
      const teamProposal = teamSpecificProposal || generalProposal
      
      if (teamProposal && !selectedProposal) {
        setSelectedProposal(teamProposal)
        setActiveProposalId(teamProposal.id)
      }
    }
  }, [activeProposalId, selectedTeam, proposals, projects, availableProjects, myTeams, selectedProposal, selectedProject])

  // حفظ آخر مشروع نشط في localStorage
  React.useEffect(() => {
    if (selectedProject?.id) {
      localStorage.setItem('projectLifecycle_lastActiveProjectId', selectedProject.id)
    }
  }, [selectedProject?.id])

  // Update selectedProposal when proposals are updated (e.g., after mutations)
  // ✅ التأكد من الحفاظ على activeProposalId عند التحديث
  React.useEffect(() => {
    if (proposals && activeProposalId) {
      const updatedProposal = proposals.find(p => p.id === activeProposalId)
      if (updatedProposal) {
        // تحديث selectedProposal فقط إذا كان مختلفاً
        if (!selectedProposal || selectedProposal.id !== activeProposalId) {
          setSelectedProposal(updatedProposal)
        } else {
          // تحديث البيانات إذا تغيرت
          const statusChanged = updatedProposal.status !== selectedProposal.status
          const proposalChanged = JSON.stringify(updatedProposal) !== JSON.stringify(selectedProposal)
          
          if (statusChanged || proposalChanged) {
            setSelectedProposal(updatedProposal)
          }
        }
      }
    } else if (proposals && selectedProposal) {
      // إذا لم يكن activeProposalId موجود، استخدم المنطق الأصلي
      const updatedProposal = proposals.find(p => p.id === selectedProposal.id)
      if (updatedProposal) {
        const statusChanged = updatedProposal.status !== selectedProposal.status
        const proposalChanged = JSON.stringify(updatedProposal) !== JSON.stringify(selectedProposal)
        
        if (statusChanged || proposalChanged) {
          setSelectedProposal(updatedProposal)
        }
      }
    }
  }, [proposals, activeProposalId, selectedProposal])

  // Update selectedProject when projects are updated (e.g., after discussion approval)
  React.useEffect(() => {
    // ✅ تجنب التحديث المتكرر عند بدء المشروع أو بعد موافقة المشرف
    if (isStartingProjectRef.current || isSupervisorApprovalRef.current) {
      return
    }
    
    if (projects && selectedProject) {
      const updatedProject = projects.find(p => p.id === selectedProject.id)
      if (updatedProject) {
        // Only update if the project has actually changed (e.g., discussion status changed, project status changed)
        const hasNewApprovedDiscussion = updatedProject.discussionCommittees?.some(
          dc => dc.status?.toLowerCase() === 'approved' && dc.scheduledDate
        )
        const hadApprovedDiscussion = selectedProject.discussionCommittees?.some(
          dc => dc.status?.toLowerCase() === 'approved' && dc.scheduledDate
        )

        // Check if status changed to ScheduledForDiscussion
        const statusChangedToScheduled = updatedProject.status === 'ScheduledForDiscussion' &&
          selectedProject.status !== 'ScheduledForDiscussion'

        const statusChanged = updatedProject.status !== selectedProject.status
        const discussionCommitteesChanged = JSON.stringify(updatedProject.discussionCommittees) !== JSON.stringify(selectedProject.discussionCommittees)

        if (hasNewApprovedDiscussion !== hadApprovedDiscussion ||
          statusChanged ||
          statusChangedToScheduled ||
          discussionCommitteesChanged) {
          setSelectedProject(updatedProject)
        }
      } else {
        // If project not found in projects list, refetch
        if (selectedProject?.teamId) {
          queryClient.invalidateQueries(['graduationProjects', selectedProject.teamId])
        }
      }
    }
  }, [projects, selectedProject, queryClient])

  // Also listen for project status changes via query invalidation
  // This ensures that when ApproveDiscussionModal invalidates queries, we refetch
  React.useEffect(() => {
    const handleFocus = () => {
      // Refetch projects when window regains focus (user might have approved discussion in another tab)
      if (selectedProject?.teamId) {
        queryClient.invalidateQueries(['graduationProjects', selectedProject.teamId])
      }
    }

    window.addEventListener('focus', handleFocus)
    return () => window.removeEventListener('focus', handleFocus)
  }, [selectedProject?.teamId, queryClient])

  // Determine current step based on project and proposal status
  // Priority: Project Status > Proposal Status > Default Step
  const determineCurrentStep = useMemo((): Step => {

    if (selectedProject?.status === 'Archived') {
      return 'archived'
    }

    if (selectedProject?.status === 'Completed') {
      return 'completion'
    }

    // Check if there's an approved discussion (regardless of project status)
    const discussionCommittees = selectedProject?.discussionCommittees || []

    const hasApprovedDiscussion = discussionCommittees.some(
      dc => {
        // Use case-insensitive comparison for status
        const isApproved = dc.status?.toLowerCase() === 'approved'
        const hasScheduledDate = !!dc.scheduledDate
        return isApproved && hasScheduledDate
      }
    )

    // Show scheduleDiscussion step if:
    // 1. Project status is ScheduledForDiscussion, OR
    // 2. Project status is InProgress AND there's an approved discussion
    if (selectedProject?.status === 'ScheduledForDiscussion' ||
      (selectedProject?.status === 'InProgress' && hasApprovedDiscussion)) {
      console.log('determineCurrentStep - returning scheduleDiscussion')
      return 'scheduleDiscussion'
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
          // Don't return startProject if status is ScheduledForDiscussion (already handled above)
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
  // ✅ لا يعيد تعيين المرحلة إذا كان المستخدم قد غيرها يدوياً
  // ✅ لا يعيد تعيين المرحلة إذا كان المستخدم في مرحلة سابقة والمرحلة المحسوبة هي 'selectProposal'
  // (لأن هذا يعني أن المستخدم اختار مشروعاً مسبقاً لكنه يريد الرجوع لمرحلة سابقة)
  React.useEffect(() => {
    if (projects !== undefined && proposals !== undefined && myTeams !== undefined && !isManualStepChange) {
      const calculatedStep = determineCurrentStep

      // ✅ لا تعيد تعيين إذا كان المستخدم في مرحلة سابقة والمرحلة المحسوبة هي 'selectProposal'
      // (لأن هذا يعني أن المستخدم اختار مشروعاً مسبقاً لكنه يريد الرجوع)
      const isGoingBackToSelectProposal =
        activeStep !== 'selectProposal' &&
        calculatedStep === 'selectProposal' &&
        activeStep !== 'team' // ✅ استثناء: إذا كان في مرحلة team، اسمح بالانتقال لـ selectProposal

      if (calculatedStep !== activeStep && !isGoingBackToSelectProposal) {
        setActiveStep(calculatedStep)
        localStorage.setItem('projectLifecycle_activeStep', calculatedStep)
      }
    }
  }, [determineCurrentStep, activeStep, isManualStepChange, projects, proposals, myTeams])

  // ✅ إعادة تعيين isManualStepChange فقط عند تغيير status فعلي (تقدم في المشروع)
  // هذا يسمح بإعادة تعيين المرحلة تلقائياً عند التقدم الفعلي (مثل Approved)
  const prevProjectStatus = React.useRef(selectedProject?.status)
  const prevProposalStatus = React.useRef(selectedProposal?.status)
  const isStartingProjectRef = React.useRef(false) // ✅ لتتبع حالة بدء المشروع
  const isSupervisorApprovalRef = React.useRef(false) // ✅ لتتبع موافقة المشرف وتجنب التكرار

  React.useEffect(() => {
    // ✅ إعادة تعيين isManualStepChange فقط عند تغيير status فعلي
    if (isManualStepChange) {
      const projectStatusChanged = prevProjectStatus.current !== selectedProject?.status
      const proposalStatusChanged = prevProposalStatus.current !== selectedProposal?.status

      // ✅ إعادة تعيين isManualStepChange عند تغيير status
      // خاصة عند موافقة المشرف (Approved) أو بدء المشروع (InProgress)
      if (proposalStatusChanged && selectedProposal?.status === 'Approved') {
        // موافقة المشرف - إعادة تعيين للسماح بالانتقال التلقائي للمرحلة الثامنة
        setIsManualStepChange(false)
      } else if (projectStatusChanged && selectedProject?.status === 'InProgress' && isStartingProjectRef.current) {
        // بدء المشروع - إعادة تعيين للسماح بالانتقال التلقائي للمرحلة التاسعة
        setIsManualStepChange(false)
        // ✅ إعادة تعيين المرجع بعد تأخير قصير لتجنب التكرار
        setTimeout(() => {
          isStartingProjectRef.current = false
        }, 500)
      } else if (projectStatusChanged || proposalStatusChanged) {
        // أي تغيير آخر في status
        setIsManualStepChange(false)
      }
    }

    prevProjectStatus.current = selectedProject?.status
    prevProposalStatus.current = selectedProposal?.status
  }, [isManualStepChange, selectedProject?.status, selectedProposal?.status])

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
        // ✅ تعيين activeProposalId عند اختيار المقترح
        setActiveProposalId(variables.proposalId)
        
        // ✅ تحديث المقترحات أولاً
        await queryClient.invalidateQueries('proposals')
        queryClient.invalidateQueries(['graduationProjects', variables.teamId])
        
        // ✅ إعادة جلب المقترحات وتحديث selectedProposal
        try {
          const updatedProposals = await queryClient.fetchQuery('proposals', projectProposalsService.getAll)
          if (updatedProposals) {
            const updatedProposal = updatedProposals.find(p => p.id === variables.proposalId)
            if (updatedProposal) {
              setSelectedProposal(updatedProposal)
            }
          }
        } catch (error) {
          console.error('Error fetching updated proposals:', error)
        }
        
        toast.success(t('projectLifecycle.step.selectProposal.messages.chooseProposalSuccess'))

        try {
          const teamProjects = await graduationProjectsService.getProjectsByTeam(variables.teamId)
          if (teamProjects && teamProjects.length > 0) {
            const teamProject = teamProjects.find(p =>
              p.projectProposalId === variables.proposalId
            )
            if (teamProject) {
              setSelectedProject(teamProject)
              localStorage.setItem('projectLifecycle_lastActiveProjectId', teamProject.id)
            } else if (teamProjects.length === 1) {
              setSelectedProject(teamProjects[0])
              localStorage.setItem('projectLifecycle_lastActiveProjectId', teamProjects[0].id)
            }
          }
        } catch (error) {
          console.error('Error fetching team projects:', error)
          try {
            const updatedProjects = await queryClient.fetchQuery(
              ['graduationProjects', variables.teamId],
              () => graduationProjectsService.getProjectsByTeam(variables.teamId)
            )
            if (updatedProjects && updatedProjects.length > 0) {
              const teamProject = updatedProjects.find(p =>
                p.projectProposalId === variables.proposalId
              )
              if (teamProject) {
                setSelectedProject(teamProject)
                localStorage.setItem('projectLifecycle_lastActiveProjectId', teamProject.id)
              }
            }
          } catch (fallbackError) {
            console.error('Error in fallback fetch:', fallbackError)
          }
        }
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.message || t('projectLifecycle.step.selectProposal.messages.chooseProposalError'))
      },
    }
  )

  const submitProposalMutation = useMutation(
    (proposalId: string) => projectProposalsService.submitToDepartmentHead(proposalId),
    {
      onSuccess: async (_, proposalId) => {
        // ✅ تحديث فوري للمقترحات
        await queryClient.invalidateQueries('proposals')
        // ✅ تحديث المقترح المحدد
        const updatedProposals = await queryClient.fetchQuery('proposals', projectProposalsService.getAll)
        if (updatedProposals) {
          const updatedProposal = updatedProposals.find(p => p.id === proposalId)
          if (updatedProposal) {
            setSelectedProposal(updatedProposal)
          }
        }
        toast.success(t('projectLifecycle.step.submitProposal.messages.submitProposalSuccess'))
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.message || t('projectLifecycle.step.submitProposal.messages.submitProposalError'))
      },
    }
  )

  const completeProjectMutation = useMutation(
    (projectId: string) => graduationProjectsService.completeProject(projectId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['projects', selectedTeam?.id])
        queryClient.invalidateQueries('myProjects')
        toast.success(t('projectLifecycle.step.completion.successMessage') || 'تم تأكيد إكمال المشروع بنجاح')
        setShowCompleteProjectConfirm(false)
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.message || t('projectLifecycle.step.completion.errorMessage') || 'حدث خطأ أثناء تأكيد إكمال المشروع')
      }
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
        toast.success(t('projectLifecycle.step.proposeSupervisor.messages.proposeSupervisorSuccess'))
        setIsProposeSupervisorModalOpen(false)
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.message || t('projectLifecycle.step.proposeSupervisor.messages.proposeSupervisorError'))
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
    const isPreviousStep = targetStepIndex < currentStepIndex // ✅ السماح بالرجوع للمراحل السابقة

    // ✅ استخدام canProceedToStep للتحقق من شروط المرحلة
    const validation = canProceedToStep(step)
    
    if (isCurrentStep) {
      setActiveStep(step)
      localStorage.setItem('projectLifecycle_activeStep', step)
      setIsManualStepChange(true) // ✅ تم تغيير يدوي
    } else if (isPreviousStep) {
      // ✅ السماح بالرجوع لأي مرحلة سابقة
      setActiveStep(step)
      localStorage.setItem('projectLifecycle_activeStep', step)
      setIsManualStepChange(true) // ✅ تم تغيير يدوي
    } else if (isTargetCompleted) {
      // ✅ التحقق من شروط المرحلة قبل الانتقال
      if (!validation.canProceed) {
        toast.error(validation.reason || t('projectLifecycle.step.messages.completePreviousStep'))
        return
      }
      setActiveStep(step)
      localStorage.setItem('projectLifecycle_activeStep', step)
      setIsManualStepChange(true) // ✅ تم تغيير يدوي
    } else if (isNextStep && isCurrentCompleted) {
      // ✅ التحقق من شروط المرحلة قبل الانتقال
      if (!validation.canProceed) {
        toast.error(validation.reason || t('projectLifecycle.step.messages.completePreviousStep'))
        return
      }
      setActiveStep(step)
      localStorage.setItem('projectLifecycle_activeStep', step)
      setIsManualStepChange(true) // ✅ تم تغيير يدوي
    } else {
      // ✅ التحقق من شروط المرحلة قبل إظهار رسالة الخطأ
      if (!validation.canProceed) {
        toast.error(validation.reason || t('projectLifecycle.step.messages.completePreviousStep'))
      } else {
        toast.error(t('projectLifecycle.step.messages.completePreviousStep'))
      }
    }
  }

  const getStepStatus = useCallback((step: Step): 'completed' | 'active' | 'pending' => {
    if (step === 'proposal') {
      return proposals && proposals.length > 0 ? 'completed' : 'active'
    }
    if (step === 'team') {
      // ✅ التحقق من وجود فريق مكتمل (عدد الأعضاء = الحد الأقصى)
      if (selectedTeam) {
        const isTeamComplete = selectedTeam.currentMemberCount >= selectedTeam.maxMembers
        return isTeamComplete ? 'completed' : 'active'
      }
      return myTeams && myTeams.length > 0 ? 'active' : 'pending'
    }
    if (step === 'selectProposal') {
      return selectedProposal ? 'completed' : 'pending'
    }
    if (step === 'proposeSupervisor') {
      return selectedProject?.supervisors && selectedProject.supervisors.length > 0 ? 'completed' :
        supervisorProposalSkipped ? 'completed' : 'pending'
    }
    if (step === 'submitProposal') {
      //  console.log('Selected Proposal Status:', selectedProposal?.status)
      return selectedProposal?.status === 'Submitted' || selectedProposal?.status === 'UnderReview' || selectedProposal?.status === 'Approved' ? 'completed' : 'pending'
    }
    if (step === 'departmentHeadApproval') {
      return selectedProposal?.status === 'DepartmentHeadApproved' || selectedProposal?.status === 'Approved' ? 'completed' : 'pending'
    }
    if (step === 'supervisorApproval') {
      return selectedProposal?.status === 'Approved' ? 'completed' : 'pending'
    }
    if (step === 'startProject') {
      // Consider startProject as completed if project is InProgress, ScheduledForDiscussion, or Defended
      // This ensures the progress percentage doesn't decrease when status changes to ScheduledForDiscussion
      return selectedProject?.status === 'InProgress' ||
        selectedProject?.status === 'ScheduledForDiscussion' ||
        selectedProject?.status === 'Defended'
        ? 'completed'
        : 'pending'
    }
    if (step === 'deliverables') {
      return deliverables && deliverables.length > 0 ? 'completed' : 'pending'
    }
    if (step === 'evaluation') {
      return deliverables?.some(d => d.evaluations && d.evaluations.length > 0) ? 'completed' : 'pending'
    }
    if (step === 'scheduleDiscussion') {
      // Consider scheduleDiscussion as completed if there's an approved discussion
      const hasApprovedDiscussion = selectedProject?.discussionCommittees?.some(
        dc => dc.status?.toLowerCase() === 'approved' && dc.scheduledDate
      )
      return hasApprovedDiscussion ? 'completed' : 'pending'
    }
    if (step === 'completion') {
      return selectedProject?.status === 'Completed' ? 'completed' : 'pending'
    }
    if (step === 'archived') {
      return selectedProject?.status === 'Archived' ? 'completed' : 'pending'
    }
    return 'pending'
  }, [proposals, selectedTeam, myTeams, selectedProposal, selectedProject, deliverables, supervisorProposalSkipped])

  // Get current step index and phase (memoized)
  const currentStepIndex = useMemo(() => 
    STEPS.findIndex(s => s.id === activeStep),
    [activeStep]
  )

  const currentStep = useMemo(() => 
    STEPS[currentStepIndex],
    [currentStepIndex]
  )

  const currentPhase = useMemo(() => 
    PHASES.find(p => p.steps.includes(activeStep)),
    [activeStep]
  )

  // Calculate overall progress (memoized)
  const completedSteps = useMemo(() => 
    STEPS.filter(s => getStepStatus(s.id) === 'completed').length,
    [getStepStatus]
  )

  const progressPercentage = useMemo(() => 
    Math.round((completedSteps / STEPS.length) * 100),
    [completedSteps]
  )

  const handleProjectChange = useCallback((projectId: string) => {
    const project = availableProjects.find(p => p.id === projectId)
    if (project) {
      // تحديث الفريق المحدد
      const projectTeam = myTeams?.find(t => t.id === project.teamId)
      if (projectTeam) {
        setSelectedTeam(projectTeam)
      }
      
      // تحديث المشروع المحدد
      setSelectedProject(project)
      
      // تحديث الـ proposal المرتبط
      if (project.projectProposalId) {
        const projectProposal = proposals?.find(p => p.id === project.projectProposalId)
        if (projectProposal) {
          setSelectedProposal(projectProposal)
        }
      }
      
      // حفظ في localStorage
      localStorage.setItem('projectLifecycle_lastActiveProjectId', project.id)
    }
  }, [availableProjects, myTeams, proposals])

  // Component for Project Selector
  const ProjectSelector = React.memo(function ProjectSelector() {
    if (availableProjects.length <= 1) return null

    return (
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2" style={{ color: 'var(--color-text)' }}>
          {t('projectLifecycle.selectProject') || 'اختر المشروع:'}
        </label>
        <select
          value={selectedProject?.id || ''}
          onChange={(e) => {
            if (e.target.value) {
              handleProjectChange(e.target.value)
            }
          }}
          className="input-field px-4 py-2 w-full md:w-auto"
          style={{
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            color: 'var(--color-text)'
          }}
        >
          <option value="">{t('projectLifecycle.selectProjectPlaceholder') || '-- اختر مشروع --'}</option>
          {availableProjects.map((project) => {
            const projectTeam = myTeams?.find(t => t.id === project.teamId)
            const statusTranslation = t(`dashboard.projects.status.${project.status}`) || project.status
            return (
              <option key={project.id} value={project.id}>
                {project.title} {projectTeam ? `(${projectTeam.leaderName})` : ''} - {statusTranslation}
              </option>
            )
          })}
        </select>
      </div>
    )
  })

  return (
    <div className="space-y-6">
      {/* Compact Header with Progress */}
      <div
        className="rounded-2xl p-6"
        // style={{ 
        //   background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-dark) 100%)',
        //   boxShadow: 'var(--shadow-xl)'
        // }}
        style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
      >
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 rounded-[2rem]">
          <div className="text-white" style={{ color: 'var(--color-text)' }}>
            <h1 className="text-2xl font-bold mb-1" style={{ color: 'var(--color-text)' }}>{t('projectLifecycle.title')}</h1>
            <p className="text-white/80 text-sm" style={{ color: 'var(--color-text)' }}>
              {t(`studentDashboard.timelineSteps.${currentPhase?.key}`)} • {t('projectLifecycle.theStep')} {currentStepIndex + 1}  {t('projectLifecycle.from')}  {STEPS.length}
            </p>
          </div>

          {/* Progress Ring */}
          <div className="flex items-center gap-16 rounded-[1rem] border" style={{ backgroundColor: 'var(--color-primary-soft)', border: '1px solid var(--color-border)' }}>
            <div className="relative w-16 h-16">
              <svg className="w-16 h-16 transform -rotate-90">
                <circle cx="50%" cy="50%" r="30" stroke="var(--color-border)" strokeWidth="5" fill="transparent" />
                <circle cx="50%" cy="50%" r="30" stroke="var(--color-primary-dark)" strokeWidth="6" fill="transparent"
                  strokeDasharray={2 * Math.PI * 30}
                  strokeDashoffset={2 * Math.PI * 30 * (1 - progressPercentage / 100)}
                  className="transition-all duration-[2000ms] ease-out"
                  strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-white font-bold text-sm" style={{ color: 'var(--color-text)' }}>{progressPercentage}%</span>
              </div>
            </div>
            <div className="text-white text-sm">
              <div className="font-semibold" style={{ color: 'var(--color-text)' }}>{completedSteps} / {STEPS.length}</div>
              <div className="text-white/70" style={{ color: 'var(--color-text)' }}>{t('projectLifecycle.completeSteps')}</div>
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
                  className={`group relative flex flex-col items-center transition-all duration-200 focus:outline-none ${isActive ? 'scale-105' : 'hover:scale-102'
                    }`}
                  style={{ minWidth: '70px' }}
                  title={step.title}
                >
                  {/* Step Circle */}
                  <div
                    className="relative w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200"
                    style={{
                      backgroundColor: isCompleted
                        ? 'var(--color-primary-dark)'
                        : isActive
                          ? 'var(--color-primary)'
                          : 'var(--color-surface-2)',
                      color: isCompleted || isActive ? 'white' : 'var(--color-muted)',
                      boxShadow: isActive
                        ? '0 0 0 3px var(--color-success), var(--shadow-md)'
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
                    className={`mt-1.5 text-xs font-medium text-center whitespace-nowrap transition-colors ${isActive ? 'font-semibold' : ''
                      }`}
                    style={{
                      color: isActive
                        ? 'var(--color-success)'
                        : isCompleted
                          ? 'var(--color-primary-dark)'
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
                      backgroundColor: isCompleted ? 'var(--color-primary-dark)' : 'var(--color-border)'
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
        style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
      >
        <div className="flex items-center gap-3"

        >
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: 'var(--color-primary-dark)', color: 'white' }}
          >
            {currentStep && <currentStep.icon className="w-5 h-5" />}
          </div>
          <div>
            <h2 className="font-bold" style={{ color: 'var(--color-primary-dark)' }}>
              {currentStep?.title}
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
        {/* Project Selector */}
        <ProjectSelector />

        {activeStep === 'proposal' && (
          <ProposalSection
            proposals={proposals || []}
            selectedProposal={selectedProposal}
            selectedProject={selectedProject}
            activeProposalId={activeProposalId}
            availableProjects={availableProjects}
            onSelectProposal={(proposal) => {
              setSelectedProposal(proposal)
              setActiveProposalId(proposal.id)
            }}
            onSwitchProposal={switchToProposal}
            onCreateProposal={() => setIsProposalModalOpen(true)}
            onNextStep={() => {
              if (!selectedProposal) {
                toast.error(t('projectLifecycle.step.proposal.mustSelectProposal') || 'يجب اختيار مقترح أولاً')
                return
              }
              setActiveStep('team')
            }}
            getStepStatus={getStepStatus}
          />
        )}

        {activeStep === 'team' && (
          <TeamSection
            teams={myTeams || []}
            selectedTeam={selectedTeam}
            onSelectTeam={setSelectedTeam}
            onCreateTeam={() => setIsTeamModalOpen(true)}
            onNextStep={() => handleStepClick('selectProposal')}
          />
        )}

        {activeStep === 'selectProposal' && (
          <SelectProposalSection
            proposals={proposals?.filter(p => p.status === 'Active') || []}
            selectedProposal={selectedProposal}
            selectedTeam={selectedTeam}
            selectedProject={selectedProject}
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
            selectedProject={selectedProject}
            onSubmit={() => {
              if (selectedProposal) {
                submitProposalMutation.mutate(selectedProposal.id)
              }
            }}
            onResubmit={() => {
              if (selectedProposal) {
                submitProposalMutation.mutate(selectedProposal.id)
              }
            }}
            onSwitchProposal={() => {
              setActiveStep('proposal')
              setActiveProposalId(null)
              setSelectedProposal(null)
              setSelectedProject(null)
            }}
            onDeleteProposal={() => {
              setShowDeleteProposalConfirm(true)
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
              toast.success(t('projectLifecycle.step.proposeSupervisor.messages.skipSuccessMessageToDepartmenHead'))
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
            onSchedule={() => setIsProposeDiscussionModalOpen(true)}
          />
        )}

        {activeStep === 'completion' && (
          <CompletionSection
            project={selectedProject}
            onComplete={() => setShowCompleteProjectConfirm(true)}
          />
        )}

        {activeStep === 'archived' && (
          <ArchivedSection
            project={selectedProject}
          />
        )}
      </div>

      {/* Complete Project Confirmation Modal */}
      {showCompleteProjectConfirm && selectedProject && (
        <ConfirmModal
          onCancel={() => setShowCompleteProjectConfirm(false)}
          onConfirm={() => {
            if (selectedProject) {
              completeProjectMutation.mutate(selectedProject.id)
            }
          }}
          title={t('projectLifecycle.step.completion.confirmModalTitle') || 'تأكيد إكمال المشروع'}
          message={t('projectLifecycle.step.completion.confirmModalMessage') || 'هل أنت متأكد من تأكيد إكمال المشروع؟ سيتم أرشفة المشروع تلقائياً بعد التأكيد.'}
          confirmText={t('projectLifecycle.step.completion.confirmButton') || 'تأكيد'}
          cancelText={t('common.cancel') || 'إلغاء'}
          variant="info"
        />
      )}

      {/* Delete Proposal and Project Confirmation Modal */}
      {showDeleteProposalConfirm && selectedProposal && (
        <ConfirmModal
          onCancel={() => setShowDeleteProposalConfirm(false)}
          onConfirm={async () => {
            // ✅ ملاحظة: لا توجد دالة حذف في projectProposalsService حالياً
            // سيتم إضافة هذه الميزة في المستقبل
            toast.error(t('projectLifecycle.step.submitProposal.deleteNotAvailable') || 'ميزة الحذف غير متاحة حالياً. يرجى التواصل مع الإدارة.')
            setShowDeleteProposalConfirm(false)
            // عند توفر دالة الحذف، يمكن استخدام:
            // await projectProposalsService.delete(selectedProposal.id)
            // if (selectedProject) {
            //   await graduationProjectsService.delete(selectedProject.id)
            // }
            // queryClient.invalidateQueries('proposals')
            // queryClient.invalidateQueries(['graduationProjects', selectedTeam?.id])
            // setActiveProposalId(null)
            // setSelectedProposal(null)
            // setSelectedProject(null)
            // setActiveStep('proposal')
          }}
          title={t('projectLifecycle.step.submitProposal.deleteConfirmTitle') || 'تأكيد الحذف'}
          message={t('projectLifecycle.step.submitProposal.deleteConfirmMessage') || 'هل أنت متأكد من حذف المقترح والمشروع المرتبط به؟ لا يمكن التراجع عن هذا الإجراء.'}
          confirmText={t('projectLifecycle.step.submitProposal.deleteConfirm') || 'حذف'}
          cancelText={t('common.cancel') || 'إلغاء'}
          variant="danger"
        />
      )}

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
          onClose={async () => {
            setIsSupervisorApprovalModalOpen(false)
            // ✅ إعادة جلب البيانات بعد موافقة/رفض المشرف
            if (selectedProject?.teamId) {
              await queryClient.invalidateQueries(['graduationProjects', selectedProject.teamId])
              await queryClient.invalidateQueries('proposals')
              // ✅ إعادة جلب المقترحات والمشاريع
              const updatedProjects = await queryClient.fetchQuery(
                ['graduationProjects', selectedProject.teamId],
                () => graduationProjectsService.getProjectsByTeam(selectedProject.teamId!)
              )
              const updatedProposals = await queryClient.fetchQuery('proposals', projectProposalsService.getAll)
              
              if (updatedProjects && selectedProject) {
                const updatedProject = updatedProjects.find(p => p.id === selectedProject.id)
                if (updatedProject) {
                  setSelectedProject(updatedProject)
                }
              }
              
              if (updatedProposals && selectedProposal) {
                const updatedProposal = updatedProposals.find(p => p.id === selectedProposal.id)
                if (updatedProposal) {
                  setSelectedProposal(updatedProposal)
                  // ✅ إعادة تعيين isManualStepChange للسماح بالانتقال التلقائي عند موافقة المشرف
                  if (updatedProposal.status === 'Approved') {
                    setIsManualStepChange(false)
                  }
                }
              }
            }
          }}
        />
      )}

      {isProposeDiscussionModalOpen && selectedProject && (
        <ProposeDiscussionModal
          project={selectedProject}
          staff={staff || []}
          onClose={async () => {
            setIsProposeDiscussionModalOpen(false)
            // Update selectedProject after discussion proposal
            if (selectedProject?.teamId) {
              await queryClient.invalidateQueries(['graduationProjects', selectedProject.teamId])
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
          onSuccess={async () => {
            // Update selectedProject after successful proposal
            if (selectedProject?.teamId) {
              await queryClient.invalidateQueries(['graduationProjects', selectedProject.teamId])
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

      {isStartProjectConfirmationModalOpen && selectedProject && (
        <StartProjectConfirmationModal
          project={selectedProject}
          onConfirm={async () => {
            if (!selectedProject) return
            setIsStartingProject(true)
            isStartingProjectRef.current = true // ✅ تعيين المرجع لتتبع بدء المشروع
            try {
              await graduationProjectsService.start(selectedProject.id, { projectId: selectedProject.id })
              if (selectedProject.teamId) {
                // ✅ إعادة جلب المشاريع وتحديث selectedProject
                await queryClient.invalidateQueries(['graduationProjects', selectedProject.teamId])
                const updatedProjects = await queryClient.fetchQuery(
                  ['graduationProjects', selectedProject.teamId],
                  () => graduationProjectsService.getProjectsByTeam(selectedProject.teamId!)
                )
                if (updatedProjects) {
                  const updatedProject = updatedProjects.find(p => p.id === selectedProject.id)
                  if (updatedProject) {
                    setSelectedProject(updatedProject)
                    // ✅ إعادة تعيين isManualStepChange للسماح بالانتقال التلقائي
                    setIsManualStepChange(false)
                  }
                }
              }
              queryClient.invalidateQueries('proposals')
              setIsStartProjectConfirmationModalOpen(false)
              toast.success(t('startProject.successMessage'))
              // ✅ إزالة setActiveStep - الاعتماد على determineCurrentStep
              // ✅ إعادة تعيين isStartingProjectRef بعد تأخير كافٍ لتجنب التكرار
              // التأخير يضمن أن useEffect لن يقوم بتحديث selectedProject مرة أخرى
              setTimeout(() => {
                isStartingProjectRef.current = false
              }, 1000)
            } catch (error: any) {
              toast.error(error?.response?.data?.message || t('startProject.errorMessage'))
              isStartingProjectRef.current = false // إعادة تعيين المرجع في حالة الخطأ
            } finally {
              setIsStartingProject(false)
            }
          }}
          onCancel={() => {
            setIsStartProjectConfirmationModalOpen(false)
            isStartingProjectRef.current = false // إعادة تعيين المرجع عند الإلغاء
          }}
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
const ProposalSection = React.memo(function ProposalSection({
  proposals,
  selectedProposal,
  selectedProject,
  activeProposalId,
  availableProjects,
  onSelectProposal,
  onSwitchProposal,
  onCreateProposal,
  onNextStep,
  getStepStatus
}: {
  proposals: ProjectProposalDto[]
  selectedProposal: ProjectProposalDto | null
  selectedProject: GraduationProjectDto | null
  activeProposalId: string | null
  availableProjects: GraduationProjectDto[]
  onSelectProposal: (proposal: ProjectProposalDto) => void
  onSwitchProposal: (proposalId: string) => void
  onCreateProposal: () => void
  onNextStep: () => void
  getStepStatus: (step: Step) => 'completed' | 'active' | 'pending'
}) {
  const [searchTerm, setSearchTerm] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [filterType, setFilterType] = useState<'all' | 'General' | 'TeamSpecific'>('all')
  const [filterStatus, setFilterStatus] = useState<'all' | string>('all')
  const [showAll, setShowAll] = useState(false)
  const [localSelectedId, setLocalSelectedId] = useState<string | null>(null)
  const [showFullDescription, setShowFullDescription] = useState(false)
  const { t } = useTranslation()

  // Debounce search input for better UX/performance
  useEffect(() => {
    const id = setTimeout(() => setDebouncedSearch(searchTerm.trim()), 300)
    return () => clearTimeout(id)
  }, [searchTerm])

  const filteredProposals = proposals.filter(proposal => {
    const q = debouncedSearch.toLowerCase()
    const matchesSearch = !q || proposal.title.toLowerCase().includes(q) || proposal.description?.toLowerCase().includes(q)
    const matchesType = filterType === 'all' || proposal.proposalType === filterType
    const matchesStatus = filterStatus === 'all' || proposal.status === filterStatus
    return matchesSearch && matchesType && matchesStatus
  })

  // ✅ المقترحات الأخرى (غير المختار)
  const otherProposals = filteredProposals.filter(p => p.id !== activeProposalId)

  return (
    <div className="space-y-6">
      {/* ✅ عرض المقترح الحالي المختار */}
      {selectedProposal && activeProposalId && (
        <div
          className="p-6 card-academic card-academic-body rounded-xl border-2"
          style={{ 
            backgroundColor: 'var(--color-primary-soft)', 
            borderColor: 'var(--color-border)' 
          }}
        >
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: 'var(--color-primary-dark)', color: 'white' }}
              >
                <Lightbulb className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold" style={{ color: 'var(--color-text)' }}>
                  {t('projectLifecycle.step.proposal.currentProposal')}
                </h3>
                <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
                  {selectedProposal.title}
                </p>
              </div>
            </div>
            {otherProposals.length > 0 && (
              <button
                onClick={() => {
                  const nextProposal = otherProposals[0]
                  if (nextProposal) {
                    onSwitchProposal(nextProposal.id)
                  }
                }}
                className="btn-secondary text-sm"
              >
                {t('projectLifecycle.step.proposal.switchProposal')}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <p className="text-sm mb-2" style={{ color: 'var(--color-muted)' }}>
                {t('projectLifecycle.step.proposal.descriptionLabel')}
              </p>
              <div>
                <p 
                  className={`text-sm ${showFullDescription ? '' : 'line-clamp-3'}`}
                  style={{ 
                    color: 'var(--color-text)',
                    wordBreak: 'break-word',
                    overflowWrap: 'break-word',
                    whiteSpace: 'pre-wrap'
                  }}
                >
                  {selectedProposal.description}
                </p>
                {selectedProposal.description && selectedProposal.description.length > 150 && (
                  <button
                    onClick={() => setShowFullDescription(!showFullDescription)}
                    className="text-sm mt-2 text-primary hover:underline"
                    style={{ color: 'var(--color-primary)' }}
                  >
                    {showFullDescription ? t('projectLifecycle.step.proposal.showLess') : t('projectLifecycle.step.proposal.showMore')}
                  </button>
                )}
              </div>
            </div>
            <div>
              <p className="text-sm mb-2" style={{ color: 'var(--color-muted)' }}>
                {t('projectLifecycle.step.proposal.status')}
              </p>
              <span
                className="px-3 py-1 rounded-full text-xs font-medium inline-block"
                style={{
                  backgroundColor: selectedProposal.proposalType === 'General' ? 'var(--color-accent)' : 'var(--color-primary)',
                  color: 'white'
                }}
              >
                {PROPOSAL_STATUSES.find(s => s.value === selectedProposal.status)?.label || selectedProposal.status}
              </span>
            </div>
          </div>

          {/* ✅ عرض المشروع المرتبط */}
          {selectedProject && (
            <div
              className="p-4 rounded-lg mt-4"
              style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
            >
              <div className="flex items-center gap-2 mb-2">
                <GraduationCap className="w-5 h-5" style={{ color: 'var(--color-primary)' }} />
                <h4 className="font-semibold" style={{ color: 'var(--color-text)' }}>
                  {t('projectLifecycle.step.proposal.relatedProject')}
                </h4>
              </div>
              <p className="text-sm mb-2" style={{ color: 'var(--color-text)' }}>
                {selectedProject.title}
              </p>
              <span
                className="px-2 py-1 rounded-full text-xs font-medium"
                style={{
                  backgroundColor: 'rgba(59, 130, 246, 0.15)',
                  color: 'var(--color-primary)'
                }}
              >
                {PROJECT_STATUSES.find(s => s.value === selectedProject.status)?.label || selectedProject.status}
              </span>
            </div>
          )}

          {/* ✅ ملخص حالة المراحل التالية */}
          <div className="mt-4 pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
            <h4 className="text-sm font-semibold mb-3" style={{ color: 'var(--color-text)' }}>
              {t('projectLifecycle.step.proposal.stepsSummary')}
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {STEPS.filter(s => s.id !== 'proposal').slice(0, 8).map((step) => {
                const status = getStepStatus(step.id)
                const Icon = step.icon
                return (
                  <div
                    key={step.id}
                    className="p-2 rounded-lg text-center"
                    style={{ 
                      backgroundColor: status === 'completed' ? 'rgba(16, 185, 129, 0.1)' : 
                                     status === 'active' ? 'rgba(59, 130, 246, 0.1)' : 
                                     'var(--color-surface-2)'
                    }}
                  >
                    <div style={{ 
                      color: status === 'completed' ? 'var(--color-success)' : 
                             status === 'active' ? 'var(--color-primary)' : 
                             'var(--color-muted)'
                    }}>
                      <Icon className="w-5 h-5 mx-auto mb-1" />
                    </div>
                    <p className="text-xs badge-draft" style={{ color: 'black' }}>
                      {step.shortTitle}
                    </p>
                    {status === 'completed' && (
                      <CheckCircle className="w-4 h-4 mx-auto mt-1 font-bold" style={{ color: 'var(--color-success)' }} />
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Actions Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex-1 flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <div className="flex items-center gap-2 flex-1">
            <input
              type="text"
              placeholder={t('projectLifecycle.step.proposal.searchPlaceholder')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label={t('projectLifecycle.step.proposal.searchPlaceholder')}
              className="input-field px-4 py-2 flex-1"
            />
            {searchTerm && (
              <button
                aria-label="مسح البحث"
                className="px-3 py-2 text-sm text-muted hover:text-current"
                onClick={() => setSearchTerm('')}
              >
                ×
              </button>
            )}
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as any)}
            className="input-field px-4 py-2"
            aria-label={t('projectLifecycle.step.proposal.typeAll')}
          >
            <option value="all">{t('projectLifecycle.step.proposal.typeAll')} </option>
            <option value="General">{t('projectLifecycle.step.proposal.typeGeneral')}</option>
            <option value="TeamSpecific">{t('projectLifecycle.step.proposal.typeTeamSpecific')}</option>
          </select>
          {/* ✅ فلترة حسب الحالة */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="input-field px-4 py-2"
            aria-label={t('projectLifecycle.step.proposal.filterByStatus')}
          >
            <option value="all">{t('projectLifecycle.step.proposal.allStatuses')}</option>
            {PROPOSAL_STATUSES.map(status => (
              <option key={status.value} value={status.value}>{status.label}</option>
            ))}
          </select>
        </div>
        <div className="flex gap-2">
          {/* ✅ قائمة التبديل بين المقترحات */}
          {proposals.length > 1 && selectedProposal && (
            <select
              value={activeProposalId || ''}
              onChange={(e) => {
                if (e.target.value) {
                  onSwitchProposal(e.target.value)
                }
              }}
              className="input-field px-4 py-2"
              style={{
                backgroundColor: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                color: 'var(--color-text)'
              }}
            >
              <option value="">{t('projectLifecycle.step.proposal.switchProposal')}</option>
              {proposals.map(proposal => (
                <option key={proposal.id} value={proposal.id}>
                  {proposal.title} - {PROPOSAL_STATUSES.find(s => s.value === proposal.status)?.label || proposal.status}
                </option>
              ))}
            </select>
          )}
          <button
            onClick={onCreateProposal}
            className="btn-primary flex items-center gap-2 whitespace-nowrap"
            style={{ backgroundColor: 'var(--color-warning)' }}
          >
            <Plus className="w-5 h-5" />
            <span>{t('projectLifecycle.step.proposal.createProposal')}</span>
          </button>
        </div>
      </div>

      {/* ✅ عرض المقترحات الأخرى */}
      {otherProposals.length === 0 && !selectedProposal ? (
        <div
          className="text-center py-12 rounded-xl border-2 border-dashed"
          style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }}
        >
          <Lightbulb className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--color-warning)' }} />
          <h4 className="text-lg font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
            {t('projectLifecycle.step.proposal.notFoundProposals')}
          </h4>
          <p className="text-sm mb-4" style={{ color: 'var(--color-muted)' }}>
            {t('projectLifecycle.step.proposal.createFirstProposal')}
          </p>
          <button onClick={onCreateProposal} className="btn-primary flex items-center gap-2 mx-auto"
            style={{ backgroundColor: 'var(--color-warning)' }}>
            <Plus className="w-5 h-5" />
            <span>{t('projectLifecycle.step.proposal.createProposal')}</span>
          </button>
        </div>
      ) : (
        <div className="grid rounded-xl  grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
         style={{backgroundColor: 'var(--color-surface-2)', borderColor:'--var(--color-border)'}}
        >
          {(showAll ? otherProposals : otherProposals.slice(0, 6)).map((proposal) => {
            const statusInfo = PROPOSAL_STATUSES.find(s => s.value === proposal.status)
            return (
              <div
                key={proposal.id}

                onClick={() => {
                  setLocalSelectedId(proposal.id)
                  onSelectProposal(proposal)
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setLocalSelectedId(proposal.id)
                    onSelectProposal(proposal)
                  }
                }}
                aria-pressed={localSelectedId === proposal.id}
                className={`p-4 gap-2 card-academic2 card-academic-body rounded-lg cursor-pointer transition-all border-1 focus:outline-none ${localSelectedId === proposal.id ? 'ring-2 ring-offset-2' : 'hover:shadow-lg'
                  }`}
                style={{
                  backgroundColor: localSelectedId === proposal.id ? 'rgba(16, 185, 129, 0.1)': 'var(--color-surface)',
                  margin: '20px 10px 20px 10px',
                  // borderRadius:'20px',
                  // background-color: rgba(16, 185, 129, 0.1);
                  // backgroundColor: 'var(--color-surface-2)',
                  borderColor: localSelectedId === proposal.id ? 'var(--color-primary-dark)' : 'var(--color-border)'

                }}
              >
                <div className="flex justify-between items-start mb-2">
                  <h4 className="text-sm font-small line-clamp-1 badge-under-review  " style={{color: 'var(--color-primary-dark)'}}>
                    {proposal.title}
                  </h4>
                  <span
                    className="px-2 py-0.5 badge-under-review rounded-full text-xs font-medium flex-shrink-0 mr-2"
                    style={{
                     
                      // backgroundColor: proposal.proposalType === 'General' ? 'var(--color-accent)' : 'var(--color-primary)',
                      // color: 'black'
                    }}
                  >
                    {proposal.proposalType === 'General' ? t('projectLifecycle.step.selectProposal.typeGeneral') : t('projectLifecycle.step.selectProposal.typeTeamSpecific')}
                  </span>
                </div>
                <p className="text-sm mb-3 line-clamp-2" style={{ color: 'var(--color-text)' }}>
                  {proposal.description}
                </p>
                <div className="items-center "
                style={{textAlign:'end'}}
                >
                  <span
                    className="px-2 py-0.5 badge-draft rounded-full text-xs font-medium"
                    style={
                      {color:'black'}
                      // statusInfo?.color === 'green'
                      //   ? { backgroundColor: 'rgba(16, 185, 129, 0.15)', color: 'var(--color-success)' }
                      //   : statusInfo?.color === 'blue'
                      //     ? { backgroundColor: 'rgba(59, 130, 246, 0.15)', color: 'var(--color-primary)' }
                      //     : statusInfo?.color === 'yellow'
                      //       ? { backgroundColor: 'rgba(249, 115, 22, 0.15)', color: 'var(--color-warning)' }
                      //       : { backgroundColor: 'var(--color-surface-2)', color: 'var(--color-muted)' }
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

      {/* Show more toggle if there are more proposals */}
      {otherProposals.length > 6 && (
        <div className="text-center">
          <button
            onClick={() => setShowAll(s => !s)}
            className="text-sm badge-published text-primary underline"
            style={{ color: 'black' }}
          >
            {showAll ? t('projectLifecycle.step.selectProposal.showLess') : `${t('projectLifecycle.step.selectProposal.showMore')}(${otherProposals.length - 6})`}
          </button>
        </div>
      )}

      {/* Next Step Button */}
      {selectedProposal && (
        <div className="flex justify-end pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
          <button
            onClick={onNextStep}
            className="btn-primary flex items-center gap-2"
            style={{ backgroundColor: 'var(--color-warning)' }}
          >
            <span>{t('projectLifecycle.nextStep')}</span>
            <Users className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  )
})

// Team Section Component
const TeamSection = React.memo(function TeamSection({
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
  const { t } = useTranslation()
  const handleNextStep = () => {
    // ✅ التحقق من شروط الفريق قبل الانتقال
    if (!selectedTeam) {
      toast.error(t('projectLifecycle.step.team.messages.noTeam'))
      return
    }
    
    if (!selectedTeam.leaderId) {
      toast.error(t('projectLifecycle.step.team.messages.noLeader'))
      return
    }
    
    const isTeamComplete = selectedTeam.currentMemberCount >= selectedTeam.maxMembers
    if (!isTeamComplete) {
      toast.error(`${t('projectLifecycle.step.team.messages.errorNotFinshedPart1')} ${selectedTeam.maxMembers - selectedTeam.currentMemberCount} ${t('projectLifecycle.step.team.messages.errorNotFinshedPart2')}`)
      return
    }
    
    onNextStep()
  }
  const [joinLink, setJoinLink] = useState('')
  const [showJoinInput, setShowJoinInput] = useState(false)
  const queryClient = useQueryClient()

  const handleJoinByLink = async () => {
    if (!joinLink.trim()) {
      toast.error(`${t('projectLifecycle.step.team.messages.errorInvalidLink')}`)
      return
    }

    try {
      const team = await teamsService.getByJoinLink(joinLink.trim())
      if (team) {
        toast.success(`${t('projectLifecycle.step.team.messages.successJoinedTeam')}`)
        queryClient.invalidateQueries('myTeams')
        setShowJoinInput(false)
        setJoinLink('')
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || `${t('projectLifecycle.step.team.messages.errorJoiningTeam')}`)
    }
  }

  return (
    <div className="space-y-6">
      {/* Actions - فقط إذا كان هناك فريق */}
      {teams.length > 0 && (
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setShowJoinInput(!showJoinInput)}
            className="btn-secondary flex items-center gap-2"
          >
            <Users className="w-5 h-5" />
            <span>{t('projectLifecycle.step.team.joinByLink')}</span>
          </button>
        </div>
      )}

      {/* Join by Link Input */}
      {showJoinInput && (
        <div
          className="p-4 rounded-xl"
          style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
        >
          <div className="flex gap-3"
            style={{ borderColor: 'var(--color-border)' }}
          >
            <input
              type="text"
              value={joinLink}
              onChange={(e) => setJoinLink(e.target.value)}
              placeholder={t('projectLifecycle.step.team.joinTeamPlaceholder')}
              className="input-field px-4 py-2 flex-1"
            />
            <button onClick={handleJoinByLink} className="btn-primary" style={{ backgroundColor: 'var(--color-warning)' }} >
              {t('projectLifecycle.step.team.joinTeam')}
            </button>
          </div>
        </div>
      )}

      {/* Teams Grid */}
      {teams.length === 0 ? (
        <div
          className="text-center py-12 rounded-xl border-2 border-dashed"
          style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }}
        >
          <Users className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--color-warning)' }} />
          <h4 className="text-lg font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
            {t('projectLifecycle.step.team.notFoundTeam') || 'لا يوجد فريق'}
          </h4>
          <p className="text-sm mb-4" style={{ color: 'var(--color-muted)' }}>
            {t('projectLifecycle.step.team.noTeamMessage') || 'لا يوجد فريق حالياً. يرجى الانتظار حتى يتم إنشاء فريق أو الانضمام إلى فريق موجود.'}
          </p>
          {/* ✅ لا نعرض زر إنشاء فريق - فقط معلومات */}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4"
          style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }}
        >
          {teams.map((team) => (
            <div
              key={team.id}
              onClick={() => onSelectTeam(team)}
              className={`p-4 rounded-xl transition-all ${selectedTeam?.id === team.id ? 'ring-2 ring-offset-2' : ''
                }`}
              style={{
                backgroundColor: selectedTeam?.id === team.id ? 'var(--color-surface-2)' : 'var(--color-surface)',
                borderColor: selectedTeam?.id === team.id ? 'var(--color-border)' : 'var(--color-border)'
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
                  <h4 className="font-semibold" style={{ color: 'var(--color-text)' }}>{team.name || t('projectLifecycle.step.team.unnamedTeam') || 'فريق بدون اسم'}</h4>
                  <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
                    {team.currentMemberCount || 0} / {team.maxMembers} {t('projectLifecycle.step.team.members')}
                  </p>
                  {/* ✅ عرض معلومات إضافية */}
                  {!team.leaderId && (
                    <p className="text-xs mt-1" style={{ color: 'var(--color-warning)' }}>
                      {t('projectLifecycle.step.team.messages.noLeader') || '⚠️ لا يوجد قائد'}
                    </p>
                  )}
                  {team.currentMemberCount < team.maxMembers && (
                    <p className="text-xs mt-1" style={{ color: 'var(--color-warning)' }}>
                      {t('projectLifecycle.step.team.messages.incomplete') || `⚠️ غير مكتمل (${team.maxMembers - team.currentMemberCount} متبقي)`}
                    </p>
                  )}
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
            onClick={handleNextStep}
            className="btn-primary flex items-center gap-2"
            style={{ backgroundColor: 'var(--color-warning)' }}
          >
            <span>{t('projectLifecycle.nextStep')}</span>
            <FileText className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  )
})

// Select Proposal Section Component
const SelectProposalSection = React.memo(function SelectProposalSection({
  proposals,
  selectedProposal,
  selectedTeam,
  selectedProject,
  onSelectProposal,
  onSelectProposalForTeam
}: {
  proposals: ProjectProposalDto[]
  selectedProposal: ProjectProposalDto | null
  selectedTeam: TeamDto | null
  selectedProject: GraduationProjectDto | null
  onSelectProposal: (proposal: ProjectProposalDto) => void
  onSelectProposalForTeam: (proposal: ProjectProposalDto, team: TeamDto) => void
}) {
  const [searchTerm, setSearchTerm] = useState('')

  const { t } = useTranslation()
  const filteredProposals = proposals.filter(proposal =>
    proposal.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    proposal.description?.toLowerCase().includes(searchTerm.toLowerCase())
    // || proposal.id == selectedProposal?.id
  )

  return (
    <div className="space-y-6">
      {/* Search */}
      {/* <input
        type="text"
        placeholder={t('projectLifecycle.step.selectProposal.searchPlaceholder')}
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="input-field px-4 py-2 w-full"
      /> */}

      {/* Proposals Grid */}
      {filteredProposals.length !== 0 ? (
       
        // إذا كان المقترح مؤكد (Selected) والمشروع موجود، اعرض المشروع
        selectedProposal?.status !== 'Active' && selectedProject ? (
        
          <div
            className="p-6 rounded-xl border-2"
            style={{ backgroundColor: 'var(--color-success-soft)', borderColor: 'var(--color-success)' }}
          >
              
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl" style={{ backgroundColor: 'var(--color-success)', color: 'white' }}>
                <GraduationCap className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-5 h-5" style={{ color: 'var(--color-success)' }} />
                  <h4 className="text-lg font-semibold" style={{ color: 'var(--color-text)' }}>
                    {t('projectLifecycle.step.selectProposal.confirmedProposal') || 'المشروع المؤكد'}
                  </h4>
                </div>
                <h5 className="font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
                  {selectedProposal?.title || selectedProject?.title}
                </h5>
                <p className="text-sm mb-3" style={{ color: 'var(--color-muted)' }}>
                  {selectedProposal?.description || selectedProject?.description}
                </p>
                <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--color-muted)' }}>
                  <span>{t('projectLifecycle.step.selectProposal.projectCreated') || 'تم إنشاء المشروع بنجاح'}</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {filteredProposals.map((proposal) => {
            console.log("selectedProposal: "+selectedProposal?.id)
            console.log("proposal: "+ proposal.id)
           
            const isSelected = selectedProposal?.id === proposal.id
            return (
              <div
                key={proposal.id}
                className={`p-4 rounded-xl border-2 transition-all ${isSelected ? 'ring-1 ring-offset-1' : 'hover:shadow-lg cursor-pointer'
                  }`}
                style={{
                  backgroundColor: isSelected ? 'var(--color-primary-soft)' : 'var(--color-surface)',
                  borderColor: isSelected ? 'var(--color-primary)' : 'var(--color-border)'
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
                    {proposal.proposalType === 'General' ? t('projectLifecycle.step.selectProposal.typeGeneral') : t('projectLifecycle.step.selectProposal.typeTeamSpecific')}
                  </span>
                  {selectedTeam && proposal.status !== 'Selected' && (
                    <button
                      onClick={() => onSelectProposalForTeam(proposal, selectedTeam)}
                      className="btn-primary text-sm py-1 px-3"
                    >
                      
                      {t('projectLifecycle.step.selectProposal.choose')}
                    </button>
                  )}
                  {proposal.status === 'Selected' && (
                    <CheckCircle className="w-6 h-6" style={{ color: 'var(--color-success)' }} />
                  )}
                </div>
              </div>
            )
          })}
        </div>
         
        )
      ) : (
         <div
            className="text-center py-12 rounded-xl border-2 border-dashed"
            style={{ backgroundColor: 'rgba(167, 139, 250, 0.1)', borderColor: 'var(--color-accent)' }}
          >
            <FileText className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--color-accent)' }} />
            <h4 className="text-lg font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              {t('projectLifecycle.step.selectProposal.notFoundProposals')}
            </h4>
            <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
              {t('projectLifecycle.step.selectProposal.notFoundProposalsDescription')}
            </p>
          </div>
      )}
    </div>
  )
})

// Submit Proposal Section Component
const SubmitProposalSection = React.memo(function SubmitProposalSection({
  proposal,
  selectedProject,
  onSubmit,
  onResubmit,
  onSwitchProposal,
  onDeleteProposal,
  isLoading
}: {
  proposal: ProjectProposalDto | null
  selectedProject: GraduationProjectDto | null
  onSubmit: () => void
  onResubmit: () => void
  onSwitchProposal: () => void
  onDeleteProposal: () => void
  isLoading: boolean
}) {
  const { t } = useTranslation()
  if (!proposal) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--color-warning)' }} />
        <p style={{ color: 'var(--color-muted)' }}>{t('projectLifecycle.step.submitProposal.mustSelectedPoposal')}</p>
      </div>
    )
  }

  const isApproved = proposal.status === 'DepartmentHeadApproved' || proposal.status === 'Approved'
  const isUnderReview = proposal.status === 'UnderReview'
  const isRejected = proposal.status === 'Rejected'
  const isSubmitted = proposal.status === 'Submitted'

  return (
    <div className="space-y-6">
      {/* Proposal Info */}
      <div
        className="p-4 rounded-xl"
        style={{ backgroundColor: 'var(--color-surface-2)', border: '1px solid var(--color-border)' }}
      >
        <h4 className="font-semibold mb-2" style={{ color: 'var(--color-text)' }}>{proposal.title}</h4>
        <p className="text-sm line-clamp-1" style={{ color: 'var(--color-muted)' }}>{proposal.description}</p>
      </div>

      {/* Status Messages */}
      {isApproved && (
        <div
          className="p-4 rounded-xl text-center"
          style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', border: '1px solid var(--color-success)' }}
        >
          <CheckCircle className="w-8 h-8 mx-auto mb-2" style={{ color: 'var(--color-success)' }} />
          <p className="font-semibold" style={{ color: 'var(--color-success)' }}>
            {t('projectLifecycle.step.departmentHeadApproval.status.approved')}
          </p>
          <p className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>
            {t('projectLifecycle.step.submitProposal.cannotResubmit') || 'تم قبول المقترح ولا يمكن إعادة التقديم'}
          </p>
        </div>
      )}

      {isUnderReview && (
        <div
          className="p-4 rounded-xl text-center"
          style={{ backgroundColor: 'rgba(249, 115, 22, 0.1)', border: '1px solid var(--color-warning)' }}
        >
          <Clock className="w-8 h-8 mx-auto mb-2" style={{ color: 'var(--color-warning)' }} />
          <p className="font-semibold" style={{ color: 'var(--color-warning)' }}>
            {t('projectLifecycle.step.departmentHeadApproval.status.review')}
          </p>
          <p className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>
            {t('projectLifecycle.step.departmentHeadApproval.status.reviewDescription')}
          </p>
        </div>
      )}

      {isRejected && (
        <div
          className="p-4 rounded-xl text-center"
          style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--color-danger)' }}
        >
          <XCircle className="w-8 h-8 mx-auto mb-2" style={{ color: 'var(--color-danger)' }} />
          <p className="font-bold text-lg mb-3" style={{ color: 'var(--color-danger)' }}>
            {t('projectLifecycle.step.departmentHeadApproval.status.rejected')}
          </p>
          <p className="text-sm mb-4" style={{ color: 'var(--color-muted)' }}>
            {t('projectLifecycle.step.submitProposal.rejectedMessage') || 'تم رفض المقترح من قبل رئيس القسم. يمكنك إعادة التقديم أو التبديل إلى مقترح آخر.'}
          </p>
          {/* ✅ أزرار الإجراءات عند الرفض */}
          <div className="flex flex-wrap gap-2 justify-center">
            <button
              onClick={onResubmit}
              disabled={isLoading}
              className="btn-primary flex items-center gap-2"
              style={{ backgroundColor: 'var(--color-warning)' }}
            >
              <Send className="w-4 h-4" />
              <span>{t('projectLifecycle.step.submitProposal.resubmit') || 'إعادة التقديم'}</span>
            </button>
            <button
              onClick={onSwitchProposal}
              className="btn-secondary flex items-center gap-2"
            >
              <FileText className="w-4 h-4" />
              <span>{t('projectLifecycle.step.submitProposal.switchProposal') || 'التبديل إلى مقترح آخر'}</span>
            </button>
            {selectedProject && (
              <button
                onClick={onDeleteProposal}
                className="btn-secondary flex items-center gap-2"
                style={{ backgroundColor: 'var(--color-danger)', color: 'white' }}
              >
                <XCircle className="w-4 h-4" />
                <span>{t('projectLifecycle.step.submitProposal.deleteProposal') || 'حذف المقترح والمشروع'}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Submit Button - فقط إذا لم يتم التقديم أو الرفض */}
      {!isSubmitted && !isUnderReview && !isApproved && !isRejected && (
        <div className="flex justify-center">
          <button
            onClick={onSubmit}
            disabled={isLoading || proposal.status !== 'Selected'}
            className="btn-primary flex items-center gap-2 px-8"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                <span>{t('projectLifecycle.step.submitProposal.submitting')}</span>
              </>
            ) : (
              <>
                <Send className="w-5 h-5" />
                <span>{t('projectLifecycle.step.submitProposal.submitProposal')}</span>
              </>
            )}
          </button>
        </div>
      )}

      {!isSubmitted && !isUnderReview && !isApproved && !isRejected && proposal.status !== 'Selected' && (
        <p className="text-center text-sm" style={{ color: 'var(--color-warning)' }}>
          {t('projectLifecycle.step.submitProposal.mustSelectSelectedStatus')}
        </p>
      )}
    </div>
  )
})

// Propose Supervisor Section Component
const ProposeSupervisorSection = React.memo(function ProposeSupervisorSection({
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

  const { t } = useTranslation()
  if (!project) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--color-warning)' }} />
        <p style={{ color: 'var(--color-muted)' }}>{t('projectLifecycle.step.proposeSupervisor.notFoundProjectYet')}</p>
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
            <p className="font-semibold" style={{ color: 'var(--color-text)' }}>{t('projectLifecycle.step.proposeSupervisor.superviseProposed')}</p>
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
            <span>{t('projectLifecycle.step.proposeSupervisor.proposeSupervisor')}</span>
          </button>
          <button
            onClick={onSkip}
            className="btn-secondary flex items-center gap-2"
          >
            <span>{t('projectLifecycle.step.proposeSupervisor.skip')}</span>
          </button>
        </div>
      )}
    </div>
  )
})

// Department Head Approval Section Component
const DepartmentHeadApprovalSection = React.memo(function DepartmentHeadApprovalSection({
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
  const isUnderReview = proposal.status === 'UnderReview'
  const { t } = useTranslation()
  return (
    <div className="space-y-6">
      {/* Status */}
      <div
        className="p-6 rounded-xl text-center"
        style={{
          backgroundColor: isApproved ? 'var(--color-primary-soft)' : 'var(--color-primary-soft)',
          border: `1px solid ${isApproved ? 'var(--color-primary-soft)' : 'var(--color-border)'}`
        }}
      >
        {isApproved ? (
          <>
            <CheckCircle className="w-16 h-16 mx-auto mb-3" style={{ color: 'var(--color-accent)' }} />
            <h4 className="text-xl font-bold mb-2" style={{ color: 'var(--color-accent)' }}>
              {t('projectLifecycle.step.departmentHeadApproval.status.approved')}
            </h4>
            <p style={{ color: 'var(--color-muted)' }}>
              {t('projectLifecycle.step.departmentHeadApproval.status.approvedDescription')}
            </p>
          </>
        ) : isUnderReview ? (
          <>
            <Clock className="w-16 h-16 mx-auto mb-3" style={{ color: 'var(--color-warning)' }} />
            <h4 className="text-xl font-bold mb-2" style={{ color: 'var(--color-warning)' }}>
              {t('projectLifecycle.step.departmentHeadApproval.status.review')}
            </h4>
            <p style={{ color: 'var(--color-muted)' }}>
              {t('projectLifecycle.step.departmentHeadApproval.status.reviewDescription')}
            </p>
          </>
        ) : (
          <>
            <AlertCircle className="w-16 h-16 mx-auto mb-3" style={{ color: 'var(--color-muted)' }} />
            <p style={{ color: 'var(--color-muted)' }}>
              {t('projectLifecycle.step.departmentHeadApproval.mustSubmitForApproval')}
            </p>
          </>
        )}
      </div>
    </div>
  )
})

// Supervisor Approval Section Component
const SupervisorApprovalSection = React.memo(function SupervisorApprovalSection({
  project,
  proposal,
  onApprove
}: {
  project: GraduationProjectDto | null
  proposal: ProjectProposalDto | null
  onApprove: () => void
}) {
  const hasSupervisor = project?.supervisors && project?.supervisors.length > 0
  const isApproved = proposal?.status === 'Approved'
  const isPending = proposal?.status === 'DepartmentHeadApproved' && hasSupervisor
  console.log(project?.status)
  const { t } = useTranslation()
  return (
    <div className="space-y-6">
      <div
        className="p-6 rounded-xl text-center"
        style={{
          backgroundColor: isApproved ? 'var(--color-primary-soft)' : 'var(--color-primary-soft)',
          border: `1px solid ${isApproved ? 'var(--color-primary-soft)' : 'var(--color-border)'}`
        }}
      >
        {isApproved ? (
          <>
            <CheckCircle className="w-16 h-16 mx-auto mb-3" style={{ color: 'var(--color-accent)' }} />
            <h4 className="text-xl font-bold mb-2" style={{ color: 'var(--color-accent)' }}>
              {t('projectLifecycle.step.supervisorApproval.status.approved')}
            </h4>
            <p style={{ color: 'var(--color-text)' }}>
              {t('projectLifecycle.step.supervisorApproval.status.okStart')}
            </p>
          </>
        ) : isPending ? (
          <>
            <Clock className="w-16 h-16 mx-auto mb-3" style={{ color: 'var(--color-warning)' }} />
            <h4 className="text-xl font-bold mb-2" style={{ color: 'var(--color-warning)' }}>
              {t('projectLifecycle.step.supervisorApproval.status.pendingApproval')}
            </h4>
            <p style={{ color: 'var(--color-muted)' }}>
              {t('projectLifecycle.step.supervisorApproval.waitingApproval')}
            </p>
          </>
        ) : (
          <>


            <AlertCircle className="w-16 h-16 mx-auto mb-3" style={{ color: 'var(--color-danger)' }} />
            <h4 className="text-xl font-bold mb-2" style={{ color: 'var(--color-danger)' }}>
              {t('projectLifecycle.step.supervisorApproval.status.rejected')}
            </h4>
            <p style={{ color: 'var(--color-muted)' }}>
              {t('projectLifecycle.step.supervisorApproval.mustchangeSupervisor')}
            </p>
          </>

        )}
      </div>
    </div>
  )
})

// Start Project Section Component
const StartProjectSection = React.memo(function StartProjectSection({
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
  const { t } = useTranslation()
  if (!project) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--color-warning)' }} />
        <p style={{ color: 'var(--color-muted)' }}>{t('projectLifecycle.step.startProject.notFoundProject')}</p>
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
            <span style={{ color: 'var(--color-muted)' }}>{t('projectLifecycle.step.startProject.team')} </span>
            <span style={{ color: 'var(--color-text)' }}>{selectedTeam?.leaderName || '-'}</span>
          </div>
          <div>
            <span style={{ color: 'var(--color-muted)' }}>{t('projectLifecycle.step.startProject.statusDesc')}</span>
            <span style={{ color: isInProgress ? 'var(--color-success)' : 'var(--color-warning)' }}>
              {isInProgress ? t('projectLifecycle.step.startProject.status.executing') :
                t('projectLifecycle.step.startProject.status.readyToStart')}
            </span>
          </div>
        </div>
      </div>

      {/* Start Button or Status */}
      <div className="flex justify-center">
        {isInProgress ? (
          <div
            className="flex items-center gap-3 px-6 py-3 rounded-xl"
            style={{ backgroundColor: 'var(--color-primary-soft)', border: '1px solid var(--color-border)' }}
          >
            <CheckCircle className="w-6 h-6" style={{ color: 'var(--color-accent)' }} />
            <span className="font-semibold" style={{ color: 'var(--color-accent)' }}>
              {t('projectLifecycle.step.startProject.status.executingProject')}
            </span>
          </div>
        ) : canStart ? (
          <button onClick={onStart} className="btn-primary flex items-center gap-2 px-8"
            style={{ backgroundColor: 'var(--color-primary-dark)', color: 'white' }}
          >
            <GraduationCap className="w-5 h-5" />
            <span>{t('projectLifecycle.step.startProject.canStart')}</span>
          </button>
        ) : (
          <p className="text-center" style={{ color: 'var(--color-warning)' }}>
            {t('projectLifecycle.step.startProject.mustGetAllApprovals')}
          </p>
        )}
      </div>
    </div>
  )
})

// Deliverables Section Component
const DeliverablesSection = React.memo(function DeliverablesSection({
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
  const { t } = useTranslation()
  if (!project) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--color-warning)' }} />
        <p style={{ color: 'var(--color-muted)' }}>{t('projectLifecycle.step.deliverables.notFoundPorject')}</p>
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
          style={{ backgroundColor: 'var(--color-primary-dark)', color: 'white' }}
        >
          <Plus className="w-5 h-5" />
          <span>{t('projectLifecycle.step.deliverables.create')}</span>
        </button>
      </div>

      {/* Deliverables List */}
      {deliverables.length === 0 ? (
        <div
          className="text-center py-12 rounded-xl border-2 border-dashed"
          style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', borderColor: 'var(--color-accent)' }}
        >
          <Package className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--color-accent)' }} />
          <h4 className="text-lg font-semibold mb-2" style={{ color: 'var(--color-accent)' }}>
            {t('projectLifecycle.step.deliverables.notFound')}
          </h4>
          <p className="text-sm mb-4" style={{ color: 'var(--color-muted)' }}>
            {t('projectLifecycle.step.deliverables.createFirstDeliverable')}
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
                    {hasEvaluations ? t('projectLifecycle.step.deliverables.status.evaluated')
                      : t('projectLifecycle.step.deliverables.status.pendingEvaluation')}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
})

// Evaluation Section Component
const EvaluationSection = React.memo(function EvaluationSection({
  deliverables,
  selectedDeliverable
}: {
  deliverables: DeliverableDto[]
  selectedDeliverable: DeliverableDto | null
}) {
  const evaluatedDeliverables = deliverables.filter(d => d.evaluations && d.evaluations.length > 0)
  const { t } = useTranslation()

  return (
    <div className="space-y-6">
      {evaluatedDeliverables.length === 0 ? (
        <div
          className="text-center py-12 rounded-xl border-2 border-dashed"
          style={{ backgroundColor: 'rgba(249, 115, 22, 0.1)', borderColor: 'var(--color-warning)' }}
        >
          <FileCheck className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--color-warning)' }} />
          <h4 className="text-lg font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
            {t('projectLifecycle.step.evaluation.notFoundEvaluations')}
          </h4>
          <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
            {t('projectLifecycle.step.evaluation.notFoundEvaluationsDescription')}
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
                  {t('projectLifecycle.step.evaluation.status.evaluated')}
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
                      {t('projectLifecycle.step.evaluation.degree')} {evaluation.score}%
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
})

// Schedule Discussion Section Component (Now uses Propose Discussion)
const ScheduleDiscussionSection = React.memo(function ScheduleDiscussionSection({
  project,
  onSchedule
}: {
  project: GraduationProjectDto | null
  onSchedule: () => void
}) {
  const messagesSystemCommand = 'messagesSystem.projects.graduationProjects.command.ChangeProjectStatus.'
  const messagesSystemQuery = 'messagesSystem.projects.graduationProjects.query.ChangeProjectStatus'
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const { hasPermission, hasRole } = useAuth()
  const [isChangingDiscussion, setIsChangingDiscussion] = useState(false)
  const [isScheduling, setIsScheduling] = useState(false)
  
  const currentStaffId = useMemo(() => getStaffIdFromToken(), [])
  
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

  // Find approved discussion (case-insensitive status check)
  const approvedDiscussion = project?.discussionCommittees?.find(
    dc => dc.status?.toLowerCase() === 'approved' && dc.scheduledDate
  )

  if (approvedDiscussion) {
    const scheduledDate = new Date(approvedDiscussion.scheduledDate!)
    const daysUntil = Math.ceil((scheduledDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))

    return (
      <div className="space-y-6">
        <div
          className="p-6 rounded-xl"
          style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', border: '1px solid var(--color-success)' }}
        >
          <div className="flex items-center gap-3 mb-4">
            <CheckCircle className="w-8 h-8" style={{ color: 'var(--color-success)' }} />
            <h4 className="text-xl font-bold" style={{ color: 'var(--color-text)' }}>
              {t('discussions.approved.title') || 'تم اعتماد موعد المناقشة'}
            </h4>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5" style={{ color: 'var(--color-primary)' }} />
              <div>
                <p className="text-sm font-semibold" style={{ color: 'var(--color-muted)' }}>
                  {t('discussions.approved.date') || 'تاريخ ووقت المناقشة'}
                </p>
                <p className="font-medium" style={{ color: 'var(--color-text)' }}>
                  {scheduledDate.toLocaleDateString('ar-SA', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })} - {scheduledDate.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>

            {approvedDiscussion.roomName && (
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5" style={{ color: 'var(--color-primary)' }} />
                <div>
                  <p className="text-sm font-semibold" style={{ color: 'var(--color-muted)' }}>
                    {t('discussions.approved.room') || 'القاعة'}
                  </p>
                  <p className="font-medium" style={{ color: 'var(--color-text)' }}>
                    {approvedDiscussion.roomName}
                  </p>
                </div>
              </div>
            )}

            {approvedDiscussion.chairpersonName && (
              <div className="flex items-center gap-3">
                <Users className="w-5 h-5" style={{ color: 'var(--color-primary)' }} />
                <div>
                  <p className="text-sm font-semibold" style={{ color: 'var(--color-muted)' }}>
                    {t('discussions.approved.chairperson') || 'رئيس اللجنة'}
                  </p>
                  <p className="font-medium" style={{ color: 'var(--color-text)' }}>
                    {approvedDiscussion.chairpersonName}
                  </p>
                </div>
              </div>
            )}

            {approvedDiscussion.memberNames && approvedDiscussion.memberNames.length > 0 && (
              <div className="flex items-center gap-3">
                <Users className="w-5 h-5" style={{ color: 'var(--color-primary)' }} />
                <div>
                  <p className="text-sm font-semibold" style={{ color: 'var(--color-muted)' }}>
                    {t('discussions.approved.members') || 'أعضاء اللجنة'}
                  </p>
                  <p className="font-medium" style={{ color: 'var(--color-text)' }}>
                    {approvedDiscussion.memberNames.join(', ')}
                  </p>
                </div>
              </div>
            )}

            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5" style={{ color: daysUntil <= 7 ? 'var(--color-danger)' : 'var(--color-warning)' }} />
              <div>
                <p className="text-sm font-semibold" style={{ color: 'var(--color-muted)' }}>
                  {t('discussions.approved.timeRemaining') || 'الوقت المتبقي'}
                </p>
                <p className="font-medium" style={{ color: daysUntil <= 7 ? 'var(--color-danger)' : 'var(--color-warning-dark)' }}>
                  {daysUntil > 0
                    ? `${daysUntil} ${t('discussions.approved.days') || 'يوم'}`
                    : t('discussions.approved.today') || 'اليوم'}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 flex gap-2">
            <button
              onClick={() => setIsChangingDiscussion(true)}
              className="btn-secondary flex-1"
            >
              {t('discussions.approved.changeButton') || 'تغيير الموعد'}
            </button>
            {project?.status === 'ScheduledForDiscussion' && canMarkAsDefended && (
              <button
                onClick={async () => {
                  if (!project) return
                  
                  setIsScheduling(true)
                  try {
                    await graduationProjectsService.changeStatus(project.id, 'Defended')
                    toast.success(t('discussions.approved.defendedSuccess') || 'تم تأكيد إتمام المناقشة بنجاح')
                    // Refresh project data
                    if (project.teamId) {
                      await queryClient.invalidateQueries(['graduationProjects', project.teamId])
                      const updatedProjects = await queryClient.fetchQuery(
                        ['graduationProjects', project.teamId],
                        () => graduationProjectsService.getProjectsByTeam(project.teamId!)
                      )
                      if (updatedProjects) {
                        const updatedProject = updatedProjects.find(p => p.id === project.id)
                        if (updatedProject) {
                          // Project status should now be Defended
                        }
                      }
                    }
                  } catch (error: any) {
                    const errSystem = `${messagesSystemCommand}${error?.response?.data?.error?.code}`
                    const translated = t(errSystem)
                    const errorMessage =
                    translated !== errSystem
                    ? translated
                    : error?.response?.data?.error?.message ||
                        error?.response?.data?.message || 
                        t('discussions.approved.defendedError') || 'حدث خطأ أثناء تأكيد إتمام المناقشة'

                    toast.error(errorMessage)
                  } finally {
                    setIsScheduling(false)
                  }
                }}
                className="btn-primary flex-1"
                disabled={isScheduling}
              >
                {isScheduling 
                  ? (t('discussions.approved.markingAsDefended') || 'جاري التأكيد...')
                  : (t('discussions.approved.markAsDefended') || 'تأكيد إتمام المناقشة')}
              </button>
            )}
            {project?.status !== 'ScheduledForDiscussion' && (
              <button
                onClick={onSchedule}
                className="btn-primary flex-1"
              >
                {t('discussions.approved.viewDetails') || 'عرض التفاصيل'}
              </button>
            )}
          </div>
        </div>

        {isChangingDiscussion && project && approvedDiscussion && (
          <ChangeDiscussionModal
            project={project}
            discussion={approvedDiscussion}
            onClose={() => setIsChangingDiscussion(false)}
            onSuccess={() => {
              queryClient.invalidateQueries(['graduationProjects', project?.teamId])
              queryClient.invalidateQueries(['project', project.id])
              setIsChangingDiscussion(false)
            }}
          />
        )}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div
        className="p-6 rounded-xl text-center"
        style={{ backgroundColor: 'var(--color-surface-2)', border: '1px solid var(--color-accent)' }}
      >
        <Clock className="w-16 h-16 mx-auto mb-3" style={{ color: 'var(--color-accent)' }} />
        <h4 className="text-xl font-bold mb-2" style={{ color: 'var(--color-accent)' }}>
          {t('projectLifecycle.step.proposeDiscussion.title') || t('projectLifecycle.step.scheduleDiscussion.scheduleDiscussion')}
        </h4>
        <p className="text-sm mb-4" style={{ color: 'var(--color-muted)' }}>
          {t('projectLifecycle.step.proposeDiscussion.description') || t('projectLifecycle.step.scheduleDiscussion.scheduleDescription')}
        </p>
        <button onClick={onSchedule} className="btn-primary"
          style={{ backgroundColor: 'var(--color-primary-dark)', color: 'white' }}
        >
          {t('projectLifecycle.step.proposeDiscussion.proposeButton') || t('projectLifecycle.step.scheduleDiscussion.Schedule')}
        </button>
      </div>
    </div>
  )
})

// Completion Section Component
const CompletionSection = React.memo(function CompletionSection({
  project,
  onComplete
}: {
  project: GraduationProjectDto | null
  onComplete: () => void
}) {
  const { t } = useTranslation()
  const isCompleted = project?.status === 'Completed'
  const isDefended = project?.status === 'Defended'
  const canComplete = isDefended && !isCompleted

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
              {t('projectLifecycle.step.completion.completedMessage') || 'تم إكمال مشروع التخرج بنجاح'}
            </p>
          </>
        ) : canComplete ? (
          <>
            <Award className="w-20 h-20 mx-auto mb-4" style={{ color: 'var(--color-accent)' }} />
            <h4 className="text-xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>
              {t('projectLifecycle.step.completion.title') || 'المرحلة 12: إكمال المشروع'}
            </h4>
            <p className="mb-6" style={{ color: 'var(--color-muted)' }}>
              {t('projectLifecycle.step.completion.confirmMessage') || 'تمت مناقشة المشروع بنجاح. يمكنك الآن تأكيد إكمال المشروع.'}
            </p>
            <button
              onClick={onComplete}
              className="btn-primary px-8 py-3 text-lg flex items-center gap-2 mx-auto"
            >
              <CheckCircle className="w-5 h-5" />
              {t('projectLifecycle.step.completion.confirmButton') || 'تأكيد إكمال المشروع'}
            </button>
          </>
        ) : (
          <>
            <Award className="w-20 h-20 mx-auto mb-4" style={{ color: 'var(--color-accent)' }} />
            <h4 className="text-xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>
              {t('projectLifecycle.step.completion.title') || 'المرحلة النهائية'}
            </h4>
            <p style={{ color: 'var(--color-muted)' }}>
              {t('projectLifecycle.step.completion.pendingMessage') || 'أكمل جميع المراحل السابقة لإتمام مشروعك'}
            </p>
          </>
        )}
      </div>
    </div>
  )
})

// Archived Section Component
const ArchivedSection = React.memo(function ArchivedSection({
  project
}: {
  project: GraduationProjectDto | null
}) {
  const { t } = useTranslation()
  const isArchived = project?.status === 'Archived'

  if (!project) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--color-warning)' }} />
        <p style={{ color: 'var(--color-muted)' }}>{t('projectLifecycle.step.archived.noProject') || 'لا يوجد مشروع محدد'}</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div
        className="p-8 rounded-xl text-center"
        style={{
          backgroundColor: 'rgba(107, 114, 128, 0.1)',
          border: `1px solid var(--color-border)`
        }}
      >
        <Archive className="w-20 h-20 mx-auto mb-4" style={{ color: 'var(--color-muted)' }} />
        <h4 className="text-2xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>
          {t('projectLifecycle.step.archived.title') || 'المرحلة النهائية: الأرشيف'}
        </h4>
        <p className="text-lg mb-4" style={{ color: 'var(--color-muted)' }}>
          {t('projectLifecycle.step.archived.description') || 'تم إغلاق المشروع وأرشفته بشكل نهائي'}
        </p>
        <div className="mt-6 p-4 rounded-lg" style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
          <h5 className="font-semibold mb-2" style={{ color: 'var(--color-text)' }}>{project.title}</h5>
          <p className="text-sm mb-3" style={{ color: 'var(--color-muted)' }}>{project.description}</p>
          <div className="flex items-center justify-center gap-4 text-xs" style={{ color: 'var(--color-muted)' }}>
            <span>{t('projectLifecycle.step.archived.archivedDate') || 'تاريخ الأرشفة'}: {project.createdDate ? new Date(project.createdDate).toLocaleDateString('ar-SA') : 'N/A'}</span>
          </div>
        </div>
        <div className="mt-4 p-3 rounded-lg" style={{ backgroundColor: 'rgba(107, 114, 128, 0.1)' }}>
          <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
            {t('projectLifecycle.step.archived.readOnlyMessage') || 'هذا المشروع مؤرشف ولا يمكن تعديله'}
          </p>
        </div>
      </div>
    </div>
  )
})