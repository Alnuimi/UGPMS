// notificationPresenter.ts
import { NotificationDto } from '../types/notification'
import { showNotificationToast } from '../components/NotificationToast'

const SOUND_URL = '/sounds/notification.mp3' // ضع الملف في public

function playSound() {
    try {
        const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3')
        audio.volume = 0.8
        audio.play().catch(() => { })
    } catch { }
}

function canUseNativeNotification() {
    return 'Notification' in window && Notification.permission === 'granted'
}

export async function showNotification(notification: NotificationDto) {
    // 1) إشعار نظامي
    if (canUseNativeNotification()) {
        playSound()

        new Notification(notification.title, {
            body: notification.message,
            icon: '/sila-logo.svg',
            tag: `notification-${notification.id}`,
            data: notification
        })


        return
    }

    // 2) لم يُمنح الإذن بعد
    if ('Notification' in window && Notification.permission === 'default') {
        const permission = await Notification.requestPermission()
        if (permission === 'granted') {
            return showNotification(notification)
        }
    }

    // 3) fallback (Toast)
    // showNotificationToast(notification)
}
