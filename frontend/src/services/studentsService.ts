import api from './api'
import { StudentDto } from '../types/student'

export const studentsService = {
  getAll: async (): Promise<StudentDto[]> => {
    const response = await api.get<StudentDto[]>('/Students')
    return response.data
  },

  getById: async (id: string): Promise<StudentDto> => {
    const response = await api.get<StudentDto>(`/Students/${id}`)
    return response.data
  },

  create: async (data: { studentNumber: string; name: string; email: string; departmentId: string }): Promise<string> => {
    const response = await api.post<string>('/Students', data)
    return response.data
  },

  update: async (id: string, data: { name: string; email: string; departmentId: string }): Promise<void> => {
    await api.put(`/Students/${id}`, { ...data, id })
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/Students/${id}`)
  },
}

