import { useState, useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { graduationProjectsService } from '../../services/graduationProjectsService'
import { roomsService } from '../../services/roomsService'
import { GraduationProjectDto } from '../../types/graduationProject'
import { RoomDto } from '../../types/room'
import { X, Clock, User, Users, MapPin, CheckCircle, AlertCircle } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'
import { getStaffIdFromToken } from '../../utils/jwtUtils'

interface ProposeDiscussionModalProps {
  project: GraduationProjectDto
  staff: Array<{ id: string; name: string; email?: string }>
  onClose: () => void
  onSuccess?: () => void // Callback to update project after proposal
}

export default function ProposeDiscussionModal({ project, staff, onClose, onSuccess }: ProposeDiscussionModalProps) {
  const [discussionDate, setDiscussionDate] = useState('')
  const [discussionTime, setDiscussionTime] = useState('')
  const [chairpersonId, setChairpersonId] = useState('')
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([])
  const [roomId, setRoomId] = useState<string>('')
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false)
  const [availabilityStatus, setAvailabilityStatus] = useState<'idle' | 'checking' | 'available' | 'unavailable'>('idle')
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  const staffId = getStaffIdFromToken()
  const messagesSystemCommand = 'messagesSystem.projects.graduationProjects.command.ProposeDiscussion.'
  const messagesSystemQuery = 'messagesSystem.projects.graduationProjects.query.ProposeDiscussion'
  // Fetch available rooms when date/time is selected
  const { data: availableRooms, isLoading: isLoadingRooms } = useQuery(
    ['availableRooms', discussionDate, discussionTime],
    () => {
      if (!discussionDate || !discussionTime) return Promise.resolve([])
      // Create DateTime string without timezone conversion (treat as local time)
      // Format: "YYYY-MM-DDTHH:mm:ss" (without Z or timezone offset)
      const dateTime = `${discussionDate}T${discussionTime}:00`
      return roomsService.getAvailableRooms(dateTime, undefined, true)
    },
    { enabled: !!discussionDate && !!discussionTime }
  )

  const proposeMutation = useMutation(
    (data: {
      projectId: string
      discussionDate: string
      chairpersonId: string
      memberIds: string[]
      roomId?: string
      proposedBy?: string
    }) => graduationProjectsService.proposeDiscussion(data.projectId, data),
    {
      onSuccess: async () => {
        // Invalidate all project-related queries
        queryClient.invalidateQueries('graduationProjects')
        queryClient.invalidateQueries(['project', project.id])
        
        // If project has teamId, invalidate and refetch projects for that team
        if (project.teamId) {
          await queryClient.invalidateQueries(['graduationProjects', project.teamId])
          await queryClient.refetchQueries(['graduationProjects', project.teamId])
        }
        
        // Also invalidate notifications to show new notification
        queryClient.invalidateQueries('notifications')
        
        // Call onSuccess callback if provided (to update selectedProject in parent)
        if (onSuccess) {
          onSuccess()
        }
        
        toast.success(t('projectLifecycle.step.proposeDiscussion.success') || 'تم اقتراح موعد المناقشة بنجاح')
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
        t('projectLifecycle.step.proposeDiscussion.errorDefault') ||
      'حدث خطأ أثناء اقتراح موعد المناقشة'
        var m = (error?.response?.data?.error?.code)
        
        // const errorMessage =  t('projectLifecycle.step.proposeDiscussion.errorDefaults') || error?.response?.data?.error?.message || 
        //                    error?.response?.data?.message || 
        //                    t('projectLifecycle.step.proposeDiscussion.errorDefault') || 
        //                    'حدث خطأ أثناء اقتراح موعد المناقشة'
        toast.error(errorMessage)
        console.log(errSystem)
        console.log(error?.response?.data?.error?.code)
      },
    }
  )

  const checkAvailabilityMutation = useMutation(
    (data: { scheduledDate: string; staffIds: string[] }) =>
      graduationProjectsService.checkCommitteeAvailability(data),
    {
      onSuccess: (isAvailable) => {
        setIsCheckingAvailability(false)
        setAvailabilityStatus(isAvailable ? 'available' : 'unavailable')
        if (!isAvailable) {
          toast.error(t('projectLifecycle.step.proposeDiscussion.committeeNotAvailable') || 'أعضاء اللجنة غير متاحين في هذا التاريخ')
        } else {
          toast.success(t('projectLifecycle.step.proposeDiscussion.committeeAvailable') || 'أعضاء اللجنة متاحين')
        }
      },
      onError: () => {
        setIsCheckingAvailability(false)
        setAvailabilityStatus('unavailable')
      },
    }
  )

  const handleMemberToggle = (memberId: string) => {
    setSelectedMemberIds(prev => {
      if (prev.includes(memberId)) {
        return prev.filter(id => id !== memberId)
      } else {
        if (prev.length >= 5) {
          toast.error(t('projectLifecycle.step.proposeDiscussion.cannotSelectMoreThanFive') || 'لا يمكن اختيار أكثر من 5 أعضاء')
          return prev
        }
        return [...prev, memberId]
      }
    })
  }

  const handleCheckAvailability = () => {
    if (!discussionDate || !discussionTime || !chairpersonId || selectedMemberIds.length < 2) {
      toast.error(t('projectLifecycle.step.proposeDiscussion.fillAllFields') || 'يرجى ملء جميع الحقول المطلوبة')
      return
    }

    const allStaffIds = [chairpersonId, ...selectedMemberIds]
    // Use local time without timezone conversion to avoid timezone issues
    const dateTimeString = `${discussionDate}T${discussionTime}:00`

    setIsCheckingAvailability(true)
    setAvailabilityStatus('checking')
    checkAvailabilityMutation.mutate({
      scheduledDate: dateTimeString,
      staffIds: allStaffIds,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!discussionDate || !discussionTime) {
      toast.error(t('projectLifecycle.step.proposeDiscussion.selectDateTime') || 'يرجى اختيار التاريخ والوقت')
      return
    }

    if (!chairpersonId) {
      toast.error(t('projectLifecycle.step.proposeDiscussion.selectChairperson') || 'يرجى اختيار رئيس اللجنة')
      return
    }

    if (selectedMemberIds.length < 2) {
      toast.error(t('projectLifecycle.step.proposeDiscussion.selectAtLeastTwo') || 'يرجى اختيار عضوين على الأقل')
      return
    }

    if (selectedMemberIds.length > 5) {
      toast.error(t('projectLifecycle.step.proposeDiscussion.selectNoMoreThanFive') || 'لا يمكن اختيار أكثر من 5 أعضاء')
      return
    }

    if (selectedMemberIds.includes(chairpersonId)) {
      toast.error(t('projectLifecycle.step.proposeDiscussion.chairpersonCannotBeMember') || 'رئيس اللجنة لا يمكن أن يكون عضواً')
      return
    }

    // Combine date and time into ISO string
    // Use local time without timezone conversion to avoid timezone issues
    const dateTimeString = `${discussionDate}T${discussionTime}:00`

    await proposeMutation.mutateAsync({
      projectId: project.id,
      discussionDate: dateTimeString,
      chairpersonId,
      memberIds: selectedMemberIds,
      roomId: roomId || undefined,
      proposedBy: staffId || undefined,
    })
  }

  const availableStaff = staff.filter(s => s.id !== project.supervisors[0]?.staffId)

  // Reset availability status when date/time/committee changes
  useEffect(() => {
    setAvailabilityStatus('idle')
  }, [discussionDate, discussionTime, chairpersonId, selectedMemberIds])

  return (
    <div className="fixed inset-0 bg-slate-100/10 backdrop-blur-sm flex items-center justify-center z-20 p-4 animate-in fade-in duration-300">
      <div className="card rounded-xl sm:rounded-2xl shadow-2xl w-full max-w-4xl transform transition-all border my-4 sm:my-8 max-h-[95vh] flex flex-col" style={{ borderColor: 'var(--color-border)' }}>
        <div className="px-4 sm:px-6 py-3 sm:py-4 rounded-t-xl sm:rounded-t-2xl relative overflow-hidden flex-shrink-0" 
        style={{ backgroundColor: 'var(--color-surface-2)'}}>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          <div className="flex justify-between items-center relative z-10"
            
          >
            <h3 className="text-lg sm:text-xl font-bold text-white drop-shadow-lg"
              style={{color: 'var(--color-muted)'}}
            >
              {t('projectLifecycle.step.proposeDiscussion.title') || 'اقتراح موعد المناقشة'}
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
          <div className="rounded-lg p-3 sm:p-4 border" style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }}>
            <p className="text-xs sm:text-sm font-semibold mb-2" style={{ color: 'var(--color-primary-dark)' }}>
              {t('projectLifecycle.step.proposeDiscussion.projectLabel') || 'المشروع'}
            </p>
            <p className="text-sm sm:text-base font-medium" style={{ color: 'var(--color-text)' }}>{project.title}</p>
            {project.description && (
              <p className="text-xs sm:text-sm mt-2 line-clamp-2" style={{ color: 'var(--color-muted)' }}>{project.description}</p>
            )}
          </div>

          {/* Date and Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div >
              <label className="block text-xs sm:text-sm font-semibold mb-1.5 sm:mb-2" style={{ color: 'var(--color-text)', backgroundColor: 'var(--color-primary-soft)' }}>
                <Clock className="w-3 h-3 sm:w-4 sm:h-4 inline ml-1" 
                
                />
                {t('projectLifecycle.step.proposeDiscussion.dateLabel') || 'التاريخ'} <span style={{ color: 'var(--color-danger)' }}>*</span>
              </label>
              <input
                type="date"
                value={discussionDate}
                onChange={(e) => setDiscussionDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="input-field text-sm sm:text-base"
                required
              />
            </div>
            <div>
              <label className="block text-xs sm:text-sm font-semibold mb-1.5 sm:mb-2" style={{ color: 'var(--color-text)' , backgroundColor: 'var(--color-primary-soft)'}}>
                <Clock className="w-3 h-3 sm:w-4 sm:h-4 inline ml-1" 
                
                />
                {t('projectLifecycle.step.proposeDiscussion.timeLabel') || 'الوقت'} <span style={{ color: 'var(--color-danger)' }}>*</span>
              </label>
              <input
                type="time"
                value={discussionTime}
                onChange={(e) => setDiscussionTime(e.target.value)}
                className="input-field text-sm sm:text-base"
                required
              />
            </div>
          </div>

          {/* Chairperson */}
          <div>
            <label className="block text-xs sm:text-sm font-semibold mb-1.5 sm:mb-2" style={{ color: 'var(--color-text)', backgroundColor: 'var(--color-primary-soft)' }}>
              <User className="w-3 h-3 sm:w-4 sm:h-4 inline ml-1" />
              {t('projectLifecycle.step.proposeDiscussion.chairpersonLabel') || 'رئيس اللجنة'} <span style={{ color: 'var(--color-danger)' }}>*</span>
            </label>
            <select
              value={chairpersonId}
              onChange={(e) => setChairpersonId(e.target.value)}
              className="input-field text-sm sm:text-base"
              required
            >
              <option value="">{t('projectLifecycle.step.proposeDiscussion.chooseChairperson') || 'اختر رئيس اللجنة'}</option>
              {availableStaff.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.name} {person.email && `(${person.email})`}
                </option>
              ))}
            </select>
          </div>

          {/* Committee Members */}
          <div>
            <label className="block text-xs sm:text-sm font-semibold mb-1.5 sm:mb-2" style={{ color: 'var(--color-text)', backgroundColor: 'var(--color-primary-soft)' }}>
              <Users className="w-3 h-3 sm:w-4 sm:h-4 inline ml-1" />
              {t('projectLifecycle.step.proposeDiscussion.committeeMembers') || 'أعضاء اللجنة'} ({selectedMemberIds.length}/5) <span style={{ color: 'var(--color-danger)' }}>*</span>
              <span className="text-xs mr-2 block sm:inline" style={{ color: 'var(--color-muted)' }}>
                ({t('projectLifecycle.step.proposeDiscussion.chooseAtLeastTwo') || 'اختر عضوين على الأقل'})
              </span>
            </label>
            <div className="border rounded-lg p-2 sm:p-4 max-h-48 sm:max-h-64 overflow-y-auto" style={{ borderColor: 'var(--color-border)' }}>
              {availableStaff.length === 0 ? (
                <p className="text-xs sm:text-sm" style={{ color: 'var(--color-muted)' }}>
                  {t('projectLifecycle.step.proposeDiscussion.noAvailableMembers') || 'لا يوجد أعضاء متاحين'}
                </p>
              ) : (
                <div className="space-y-1.5 sm:space-y-2">
                  {availableStaff
                    .filter(person => person.id !== chairpersonId)
                    .map((person) => (
                      <label
                        key={person.id}
                        className="flex items-center p-2 sm:p-3 rounded-lg border cursor-pointer transition-all"
                        style={{
                          backgroundColor: selectedMemberIds.includes(person.id) ? 'var(--color-primary-soft)' : 'var(--color-surface)',
                          borderColor: selectedMemberIds.includes(person.id) ? 'var(--color-primary)' : 'var(--color-border)'
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={selectedMemberIds.includes(person.id)}
                          onChange={() => handleMemberToggle(person.id)}
                          className="w-3 h-3 sm:w-4 sm:h-4 border-gray-300 rounded focus:ring-2 ml-2 sm:ml-3 flex-shrink-0"
                          style={{ accentColor: 'var(--color-primary)' }}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs sm:text-sm font-medium truncate" style={{ color: 'var(--color-text)' }}>{person.name}</p>
                          {person.email && (
                            <p className="text-xs truncate" style={{ color: 'var(--color-muted)' }}>{person.email}</p>
                          )}
                        </div>
                      </label>
                    ))}
                </div>
              )}
            </div>
          </div>

          {/* Availability Check */}
          {discussionDate && discussionTime && chairpersonId && selectedMemberIds.length >= 2 && (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-2">
              <button
                type="button"
                onClick={handleCheckAvailability}
                disabled={isCheckingAvailability}
                className="btn-secondary px-3 sm:px-4 py-2 text-xs sm:text-sm whitespace-nowrap"
              >
                {isCheckingAvailability ? 'جارٍ التحقق...' : 'التحقق من توفر اللجنة'}
              </button>
              {availabilityStatus === 'available' && (
                <div className="flex items-center gap-1.5 sm:gap-2 text-green-600">
                  <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
                  <span className="text-xs sm:text-sm font-medium">اللجنة متاحة</span>
                </div>
              )}
              {availabilityStatus === 'unavailable' && (
                <div className="flex items-center gap-1.5 sm:gap-2 text-red-600">
                  <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
                  <span className="text-xs sm:text-sm font-medium">اللجنة غير متاحة</span>
                </div>
              )}
            </div>
          )}

          {/* Room Selection */}
          {discussionDate && discussionTime && (
            <div>
              <label className="block text-xs sm:text-sm font-semibold mb-1.5 sm:mb-2" style={{ color: 'var(--color-text)', backgroundColor: 'var(--color-primary-soft)'  }}>
                <MapPin className="w-3 h-3 sm:w-4 sm:h-4 inline ml-1" />
                {t('projectLifecycle.step.proposeDiscussion.roomLabel') || 'القاعة'} <span className="text-xs">(اختياري)</span>
              </label>
              {isLoadingRooms ? (
                <p className="text-xs sm:text-sm" style={{ color: 'var(--color-muted)' }}>جارٍ تحميل القاعات...</p>
              ) : (
                <select
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value)}
                  className="input-field text-sm sm:text-base"
                >
                  <option value="">{t('projectLifecycle.step.proposeDiscussion.chooseRoom') || 'اختر قاعة (اختياري)'}</option>
                  {availableRooms?.map((room: RoomDto) => (
                    <option key={room.id} value={room.id}>
                      {room.name} {room.location && `(${room.location})`} - {room.capacity} {t('projectLifecycle.step.proposeDiscussion.capacity') || 'مقعد'}
                    </option>
                  ))}
                </select>
              )}
              {availableRooms && availableRooms.length === 0 && discussionDate && discussionTime && (
                <p className="text-xs sm:text-sm mt-1.5 sm:mt-2" style={{ color: 'var(--color-muted)' }}>
                  {t('projectLifecycle.step.proposeDiscussion.noAvailableRooms') || 'لا توجد قاعات متاحة في هذا التاريخ والوقت'}
                </p>
              )}
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-2 pt-3 sm:pt-4 border-t flex-shrink-0" style={{ borderColor: 'var(--color-border)' }}>
            <button 
              type="button" 
              onClick={onClose} 
              className="btn-secondary px-4 sm:px-6 py-2 text-sm sm:text-base w-full sm:w-auto"
              style={{ backgroundColor: 'var(--color-warning)',color:'white',borderColor:'var(--color-border)' }}
            >
              {t('common.cancel') || 'إلغاء'}
            </button>
            <button
              type="submit"
              className="px-4 sm:px-6 py-2 sm:py-2.5 text-sm sm:text-base text-white rounded-lg font-medium shadow-lg hover:shadow-xl transition-shadow disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto"
              style={{ backgroundColor: 'var(--color-primary-dark)',color:'white' }}
              disabled={proposeMutation.isLoading}
            >
              {proposeMutation.isLoading 
                ? (t('projectLifecycle.step.proposeDiscussion.processing') || 'جاري المعالجة...') 
                : (t('projectLifecycle.step.proposeDiscussion.proposeButton') || 'اقتراح المناقشة')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

