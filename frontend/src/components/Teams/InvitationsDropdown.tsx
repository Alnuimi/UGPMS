import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Mail, CheckCircle, XCircle, Users, Crown, Calendar, ChevronDown, Loader2 } from 'lucide-react'
import { TeamInvitationDto } from '../../types/team'

interface InvitationsDropdownProps {
  invitations: TeamInvitationDto[]
  onAccept: (invitationId: string) => void
  onReject: (invitationId: string) => void
  isLoading?: boolean
}

export default function InvitationsDropdown({
  invitations,
  onAccept,
  onReject,
  isLoading = false
}: InvitationsDropdownProps) {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  const pendingInvitations = invitations || []
  const hasInvitations = pendingInvitations.length > 0

  if (!hasInvitations && !isLoading) {
    return null
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="btn-primary relative flex items-center gap-2 px-4 py-2 rounded-lg transition-colors"
        disabled={isLoading}
      >
        <Mail className="w-5 h-5" />
        <span className="hidden sm:inline">دعوات الانضمام</span>
        {hasInvitations && (
          <span className="bg-red-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center border-2 border-white">
            {pendingInvitations.length > 9 ? '9+' : pendingInvitations.length}
          </span>
        )}
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-96 card rounded-xl shadow-2xl border z-50 max-h-[600px] overflow-hidden flex flex-col" style={{ borderColor: 'var(--color-border)' }}>
          {/* Header */}
          <div className="px-4 py-3 flex items-center justify-between" style={{ backgroundColor: 'var(--color-primary)' }}>
            <h3 className="text-white font-bold text-lg flex items-center gap-2">
              <Mail className="w-5 h-5" />
              دعوات الانضمام
            </h3>
            {hasInvitations && (
              <span className="text-xs font-bold rounded-full px-2 py-1" style={{ backgroundColor: 'white', color: 'var(--color-primary)' }}>
                {pendingInvitations.length}
              </span>
            )}
          </div>

          {/* Invitations List */}
          <div className="overflow-y-auto flex-1">
            {isLoading ? (
              <div className="p-8 text-center">
                <Loader2 className="w-8 h-8 animate-spin mx-auto mb-3" style={{ color: 'var(--color-primary)' }} />
                <p className="text-sm" style={{ color: 'var(--color-muted)' }}>جاري التحميل...</p>
              </div>
            ) : !hasInvitations ? (
              <div className="p-8 text-center" style={{ color: 'var(--color-muted)' }}>
                <Mail className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--color-border)' }} />
                <p className="text-sm">لا توجد دعوات انضمام</p>
              </div>
            ) : (
              <div className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
                {pendingInvitations.map((invitation) => (
                  <div
                    key={invitation.id}
                    className="p-4 transition-colors"
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent'
                    }}
                  >
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: 'var(--color-primary-soft)' }}>
                        <Users className="w-5 h-5" style={{ color: 'var(--color-primary)' }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold mb-1" style={{ color: 'var(--color-text)' }}>
                          دعوة للانضمام إلى فريق
                        </h4>
                        {invitation.leaderName && (
                          <p className="text-sm flex items-center gap-1" style={{ color: 'var(--color-muted)' }}>
                            <Crown className="w-3 h-3" style={{ color: 'var(--color-warning)' }} />
                            القائد: {invitation.leaderName}
                          </p>
                        )}
                        {!invitation.leaderId && (
                          <p className="text-sm" style={{ color: 'var(--color-muted)' }}>فريق بدون قائد</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-xs mb-3" style={{ color: 'var(--color-muted)' }}>
                      <div className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        <span>{invitation.currentMemberCount} / {invitation.maxMembers}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>
                          {new Date(invitation.requestedDate).toLocaleDateString('ar-SA', {
                            month: 'short',
                            day: 'numeric'
                          })}
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          onAccept(invitation.id)
                          setIsOpen(false)
                        }}
                        disabled={isLoading}
                        className="flex-1 btn-primary text-xs py-2 flex items-center justify-center gap-1"
                      >
                        <CheckCircle className="w-3 h-3" />
                        قبول
                      </button>
                      <button
                        onClick={() => {
                          onReject(invitation.id)
                          setIsOpen(false)
                        }}
                        disabled={isLoading}
                        className="flex-1 btn-secondary text-xs py-2 flex items-center justify-center gap-1 text-red-600 hover:bg-red-50"
                      >
                        <XCircle className="w-3 h-3" />
                        رفض
                      </button>
                      <button
                        onClick={() => {
                          navigate(`/teams/${invitation.teamId}`)
                          setIsOpen(false)
                        }}
                        className="btn-secondary text-xs py-2 px-3"
                        title="عرض التفاصيل"
                      >
                        عرض
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

