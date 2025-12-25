import { useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { useNotifications } from '../../hooks/useNotifications'
import { notificationsService } from '../../services/notificationsService'
import { NOTIFICATION_TYPES, NotificationDto } from '../../types/notification'
import { Bell, Check } from 'lucide-react'
import { useAuth } from '../../auth/useAuth'

export default function NotificationsPage() {
  const { user } = useAuth()
  const { notifications, isLoading, unreadCount } = useNotifications()
  const queryClient = useQueryClient()

  const markAsReadMutation = useMutation(notificationsService.markAsRead, {
    onSuccess: () => {
      queryClient.invalidateQueries(['notifications', user?.id])
      toast.success('تم تحديد الإشعار كمقروء')
    },
  })

  const handleMarkAsRead = async (id: string) => {
    await markAsReadMutation.mutateAsync(id)
  }

  const handleNotificationClick = async (notification: NotificationDto) => {
    // Mark as read automatically when clicked
    if (!notification.isRead) {
      await markAsReadMutation.mutateAsync(notification.id)
    }
    
    // Navigate based on notification type
    if (notification.relatedEntityType === 'Team' && notification.relatedEntityId) {
      window.location.href = `/teams/${notification.relatedEntityId}`
    } else if (notification.relatedEntityType === 'Project' && notification.relatedEntityId) {
      window.location.href = `/projects/${notification.relatedEntityId}`
    } else if (notification.relatedEntityType === 'ProjectProposal' && notification.relatedEntityId) {
      window.location.href = `/project-proposals/${notification.relatedEntityId}`
    }
  }

  if (!user) {
    return (
      <div className="card text-center py-12">
        <p style={{ color: 'var(--color-muted)' }}>يرجى تسجيل الدخول لعرض الإشعارات</p>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 mx-auto" style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }}></div>
        <p className="mt-4" style={{ color: 'var(--color-muted)' }}>جاري التحميل...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>الإشعارات</h2>
          <p style={{ color: 'var(--color-muted)' }}>
            {unreadCount > 0 ? `${unreadCount} إشعار غير مقروء` : 'لا توجد إشعارات غير مقروءة'}
          </p>
        </div>
      </div>

      {notifications && notifications.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-gray-400 mb-4">
            <Bell className="w-16 h-16 mx-auto" />
          </div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">لا توجد إشعارات</h3>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications?.map((notification) => (
            <div
              key={notification.id}
              onClick={() => handleNotificationClick(notification)}
              className="card p-4 cursor-pointer hover:shadow-md transition-shadow"
              style={{
                backgroundColor: !notification.isRead ? 'var(--color-primary-soft)' : 'var(--color-surface)',
                borderColor: !notification.isRead ? 'var(--color-primary)' : 'var(--color-border)'
              }}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 space-x-reverse mb-2">
                    <h3 className="font-semibold text-gray-900">{notification.title}</h3>
                    {!notification.isRead && (
                      <span className="w-2 h-2 bg-indigo-600 rounded-full"></span>
                    )}
                  </div>
                  <p className="text-gray-600 text-sm mb-2">{notification.message}</p>
                  <div className="flex items-center space-x-4 space-x-reverse text-xs text-gray-500">
                    <span>{NOTIFICATION_TYPES[notification.type as keyof typeof NOTIFICATION_TYPES] || notification.type}</span>
                    <span>{new Date(notification.createdDate).toLocaleDateString('ar-SA')}</span>
                  </div>
                </div>
                {!notification.isRead && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      handleMarkAsRead(notification.id)
                    }}
                    className="p-2 rounded-lg transition-colors"
                    style={{ color: 'var(--color-primary)' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--color-primary-soft)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent'
                    }}
                    title="تحديد كمقروء"
                  >
                    <Check className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

