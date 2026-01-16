import { useState, useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { graduationProjectsService } from '../../services/graduationProjectsService'
import { roomsService } from '../../services/roomsService'
import { GraduationProjectDto, DiscussionCommitteeDto } from '../../types/graduationProject'
import { RoomDto } from '../../types/room'
import { X, Clock, Calendar, MapPin, FileText, AlertTriangle } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'
import { getStaffIdFromToken, getStudentIdFromToken } from '../../utils/jwtUtils'

interface ChangeDiscussionModalProps {
    project: GraduationProjectDto
    discussion: DiscussionCommitteeDto
    onClose: () => void
    onSuccess?: () => void
}

export default function ChangeDiscussionModal({
    project,
    discussion,
    onClose,
    onSuccess
}: ChangeDiscussionModalProps) {
    const messagesSystemCommand = 'messagesSystem.projects.graduationProjects.command.ChangeDiscussion.'
    const messagesSystemQuery = 'messagesSystem.projects.graduationProjects.query.ChangeDiscussion'
    const { t } = useTranslation()
    const queryClient = useQueryClient()

    // Parse existing date and time from the discussion
    const existingDate = discussion.scheduledDate
        ? new Date(discussion.scheduledDate)
        : new Date()

    const formatDateForInput = (date: Date) => {
        return date.toISOString().split('T')[0]
    }

    const formatTimeForInput = (date: Date) => {
        return date.toTimeString().slice(0, 5)
    }

    // State for form fields - initialized with existing values
    const [newDate, setNewDate] = useState(formatDateForInput(existingDate))
    const [newTime, setNewTime] = useState(formatTimeForInput(existingDate))
    const [newRoomId, setNewRoomId] = useState<string>(discussion.roomId || '')
    const [reason, setReason] = useState('')
    const [hasChanges, setHasChanges] = useState(false)

    // Debug: Check discussion data
    console.log('ChangeDiscussionModal - discussion:', discussion)
    console.log('ChangeDiscussionModal - roomId:', discussion.roomId)
    console.log('ChangeDiscussionModal - roomName:', discussion.roomName)

    // Check if there are any actual changes
    useEffect(() => {
        const originalDate = formatDateForInput(existingDate)
        const originalTime = formatTimeForInput(existingDate)
        const originalRoomId = discussion.roomId || ''

        const dateChanged = newDate !== originalDate
        const timeChanged = newTime !== originalTime
        const roomChanged = newRoomId !== originalRoomId

        setHasChanges(dateChanged || timeChanged || roomChanged)
    }, [newDate, newTime, newRoomId, discussion, existingDate])

    // Fetch available rooms when date/time is selected
    const { data: availableRooms, isLoading: isLoadingRooms } = useQuery(
        ['availableRooms', newDate, newTime],
        () => {
            if (!newDate || !newTime) return Promise.resolve([])
            const dateTime = `${newDate}T${newTime}:00`
            return roomsService.getAvailableRooms(dateTime, undefined, true)
        },
        { enabled: !!newDate && !!newTime }
    )

    // Change discussion mutation
    const changeDiscussionMutation = useMutation(
        (data: { newDate?: string; newRoomId?: string; reason?: string }) => {
            const changedBy = getStaffIdFromToken() || getStudentIdFromToken() || ''
            return graduationProjectsService.changeDiscussion(project.id, discussion.id, {
                projectId: project.id,
                discussionId: discussion.id,
                changedBy,
                newDate: data.newDate,
                newRoomId: data.newRoomId,
                reason: data.reason
            })
        },
        {
            onSuccess: async () => {
                // Invalidate all project-related queries
                queryClient.invalidateQueries('graduationProjects')
                queryClient.invalidateQueries(['project', project.id])

                if (project.teamId) {
                    await queryClient.invalidateQueries(['graduationProjects', project.teamId])
                    await queryClient.refetchQueries(['graduationProjects', project.teamId])
                }

                queryClient.invalidateQueries('notifications')

                if (onSuccess) {
                    onSuccess()
                }

                toast.success(t('discussions.change.success') || 'تم تغيير موعد المناقشة بنجاح')
                onClose()
            },
            onError: (error: any) => {
                const errSystem = `${messagesSystemCommand}${error?.response?.data?.error?.code}`
                const translated = t(errSystem)
                const errorMessage =
                translated !== errSystem
                ? translated
                : error?.response?.data?.error?.message ||
                    error?.response?.data?.message ||  t('discussions.change.error') ||
                    'حدث خطأ أثناء تغيير موعد المناقشة'
                // const errorMessage = error?.response?.data?.error?.message ||
                //     error?.response?.data?.message ||
                //     t('discussions.change.error') ||
                //     'حدث خطأ أثناء تغيير موعد المناقشة'
                toast.error(errorMessage)
            }
        }
    )

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!hasChanges) {
            toast.error(t('discussions.change.noChanges') || 'لا توجد تغييرات')
            return
        }

        if (!reason.trim()) {
            toast.error(t('discussions.change.reasonRequired') || 'يرجى إدخال سبب التغيير')
            return
        }

        // Build the new date time string if date or time changed
        const originalDate = formatDateForInput(existingDate)
        const originalTime = formatTimeForInput(existingDate)
        const dateChanged = newDate !== originalDate || newTime !== originalTime

        const newDateTimeString = dateChanged ? `${newDate}T${newTime}:00` : undefined

        // Check if room changed
        const originalRoomId = discussion.roomId || ''
        const roomChanged = newRoomId !== originalRoomId
        const newRoomIdValue = roomChanged ? (newRoomId || undefined) : undefined

        await changeDiscussionMutation.mutateAsync({
            newDate: newDateTimeString,
            newRoomId: newRoomIdValue,
            reason: reason.trim()
        })
    }

    return (
        <div className="fixed inset-0 bg-slate-100/10 backdrop-blur-sm flex items-center justify-center z-20 p-4 animate-in fade-in duration-300">
            <div
                className="card rounded-xl sm:rounded-2xl shadow-2xl w-full max-w-2xl transform transition-all border my-4 sm:my-8 max-h-[95vh] flex flex-col"
                style={{ borderColor: 'var(--color-border)' }}
            >
                {/* Header */}
                <div
                    className="px-4 sm:px-6 py-3 sm:py-4 rounded-t-xl sm:rounded-t-2xl relative overflow-hidden flex-shrink-0"
                    style={{ backgroundColor: 'var(--color-surface-2)' }}
                >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
                    <div className="flex justify-between items-center relative z-10">
                        <h3
                            className="text-lg sm:text-xl font-bold drop-shadow-lg"
                            style={{ color: 'var(--color-muted)' }}
                        >
                            {t('discussions.change.title') || 'تعديل موعد المناقشة'}
                        </h3>
                        <button
                            onClick={onClose}
                            className="text-white rounded-lg sm:rounded-xl p-1.5 sm:p-2 transition-all duration-200 hover:scale-110 backdrop-blur-sm border"
                            style={{
                                backgroundColor: 'var(--color-warning)',
                                borderColor: 'rgba(255, 255, 255, 0.3)'
                            }}
                        >
                            <X className="w-4 h-4 sm:w-5 sm:h-5" />
                        </button>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 sm:space-y-6 overflow-y-auto flex-1">
                    {/* Project Info */}
                    <div
                        className="rounded-lg p-3 sm:p-4 border"
                        style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }}
                    >
                        <p className="text-xs sm:text-sm font-semibold mb-2" style={{ color: 'var(--color-primary-dark)' }}>
                            {t('discussions.change.projectLabel') || 'المشروع'}
                        </p>
                        <p className="text-sm sm:text-base font-medium" style={{ color: 'var(--color-text)' }}>
                            {project.title}
                        </p>
                    </div>

                    {/* Current Discussion Info */}
                    <div
                        className="rounded-lg p-3 sm:p-4 border"
                        style={{ backgroundColor: 'rgba(167, 139, 250, 0.1)', borderColor: 'var(--color-accent)' }}
                    >
                        <p className="text-xs sm:text-sm font-semibold mb-3" style={{ color: 'var(--color-accent)' }}>
                            {t('discussions.change.currentInfo') || 'المعلومات الحالية'}
                        </p>
                        <div className="space-y-2">
                            <div className="flex items-center gap-2">
                                <Calendar className="w-4 h-4" style={{ color: 'var(--color-muted)' }} />
                                <span className="text-sm" style={{ color: 'var(--color-text)' }}>
                                    {existingDate.toLocaleDateString('ar-SA', {
                                        weekday: 'long',
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric'
                                    })} - {existingDate.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                            {discussion.roomName && (
                                <div className="flex items-center gap-2">
                                    <MapPin className="w-4 h-4" style={{ color: 'var(--color-muted)' }} />
                                    <span className="text-sm" style={{ color: 'var(--color-text)' }}>
                                        {discussion.roomName}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* New Date and Time */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                        <div>
                            <label
                                className="block text-xs sm:text-sm font-semibold mb-1.5 sm:mb-2"
                                style={{ color: 'var(--color-text)', backgroundColor: 'var(--color-primary-soft)' }}
                            >
                                <Calendar className="w-3 h-3 sm:w-4 sm:h-4 inline ml-1" />
                                {t('discussions.change.newDateLabel') || 'التاريخ الجديد'}
                            </label>
                            <input
                                type="date"
                                value={newDate}
                                onChange={(e) => setNewDate(e.target.value)}
                                min={new Date().toISOString().split('T')[0]}
                                className="input-field text-sm sm:text-base"
                            />
                        </div>
                        <div>
                            <label
                                className="block text-xs sm:text-sm font-semibold mb-1.5 sm:mb-2"
                                style={{ color: 'var(--color-text)', backgroundColor: 'var(--color-primary-soft)' }}
                            >
                                <Clock className="w-3 h-3 sm:w-4 sm:h-4 inline ml-1" />
                                {t('discussions.change.newTimeLabel') || 'الوقت الجديد'}
                            </label>
                            <input
                                type="time"
                                value={newTime}
                                onChange={(e) => setNewTime(e.target.value)}
                                className="input-field text-sm sm:text-base"
                            />
                        </div>
                    </div>

                    {/* Room Selection */}
                    {newDate && newTime && (
                        <div>
                            <label
                                className="block text-xs sm:text-sm font-semibold mb-1.5 sm:mb-2"
                                style={{ color: 'var(--color-text)', backgroundColor: 'var(--color-primary-soft)' }}
                            >
                                <MapPin className="w-3 h-3 sm:w-4 sm:h-4 inline ml-1" />
                                {t('discussions.change.newRoomLabel') || 'القاعة الجديدة'}
                                <span className="text-xs mr-2">({t('common.optional') || 'اختياري'})</span>
                            </label>
                            {isLoadingRooms ? (
                                <p className="text-xs sm:text-sm" style={{ color: 'var(--color-muted)' }}>
                                    {t('common.loading') || 'جارٍ تحميل القاعات...'}
                                </p>
                            ) : (
                                <select
                                    value={newRoomId}
                                    onChange={(e) => setNewRoomId(e.target.value)}
                                    className="input-field text-sm sm:text-base"
                                >
                                    <option value="">
                                        {t('discussions.change.chooseRoom') || 'اختر قاعة (اختياري)'}
                                    </option>
                                    {/* Show current room first if it exists */}
                                    {discussion.roomId && (
                                        <option key={discussion.roomId} value={discussion.roomId}>
                                            {discussion.roomName || t('discussions.change.currentRoom') || 'القاعة الحالية'} ({t('discussions.change.currentRoom') || 'الحالية'})
                                        </option>
                                    )}
                                    {/* Show available rooms, excluding the current room to avoid duplicates */}
                                    {availableRooms?.filter((room: RoomDto) => room.id !== discussion.roomId).map((room: RoomDto) => (
                                        <option key={room.id} value={room.id}>
                                            {room.name} {room.location && `(${room.location})`} - {room.capacity} {t('common.seats') || 'مقعد'}
                                        </option>
                                    ))}
                                </select>
                            )}
                            {availableRooms && availableRooms.length === 0 && newDate && newTime && (
                                <p className="text-xs sm:text-sm mt-1.5 sm:mt-2" style={{ color: 'var(--color-muted)' }}>
                                    {t('discussions.change.noAvailableRooms') || 'لا توجد قاعات متاحة في هذا التاريخ والوقت'}
                                </p>
                            )}
                        </div>
                    )}

                    {/* Reason for Change */}
                    <div>
                        <label
                            className="block text-xs sm:text-sm font-semibold mb-1.5 sm:mb-2"
                            style={{ color: 'var(--color-text)', backgroundColor: 'var(--color-primary-soft)' }}
                        >
                            <FileText className="w-3 h-3 sm:w-4 sm:h-4 inline ml-1" />
                            {t('discussions.change.reasonLabel') || 'سبب التغيير'}
                            <span style={{ color: 'var(--color-danger)' }}>*</span>
                        </label>
                        <textarea
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            placeholder={t('discussions.change.reasonPlaceholder') || 'أدخل سبب تغيير موعد المناقشة...'}
                            className="input-field text-sm sm:text-base min-h-[100px] resize-none"
                            required
                        />
                    </div>

                    {/* Warning about changes */}
                    {hasChanges && (
                        <div
                            className="rounded-lg p-3 sm:p-4 border flex items-start gap-3"
                            style={{ backgroundColor: 'rgba(251, 191, 36, 0.1)', borderColor: 'var(--color-warning)' }}
                        >
                            <AlertTriangle className="w-5 h-5 flex-shrink-0" style={{ color: 'var(--color-warning)' }} />
                            <p className="text-xs sm:text-sm" style={{ color: 'var(--color-text)' }}>
                                {t('discussions.change.warningMessage') || 'سيتم إشعار جميع أعضاء اللجنة والفريق بهذا التغيير'}
                            </p>
                        </div>
                    )}

                    {/* Action Buttons */}
                    <div
                        className="flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-2 pt-3 sm:pt-4 border-t flex-shrink-0"
                        style={{ borderColor: 'var(--color-border)' }}
                    >
                        <button
                            type="button"
                            onClick={onClose}
                            className="btn-secondary px-4 sm:px-6 py-2 text-sm sm:text-base w-full sm:w-auto"
                            style={{ backgroundColor: 'var(--color-warning)', color: 'white', borderColor: 'var(--color-border)' }}
                        >
                            {t('common.cancel') || 'إلغاء'}
                        </button>
                        <button
                            type="submit"
                            className="px-4 sm:px-6 py-2 sm:py-2.5 text-sm sm:text-base text-white rounded-lg font-medium shadow-lg hover:shadow-xl transition-shadow disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto"
                            style={{ backgroundColor: 'var(--color-primary-dark)', color: 'white' }}
                            disabled={changeDiscussionMutation.isLoading || !hasChanges || !reason.trim()}
                        >
                            {changeDiscussionMutation.isLoading
                                ? (t('common.processing') || 'جاري المعالجة...')
                                : (t('discussions.change.confirmButton') || 'تأكيد التغيير')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}