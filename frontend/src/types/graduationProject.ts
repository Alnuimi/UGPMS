export interface GraduationProjectDto {
  id: string
  title: string
  description: string
  status: string
  studentId: string
  studentName?: string
  createdDate: string
  submissionDate?: string
  supervisors: SupervisorDto[]
  discussionCommittees: DiscussionCommitteeDto[]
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
  studentId: string
}

export interface UpdateGraduationProjectRequest {
  title: string
  description: string
}

export interface ChangeProjectStatusRequest {
  status: string
}

export const PROJECT_STATUSES = [
  { value: 'Draft', label: 'مسودة', color: 'gray' },
  { value: 'Submitted', label: 'تم التقديم', color: 'blue' },
  { value: 'UnderReview', label: 'قيد المراجعة', color: 'yellow' },
  { value: 'Approved', label: 'مقبول', color: 'green' },
  { value: 'Rejected', label: 'مرفوض', color: 'red' },
  { value: 'Defended', label: 'تمت المناقشة', color: 'purple' },
  { value: 'Completed', label: 'مكتمل', color: 'emerald' },
]

