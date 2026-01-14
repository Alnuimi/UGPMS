import api from './api'
import { DepartmentDto, PagedDepartmentsResponse, DepartmentTeamSettingsDto } from '../types/department'

export const departmentsService = {
  getAll: async (): Promise<DepartmentDto[]> => {
    const response = await api.get<DepartmentDto[]>('/Departments')
    return response.data
  },

  getPagedAll: async (pageNumber: number = 1, pageSize: number = 10, searchTerm?: string): Promise<PagedDepartmentsResponse> => {
    const response = await api.get<PagedDepartmentsResponse>('/Departments/paged',
      { params: { pageNumber, pageSize, searchTerm } }
    )
    return response.data
  },

  getById: async (id: string): Promise<DepartmentDto> => {
    const response = await api.get<DepartmentDto>(`/Departments/${id}`)
    return response.data
  },

  create: async (data: { name: string; code: string; collegeId: string; headId?: string }): Promise<string> => {
    const response = await api.post<string>('/Departments', data)
    return response.data
  },

  update: async (id: string, data: { name: string; code: string; headId?: string }): Promise<void> => {
    await api.put(`/Departments/${id}`, { ...data, id })
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/Departments/${id}`)
  },

  getTeamSettings: async (departmentId: string): Promise<DepartmentTeamSettingsDto> => {
    const response = await api.get<DepartmentTeamSettingsDto>(`/Departments/${departmentId}/team-settings`)
    return response.data
  },

  updateTeamSettings: async (departmentId: string, settings: { defaultMaxMembers: number,departmentId: string }): Promise<void> => {
    await api.put(`/Departments/${departmentId}/team-settings`, settings)
  },
}

