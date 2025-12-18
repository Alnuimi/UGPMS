import api from './api'
import { GraduationProjectDto, ChangeProjectStatusRequest } from '../types/graduationProject'

export const graduationProjectsService = {
  getAll: async (): Promise<GraduationProjectDto[]> => {
    const response = await api.get<GraduationProjectDto[]>('/GraduationProjects')
    return response.data
  },

  getById: async (id: string): Promise<GraduationProjectDto> => {
    const response = await api.get<GraduationProjectDto>(`/GraduationProjects/${id}`)
    return response.data
  },

  create: async (data: { title: string; description: string; studentId: string }): Promise<string> => {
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
}

