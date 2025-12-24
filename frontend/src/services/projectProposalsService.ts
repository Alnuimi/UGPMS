import api from './api'
import { ProjectProposalDto, CreateGeneralProposalRequest, CreateTeamProposalRequest, UpdateProposalRequest, AssignProposalToTeamRequest, SelectProposalRequest, ApproveProposalRequest, RejectProposalRequest } from '../types/projectProposal'

export const projectProposalsService = {
  getAll: async (): Promise<ProjectProposalDto[]> => {
    const response = await api.get<ProjectProposalDto[]>('/ProjectProposals')
    return response.data
  },

  getGeneral: async (): Promise<ProjectProposalDto[]> => {
    const response = await api.get<ProjectProposalDto[]>('/ProjectProposals/general')
    return response.data
  },

  getById: async (id: string): Promise<ProjectProposalDto> => {
    const response = await api.get<ProjectProposalDto>(`/ProjectProposals/${id}`)
    return response.data
  },

  createGeneral: async (data: CreateGeneralProposalRequest): Promise<string> => {
    const response = await api.post<string>('/ProjectProposals/general', data)
    return response.data
  },

  createTeam: async (data: CreateTeamProposalRequest): Promise<string> => {
    const response = await api.post<string>('/ProjectProposals/team', data)
    return response.data
  },

  update: async (id: string, data: UpdateProposalRequest): Promise<void> => {
    await api.put(`/ProjectProposals/${id}`, { ...data, id })
  },

  assignToTeam: async (id: string, data: AssignProposalToTeamRequest): Promise<void> => {
    await api.put(`/ProjectProposals/${id}/assign`, data)
  },

  select: async (id: string, data: SelectProposalRequest): Promise<void> => {
    await api.put(`/ProjectProposals/${id}/select`, data)
  },

  submitToDepartmentHead: async (id: string): Promise<void> => {
    await api.post(`/ProjectProposals/${id}/submit`)
  },

  approve: async (id: string, data: ApproveProposalRequest): Promise<void> => {
    await api.post(`/ProjectProposals/${id}/approve`, data)
  },

  reject: async (id: string, data: RejectProposalRequest): Promise<void> => {
    await api.post(`/ProjectProposals/${id}/reject`, data)
  },

  getSubmittedForDepartmentHead: async (): Promise<ProjectProposalDto[]> => {
    const response = await api.get<ProjectProposalDto[]>('/ProjectProposals/submitted-for-department-head')
    return response.data
  },
}

