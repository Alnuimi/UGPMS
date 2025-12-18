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
  proposedByStaffId: string
}

export interface CreateTeamProposalRequest {
  title: string
  description: string
  proposedByStudentId: string
}

export interface UpdateProposalRequest {
  title: string
  description: string
}

export interface AssignProposalToTeamRequest {
  proposalId: string
  teamId: string
}

