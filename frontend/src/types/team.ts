export interface TeamDto {
  id: string
  creatorId?: string
  leaderId?: string
  leaderName?: string
  departmentId?: string
  projectId?: string
  projectTitle?: string
  joinLink: string
  whatsAppGroupLink?: string
  maxMembers: number
  currentMemberCount: number
  members: TeamMemberDto[]
  joinRequests: TeamJoinRequestDto[]
  sentInvitations: TeamJoinRequestDto[]
  createdAt: string
  updatedAt?: string,
  name?: string
}

export type TeamStatus = 'member' | 'invitation_pending' | 'join_request_pending' | 'none'

export interface TeamIncreaseRequestDto {
  id: string
  teamId: string
  teamName?: string
  requestedBy: string
  requestedByName?: string
  reason: string
  requestedCapacity: number
  status: string
  approvedBy?: string
  approvedByName?: string
  approvedAt?: string
  rejectedBy?: string
  rejectedByName?: string
  rejectedAt?: string
  rejectionReason?: string
  finalCapacity?: number
  createdAt: string
  updatedAt?: string
}

export interface CreateTeamIncreaseRequestRequest {
  teamId: string
  reason: string
  requestedCapacity: number
}

export interface ApproveTeamIncreaseRequestRequest {
  requestId: string
  finalCapacity: number
}

export interface RejectTeamIncreaseRequestRequest {
  requestId: string
  rejectionReason?: string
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
  // Empty - team starts without leader (Jira-style)
}

export interface AssignLeaderRequest {
  teamId: string
  studentId: string
}

export interface InviteMemberRequest {
  teamId: string
  studentNumber?: string
  email?: string
  phoneNumber?: string
}

export interface CreateJoinRequestRequest {
  teamId: string
  joinLink: string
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
  // studentId removed - will be extracted from JWT token
}

export interface TeamInvitationDto {
  id: string
  teamId: string
  teamName?: string
  leaderId?: string
  leaderName?: string
  currentMemberCount: number
  maxMembers: number
  requestedDate: string
}

export interface RejectInvitationRequest {
  invitationId: string
}

export interface LeaveTeamRequest {
  teamId: string
  memberId: string
}

export interface LockTeamRequest {
  teamId: string
  maxMember: number
}

export interface RemoveMemberRequest {
  teamId: string
  memberId: string
}

export interface AssignProjectToTeamRequest {
  teamId: string
  projectId: string
}

