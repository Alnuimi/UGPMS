export interface GraduationProjectDto {
  id: string
  title: string
  description: string
  status: string
  studentId: string
  studentName?: string
  departmentName?: string
  teamId?: string
  projectProposalId?: string
  createdDate: string
  submissionDate?: string
  startedDate?: string
  supervisors: SupervisorDto[]
  discussionCommittees: DiscussionCommitteeDto[]
}

export interface PagedGraduationProjectsResponse {
  items: GraduationProjectDto[]
  totalCount: number
  pageNumber: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

export interface SupervisorDto {
  id: string
  staffId: string
  staffName?: string
  role: string
  assignedDate: string
}

export interface DiscussionCommitteeDto {
  id: string
  chairpersonId: string
  chairpersonName?: string
  memberIds: string[]
  memberNames?: string[]
  scheduledDate?: string
}

export interface CreateGraduationProjectRequest {
  title: string
  description: string
  studentId?: string
  teamId?: string
  projectProposalId?: string
}

export interface UpdateGraduationProjectRequest {
  title: string
  description: string
}

export interface ChangeProjectStatusRequest {
  status: string
}

export interface ProposeSupervisorRequest {
  projectId: string
  supervisorStaffId: string
}

export interface ApproveSupervisionRequest {
  projectId: string
  supervisorStaffId: string
}

export interface RejectSupervisionRequest {
  projectId: string
  supervisorStaffId: string
  reason?: string
}

export interface StartProjectRequest {
  projectId: string
  departmentHeadId?: string // Optional - not used in backend but kept for compatibility
}

export interface ScheduleDiscussionRequest {
  projectId: string
  discussionDate: string // ISO date string
  chairpersonId: string
  memberIds: string[]
}

export const PROJECT_STATUSES = [
  { value: 'Draft', label: 'مسودة', color: 'gray' },
  { value: 'Submitted', label: 'تم التقديم', color: 'blue' },
  { value: 'UnderReview', label: 'قيد المراجعة', color: 'yellow' },
  { value: 'Approved', label: 'مقبول', color: 'green' },
  { value: 'Rejected', label: 'مرفوض', color: 'red' },
  { value: 'InProgress', label: 'قيد التنفيذ', color: 'indigo' },
  { value: 'Defended', label: 'تمت المناقشة', color: 'purple' },
  { value: 'Completed', label: 'مكتمل', color: 'emerald' },
]

