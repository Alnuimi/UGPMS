import api from './api'
import { GraduationProjectDto } from '../types/project'

export const projectsService = {
  getAll: async (): Promise<GraduationProjectDto[]> => {
    const response = await api.get<GraduationProjectDto[]>('/GraduationProjects')
    return response.data
  },

  create: async (data: {
    title: string
    description: string
    studentId: string
  }): Promise<string> => {
    const response = await api.post<string>('/GraduationProjects', data)
    return response.data
  },

  changeStatus: async (id: string, status: string): Promise<void> => {
    await api.put(`/GraduationProjects/${id}/status`, { projectId: id, status })
  },
}

