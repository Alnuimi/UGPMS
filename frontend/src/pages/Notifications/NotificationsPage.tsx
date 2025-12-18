import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { notificationsService } from '../../services/notificationsService'
import { NotificationDto, NOTIFICATION_TYPES } from '../../types/notification'
import { Bell, Check } from 'lucide-react'

interface NotificationsPageProps {
  userId?: string
}

export default function NotificationsPage({ userId }: NotificationsPageProps) {
  const queryClient = useQueryClient()

  const { data: notifications, isLoading } = useQuery(
    ['notifications', userId],
    () => notificationsService.getUserNotifications(userId!),
    { enabled: !!userId }
  )

  const markAsReadMutation = useMutation(notificationsService.markAsRead, {
    onSuccess: () => {
      queryClient.invalidateQueries(['notifications', userId])
      toast.success('تم تحديد الإشعار كمقروء')
    },
  })

  const handleMarkAsRead = async (id: string) => {
    await markAsReadMutation.mutateAsync(id)
  }

  if (!userId) {
    return (
      <div className="card text-center py-12">
        <p className="text-gray-600">يرجى تسجيل الدخول لعرض الإشعارات</p>
      </div>
    )
  }

  if (isLoading) {
    return <div className="text-center py-8">جاري التحميل...</div>
  }

  const unreadCount = notifications?.filter(n => !n.isRead).length || 0

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">الإشعارات</h2>
          <p className="text-gray-600">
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
              className={`card p-4 ${
                !notification.isRead ? 'bg-indigo-50 border-indigo-200' : ''
              }`}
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
                    onClick={() => handleMarkAsRead(notification.id)}
                    className="p-2 text-indigo-600 hover:bg-indigo-100 rounded-lg transition-colors"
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

