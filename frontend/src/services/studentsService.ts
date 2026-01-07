import api from './api'
import { StudentDto,PagedStudentsResponse } from '../types/student'

export const studentsService = {
  getAll: async (): Promise<StudentDto[]> => {
    const response = await api.get<StudentDto[]>('/Students')
    return response.data
  },

  
  getPagedAll: async (pageNumber: number = 1, pageSize: number = 10, searchTerm?: string, departmentId?: string): Promise<PagedStudentsResponse> => {
    const response = await api.get<PagedStudentsResponse>('/Students/paged',
      { params: { pageNumber, pageSize, searchTerm, departmentId } }
    )
    return response.data
  },

  getPagedByDepartment: async (departmentId: string, pageNumber: number = 1, pageSize: number = 10, searchTerm?: string): Promise<PagedStudentsResponse> => {
    const response = await api.get<PagedStudentsResponse>(
      `/Students/by-department/${departmentId}`,
      { params: { pageNumber, pageSize, searchTerm } }
    )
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

