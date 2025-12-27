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
import { useTranslation } from '../i18n/useTranslation'

export default function NotificationBell() {
  const { user } = useAuth()
  const { notifications, unreadCount } = useNotifications()
  const { t, dir } = useTranslation()
  const [isOpen, setIsOpen] = useState(false)
  const [showAcceptConfirm, setShowAcceptConfirm] = useState(false)
  const [showRejectConfirm, setShowRejectConfirm] = useState(false)
  const [selectedInvitation, setSelectedInvitation] = useState<{ id: string; teamId: string; teamName?: string } | null>(null)
  const [dropdownPosition, setDropdownPosition] = useState<{ top: number; right: number; width: number; maxHeight: number } | null>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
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
        setSelectedInvitation({ 
          id: invitation.id, 
          teamId: invitation.teamId, 
          teamName: invitation.teamName 
        })
        setShowAcceptConfirm(true)
      } else {
        toast.error(t('navbar.invitationNotFound'))
      }
    } catch (error) {
      console.error('Error accepting invitation:', error)
      toast.error(t('navbar.errorFetchingInvitation'))
    }
  }

  const handleRejectInvitation = async (e: React.MouseEvent, notification: NotificationDto) => {
    e.stopPropagation()
    try {
      // جلب الدعوات للعثور على invitationId
      const invitations = await teamsService.getMyInvitations()
      const invitation = invitations.find(inv => inv.teamId === notification.relatedEntityId)
      if (invitation) {
        setSelectedInvitation({ 
          id: invitation.id, 
          teamId: invitation.teamId, 
          teamName: invitation.teamName 
        })
        setShowRejectConfirm(true)
      } else {
        toast.error(t('navbar.invitationNotFound'))
      }
    } catch (error) {
      console.error('Error rejecting invitation:', error)
      toast.error(t('navbar.errorFetchingInvitation'))
    }
  }

  const handleConfirmAcceptInvitation = async () => {
    if (!selectedInvitation) return
    try {
      await acceptInvitationMutation.mutateAsync(selectedInvitation.id)
      setShowAcceptConfirm(false)
      setSelectedInvitation(null)
      navigate(`/teams/${selectedInvitation.teamId}`)
    } catch (error) {
      console.error('Error accepting invitation:', error)
    }
  }

  const handleConfirmRejectInvitation = async () => {
    if (!selectedInvitation) return
    try {
      await rejectInvitationMutation.mutateAsync(selectedInvitation.id)
      setShowRejectConfirm(false)
      setSelectedInvitation(null)
    } catch (error) {
      console.error('Error rejecting invitation:', error)
    }
  }

  // Update dropdown position when window resizes
  useEffect(() => {
    const updatePosition = () => {
      if (isOpen) {
        const position = calculateDropdownPosition()
        if (position) {
          setDropdownPosition(position)
        }
      }
    }

    if (isOpen) {
      updatePosition()
      window.addEventListener('resize', updatePosition)
      window.addEventListener('scroll', updatePosition, true)
    }

    return () => {
      window.removeEventListener('resize', updatePosition)
      window.removeEventListener('scroll', updatePosition, true)
    }
  }, [isOpen])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node) &&
          buttonRef.current && !buttonRef.current.contains(event.target as Node)) {
        setIsOpen(false)
        setDropdownPosition(null)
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

  const calculateDropdownPosition = () => {
    if (!buttonRef.current) return null

    const rect = buttonRef.current.getBoundingClientRect()
    const viewportWidth = window.innerWidth
    const viewportHeight = window.innerHeight
    
    // Responsive widths based on breakpoints
    const isMobile = viewportWidth < 640 // sm
    const isTablet = viewportWidth >= 640 && viewportWidth < 768 // md
    const dropdownWidth = isMobile ? viewportWidth - 16 : isTablet ? 320 : 384 // w-80 = 320px, w-96 = 384px
    
    // Calculate right position
    let right = viewportWidth - rect.right
    
    // On mobile, use full width with padding
    if (isMobile) {
      right = 8 // 8px padding from right edge
    } else {
      // On tablet and desktop, align to button but prevent overflow
      const spaceOnRight = viewportWidth - rect.right
      const spaceOnLeft = rect.left
      
      // If dropdown would overflow on the right, align to right edge
      if (spaceOnRight < dropdownWidth) {
        right = 8
      } 
      // If dropdown would overflow on the left, align to left edge
      else if (spaceOnLeft < dropdownWidth) {
        right = viewportWidth - dropdownWidth - 8
      }
      // Otherwise, align to button (default behavior)
    }
    
    // Calculate top position and ensure it doesn't go below viewport
    let top = rect.bottom + 8
    const maxHeight = isMobile ? viewportHeight - top - 8 : 500
    const estimatedHeight = Math.min(maxHeight, 500)
    
    // If dropdown would overflow bottom, show above button
    if (top + estimatedHeight > viewportHeight) {
      top = rect.top - estimatedHeight - 8
      // If still doesn't fit, align to top
      if (top < 8) {
        top = 8
      }
    }
    
    return {
      top: Math.max(8, top),
      right: Math.max(8, Math.min(right, viewportWidth - dropdownWidth - 8)),
      width: dropdownWidth,
      maxHeight: isMobile ? viewportHeight - Math.max(8, top) - 8 : 500
    }
  }

  const handleToggleDropdown = () => {
    if (!isOpen && buttonRef.current) {
      const position = calculateDropdownPosition()
      if (position) {
        setDropdownPosition(position)
      }
    }
    setIsOpen(!isOpen)
  }

  const recentNotifications = notifications.slice(0, 5) // Show only 5 most recent
  const hasUnread = unreadCount > 0

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        ref={buttonRef}
        onClick={handleToggleDropdown}
        className="relative p-2 text-white hover:bg-white/20 rounded-lg transition-all duration-200"
        title={t('navbar.notifications')}
        aria-label={t('navbar.notifications')}
      >
        <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
        {hasUnread && (
          <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] sm:text-xs font-bold rounded-full min-w-[18px] h-[18px] sm:min-w-[20px] sm:h-[20px] flex items-center justify-center border-2 border-indigo-600 leading-none px-0.5 sm:px-1 transform translate-x-1/2 -translate-y-1/2">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && dropdownPosition && (
        <div 
          className="fixed card rounded-xl shadow-2xl border z-[9999] overflow-hidden flex flex-col"
          style={{ borderColor: 'var(--color-border)' }}
          style={{ 
            top: `${dropdownPosition.top}px`,
            right: `${dropdownPosition.right}px`,
            width: `${dropdownPosition.width}px`,
            maxWidth: `${dropdownPosition.width}px`,
            maxHeight: `${dropdownPosition.maxHeight}px`
          }}
        >
          {/* Header */}
          <div className="px-4 py-3 flex items-center justify-between" style={{ backgroundColor: 'var(--color-primary)' }}>
            <h3 className="text-white font-bold text-lg">{t('navbar.notifications')}</h3>
            <div className={`flex items-center gap-2 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
              {hasUnread && (
                <button
                  onClick={handleMarkAllAsRead}
                  className="text-white hover:bg-white/20 rounded-lg p-1 transition-colors"
                  title={t('navbar.markAllAsRead')}
                >
                  <Check className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={() => setIsOpen(false)}
                className="text-white hover:bg-white/20 rounded-lg p-1 transition-colors"
                aria-label={t('common.close')}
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
                <p>{t('dashboard.noNotifications')}</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {recentNotifications.map((notification) => {
                  const isTeamInvitation = notification.type === 'TeamInvitation'
                  return (
                    <div
                      key={notification.id}
                      className={`w-full transition-colors ${
                        !notification.isRead ? 'bg-indigo-50' : ''
                      } ${dir === 'rtl' ? 'text-right' : 'text-left'}`}
                    >
                      <button
                        onClick={() => handleNotificationClick(notification)}
                        className={`w-full p-4 hover:bg-gray-50 transition-colors ${
                          isTeamInvitation ? 'pb-2' : ''
                        }`}
                      >
                        <div className={`flex items-start gap-3 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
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
                    <div className={`px-4 pb-4 flex gap-2 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                      <button
                        onClick={(e) => handleAcceptInvitation(e, notification)}
                        disabled={acceptInvitationMutation.isLoading}
                        className="flex-1 btn-primary text-xs py-2 flex items-center justify-center gap-1"
                      >
                        {acceptInvitationMutation.isLoading ? (
                          <>
                            <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                            <span>{t('navbar.accepting')}</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle className="w-3 h-3" />
                            <span>{t('navbar.accept')}</span>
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
                            <span>{t('navbar.rejecting')}</span>
                          </>
                        ) : (
                          <>
                            <X className="w-3 h-3" />
                            <span>{t('navbar.reject')}</span>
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
            <div className="border-t p-3" style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-surface-2)' }}>
              <button
                onClick={() => {
                  navigate('/notifications')
                  setIsOpen(false)
                }}
                className="w-full text-center text-sm font-semibold transition-colors"
                style={{ color: 'var(--color-primary)' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = 'var(--color-primary-dark)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = 'var(--color-primary)'
                }}
              >
                {t('navbar.viewAllNotifications')} ({notifications.length})
              </button>
            </div>
          )}
        </div>
      )}

      {showAcceptConfirm && selectedInvitation && (
        <ConfirmModal
          title={t('navbar.acceptInvitationTitle')}
          message={t('navbar.acceptInvitationMessage', { teamName: selectedInvitation.teamName || (dir === 'rtl' ? 'هذا الفريق' : 'this team') })}
          confirmText={t('navbar.acceptInvitationConfirm')}
          cancelText={t('common.cancel')}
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
          title={t('navbar.rejectInvitationTitle')}
          message={t('navbar.rejectInvitationMessage', { teamName: selectedInvitation.teamName || (dir === 'rtl' ? 'هذا الفريق' : 'this team') })}
          confirmText={t('navbar.rejectInvitationConfirm')}
          cancelText={t('common.cancel')}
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

