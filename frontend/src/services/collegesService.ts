import api from './api'
import { CollegeDto } from '../types/college'

export const collegesService = {
  getAll: async (): Promise<CollegeDto[]> => {
    const response = await api.get<CollegeDto[]>('/Colleges')
    return response.data
  },

  getById: async (id: string): Promise<CollegeDto> => {
    const response = await api.get<CollegeDto>(`/Colleges/${id}`)
    return response.data
  },

  create: async (data: { name: string; code: string }): Promise<string> => {
    const response = await api.post<string>('/Colleges', data)
    return response.data
  },

  update: async (id: string, data: { name: string; code: string }): Promise<void> => {
    await api.put(`/Colleges/${id}`, { ...data, id })
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/Colleges/${id}`)
  },
}

