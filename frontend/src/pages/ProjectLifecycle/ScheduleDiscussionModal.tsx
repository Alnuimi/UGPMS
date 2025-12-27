import { useState } from 'react'
import { useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { graduationProjectsService } from '../../services/graduationProjectsService'
import { GraduationProjectDto } from '../../types/graduationProject'
import { X, Clock, User, Users } from 'lucide-react'

interface ScheduleDiscussionModalProps {
  project: GraduationProjectDto
  staff: Array<{ id: string; name: string; email?: string }>
  onClose: () => void
}

export default function ScheduleDiscussionModal({ project, staff, onClose }: ScheduleDiscussionModalProps) {
  const [discussionDate, setDiscussionDate] = useState('')
  const [discussionTime, setDiscussionTime] = useState('')
  const [chairpersonId, setChairpersonId] = useState('')
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([])
  const queryClient = useQueryClient()

  const scheduleMutation = useMutation(
    (data: { projectId: string; discussionDate: string; chairpersonId: string; memberIds: string[] }) =>
      graduationProjectsService.scheduleDiscussion(data.projectId, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('graduationProjects')
        toast.success('تم تحديد موعد المناقشة بنجاح')
        onClose()
      },
      onError: (error: any) => {
        const errorMessage = error?.response?.data?.message || error?.response?.data?.title || 'حدث خطأ أثناء تحديد موعد المناقشة'
        toast.error(errorMessage)
      },
    }
  )

  const handleMemberToggle = (memberId: string) => {
    setSelectedMemberIds(prev => {
      if (prev.includes(memberId)) {
        return prev.filter(id => id !== memberId)
      } else {
        if (prev.length >= 5) {
          toast.error('لا يمكن اختيار أكثر من 5 أعضاء')
          return prev
        }
        return [...prev, memberId]
      }
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!discussionDate || !discussionTime) {
      toast.error('يرجى تحديد التاريخ والوقت')
      return
    }

    if (!chairpersonId) {
      toast.error('يرجى اختيار رئيس اللجنة')
      return
    }

    if (selectedMemberIds.length < 2) {
      toast.error('يرجى اختيار عضوين على الأقل')
      return
    }

    if (selectedMemberIds.length > 5) {
      toast.error('لا يمكن اختيار أكثر من 5 أعضاء')
      return
    }

    if (selectedMemberIds.includes(chairpersonId)) {
      toast.error('رئيس اللجنة لا يمكن أن يكون في قائمة الأعضاء')
      return
    }

    // Combine date and time into ISO string
    const dateTimeString = new Date(`${discussionDate}T${discussionTime}`).toISOString()

    await scheduleMutation.mutateAsync({
      projectId: project.id,
      discussionDate: dateTimeString,
      chairpersonId,
      memberIds: selectedMemberIds
    })
  }

  const availableStaff = staff.filter(s => s.id !== project.supervisors[0]?.staffId)

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="card rounded-2xl shadow-2xl w-full max-w-3xl transform transition-all border my-8" style={{ borderColor: 'var(--color-border)' }}>
        <div className="px-6 py-4 rounded-t-2xl relative overflow-hidden" style={{ backgroundColor: 'var(--color-accent)' }}>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          <div className="flex justify-between items-center relative z-10">
            <h3 className="text-xl font-bold text-white drop-shadow-lg">تحديد موعد المناقشة</h3>
            <button 
              onClick={onClose} 
              className="text-white rounded-xl p-2 transition-all duration-200 hover:scale-110 backdrop-blur-sm border"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                borderColor: 'rgba(255, 255, 255, 0.3)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.3)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.2)'
              }}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="rounded-lg p-4 border" style={{ backgroundColor: 'var(--color-primary-soft)', borderColor: 'var(--color-primary)' }}>
            <p className="text-sm font-semibold mb-2" style={{ color: 'var(--color-primary-dark)' }}>المشروع:</p>
            <p className="font-medium" style={{ color: 'var(--color-text)' }}>{project.title}</p>
            <p className="text-sm mt-2" style={{ color: 'var(--color-muted)' }}>{project.description}</p>
          </div>

          {/* Date and Time */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
                <Clock className="w-4 h-4 inline ml-1" />
                تاريخ المناقشة
              </label>
              <input
                type="date"
                value={discussionDate}
                onChange={(e) => setDiscussionDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
                <Clock className="w-4 h-4 inline ml-1" />
                وقت المناقشة
              </label>
              <input
                type="time"
                value={discussionTime}
                onChange={(e) => setDiscussionTime(e.target.value)}
                className="input-field"
                required
              />
            </div>
          </div>

          {/* Chairperson */}
          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              <User className="w-4 h-4 inline ml-1" />
              رئيس اللجنة <span style={{ color: 'var(--color-danger)' }}>*</span>
            </label>
            <select
              value={chairpersonId}
              onChange={(e) => setChairpersonId(e.target.value)}
              className="input-field"
              required
            >
              <option value="">اختر رئيس اللجنة</option>
              {availableStaff.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.name} {person.email && `(${person.email})`}
                </option>
              ))}
            </select>
          </div>

          {/* Committee Members */}
          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              <Users className="w-4 h-4 inline ml-1" />
              أعضاء اللجنة ({selectedMemberIds.length}/5) <span style={{ color: 'var(--color-danger)' }}>*</span>
              <span className="text-xs mr-2" style={{ color: 'var(--color-muted)' }}>(اختر عضوين على الأقل)</span>
            </label>
            <div className="border rounded-lg p-4 max-h-64 overflow-y-auto" style={{ borderColor: 'var(--color-border)' }}>
              {availableStaff.length === 0 ? (
                <p className="text-sm" style={{ color: 'var(--color-muted)' }}>لا يوجد أعضاء متاحين</p>
              ) : (
                <div className="space-y-2">
                  {availableStaff
                    .filter(person => person.id !== chairpersonId)
                    .map((person) => (
                      <label
                        key={person.id}
                        className="flex items-center p-3 rounded-lg border cursor-pointer transition-all"
                        style={{
                          backgroundColor: selectedMemberIds.includes(person.id) ? 'var(--color-primary-soft)' : 'var(--color-surface)',
                          borderColor: selectedMemberIds.includes(person.id) ? 'var(--color-primary)' : 'var(--color-border)'
                        }}
                        onMouseEnter={(e) => {
                          if (!selectedMemberIds.includes(person.id)) {
                            e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!selectedMemberIds.includes(person.id)) {
                            e.currentTarget.style.backgroundColor = 'var(--color-surface)'
                          }
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={selectedMemberIds.includes(person.id)}
                          onChange={() => handleMemberToggle(person.id)}
                          className="w-4 h-4 border-gray-300 rounded focus:ring-2 ml-3"
                          style={{ accentColor: 'var(--color-primary)', focusRingColor: 'var(--color-primary)' }}
                        />
                        <div className="flex-1">
                          <p className="font-medium" style={{ color: 'var(--color-text)' }}>{person.name}</p>
                          {person.email && (
                            <p className="text-sm" style={{ color: 'var(--color-muted)' }}>{person.email}</p>
                          )}
                        </div>
                      </label>
                    ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end space-x-2 space-x-reverse pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
            <button 
              type="button" 
              onClick={onClose} 
              className="btn-secondary px-6"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 text-white rounded-lg font-medium shadow-lg hover:shadow-xl transition-shadow disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ backgroundColor: 'var(--color-accent)' }}
              onMouseEnter={(e) => {
                if (!scheduleMutation.isLoading) {
                  e.currentTarget.style.backgroundColor = 'var(--color-accent)'
                  e.currentTarget.style.opacity = '0.9'
                }
              }}
              onMouseLeave={(e) => {
                if (!scheduleMutation.isLoading) {
                  e.currentTarget.style.backgroundColor = 'var(--color-accent)'
                  e.currentTarget.style.opacity = '1'
                }
              }}
              disabled={scheduleMutation.isLoading}
            >
              {scheduleMutation.isLoading ? 'جاري المعالجة...' : 'تحديد الموعد'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

