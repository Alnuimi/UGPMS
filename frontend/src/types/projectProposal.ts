export interface ProjectProposalDto {
  id: string
  title: string
  description: string
  proposalType: string
  status: string
  proposedBy?: string
  proposedByName?: string
  proposedByStaff?: string
  proposedByStaffName?: string
  assignedTeamId?: string
  createdDate: string
}

export interface CreateGeneralProposalRequest {
  title: string
  description: string
}

export interface CreateTeamProposalRequest {
  title: string
  description: string
}

export interface UpdateProposalRequest {
  title: string
  description: string
}

export interface AssignProposalToTeamRequest {
  proposalId: string
  teamId: string
}

export interface SelectProposalRequest {
  proposalId: string
  teamId: string
}

export interface ApproveProposalRequest {
  proposalId: string
  departmentHeadId?: string // اختياري - سيتم استخراجه تلقائياً من JWT Token في Backend
}

export interface RejectProposalRequest {
  proposalId: string
  departmentHeadId?: string // اختياري - سيتم استخراجه تلقائياً من JWT Token في Backend
  reason?: string
}

export const PROPOSAL_STATUSES = [
  { value: 'Active', label: 'نشط', color: 'green' },
  { value: 'Selected', label: 'تم اختياره', color: 'blue' },
  { value: 'Submitted', label: 'تم تقديمه', color: 'yellow' },
  { value: 'UnderReview', label: 'قيد المراجعة', color: 'orange' },
  { value: 'DepartmentHeadApproved', label: 'موافقة رئيس القسم', color: 'teal' },
  { value: 'Approved', label: 'مقبول نهائياً', color: 'emerald' },
  { value: 'Rejected', label: 'مرفوض', color: 'red' },
  { value: 'Assigned', label: 'مُعيّن', color: 'purple' },
  { value: 'Archived', label: 'مؤرشف', color: 'gray' },
]

