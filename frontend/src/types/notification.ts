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
  TeamMemberLeft : 'مغادرة الفريق',
  TeamLeaderAssigned: 'تعيين قائد للفريق',
  TeamLeaderChanged: "تغيير قائد الفريق",
  TeamProjectAssigned: "تم تعيين المشروع للفريق",
  SupervisionRequest: "طلب الإشراف",
  SupervisionApproved:"تمت الموافقة على الإشراف",
  SupervisionRejected: "إشراف مرفوض",
  ProposalSubmitted: "تقديم الاقتراح",
  ProposalApproved: "الموافقة على الاقتراح",
  ProposalRejected: "تم رفض الاقتراح",
  SupervisorChanged: "تغيير المشرف",
  ProjectStarted: "بدء تنفيذ المشروع",
  DiscussionScheduled: "جدولة المناقشة",
  TeamMemberRemoved: "ازالة عضو",
  TeamIncreaseRequest: "طلب زيادة عدد الفريق",
  TeamIncreaseRequestApproved: "النوافقة على طلب زيادة عدد الفريق",
  TeamIncreaseRequestRejected: "رفض زيادة عدد الفريق"
}

export const NOTIFICATION_TYPES_en = {
  TeamJoinRequest: 'Request to join the team',

TeamJoinRequestApproved: 'Request accepted',

TeamJoinRequestRejected: 'Request rejected',

TeamInvitation: 'Invitation to join the team',

TeamInvitationAccepted: 'Invitation accepted',

TeamInvitationRejected: 'Invitation rejected',

StatusChange: 'Change status',

Evaluation: 'Evaluation',

General: 'General',

TeamMemberLeft: 'Leave the team',

TeamLeaderAssigned: 'Assign a team leader',

TeamLeaderChanged: 'Change team leader',

TeamProjectAssigned: 'Project assigned to the team',

SupervisionRequest: 'Request for supervision',

SupervisionApproved: 'Supervision approved',

SupervisionRejected: 'Supervision rejected',

ProposalSubmitted: 'Proposal submitted',

ProposalApproved: 'Proposal approved',

ProposalRejected: "Proposal rejected",

SupervisorChanged: "Supervisor changed",

ProjectStarted: "Project started",

DiscussionScheduled: "Discussion scheduled",

TeamMemberRemoved: "Team member removed",

TeamIncreaseRequest: "Team increase request",

TeamIncreaseRequestApproved: "Team increase request approved",

TeamIncreaseRequestRejected: "Team increase request rejected",
}

