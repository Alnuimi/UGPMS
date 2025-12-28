import api from './api'
import { 
  DeliverableDto, 
  SubmitDeliverableRequest, 
  UpdateDeliverableRequest,
  ApproveDeliverableRequest,
  RejectDeliverableRequest,
  RequestRevisionRequest
} from '../types/deliverable'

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

  // Approve a deliverable with score
  approve: async (id: string, data: ApproveDeliverableRequest): Promise<string> => {
    const response = await api.post<string>(`/Deliverables/${id}/approve`, data)
    return response.data
  },

  // Reject a deliverable
  reject: async (id: string, data: RejectDeliverableRequest): Promise<string> => {
    const response = await api.post<string>(`/Deliverables/${id}/reject`, data)
    return response.data
  },

  // Request revision for a deliverable
  requestRevision: async (id: string, data: RequestRevisionRequest): Promise<string> => {
    const response = await api.post<string>(`/Deliverables/${id}/request-revision`, data)
    return response.data
  },

  uploadFile: async (formData: FormData): Promise<string> => {
    const response = await api.post<string>('/Deliverables/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      },
      onUploadProgress: (progressEvent) => {
        if (progressEvent.total) {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total)
        }
      }
    })
    return response.data
  },
}
