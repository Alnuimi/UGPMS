import { useState, useEffect } from 'react'
import { useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { graduationProjectsService } from '../../services/graduationProjectsService'
import { projectProposalsService } from '../../services/projectProposalsService'
import { ProjectProposalDto } from '../../types/projectProposal'
import { TeamDto } from '../../types/team'
import { X } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'

interface ProjectModalProps {
  proposal: ProjectProposalDto | null
  team: TeamDto | null
  onClose: () => void
}

export default function ProjectModal({ proposal, team, onClose }: ProjectModalProps) {
    const messagesSystem = {
    command: {
      createGraduationProject: 'messagesSystem.projects.graduationProjects.command.CreateGraduationProject.'
    },
    query: {
      createGraduationProject: 'messagesSystem.projects.graduationProjects.query.CreateGraduationProject'
    }
  }

  const { t } = useTranslation()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [teamId, setTeamId] = useState('')
  const queryClient = useQueryClient()

  useEffect(() => {
    if (proposal) {
      setTitle(proposal.title)
      setDescription(proposal.description)
    }
    if (team) {
      setTeamId(team.id)
    }
  }, [proposal, team])

  const createMutation = useMutation(graduationProjectsService.create, {
    onSuccess: async (projectId) => {
      // If we have a proposal, assign it to the team
      if (proposal && teamId) {
        try {
          await projectProposalsService.assignToTeam(proposal.id, {
            proposalId: proposal.id,
            teamId: teamId
          })
        } catch (error) {
          console.error('Failed to assign proposal to team:', error)
        }
      }
      
      queryClient.invalidateQueries('graduationProjects')
      queryClient.invalidateQueries('proposals')
      toast.success('تم إنشاء المشروع بنجاح')
      onClose()
    },
    onError: (error: any) => {
      const errSystem = `${messagesSystem.command.createGraduationProject}${error?.response?.data?.error?.code}`
                const translated = t(errSystem)
                const errorMessage =
                translated !== errSystem
                ? translated
                : error?.response?.data?.error?.message ||
                    error?.response?.data?.message || 
                    'حدث خطأ أثناء إنشاء المشروع'
      // const errorMessage = error?.response?.data?.message || error?.response?.data?.title || 'حدث خطأ أثناء إنشاء المشروع'
      toast.error(errorMessage)
    },
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!teamId) {
      toast.error('يرجى اختيار الفريق')
      return
    }

    if (title.length < 5) {
      toast.error('عنوان المشروع يجب أن يكون 5 أحرف على الأقل')
      return
    }

    if (!teamId) {
      toast.error('يرجى اختيار الفريق')
      return
    }

    await createMutation.mutateAsync({
      title,
      description,
      teamId: teamId,
      projectProposalId: proposal?.id
    })
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="card rounded-2xl shadow-2xl w-full max-w-2xl transform transition-all border" style={{ borderColor: 'var(--color-border)' }}>
        <div className="px-6 py-4 rounded-t-2xl relative overflow-hidden" style={{ backgroundColor: 'var(--color-primary)' }}>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          <div className="flex justify-between items-center relative z-10">
            <h3 className="text-xl font-bold text-white drop-shadow-lg">إنشاء مشروع من الاقتراح</h3>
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
          {proposal && (
            <div className="rounded-lg p-4 border" style={{ backgroundColor: 'rgba(45, 212, 191, 0.1)', borderColor: 'var(--color-accent-2)' }}>
              <p className="text-sm font-semibold mb-2" style={{ color: 'var(--color-accent-2)' }}>الاقتراح المحدد:</p>
              <p style={{ color: 'var(--color-text)' }}>{proposal.title}</p>
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              الفريق
            </label>
            <select
              value={teamId}
              onChange={(e) => setTeamId(e.target.value)}
              className="input-field"
              required
            >
              <option value="">اختر الفريق</option>
              {team && (
                <option value={team.id}>
                  فريق {team.leaderName} ({team.currentMemberCount}/{team.maxMembers} عضو)
                </option>
              )}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              عنوان المشروع
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input-field"
              placeholder="أدخل عنوان المشروع"
              required
              minLength={5}
              maxLength={200}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              وصف المشروع
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input-field min-h-[120px] resize-none"
              placeholder="أدخل وصف المشروع"
              required
            />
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
              className="btn-primary px-6 shadow-lg hover:shadow-xl transition-shadow"
              disabled={createMutation.isLoading}
            >
              {createMutation.isLoading ? 'جاري الإنشاء...' : 'إنشاء المشروع'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
