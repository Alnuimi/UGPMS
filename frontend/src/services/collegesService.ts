import api from './api'
import { CollegeDto,PagedCollegesResponse } from '../types/college'

export const collegesService = {
  getAll: async (): Promise<CollegeDto[]> => {
    const response = await api.get<CollegeDto[]>('/Colleges')
    return response.data
  },


  getPagedAll: async (pageNumber: number = 1, pageSize: number = 10, searchTerm?: string): Promise<PagedCollegesResponse> => {
    const response = await api.get<PagedCollegesResponse>('/Colleges/paged',
      { params: { pageNumber, pageSize, searchTerm } }
    )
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

