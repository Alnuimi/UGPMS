import api from './api'
import { TeamDto,
   TeamInvitationDto, 
   InviteMemberRequest, 
   CreateJoinRequestRequest, 
   ApproveJoinRequestRequest, 
   RejectJoinRequestRequest, 
   AcceptInvitationRequest, 
   RejectInvitationRequest, 
   LeaveTeamRequest, 
   AssignProjectToTeamRequest, 
   AssignLeaderRequest, 
   RemoveMemberRequest, 
   TeamIncreaseRequestDto, 
   CreateTeamIncreaseRequestRequest, 
   ApproveTeamIncreaseRequestRequest, 
   RejectTeamIncreaseRequestRequest,
  LockTeamRequest } from '../types/team'

export const teamsService = {
  getById: async (id: string): Promise<TeamDto> => {
    const response = await api.get<TeamDto>(`/Teams/${id}`)
    return response.data
  },

  getByJoinLink: async (joinLink: string): Promise<TeamDto> => {
    const response = await api.get<TeamDto>(`/Teams/join/${joinLink}`)
    return response.data
  },

  getMyTeams: async (): Promise<TeamDto[]> => {
    const response = await api.get<TeamDto[]>(`/Teams/my`)
    return response.data
  },

  getMyInvitations: async (): Promise<TeamInvitationDto[]> => {
    const response = await api.get<TeamInvitationDto[]>(`/Teams/my/invitations`)
    return response.data
  },

  getJoinRequests: async (teamId: string): Promise<any[]> => {
    const response = await api.get<any[]>(`/Teams/${teamId}/join-requests`)
    return response.data
  },

  create: async (): Promise<string> => {
    const response = await api.post<string>('/Teams', {})
    return response.data
  },

  assignLeader: async (data: AssignLeaderRequest): Promise<void> => {
    await api.put(`/Teams/${data.teamId}/assign-leader`, data)
  },

  inviteMember: async (data: InviteMemberRequest): Promise<void> => {
    await api.post(`/Teams/${data.teamId}/invite`, data)
  },

  createJoinRequest: async (data: CreateJoinRequestRequest): Promise<string> => {
    const response = await api.post<string>(`/Teams/${data.teamId}/join-request`, {
      teamId: data.teamId,
      joinLink: data.joinLink
    })
    return response.data
  },

  approveJoinRequest: async (data: ApproveJoinRequestRequest): Promise<void> => {
    await api.put(`/Teams/${data.teamId}/join-requests/${data.requestId}/approve`, data)
  },

  rejectJoinRequest: async (data: RejectJoinRequestRequest): Promise<void> => {
    await api.put(`/Teams/${data.teamId}/join-requests/${data.requestId}/reject`, data)
  },

  acceptInvitation: async (data: AcceptInvitationRequest): Promise<void> => {
    await api.post(`/Teams/invitations/${data.invitationId}/accept`, {
      invitationId: data.invitationId
    })
  },

  rejectInvitation: async (data: RejectInvitationRequest): Promise<void> => {
    await api.post(`/Teams/invitations/${data.invitationId}/reject`, data)
  },

  leaveTeam: async (data: LeaveTeamRequest): Promise<void> => {
    await api.delete(`/Teams/${data.teamId}/members/${data.memberId}`, { data })
  },

  
  lockTeam: async (data: LockTeamRequest): Promise<void> => {
    
    await api.put(`/Teams/${data.teamId}/lock-team`,  data )
  },

  removeMember: async (data: RemoveMemberRequest): Promise<void> => {
    await api.delete(`/Teams/${data.teamId}/members/remove/${data.memberId}`, { data })
  },

  assignProject: async (data: AssignProjectToTeamRequest): Promise<void> => {
    await api.put(`/Teams/${data.teamId}/assign-project`, data)
  },

  createIncreaseRequest: async (data: CreateTeamIncreaseRequestRequest): Promise<string> => {
    const response = await api.post<string>(`/Teams/${data.teamId}/increase-requests`, {
      teamId: data.teamId,
      reason: data.reason,
      requestedCapacity: data.requestedCapacity
    })
    return response.data
  },

  getIncreaseRequests: async (teamId: string): Promise<TeamIncreaseRequestDto[]> => {
    const response = await api.get<TeamIncreaseRequestDto[]>(`/Teams/${teamId}/increase-requests`)
    return response.data
  },

  approveIncreaseRequest: async (data: ApproveTeamIncreaseRequestRequest): Promise<void> => {
    await api.post(`/Teams/requests/${data.requestId}/approve`, {
      requestId: data.requestId,
      finalCapacity: data.finalCapacity
    })
  },

  rejectIncreaseRequest: async (data: RejectTeamIncreaseRequestRequest): Promise<void> => {
    await api.post(`/Teams/requests/${data.requestId}/reject`, {
      requestId: data.requestId,
      rejectionReason: data.rejectionReason
    })
  },

  getPendingIncreaseRequestsForDepartment: async (departmentId: string): Promise<TeamIncreaseRequestDto[]> => {
    const response = await api.get<TeamIncreaseRequestDto[]>(`/Teams/requests/pending/${departmentId}`)
    return response.data
  },
}

