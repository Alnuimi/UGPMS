import toast, { Toast } from 'react-hot-toast'
import { X, CheckCircle, XCircle, RefreshCw, Bell, FileCheck, Send, Users, UserPlus, UserCheck, UserX } from 'lucide-react'
import { NotificationDto } from '../types/notification'
import { formatNotificationMessage, formatNotificationMessageEn } from '../utils/notificationMessageFormatter'
import { useTranslation } from '../i18n/useTranslation'

interface NotificationToastProps {
  t: Toast
  notification: NotificationDto
}

// Get icon and color based on notification type and title
function getNotificationStyle(notification: NotificationDto): {
  icon: React.ReactNode
  bgColor: string
  borderColor: string
  iconBgColor: string
} {
  const title = notification.title.toLowerCase()
  const type = notification.type

  // Check for approval/acceptance
  if (title.includes('قبول') || title.includes('تم قبول') || title.includes('✅')) {
    return {
      icon: <CheckCircle className="w-6 h-6 text-white" />,
      bgColor: 'bg-gradient-to-r from-emerald-500 to-green-600',
      borderColor: 'border-emerald-400',
      iconBgColor: 'bg-emerald-600'
    }
  }

  // Check for rejection
  if (title.includes('رفض') || title.includes('تم رفض') || title.includes('❌')) {
    return {
      icon: <XCircle className="w-6 h-6 text-white" />,
      bgColor: 'bg-gradient-to-r from-red-500 to-rose-600',
      borderColor: 'border-red-400',
      iconBgColor: 'bg-red-600'
    }
  }

  // Check for revision request
  if (title.includes('تعديل') || title.includes('مطلوب') || title.includes('🔄')) {
    return {
      icon: <RefreshCw className="w-6 h-6 text-white" />,
      bgColor: 'bg-gradient-to-r from-amber-500 to-orange-600',
      borderColor: 'border-amber-400',
      iconBgColor: 'bg-amber-600'
    }
  }

  // Check for new submission
  if (title.includes('تسليم جديد') || title.includes('📥')) {
    return {
      icon: <Send className="w-6 h-6 text-white" />,
      bgColor: 'bg-gradient-to-r from-blue-500 to-indigo-600',
      borderColor: 'border-blue-400',
      iconBgColor: 'bg-blue-600'
    }
  }

  // Check for evaluation
  if (type === 'Evaluation' || title.includes('تقييم')) {
    return {
      icon: <FileCheck className="w-6 h-6 text-white" />,
      bgColor: 'bg-gradient-to-r from-purple-500 to-violet-600',
      borderColor: 'border-purple-400',
      iconBgColor: 'bg-purple-600'
    }
  }

  // Check for team invitations (📩 دعوة للانضمام إلى فريق)
  if (type === 'TeamInvitation' || title.includes('دعوة') || title.includes('📩')) {
    return {
      icon: <UserPlus className="w-6 h-6 text-white" />,
      bgColor: 'bg-gradient-to-r from-cyan-500 to-teal-600',
      borderColor: 'border-cyan-400',
      iconBgColor: 'bg-cyan-600'
    }
  }

  // Check for team join requests (👤 طلب انضمام جديد)
  if (type === 'TeamJoinRequest' || title.includes('طلب انضمام') || title.includes('👤')) {
    return {
      icon: <Users className="w-6 h-6 text-white" />,
      bgColor: 'bg-gradient-to-r from-indigo-500 to-purple-600',
      borderColor: 'border-indigo-400',
      iconBgColor: 'bg-indigo-600'
    }
  }

  // Check for team join request approved (✅ تم قبول طلب الانضمام)
  if (type === 'TeamJoinRequestApproved' || (title.includes('انضمام') && title.includes('قبول'))) {
    return {
      icon: <UserCheck className="w-6 h-6 text-white" />,
      bgColor: 'bg-gradient-to-r from-emerald-500 to-green-600',
      borderColor: 'border-emerald-400',
      iconBgColor: 'bg-emerald-600'
    }
  }

  // Check for team join request rejected
  if (type === 'TeamJoinRequestRejected' || (title.includes('انضمام') && title.includes('رفض'))) {
    return {
      icon: <UserX className="w-6 h-6 text-white" />,
      bgColor: 'bg-gradient-to-r from-red-500 to-rose-600',
      borderColor: 'border-red-400',
      iconBgColor: 'bg-red-600'
    }
  }

  // Check for team invitation accepted
  if (type === 'TeamInvitationAccepted') {
    return {
      icon: <UserCheck className="w-6 h-6 text-white" />,
      bgColor: 'bg-gradient-to-r from-emerald-500 to-green-600',
      borderColor: 'border-emerald-400',
      iconBgColor: 'bg-emerald-600'
    }
  }

  // Check for team invitation rejected
  if (type === 'TeamInvitationRejected') {
    return {
      icon: <UserX className="w-6 h-6 text-white" />,
      bgColor: 'bg-gradient-to-r from-red-500 to-rose-600',
      borderColor: 'border-red-400',
      iconBgColor: 'bg-red-600'
    }
  }

  // Default style
  return {
    icon: <Bell className="w-6 h-6 text-white" />,
    bgColor: 'bg-gradient-to-r from-gray-600 to-slate-700',
    borderColor: 'border-gray-400',
    iconBgColor: 'bg-gray-600'
  }
}

export default function NotificationToast({ t, notification }: NotificationToastProps) {
  const style = getNotificationStyle(notification)
  const { dir } = useTranslation()

  return (
    <div
      className={`${
        t.visible ? 'animate-enter' : 'animate-leave'
      } max-w-md w-full shadow-2xl rounded-xl pointer-events-auto overflow-hidden border-2 ${style.borderColor}`}
      style={{
        animation: t.visible 
          ? 'slideInRight 0.3s ease-out, pulse 0.5s ease-in-out 0.3s'
          : 'slideOutRight 0.3s ease-in forwards'
      }}
    >
      <div className={`${style.bgColor} p-4`}>
        <div className="flex items-start gap-3">
          {/* Icon */}
          <div className={`flex-shrink-0 ${style.iconBgColor} rounded-full p-2 shadow-lg`}>
            {style.icon}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-white mb-1">
              {notification.title}
            </p>
            <p className="text-xs text-white/90 line-clamp-2">
              {dir === 'rtl' ? formatNotificationMessage(notification.message) : formatNotificationMessageEn(notification.message)}
            </p>
            <p className="text-[10px] text-white/70 mt-2">
              {new Date(notification.createdDate).toLocaleTimeString('ar-SA', {
                hour: '2-digit',
                minute: '2-digit'
              })}
            </p>
          </div>

          {/* Close button */}
          <button
            onClick={() => toast.dismiss(t.id)}
            className="flex-shrink-0 rounded-lg p-1 hover:bg-white/20 transition-colors"
          >
            <X className="w-4 h-4 text-white" />
          </button>
        </div>
      </div>
    </div>
  )
}

// Helper function to show notification toast
export function showNotificationToast(notification: NotificationDto) {
  toast.custom(
    (t) => <NotificationToast t={t} notification={notification} />,
    {
      duration: 6000,
      position: 'top-left',
      id: `notification-${notification.id}`,
    }
  )
}

// Add CSS animations
const styleSheet = document.createElement('style')
styleSheet.textContent = `
  @keyframes slideInRight {
    from {
      transform: translateX(-100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }

  @keyframes slideOutRight {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(-100%);
      opacity: 0;
    }
  }

  @keyframes pulse {
    0%, 100% {
      transform: scale(1);
    }
    50% {
      transform: scale(1.02);
    }
  }

  .animate-enter {
    animation: slideInRight 0.3s ease-out, pulse 0.3s ease-in-out 0.3s;
  }

  .animate-leave {
    animation: slideOutRight 0.3s ease-in forwards;
  }
`
document.head.appendChild(styleSheet)

