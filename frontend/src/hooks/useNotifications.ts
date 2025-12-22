import { useEffect } from 'react'
import { useQuery, useQueryClient } from 'react-query'
import { useAuth } from '../auth/useAuth'
import { notificationsService } from '../services/notificationsService'
import toast from 'react-hot-toast'

export function useNotifications() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  const { data: notifications, isLoading } = useQuery(
    ['notifications', user?.id],
    () => notificationsService.getUserNotifications(user!.id),
    {
      enabled: !!user,
      refetchInterval: 30000, // Poll every 30 seconds
      onSuccess: (data) => {
        // Show toast for new unread notifications
        const unread = data.filter(n => !n.isRead)
        if (unread.length > 0) {
          // Only show toast for the first unread notification
          const firstUnread = unread[0]
          toast(firstUnread.message, {
            icon: '🔔',
            duration: 5000,
            id: `notification-${firstUnread.id}`, // Prevent duplicate toasts
          })
        }
      }
    }
  )

  const unreadCount = notifications?.filter(n => !n.isRead).length || 0

  return {
    notifications: notifications || [],
    isLoading,
    unreadCount
  }
}

