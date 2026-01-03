import api from './api'
import { UniversityStaffDto } from '../types/universityStaff'

export const universityStaffService = {
  getAll: async (): Promise<UniversityStaffDto[]> => {
    const response = await api.get<UniversityStaffDto[]>('/UniversityStaff')
    return response.data
  },

  getById: async (id: string): Promise<UniversityStaffDto> => {
    const response = await api.get<UniversityStaffDto>(`/UniversityStaff/${id}`)
    return response.data
  },

  getByDepartmentId: async (departmentId: string): Promise<UniversityStaffDto[]> => {
    const response = await api.get<UniversityStaffDto[]>(`/UniversityStaff/department/${departmentId}`)
    return response.data
  },

  create: async (data: { staffNumber: string; name: string; email: string; academicRank: string; departmentId: string }): Promise<string> => {
    const response = await api.post<string>('/UniversityStaff', data)
    return response.data
  },

  update: async (id: string, data: { name: string; email: string; academicRank: string; departmentId: string }): Promise<void> => {
    await api.put(`/UniversityStaff/${id}`, { ...data, id })
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/UniversityStaff/${id}`)
  },
}

