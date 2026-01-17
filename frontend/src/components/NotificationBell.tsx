import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, X, Check, CheckCircle, XCircle, RefreshCw, Send, FileCheck, Users, UserPlus, UserCheck, UserX } from 'lucide-react'
import { useNotifications } from '../hooks/useNotifications'
import { notificationsService } from '../services/notificationsService'
import { useMutation, useQueryClient } from 'react-query'
import { NotificationDto } from '../types/notification'
import { useAuth } from '../auth/useAuth'
import { teamsService } from '../services/teamsService'
import toast from 'react-hot-toast'
import ConfirmModal from './ConfirmModal'
import { useTranslation } from '../i18n/useTranslation'
import { formatNotificationMessage, formatNotificationMessageEn } from '../utils/notificationMessageFormatter'

interface NotificationBellProps {
  variant?: 'navbar' | 'sidebar'
}

// Helper function to get icon and color for notification
function getNotificationIcon(notification: NotificationDto): { icon: React.ReactNode; bgColor: string } {
  const title = notification.title.toLowerCase()
  const type = notification.type

  // Approval
  if (title.includes('قبول') || title.includes('تم قبول') || title.includes('✅')) {
    return {
      icon: <CheckCircle className="w-4 h-4 text-white" />,
      bgColor: 'bg-emerald-500'
    }
  }

  // Rejection
  if (title.includes('رفض') || title.includes('تم رفض') || title.includes('❌')) {
    return {
      icon: <XCircle className="w-4 h-4 text-white" />,
      bgColor: 'bg-red-500'
    }
  }

  // Revision request
  if (title.includes('تعديل') || title.includes('مطلوب') || title.includes('🔄')) {
    return {
      icon: <RefreshCw className="w-4 h-4 text-white" />,
      bgColor: 'bg-amber-500'
    }
  }

  // New submission
  if (title.includes('تسليم جديد') || title.includes('📥')) {
    return {
      icon: <Send className="w-4 h-4 text-white" />,
      bgColor: 'bg-blue-500'
    }
  }

  // Evaluation
  if (type === 'Evaluation' || title.includes('تقييم')) {
    return {
      icon: <FileCheck className="w-4 h-4 text-white" />,
      bgColor: 'bg-purple-500'
    }
  }

  // Team invitation (📩 دعوة للانضمام إلى فريق)
  if (type === 'TeamInvitation' || title.includes('دعوة') || title.includes('📩')) {
    return {
      icon: <UserPlus className="w-4 h-4 text-white" />,
      bgColor: 'bg-cyan-500'
    }
  }

  // Team join request (👤 طلب انضمام جديد)
  if (type === 'TeamJoinRequest' || title.includes('طلب انضمام') || title.includes('👤')) {
    return {
      icon: <Users className="w-4 h-4 text-white" />,
      bgColor: 'bg-indigo-500'
    }
  }

  // Team join request approved
  if (type === 'TeamJoinRequestApproved' || (title.includes('انضمام') && title.includes('قبول'))) {
    return {
      icon: <UserCheck className="w-4 h-4 text-white" />,
      bgColor: 'bg-emerald-500'
    }
  }

  // Team join request rejected
  if (type === 'TeamJoinRequestRejected' || (title.includes('انضمام') && title.includes('رفض'))) {
    return {
      icon: <UserX className="w-4 h-4 text-white" />,
      bgColor: 'bg-red-500'
    }
  }

  // Team invitation accepted
  if (type === 'TeamInvitationAccepted') {
    return {
      icon: <UserCheck className="w-4 h-4 text-white" />,
      bgColor: 'bg-emerald-500'
    }
  }

  // Team invitation rejected
  if (type === 'TeamInvitationRejected') {
    return {
      icon: <UserX className="w-4 h-4 text-white" />,
      bgColor: 'bg-red-500'
    }
  }

  // Default
  return {
    icon: <Bell className="w-4 h-4 text-white" />,
    bgColor: 'bg-gray-500'
  }
}

export default function NotificationBell({ variant = 'navbar' }: NotificationBellProps) {
  
  const messagesSystem = {
    command: {
      ccceptInvitation: 'messagesSystem.projects.Teams.command.AcceptInvitation.'
    },
    query: {
      acceptInvitation: 'messagesSystem.projects.Teams.query.AcceptInvitation'
    }
  }

  const { user } = useAuth()
  const { notifications, unreadCount } = useNotifications()
  const { t, dir } = useTranslation()
  const [isOpen, setIsOpen] = useState(false)
  const [showAcceptConfirm, setShowAcceptConfirm] = useState(false)
  const [showRejectConfirm, setShowRejectConfirm] = useState(false)
  const [selectedInvitation, setSelectedInvitation] = useState<{ id: string; teamId: string; teamName?: string } | null>(null)
  const [dropdownPosition, setDropdownPosition] = useState<{ top: number; right: number; left: number; width: number; maxHeight: number } | null>(null)
  const [currentTheme, setCurrentTheme] = useState<string>('themeH')
  const dropdownRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const isRTL = dir === 'rtl'
  const isSidebar = variant === 'sidebar'

  // Monitor theme changes
  useEffect(() => {
    const updateTheme = () => {
      const theme = document.documentElement.getAttribute('data-theme') || 'themeH'
      setCurrentTheme(theme)
    }

    // Initial theme
    updateTheme()

    // Watch for theme changes
    const observer = new MutationObserver(updateTheme)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    })

    return () => observer.disconnect()
  }, [])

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
        const errSystem = `${messagesSystem.command.ccceptInvitation}${error?.response?.data?.error?.code}`
                const translated = t(errSystem)
                const errorMessage =
                translated !== errSystem
                ? translated
                : error?.response?.data?.error?.message ||
                    error?.response?.data?.message ||  'حدث خطأ أثناء قبول الدعوة'
        toast.error(errorMessage)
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

    if (notification.type === 'TeamInvitation') {
      navigate(`/teams/${notification.relatedEntityId}`)
    } else if (notification.relatedEntityType === 'Team') {
      navigate(`/teams/${notification.relatedEntityId}`)
    } else if (notification.relatedEntityType === 'Project') {
      navigate(`/projects/${notification.relatedEntityId}`)
    } else if (notification.relatedEntityType === 'ProjectProposal') {
      navigate(`/project-proposals/${notification.relatedEntityId}`)
    } else if (notification.relatedEntityType === 'Deliverable') {
      // Navigate to deliverables page with the deliverable highlighted
      navigate(`/deliverables?highlight=${notification.relatedEntityId}`)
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

    const isMobile = viewportWidth < 640
    const isTablet = viewportWidth >= 640 && viewportWidth < 768
    const dropdownWidth = isMobile ? viewportWidth - 16 : isTablet ? 320 : 384

    let left = 0
    let right = 0
    let top = rect.bottom + 8

    if (isSidebar) {
      // For sidebar variant, position to the right/left of the button
      if (isRTL) {
        right = viewportWidth - rect.left + 8
        left = 0
      } else {
        left = rect.right + 8
        right = 0
      }
      top = rect.top
    } else {
      if (isMobile) {
        left = 8
        right = 8
      } else {
        right = viewportWidth - rect.right
        left = 0

        const spaceOnRight = viewportWidth - rect.right
        if (spaceOnRight < dropdownWidth) {
          right = 8
        }
      }
    }

    const maxHeight = isMobile ? viewportHeight - top - 8 : 500
    const estimatedHeight = Math.min(maxHeight, 500)

    if (top + estimatedHeight > viewportHeight) {
      if (isSidebar) {
        top = Math.max(8, viewportHeight - estimatedHeight - 8)
      } else {
        top = rect.top - estimatedHeight - 8
        if (top < 8) {
          top = 8
        }
      }
    }

    return {
      top: Math.max(8, top),
      right: Math.max(0, right),
      left: Math.max(0, left),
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

  const recentNotifications = notifications.slice(0, 5)
  const hasUnread = unreadCount > 0

  // Sidebar variant button style
  const sidebarButtonStyle = {
    backgroundColor: isOpen ? 'var(--color-primary-soft)' : 'transparent',
    color: 'var(--color-text)',
    border: '1px solid var(--color-border)'
  }

  // Navbar variant button style  
  const navbarButtonStyle = {}

  const isDarkTheme = currentTheme === 'dark'

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        ref={buttonRef}
        onClick={handleToggleDropdown}
        className={`relative p-2.5 rounded-xl transition-all duration-300 group ${isOpen
            ? 'bg-[var(--color-surface-2)] shadow-inner'
            : 'hover:bg-[var(--color-surface-2)] active:scale-95'
          }`}
        style={{
          color: 'var(--color-text)',
          backgroundColor: isOpen ? 'var(--color-surface-2)' : 'transparent',
        }}
        title={t('navbar.notifications')}
        aria-label={t('navbar.notifications')}
      >
        <Bell
          className={`w-5 h-5 transition-transform duration-300 group-hover:rotate-12 ${isOpen ? 'scale-110' : ''}`}
          style={{ color: 'var(--color-text)' }}
        />
        {hasUnread && (
          <span
            className="absolute top-1 text-white text-[10px] font-black rounded-full min-w-[18px] h-[18px] flex items-center justify-center leading-none px-1 shadow-sm ring-2 ring-[var(--color-surface)]"
            style={{
              backgroundColor: 'var(--color-danger)',
              [isRTL ? 'left' : 'right']: '2px'
            }}
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && dropdownPosition && (
        <div
          ref={dropdownRef}
          className="fixed card rounded-2xl shadow-2xl border z-[9999] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200"
          style={{
            borderColor: 'var(--color-border)',
            backgroundColor: 'var(--color-surface)',
            top: `${dropdownPosition.top}px`,
            ...(dropdownPosition.left > 0 ? { left: `${dropdownPosition.left}px` } : {}),
            ...(dropdownPosition.right > 0 ? { right: `${dropdownPosition.right}px` } : {}),
            width: `${dropdownPosition.width}px`,
            maxWidth: `${dropdownPosition.width}px`,
            maxHeight: `${dropdownPosition.maxHeight}px`
          }}
        >
          {/* Header */}
          <div className="px-5 py-4 flex items-center justify-between border-b shadow-sm relative z-10" style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }}>
            <h3 className="font-black text-lg tracking-tight" style={{ color: 'var(--color-text)' }}>{t('navbar.notifications')}</h3>
            <div className={`flex items-center gap-1 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
              {hasUnread && (
                <button
                  onClick={handleMarkAllAsRead}
                  className="p-2 rounded-xl transition-all hover:bg-[var(--color-surface-2)] text-[var(--color-primary)] group"
                  title={t('navbar.markAllAsRead')}
                >
                  <Check className="w-5 h-5 group-active:scale-90 transition-transform" />
                </button>
              )}
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 rounded-xl transition-all hover:bg-[var(--color-surface-2)] text-[var(--color-muted)]"
                aria-label={t('common.close')}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Notifications List */}
          <div className="overflow-y-auto flex-1">
            {recentNotifications.length === 0 ? (
              <div className="p-12 text-center">
                <div className="w-20 h-20 mx-auto mb-4 rounded-3xl bg-[var(--color-surface-2)] flex items-center justify-center">
                  <Bell className="w-10 h-10" style={{ color: 'var(--color-muted)' }} />
                </div>
                <p className="font-bold" style={{ color: 'var(--color-muted)' }}>{t('dashboard.noNotifications')}</p>
              </div>
            ) : (
              <div className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
                {recentNotifications.map((notification) => {
                  const isTeamInvitation = notification.type === 'TeamInvitation'
                  const notificationIcon = getNotificationIcon(notification)
                  return (
                    <div
                      key={notification.id}
                      className={`relative w-full transition-all group/item ${!notification.isRead ? 'bg-[var(--color-primary-soft)]/30' : 'bg-transparent'
                        } ${dir === 'rtl' ? 'text-right' : 'text-left'}`}
                    >
                      {!notification.isRead && (
                        <div className={`absolute top-0 bottom-0 w-1 bg-[var(--color-primary)] ${dir === 'rtl' ? 'right-0' : 'left-0'}`} />
                      )}

                      <button
                        onClick={() => handleNotificationClick(notification)}
                        className={`w-full p-4 sm:p-5 transition-all hover:bg-[var(--color-surface-2)] ${isTeamInvitation ? 'pb-2' : ''
                          }`}
                      >
                        <div className={`flex items-start gap-4 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                          <div className={`flex-shrink-0 w-10 h-10 rounded-2xl flex items-center justify-center shadow-sm ${notificationIcon.bgColor} group-hover/item:scale-110 transition-transform duration-300`}>
                            {notificationIcon.icon}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start gap-2 mb-1">
                              <p className={`text-sm leading-tight line-clamp-2 ${!notification.isRead ? 'font-black' : 'font-bold'
                                }`} style={{ color: 'var(--color-text)' }}>
                                {notification.title}
                              </p>
                            </div>
                            <p className="text-xs font-medium leading-relaxed line-clamp-2 mb-2" style={{ color: 'var(--color-muted)' }}>
                              {dir === 'rtl' ? formatNotificationMessage(notification.message) : formatNotificationMessageEn(notification.message)}
                            </p>
                            <div className={`flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider ${dir === 'rtl' ? 'flex-row-reverse' : ''}`} style={{ color: 'var(--color-muted)', opacity: 0.6 }}>
                              <RefreshCw className="w-3 h-3" />
                              <span>
                                {new Date(notification.createdDate).toLocaleDateString('ar-SA', {
                                  month: 'short',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </span>
                            </div>
                          </div>
                        </div>
                      </button>

                      {isTeamInvitation && (
                        <div className={`px-5 pb-5 flex gap-2 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                          <button
                            onClick={(e) => handleAcceptInvitation(e, notification)}
                            disabled={acceptInvitationMutation.isLoading}
                            className="flex-1 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5"
                            style={{ backgroundColor: 'var(--color-primary)', color: 'white' }}
                          >
                            {acceptInvitationMutation.isLoading ? (
                              <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            ) : (
                              <CheckCircle className="w-3.5 h-3.5" />
                            )}
                            {t('navbar.accept')}
                          </button>
                          <button
                            onClick={(e) => handleRejectInvitation(e, notification)}
                            disabled={rejectInvitationMutation.isLoading}
                            className="flex-1 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all hover:bg-red-50 border border-transparent hover:border-red-100"
                            style={{ color: 'var(--color-danger)', backgroundColor: 'rgba(244, 63, 94, 0.05)' }}
                          >
                            {rejectInvitationMutation.isLoading ? (
                              <div className="w-3 h-3 border-2 border-red-500/30 border-t-red-500 rounded-full animate-spin"></div>
                            ) : (
                              <X className="w-3.5 h-3.5" />
                            )}
                            {t('navbar.reject')}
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
            <div className="p-4 border-t shadow-inner" style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-surface-2)' }}>
              <button
                onClick={() => {
                  navigate('/notifications')
                  setIsOpen(false)
                }}
                className="w-full py-2.5 rounded-xl text-center text-sm font-black transition-all hover:translate-y-[-1px] active:translate-y-0 shadow-sm"
                style={{ backgroundColor: 'var(--color-surface)', color: 'var(--color-primary)', border: '1px solid var(--color-border)' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--color-primary-soft)'
                  e.currentTarget.style.borderColor = 'var(--color-primary)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--color-surface)'
                  e.currentTarget.style.borderColor = 'var(--color-border)'
                }}
              >
                {t('navbar.viewAllNotifications') || 'عرض الكل'} ({notifications.length})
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
