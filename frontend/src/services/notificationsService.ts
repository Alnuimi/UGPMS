import api from './api'
import { NotificationDto } from '../types/notification'

export const notificationsService = {
  getUserNotifications: async (userId: string): Promise<NotificationDto[]> => {
    const response = await api.get<NotificationDto[]>(`/Notifications/user/${userId}`)
    return response.data
  },

  markAsRead: async (id: string): Promise<void> => {
    await api.put(`/Notifications/${id}/read`)
  },
}

