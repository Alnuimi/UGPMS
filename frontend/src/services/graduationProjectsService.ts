import api from './api'
import { 
  GraduationProjectDto, 
  ChangeProjectStatusRequest, 
  ProposeSupervisorRequest, 
  ApproveSupervisionRequest, 
  RejectSupervisionRequest, 
  StartProjectRequest, 
  ScheduleDiscussionRequest,
  ProposeDiscussionRequest,
  ApproveDiscussionRequest,
  ChangeDiscussionRequest,
  CancelDiscussionRequest,
  CheckCommitteeAvailabilityRequest,
  PendingDiscussionDto,
  PagedGraduationProjectsResponse 
} from '../types/graduationProject'

export const graduationProjectsService = {
  getAll: async (): Promise<GraduationProjectDto[]> => {
    const response = await api.get<GraduationProjectDto[]>('/GraduationProjects')
    return response.data
  },

  getPagedAll: async (pageNumber: number = 1, pageSize: number = 10, searchTerm?: string, departmentId?: string): Promise<PagedGraduationProjectsResponse> => {
    const response = await api.get<PagedGraduationProjectsResponse>('/GraduationProjects/getAll-new', {
      params: { pageNumber, pageSize, searchTerm, departmentId }
    })
    return response.data
  },

  getById: async (id: string): Promise<GraduationProjectDto> => {
    const response = await api.get<GraduationProjectDto>(`/GraduationProjects/${id}`)
    return response.data
  },


  getSupervisorProjectById: async (supervisorStaffId: string, id: string): Promise<GraduationProjectDto> => {
    const response = await api.get<GraduationProjectDto>(`/GraduationProjects/${supervisorStaffId}/${id}`)
    return response.data
  },

  getProjectsPendingSupervisorApproval: async (supervisorStaffId: string): Promise<GraduationProjectDto[]> => {
    const response = await api.get<GraduationProjectDto[]>(
      `/GraduationProjects/pending-supervisor-approval/${supervisorStaffId}`
    )
    return response.data
  },

  getSupervisedProjects: async (supervisorStaffId: string): Promise<GraduationProjectDto[]> => {
    const response = await api.get<GraduationProjectDto[]>(
      `/GraduationProjects/supervised/${supervisorStaffId}`
    )
    return response.data
  },

  getProjectsByTeam: async (teamId: string): Promise<GraduationProjectDto[]> => {
    const response = await api.get<GraduationProjectDto[]>(
      `/GraduationProjects/by-team/${teamId}`
    )
    return response.data
  },
  getProjectsByDepartment: async (deoartmentId: string)
    : Promise<GraduationProjectDto[]> => {
    const response = await api.get<GraduationProjectDto[]>(
      `/GraduationProjects/by-department/${deoartmentId}`
    )
    return response.data
  },
  getPagedByDepartment: async (departmentId: string, pageNumber: number = 1, pageSize: number = 10, searchTerm?: string): Promise<PagedGraduationProjectsResponse> => {
    const response = await api.get<PagedGraduationProjectsResponse>(
      `/GraduationProjects/by-department-new/${departmentId}`,
      { params: { pageNumber, pageSize, searchTerm } }
    )
    return response.data
  },
  create: async (data: { title: string; description: string; studentId?: string; teamId?: string; projectProposalId?: string }): Promise<string> => {
    const response = await api.post<string>('/GraduationProjects', data)
    return response.data
  },

  update: async (id: string, data: { title: string; description: string }): Promise<void> => {
    await api.put(`/GraduationProjects/${id}`, { ...data, id })
  },

  changeStatus: async (id: string, status: string): Promise<void> => {
    await api.put(`/GraduationProjects/${id}/status`, { projectId: id, status })
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/GraduationProjects/${id}`)
  },

  proposeSupervisor: async (id: string, data: ProposeSupervisorRequest): Promise<void> => {
    await api.post(`/GraduationProjects/${id}/propose-supervisor`, data)
  },

  approveSupervision: async (id: string, data: ApproveSupervisionRequest): Promise<void> => {
    await api.post(`/GraduationProjects/${id}/approve-supervision`, data)
  },

  rejectSupervision: async (id: string, data: RejectSupervisionRequest): Promise<void> => {
    await api.post(`/GraduationProjects/${id}/reject-supervision`, data)
  },

  start: async (id: string, data: StartProjectRequest): Promise<void> => {
    await api.post(`/GraduationProjects/${id}/start`, data)
  },

  scheduleDiscussion: async (id: string, data: ScheduleDiscussionRequest): Promise<void> => {
    await api.post(`/GraduationProjects/${id}/schedule-discussion`, data)
  },

  // New Discussion System Methods
  proposeDiscussion: async (id: string, data: ProposeDiscussionRequest): Promise<void> => {
    await api.post(`/GraduationProjects/${id}/propose-discussion`, data)
  },

  approveDiscussion: async (id: string, discussionId: string, data: ApproveDiscussionRequest): Promise<void> => {
    await api.post(`/GraduationProjects/${id}/discussions/${discussionId}/approve`, data)
  },

  changeDiscussion: async (id: string, discussionId: string, data: ChangeDiscussionRequest): Promise<void> => {
    await api.put(`/GraduationProjects/${id}/discussions/${discussionId}`, data)
  },

  cancelDiscussion: async (id: string, discussionId: string, data: CancelDiscussionRequest): Promise<void> => {
    await api.delete(`/GraduationProjects/${id}/discussions/${discussionId}`, { data })
  },

  getPendingDiscussions: async (departmentId?: string): Promise<PendingDiscussionDto[]> => {
    const response = await api.get<PendingDiscussionDto[]>('/GraduationProjects/discussions/pending', {
      params: departmentId ? { departmentId } : {}
    })
    return response.data
  },

  checkCommitteeAvailability: async (data: CheckCommitteeAvailabilityRequest): Promise<boolean> => {
    const response = await api.post<boolean>('/GraduationProjects/discussions/check-availability', data)
    return response.data
  },

  completeProject: async (projectId: string): Promise<void> => {
    await api.post(`/GraduationProjects/${projectId}/complete`)
  },

  archiveProject: async (projectId: string): Promise<void> => {
    await api.post(`/GraduationProjects/${projectId}/archive`)
  },

  getArchivedProjectsByDepartment: async (
    departmentId: string,
    pageNumber: number = 1,
    pageSize: number = 10,
    searchTerm?: string
  ): Promise<PagedGraduationProjectsResponse> => {
    const response = await api.get<PagedGraduationProjectsResponse>(
      `/GraduationProjects/archived/by-department/${departmentId}`,
      { params: { pageNumber, pageSize, searchTerm } }
    )
    return response.data
  },

  getArchivedProjectsBySupervisor: async (supervisorStaffId: string): Promise<GraduationProjectDto[]> => {
    const response = await api.get<GraduationProjectDto[]>(
      `/GraduationProjects/archived/by-supervisor/${supervisorStaffId}`
    )
    return response.data
  },
}

