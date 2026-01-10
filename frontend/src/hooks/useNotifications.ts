import { useEffect, useCallback, useState } from 'react'
import { useQuery, useQueryClient } from 'react-query'
import { useAuth } from '../auth/useAuth'
import { notificationsService } from '../services/notificationsService'
import { signalRService } from '../services/signalRService'
import { NotificationDto } from '../types/notification'
import { showNotificationToast } from '../components/NotificationToast'
import { showNotification } from '../components/notificationPresenter'

export function useNotifications() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [realtimeNotifications, setRealtimeNotifications] = useState<NotificationDto[]>([])

  // Fetch initial notifications from API
  const { data: apiNotifications, isLoading } = useQuery(
    ['notifications', user?.id],
    () => notificationsService.getUserNotifications(user!.id),
    {
      enabled: !!user,
      // Reduced polling interval since we have real-time updates
      // Only poll as fallback in case SignalR connection drops
      refetchInterval: 60000, // Poll every 60 seconds as fallback
      staleTime: 30000, // Consider data stale after 30 seconds
    }
  )

  // Subscribe to real-time notifications
  useEffect(() => {
    const handleNewNotification = (notification: NotificationDto) => {
      // Add to local state for immediate display
      setRealtimeNotifications(prev => {
        // Avoid duplicates
        if (prev.some(n => n.id === notification.id)) {
          return prev
        }
        return [notification, ...prev]
      })

      // Invalidate the query to sync with server
      queryClient.invalidateQueries(['notifications', user?.id])

      // Show beautiful toast notification
      // showNotificationToast(notification)
      showNotification(notification)
    }

    const unsubscribe = signalRService.onNotification(handleNewNotification)

    return () => {
      unsubscribe()
    }
  }, [user?.id, queryClient])

  // Merge API notifications with real-time notifications
  const notifications = useCallback(() => {
    const apiList = apiNotifications || []
    const merged = [...realtimeNotifications]

    // Add API notifications that aren't already in realtime list
    apiList.forEach(apiNotif => {
      if (!merged.some(n => n.id === apiNotif.id)) {
        merged.push(apiNotif)
      }
    })

    // Sort by creation date (newest first)
    merged.sort((a, b) =>
      new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime()
    )

    return merged
  }, [apiNotifications, realtimeNotifications])

  // Clear realtime notifications when API data is refreshed
  useEffect(() => {
    if (apiNotifications) {
      setRealtimeNotifications([])
    }
  }, [apiNotifications])

  const allNotifications = notifications()
  const unreadCount = allNotifications.filter(n => !n.isRead).length

  // Mark notification as read
  const markAsRead = useCallback(async (notificationId: string) => {
    await notificationsService.markAsRead(notificationId)

    // Update local state
    setRealtimeNotifications(prev =>
      prev.map(n => n.id === notificationId ? { ...n, isRead: true } : n)
    )

    // Invalidate query to sync
    queryClient.invalidateQueries(['notifications', user?.id])
  }, [user?.id, queryClient])

  return {
    notifications: allNotifications,
    isLoading,
    unreadCount,
    markAsRead
  }
}
