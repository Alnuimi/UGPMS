export interface GraduationProjectDto {
  id: string
  title: string
  description: string
  status: string
  studentId: string
  studentName?: string
  createdDate: string
  submissionDate?: string
  teamId: string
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

export interface CreateProjectRequest {
  title: string
  description: string
  studentId: string
}

export interface ChangeStatusRequest {
  projectId: string
  status: string
}

