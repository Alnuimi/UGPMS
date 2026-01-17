import { useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { useNotifications } from '../../hooks/useNotifications'
import { notificationsService } from '../../services/notificationsService'
import { NOTIFICATION_TYPES, NOTIFICATION_TYPES_en, NotificationDto } from '../../types/notification'
import { Bell, Check } from 'lucide-react'
import { useAuth } from '../../auth/useAuth'
import { useTranslation } from '../../i18n/useTranslation'
import { formatNotificationMessage, formatNotificationMessageEn } from '../../utils/notificationMessageFormatter'

export default function NotificationsPage() {
  const { user } = useAuth()
  const { notifications, isLoading, unreadCount } = useNotifications()
  const queryClient = useQueryClient()
  const { t, dir } = useTranslation()
const isRTL = dir === 'rtl'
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
    <div className="space-y-6"

    >
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-black tracking-tight mb-1" style={{ color: 'var(--color-text)' }}>
            {t('notifications.title') || 'الإشعارات'}
          </h2>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-[var(--color-primary)] animate-pulse"></div>
            <p className="text-sm font-bold" style={{ color: 'var(--color-muted)' }}>
              {unreadCount > 0
                ? `${unreadCount} ${t('notifications.notRead') || 'إشعارات غير مقروءة'}`
                : t('notifications.notFoundNotRead') || 'لا يوجد إشعارات غير مقروءة'}
            </p>
          </div>
        </div>
      </div>

      {notifications && notifications.length === 0 ? (
        <div className="card text-center py-20 bg-[var(--color-surface)] border-2 border-dashed" style={{ borderColor: 'var(--color-border)' }}>
          <div className="w-24 h-24 mx-auto mb-6 rounded-3xl bg-[var(--color-surface-2)] flex items-center justify-center">
            <Bell className="w-12 h-12" style={{ color: 'var(--color-muted)' }} />
          </div>
          <h3 className="text-2xl font-black mb-2" style={{ color: 'var(--color-text)' }}>{t('notifications.notFound') || 'لا توجد إشعارات'}</h3>
          <p className="text-sm font-medium" style={{ color: 'var(--color-muted)' }}>{t('notifications.noNotificationsDescription') || 'سوف تظهر هنا كافة التنبيهات المتعلقة بنشاطاتك في النظام'}</p>
        </div>
      ) : (
        <div className="grid gap-4 max-w-4xl mx-auto">
          {notifications?.map((notification) => {
            const typeLabel = isRTL ? NOTIFICATION_TYPES[notification.type as keyof typeof NOTIFICATION_TYPES] || notification.type : 
            NOTIFICATION_TYPES_en[notification.type as keyof typeof NOTIFICATION_TYPES_en]|| notification.type
            return (
              <div
                key={notification.id}
                onClick={() => handleNotificationClick(notification)}
                className={`relative card p-6 cursor-pointer transition-all duration-300 group ${!notification.isRead ? 'shadow-lg scale-[1.01]' : 'hover:shadow-md'
                  }`}
                style={{
                  backgroundColor: 'var(--color-surface)',
                  borderColor: !notification.isRead ? 'var(--color-primary)' : 'var(--color-border)',
                  borderRightWidth: !notification.isRead ? '4px' : '1px'
                }}
              >
                {!notification.isRead && (
                  <div className="absolute top-4 left-4">
                    <div className="w-3 h-3 rounded-full bg-[var(--color-primary)] shadow-[0_0_10px_var(--color-primary)]"></div>
                  </div>
                )}

                <div className="flex flex-col gap-4">
                  <div className="flex justify-between items-start gap-4">
                    <div className="space-y-1 flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-black  tracking-widest`}
                          style={{
                            backgroundColor: 'var(--color-primary-soft)',
                            color: 'var(--color-primary-dark)'
                          }}>
                          {typeLabel}
                        </span>
                        <span className="text-[10px] font-bold  tracking-widest opacity-40">
                          {new Date(notification.createdDate).toLocaleDateString('ar-SA', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </span>
                      </div>
                      <h3 className={`text-xl leading-tight ${!notification.isRead ? 'font-black' : 'font-bold'}`}
                        style={{ color: 'var(--color-text)' }}>
                        {notification.title}
                      </h3>
                    </div>

                    {!notification.isRead && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleMarkAsRead(notification.id)
                        }}
                        className="p-2.5 rounded-xl transition-all hover:bg-[var(--color-surface-2)] text-[var(--color-primary)] group-button"
                        title={t('notifications.setAsRead') || 'تمت القراءة'}
                      >
                        <Check className="w-5 h-5" />
                      </button>
                    )}
                  </div>

                  <div className="relative">
                    <p className="text-base font-medium leading-relaxed" style={{ color: 'var(--color-muted)' }}>
                      {dir === 'rtl' ? formatNotificationMessage(notification.message) : formatNotificationMessageEn(notification.message)}
                    </p>
                  </div>

                  <div className="pt-4 mt-2 border-t flex justify-end" style={{ borderColor: 'var(--color-border)' }}>
                    <div className="flex items-center gap-1 text-xs font-black  tracking-widest text-[var(--color-primary)] opacity-80 group-hover:opacity-100 transition-opacity">
                      <span>{t('notifications.viewDetails') || 'عرض التفاصيل'}</span>
                      <Bell className="w-3 h-3" />
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

