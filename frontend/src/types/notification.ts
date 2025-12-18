export interface NotificationDto {
  id: string
  userId: string
  userType: string
  title: string
  message: string
  type: string
  isRead: boolean
  relatedEntityId?: string
  relatedEntityType?: string
  createdDate: string
}

export const NOTIFICATION_TYPES = {
  TeamJoinRequest: 'طلب انضمام للفريق',
  TeamJoinRequestApproved: 'تم قبول طلب الانضمام',
  TeamJoinRequestRejected: 'تم رفض طلب الانضمام',
  TeamInvitation: 'دعوة للانضمام للفريق',
  TeamInvitationAccepted: 'تم قبول الدعوة',
  TeamInvitationRejected: 'تم رفض الدعوة',
  StatusChange: 'تغيير الحالة',
  Evaluation: 'تقييم',
  General: 'عام',
}

