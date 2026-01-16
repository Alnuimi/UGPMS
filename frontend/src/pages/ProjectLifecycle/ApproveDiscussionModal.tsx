import { useState } from 'react'
import { useMutation, useQueryClient, useQuery } from 'react-query'
import toast from 'react-hot-toast'
import { graduationProjectsService } from '../../services/graduationProjectsService'
import { PendingDiscussionDto } from '../../types/graduationProject'
import { X, CheckCircle, Calendar, Users, MapPin } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'
import { getStaffIdFromToken } from '../../utils/jwtUtils'

interface ApproveDiscussionModalProps {
  discussion: PendingDiscussionDto
  onClose: () => void
  onSuccess?: () => void // Callback to update project after approval
}

export default function ApproveDiscussionModal({ discussion, onClose, onSuccess }: ApproveDiscussionModalProps) {

  const messagesSystemCommand = 'messagesSystem.projects.graduationProjects.command.ApproveDiscussion.'
  const messagesSystemQuery = 'messagesSystem.projects.graduationProjects.query.ApproveDiscussion'

  const queryClient = useQueryClient()
  const { t } = useTranslation()
  const staffId = getStaffIdFromToken()

  // Fetch project to get teamId for proper query invalidation
  const { data: project } = useQuery(
    ['project', discussion.projectId],
    () => graduationProjectsService.getById(discussion.projectId),
    { enabled: !!discussion.projectId }
  )

  const approveMutation = useMutation(
    () => graduationProjectsService.approveDiscussion(
      discussion.projectId,
      discussion.discussionId,
      { projectId: discussion.projectId, discussionId: discussion.discussionId, approvedBy: staffId! }
    ),
    {
      onSuccess: async () => {
        // Invalidate all project-related queries
        queryClient.invalidateQueries('pendingDiscussions')
        queryClient.invalidateQueries(['project', discussion.projectId])
        queryClient.invalidateQueries('graduationProjects')
        
        // Invalidate queries for the specific team (if project has teamId)
        // This ensures that students see the updated project status in ProjectLifecyclePage
        if (project?.teamId) {
          await queryClient.invalidateQueries(['graduationProjects', project.teamId])
          // Refetch projects for the team to update the UI
          await queryClient.refetchQueries(['graduationProjects', project.teamId])
        } else {
          // If no teamId, invalidate all graduation projects queries
          await queryClient.invalidateQueries(['graduationProjects'])
        }
        
        // Also invalidate notifications to show new notification
        queryClient.invalidateQueries('notifications')
        
        // Call onSuccess callback if provided (to update selectedProject in parent)
        if (onSuccess) {
          onSuccess()
        }
        
        toast.success(t('discussions.approve.success') || 'تم اعتماد موعد المناقشة بنجاح')
        onClose()
      },
      onError: (error: any) => {
        const errSystem = `${messagesSystemCommand}${error?.response?.data?.error?.code}`
        const translated = t(errSystem)
        const errorMessage =
        translated !== errSystem
          ? translated
          : error?.response?.data?.error?.message ||
            error?.response?.data?.message ||
             t('discussions.approve.error') || 
                           'حدث خطأ أثناء اعتماد موعد المناقشة'
        // const errorMessage = error?.response?.data?.error?.message || 
        //                    error?.response?.data?.message || 
        //                    t('discussions.approve.error') || 
        //                    'حدث خطأ أثناء اعتماد موعد المناقشة'
        toast.error(errorMessage)
      },
    }
  )

  const handleApprove = async () => {
    if (!staffId) {
      toast.error(t('discussions.approve.noStaffId') || 'معرف الموظف غير موجود')
      return
    }
    await approveMutation.mutateAsync()
  }

  const scheduledDate = new Date(discussion.scheduledDate)

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="card rounded-2xl shadow-2xl w-full max-w-2xl transform transition-all border" style={{ borderColor: 'var(--color-border)' }}>
        <div className="px-6 py-4 rounded-t-2xl relative overflow-hidden" style={{ backgroundColor: 'var(--color-primary)' }}>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          <div className="flex justify-between items-center relative z-10">
            <h3 className="text-xl font-bold text-white drop-shadow-lg">
              {t('discussions.approve.title') || 'اعتماد موعد المناقشة'}
            </h3>
            <button 
              onClick={onClose} 
              className="text-white rounded-xl p-2 transition-all duration-200 hover:scale-110 backdrop-blur-sm border"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                borderColor: 'rgba(255, 255, 255, 0.3)'
              }}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Project Info */}
          <div className="rounded-lg p-4 border" style={{ backgroundColor: 'var(--color-primary-soft)', borderColor: 'var(--color-primary)' }}>
            <p className="text-sm font-semibold mb-2" style={{ color: 'var(--color-primary-dark)' }}>
              {t('discussions.approve.projectLabel') || 'المشروع'}
            </p>
            <p className="font-medium text-lg" style={{ color: 'var(--color-text)' }}>{discussion.projectTitle}</p>
          </div>

          {/* Discussion Details */}
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 rounded-lg border" style={{ borderColor: 'var(--color-border)' }}>
              <Calendar className="w-5 h-5" style={{ color: 'var(--color-primary)' }} />
              <div>
                <p className="text-sm font-semibold" style={{ color: 'var(--color-muted)' }}>
                  {t('discussions.approve.scheduledDate') || 'تاريخ ووقت المناقشة'}
                </p>
                <p className="font-medium" style={{ color: 'var(--color-text)' }}>
                  {scheduledDate.toLocaleDateString('ar-SA', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })} - {scheduledDate.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-lg border" style={{ borderColor: 'var(--color-border)' }}>
              <Users className="w-5 h-5" style={{ color: 'var(--color-primary)' }} />
              <div className="flex-1">
                <p className="text-sm font-semibold mb-1" style={{ color: 'var(--color-muted)' }}>
                  {t('discussions.approve.chairperson') || 'رئيس اللجنة'}
                </p>
                <p className="font-medium" style={{ color: 'var(--color-text)' }}>
                  {discussion.chairpersonName || discussion.chairpersonId}
                </p>
                {discussion.memberIds.length > 0 && (
                  <p className="text-sm mt-2" style={{ color: 'var(--color-muted)' }}>
                    {t('discussions.approve.members') || 'الأعضاء'}: {discussion.memberIds.length} {t('discussions.approve.member') || 'عضو'}
                  </p>
                )}
              </div>
            </div>

            {discussion.roomName && (
              <div className="flex items-center gap-3 p-3 rounded-lg border" style={{ borderColor: 'var(--color-border)' }}>
                <MapPin className="w-5 h-5" style={{ color: 'var(--color-primary)' }} />
                <div>
                  <p className="text-sm font-semibold" style={{ color: 'var(--color-muted)' }}>
                    {t('discussions.approve.room') || 'القاعة'}
                  </p>
                  <p className="font-medium" style={{ color: 'var(--color-text)' }}>{discussion.roomName}</p>
                </div>
              </div>
            )}
          </div>

          {/* Warning */}
          <div className="rounded-lg p-4 border" style={{ backgroundColor: 'var(--color-warning-soft)', borderColor: 'var(--color-warning)' }}>
            <p className="text-sm" style={{ color: 'var(--color-warning-dark)' }}>
              {t('discussions.approve.warning') || 'سيتم اعتماد موعد المناقشة وإرسال إشعارات لجميع الأطراف المعنية.'}
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
            <button 
              type="button" 
              onClick={onClose} 
              className="btn-secondary px-6"
            >
              {t('common.cancel') || 'إلغاء'}
            </button>
            <button
              type="button"
              onClick={handleApprove}
              className="px-6 py-2.5 text-white rounded-lg font-medium shadow-lg hover:shadow-xl transition-shadow disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              style={{ backgroundColor: 'var(--color-success)' }}
              disabled={approveMutation.isLoading}
            >
              <CheckCircle className="w-5 h-5" />
              {approveMutation.isLoading 
                ? (t('discussions.approve.processing') || 'جاري المعالجة...') 
                : (t('discussions.approve.approveButton') || 'اعتماد المناقشة')}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

