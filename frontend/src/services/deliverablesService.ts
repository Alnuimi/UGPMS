import api from './api'
import { DeliverableDto, SubmitDeliverableRequest, UpdateDeliverableRequest, EvaluateDeliverableRequest } from '../types/deliverable'

export const deliverablesService = {
  getByProject: async (projectId: string): Promise<DeliverableDto[]> => {
    const response = await api.get<DeliverableDto[]>(`/Deliverables/project/${projectId}`)
    return response.data
  },

  getById: async (id: string): Promise<DeliverableDto> => {
    const response = await api.get<DeliverableDto>(`/Deliverables/${id}`)
    return response.data
  },

  submit: async (data: SubmitDeliverableRequest): Promise<string> => {
    const response = await api.post<string>('/Deliverables', data)
    return response.data
  },

  update: async (id: string, data: UpdateDeliverableRequest): Promise<void> => {
    await api.put(`/Deliverables/${id}`, { ...data, id })
  },

  evaluate: async (id: string, data: EvaluateDeliverableRequest): Promise<string> => {
    const response = await api.put<string>(`/Deliverables/${id}/evaluate`, data)
    return response.data
  },

  uploadFile: async (formData: FormData): Promise<string> => {
    const response = await api.post<string>('/Deliverables/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      },
      onUploadProgress: (progressEvent) => {
        // Progress tracking can be handled in the component
        if (progressEvent.total) {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          // Progress will be handled in the component
        }
      }
    })
    return response.data
  },
}

