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
  status: string
  roomId?: string
  roomName?: string
  proposedBy?: string
  proposedByName?: string
  approvedBy?: string
  approvedByName?: string
  approvedAt?: string
  cancellationReason?: string
  changedBy?: string
  changedByName?: string
  changedAt?: string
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

export interface ProposeDiscussionRequest {
  projectId: string
  discussionDate: string // ISO date string
  chairpersonId: string
  memberIds: string[]
  roomId?: string
  proposedBy?: string
}

export interface ApproveDiscussionRequest {
  projectId: string
  discussionId: string
  approvedBy: string
}

export interface ChangeDiscussionRequest {
  projectId: string
  discussionId: string
  changedBy: string
  newDate?: string
  newChairpersonId?: string
  newMemberIds?: string[]
  newRoomId?: string
  reason?: string
}

export interface CancelDiscussionRequest {
  projectId: string
  discussionId: string
  cancelledBy: string
  reason?: string
}

export interface CheckCommitteeAvailabilityRequest {
  scheduledDate: string
  staffIds: string[]
}

export interface PendingDiscussionDto {
  projectId: string
  projectTitle: string
  discussionId: string
  scheduledDate: string
  chairpersonId: string
  chairpersonName?: string
  memberIds: string[]
  roomId?: string
  roomName?: string
  proposedBy?: string
  proposedAt?: string
}

export const PROJECT_STATUSES = [
  { value: 'Draft', label: 'مسودة', color: 'gray' },
  { value: 'Submitted', label: 'تم التقديم', color: 'blue' },
  { value: 'UnderReview', label: 'قيد المراجعة', color: 'yellow' },
  { value: 'Approved', label: 'مقبول', color: 'green' },
  { value: 'Rejected', label: 'مرفوض', color: 'red' },
  { value: 'InProgress', label: 'قيد التنفيذ', color: 'indigo' },
  { value: 'ScheduledForDiscussion', label: 'مجدول للمناقشة', color: 'purple' },
  { value: 'Defended', label: 'تمت المناقشة', color: 'purple' },
  { value: 'Completed', label: 'مكتمل', color: 'emerald' },
  { value: 'Archived', label: 'مؤرشف', color: 'gray' },
]

