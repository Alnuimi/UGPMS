import api from './api'
import { GraduationProjectDto, ChangeProjectStatusRequest, ProposeSupervisorRequest, ApproveSupervisionRequest, RejectSupervisionRequest, StartProjectRequest, ScheduleDiscussionRequest } from '../types/graduationProject'

export const graduationProjectsService = {
  getAll: async (): Promise<GraduationProjectDto[]> => {
    const response = await api.get<GraduationProjectDto[]>('/GraduationProjects')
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
}

