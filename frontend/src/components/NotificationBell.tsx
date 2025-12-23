import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, X, Check, CheckCircle } from 'lucide-react'
import { useNotifications } from '../hooks/useNotifications'
import { notificationsService } from '../services/notificationsService'
import { useMutation, useQueryClient } from 'react-query'
import { NotificationDto } from '../types/notification'
import { useAuth } from '../auth/useAuth'
import { teamsService } from '../services/teamsService'
import toast from 'react-hot-toast'
import ConfirmModal from './ConfirmModal'

export default function NotificationBell() {
  const { user } = useAuth()
  const { notifications, unreadCount } = useNotifications()
  const [isOpen, setIsOpen] = useState(false)
  const [showAcceptConfirm, setShowAcceptConfirm] = useState(false)
  const [showRejectConfirm, setShowRejectConfirm] = useState(false)
  const [selectedInvitation, setSelectedInvitation] = useState<{ id: string; teamId: string; teamName?: string } | null>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const markAsReadMutation = useMutation(notificationsService.markAsRead, {
    onSuccess: () => {
      queryClient.invalidateQueries(['notifications', user?.id])
    }
  })

  const acceptInvitationMutation = useMutation(
    (invitationId: string) => teamsService.acceptInvitation({ invitationId }),
    {
      onSuccess: () => {
        toast.success('تم قبول الدعوة بنجاح')
        queryClient.invalidateQueries('myInvitations')
        queryClient.invalidateQueries('myTeams')
        queryClient.invalidateQueries(['notifications', user?.id])
        setIsOpen(false)
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.message || 'حدث خطأ أثناء قبول الدعوة')
      }
    }
  )

  const rejectInvitationMutation = useMutation(
    (invitationId: string) => teamsService.rejectInvitation({ invitationId }),
    {
      onSuccess: () => {
        toast.success('تم رفض الدعوة')
        queryClient.invalidateQueries('myInvitations')
        queryClient.invalidateQueries(['notifications', user?.id])
        setIsOpen(false)
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.message || 'حدث خطأ أثناء رفض الدعوة')
      }
    }
  )

  const handleAcceptInvitation = async (e: React.MouseEvent, notification: NotificationDto) => {
    e.stopPropagation()
    try {
      // جلب الدعوات للعثور على invitationId
      const invitations = await teamsService.getMyInvitations()
      const invitation = invitations.find(inv => inv.teamId === notification.relatedEntityId)
      if (invitation) {
        if (confirm('هل أنت متأكد من قبول دعوة الانضمام إلى هذا الفريق؟')) {
          await acceptInvitationMutation.mutateAsync(invitation.id)
          navigate(`/teams/${notification.relatedEntityId}`)
        }
      } else {
        toast.error('لم يتم العثور على الدعوة')
      }
    } catch (error) {
      console.error('Error accepting invitation:', error)
    }
  }

  const handleRejectInvitation = async (e: React.MouseEvent, notification: NotificationDto) => {
    e.stopPropagation()
    try {
      // جلب الدعوات للعثور على invitationId
      const invitations = await teamsService.getMyInvitations()
      const invitation = invitations.find(inv => inv.teamId === notification.relatedEntityId)
      if (invitation) {
        if (confirm('هل أنت متأكد من رفض دعوة الانضمام إلى هذا الفريق؟')) {
          await rejectInvitationMutation.mutateAsync(invitation.id)
        }
      } else {
        toast.error('لم يتم العثور على الدعوة')
      }
    } catch (error) {
      console.error('Error rejecting invitation:', error)
    }
  }

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  const handleNotificationClick = async (notification: NotificationDto) => {
    if (!notification.isRead) {
      await markAsReadMutation.mutateAsync(notification.id)
    }
    
    // Navigate based on notification type
    if (notification.type === 'TeamInvitation') {
      // Navigate to team details page - it will show invitation accept/reject interface
      navigate(`/teams/${notification.relatedEntityId}`)
    } else if (notification.relatedEntityType === 'Team') {
      navigate(`/teams/${notification.relatedEntityId}`)
    } else if (notification.relatedEntityType === 'Project') {
      navigate(`/projects/${notification.relatedEntityId}`)
    } else if (notification.relatedEntityType === 'ProjectProposal') {
      navigate(`/project-proposals/${notification.relatedEntityId}`)
    }
    
    setIsOpen(false)
  }

  const handleMarkAllAsRead = async () => {
    const unreadNotifications = notifications.filter(n => !n.isRead)
    await Promise.all(unreadNotifications.map(n => markAsReadMutation.mutateAsync(n.id)))
  }

  const recentNotifications = notifications.slice(0, 5) // Show only 5 most recent
  const hasUnread = unreadCount > 0

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-white hover:bg-white/20 rounded-lg transition-all duration-200"
        title="الإشعارات"
      >
        <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
        {hasUnread && (
          <span className="absolute top-0 right-0 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center border-2 border-indigo-600">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-2xl border border-gray-200 z-50 max-h-[500px] overflow-hidden flex flex-col">
          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 px-4 py-3 flex items-center justify-between">
            <h3 className="text-white font-bold text-lg">الإشعارات</h3>
            <div className="flex items-center gap-2">
              {hasUnread && (
                <button
                  onClick={handleMarkAllAsRead}
                  className="text-white hover:bg-white/20 rounded-lg p-1 transition-colors"
                  title="تحديد الكل كمقروء"
                >
                  <Check className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={() => setIsOpen(false)}
                className="text-white hover:bg-white/20 rounded-lg p-1 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Notifications List */}
          <div className="overflow-y-auto flex-1">
            {recentNotifications.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <Bell className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>لا توجد إشعارات</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {recentNotifications.map((notification) => {
                  const isTeamInvitation = notification.type === 'TeamInvitation'
                  return (
                    <div
                      key={notification.id}
                      className={`w-full text-right transition-colors ${
                        !notification.isRead ? 'bg-indigo-50' : ''
                      }`}
                    >
                      <button
                        onClick={() => handleNotificationClick(notification)}
                        className={`w-full p-4 hover:bg-gray-50 transition-colors ${
                          isTeamInvitation ? 'pb-2' : ''
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`flex-shrink-0 w-2 h-2 rounded-full mt-2 ${
                            !notification.isRead ? 'bg-indigo-500' : 'bg-gray-300'
                          }`} />
                          <div className="flex-1 min-w-0">
                        <p className={`text-sm font-semibold mb-1 ${
                          !notification.isRead ? 'text-gray-900' : 'text-gray-600'
                        }`}>
                          {notification.title}
                        </p>
                        <p className="text-xs text-gray-500 line-clamp-2">
                          {notification.message}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          {new Date(notification.createdDate).toLocaleDateString('ar-SA', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </div>
                  </button>
                  {isTeamInvitation && (
                    <div className="px-4 pb-4 flex gap-2">
                      <button
                        onClick={(e) => handleAcceptInvitation(e, notification)}
                        disabled={acceptInvitationMutation.isLoading}
                        className="flex-1 btn-primary text-xs py-2 flex items-center justify-center gap-1"
                      >
                        {acceptInvitationMutation.isLoading ? (
                          <>
                            <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                            <span>جاري القبول...</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle className="w-3 h-3" />
                            قبول
                          </>
                        )}
                      </button>
                      <button
                        onClick={(e) => handleRejectInvitation(e, notification)}
                        disabled={rejectInvitationMutation.isLoading}
                        className="flex-1 btn-secondary text-xs py-2 flex items-center justify-center gap-1 text-red-600 hover:bg-red-50"
                      >
                        {rejectInvitationMutation.isLoading ? (
                          <>
                            <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-red-600"></div>
                            <span>جاري الرفض...</span>
                          </>
                        ) : (
                          <>
                            <X className="w-3 h-3" />
                            رفض
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
                )
                })}
              </div>
            )}
          </div>

          {/* Footer */}
          {notifications.length > 5 && (
            <div className="border-t border-gray-200 p-3 bg-gray-50">
              <button
                onClick={() => {
                  navigate('/notifications')
                  setIsOpen(false)
                }}
                className="w-full text-center text-sm text-indigo-600 hover:text-indigo-800 font-semibold"
              >
                عرض جميع الإشعارات ({notifications.length})
              </button>
            </div>
          )}
        </div>
      )}

      {showAcceptConfirm && selectedInvitation && (
        <ConfirmModal
          title="قبول دعوة الانضمام"
          message={`هل أنت متأكد من قبول دعوة الانضمام إلى فريق "${selectedInvitation.teamName || 'هذا الفريق'}"؟ سيتم إضافتك كعضو في الفريق.`}
          confirmText="قبول الدعوة"
          cancelText="إلغاء"
          onConfirm={handleConfirmAcceptInvitation}
          onCancel={() => {
            setShowAcceptConfirm(false)
            setSelectedInvitation(null)
          }}
          variant="info"
        />
      )}

      {showRejectConfirm && selectedInvitation && (
        <ConfirmModal
          title="رفض دعوة الانضمام"
          message={`هل أنت متأكد من رفض دعوة الانضمام إلى فريق "${selectedInvitation.teamName || 'هذا الفريق'}"؟ لن تتمكن من الانضمام إلى هذا الفريق بعد الرفض.`}
          confirmText="رفض الدعوة"
          cancelText="إلغاء"
          onConfirm={handleConfirmRejectInvitation}
          onCancel={() => {
            setShowRejectConfirm(false)
            setSelectedInvitation(null)
          }}
          variant="warning"
        />
      )}
    </div>
  )
}

