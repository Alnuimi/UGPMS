export interface TeamDto {
  id: string
  leaderId: string
  leaderName?: string
  projectId?: string
  projectTitle?: string
  joinLink: string
  whatsAppGroupLink?: string
  maxMembers: number
  currentMemberCount: number
  members: TeamMemberDto[]
  joinRequests: TeamJoinRequestDto[]
  createdAt: string
  updatedAt?: string
}

export interface TeamMemberDto {
  id: string
  studentId: string
  studentName?: string
  studentNumber?: string
  role: string
  joinedDate: string
}

export interface TeamJoinRequestDto {
  id: string
  studentId: string
  studentName?: string
  studentNumber?: string
  requestType: string
  status: string
  requestedDate: string
  respondedDate?: string
  responseMessage?: string
}

export interface CreateTeamRequest {
  leaderId: string
}

export interface InviteMemberRequest {
  teamId: string
  studentNumber?: string
  email?: string
  phoneNumber?: string
}

export interface CreateJoinRequestRequest {
  teamId: string
  studentId: string
}

export interface ApproveJoinRequestRequest {
  teamId: string
  requestId: string
  message?: string
}

export interface RejectJoinRequestRequest {
  teamId: string
  requestId: string
  message?: string
}

export interface AcceptInvitationRequest {
  invitationId: string
}

export interface RejectInvitationRequest {
  invitationId: string
}

export interface LeaveTeamRequest {
  teamId: string
  memberId: string
}

export interface AssignProjectToTeamRequest {
  teamId: string
  projectId: string
}

