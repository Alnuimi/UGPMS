import { useState } from 'react'
import { TeamDto, TeamMemberDto } from '../../types/team'
import { X, Crown, Check } from 'lucide-react'

interface AssignLeaderModalProps {
  team: TeamDto
  selectedMember?: TeamMemberDto | null
  onClose: () => void
  onAssign: (studentId: string) => void
}

export default function AssignLeaderModal({ team, selectedMember, onClose, onAssign }: AssignLeaderModalProps) {
  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    selectedMember?.studentId || ''
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedStudentId) {
      return
    }
    onAssign(selectedStudentId)
  }

  const availableMembers = team.members.filter(m => m.role !== 'Leader')

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="card rounded-2xl shadow-2xl w-full max-w-md transform transition-all border" style={{ borderColor: 'var(--color-border)' }}>
        <div className="px-6 py-4 rounded-t-2xl relative overflow-hidden" style={{ backgroundColor: 'var(--color-warning)' }}>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          <div className="flex justify-between items-center relative z-10">
            <div className="flex items-center gap-2">
              <Crown className="w-5 h-5 text-white" />
              <h3 className="text-xl font-bold text-white drop-shadow-lg">تعيين قائد الفريق</h3>
            </div>
            <button 
              onClick={onClose} 
              className="text-white hover:bg-white/20 rounded-xl p-2 transition-all duration-200 hover:scale-110 backdrop-blur-sm border border-white/30"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {availableMembers.length === 0 ? (
            <div className="text-center py-8" style={{ color: 'var(--color-muted)' }}>
              <p>لا يوجد أعضاء متاحين لتعيينهم كقائد</p>
              <p className="text-sm mt-2">يجب إضافة أعضاء للفريق أولاً</p>
            </div>
          ) : (
            <>
              <div>
                <label className="block text-sm font-semibold mb-3" style={{ color: 'var(--color-text)' }}>
                  اختر العضو لتعيينه كقائد
                </label>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {availableMembers.map((member) => (
                    <label
                      key={member.id}
                      className="flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all"
                      style={{
                        borderColor: selectedStudentId === member.studentId ? 'var(--color-primary)' : 'var(--color-border)',
                        backgroundColor: selectedStudentId === member.studentId ? 'var(--color-primary-soft)' : 'transparent'
                      }}
                      onMouseEnter={(e) => {
                        if (selectedStudentId !== member.studentId) {
                          e.currentTarget.style.borderColor = 'var(--color-border)'
                          e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (selectedStudentId !== member.studentId) {
                          e.currentTarget.style.borderColor = 'var(--color-border)'
                          e.currentTarget.style.backgroundColor = 'transparent'
                        }
                      }}
                    >
                      <input
                        type="radio"
                        name="leader"
                        value={member.studentId}
                        checked={selectedStudentId === member.studentId}
                        onChange={(e) => setSelectedStudentId(e.target.value)}
                        className="w-4 h-4"
                        style={{ accentColor: 'var(--color-primary)' }}
                      />
                      <div className="flex-1">
                        <p className="font-medium" style={{ color: 'var(--color-text)' }}>{member.studentName || 'غير محدد'}</p>
                        <p className="text-sm" style={{ color: 'var(--color-muted)' }}>{member.studentNumber}</p>
                      </div>
                      {selectedStudentId === member.studentId && (
                        <Check className="w-5 h-5" style={{ color: 'var(--color-primary)' }} />
                      )}
                    </label>
                  ))}
                </div>
              </div>

              {team.leaderId && (
                <div className="rounded-lg p-4 border" style={{ backgroundColor: 'var(--color-warning)', opacity: 0.1, borderColor: 'var(--color-warning)' }}>
                  <p className="text-sm" style={{ color: 'var(--color-warning)' }}>
                    <strong>ملاحظة:</strong> سيتم نقل القيادة من القائد الحالي ({team.leaderName}) إلى العضو المحدد.
                  </p>
                </div>
              )}

              <div className="rounded-lg p-4 border" style={{ backgroundColor: 'var(--color-primary-soft)', borderColor: 'var(--color-primary)' }}>
                <p className="text-sm" style={{ color: 'var(--color-primary-dark)' }}>
                  القائد لديه صلاحيات إدارة الفريق: دعوة أعضاء، قبول/رفض طلبات الانضمام، إزالة أعضاء.
                </p>
              </div>
            </>
          )}

          <div className="flex justify-end space-x-2 space-x-reverse pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
            <button 
              type="button" 
              onClick={onClose} 
              className="btn-secondary px-6"
            >
              إلغاء
            </button>
            {availableMembers.length > 0 && (
              <button
                type="submit"
                className="btn-primary px-6 shadow-lg hover:shadow-xl transition-shadow flex items-center gap-2"
                disabled={!selectedStudentId}
              >
                <Crown className="w-4 h-4" />
                تعيين قائد
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}

