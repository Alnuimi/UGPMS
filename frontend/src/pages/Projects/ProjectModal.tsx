import { useState, useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { graduationProjectsService } from '../../services/graduationProjectsService'
import { studentsService } from '../../services/studentsService'
import { GraduationProjectDto } from '../../types/graduationProject'
import { X } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'

interface ProjectModalProps {
  project: GraduationProjectDto | null
  onClose: () => void
}

export default function ProjectModal({ project, onClose }: ProjectModalProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [studentId, setStudentId] = useState('')
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  const { data: students } = useQuery('students', studentsService.getAll)

  useEffect(() => {
    if (project) {
      setTitle(project.title)
      setDescription(project.description)
      setStudentId(project.studentId)
    } else {
      setTitle('')
      setDescription('')
      setStudentId('')
    }
  }, [project])

  const createMutation = useMutation(graduationProjectsService.create, {
    onSuccess: () => {
      queryClient.invalidateQueries('graduationProjects')
      toast.success(t('admin.projectsPage.modal.createSuccess'))
      onClose()
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || t('admin.projectsPage.modal.createError'))
    },
  })

  const updateMutation = useMutation(
    (data: { id: string; title: string; description: string }) =>
      graduationProjectsService.update(data.id, { title: data.title, description: data.description }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('graduationProjects')
        toast.success(t('admin.projectsPage.modal.updateSuccess'))
        onClose()
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.message || t('admin.projectsPage.modal.updateError'))
      },
    }
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (project) {
      await updateMutation.mutateAsync({ id: project.id, title, description })
    } else {
      if (!studentId) {
        toast.error(t('admin.projectsPage.modal.errors.selectStudent'))
        return
      }
      if (title.length < 5) {
        toast.error(t('admin.projectsPage.modal.errors.titleLength'))
        return
      }
      await createMutation.mutateAsync({ title, description, studentId })
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="card rounded-2xl shadow-2xl w-full max-w-2xl transform transition-all border" style={{ borderColor: 'var(--color-border)' }}>
        <div className="px-6 py-4 rounded-t-2xl relative overflow-hidden" style={{ backgroundColor: 'var(--color-primary)' }}>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          <div className="flex justify-between items-center relative z-10">
            <h3 className="text-xl font-bold text-white drop-shadow-lg">
              {project ? t('admin.projectsPage.modal.editTitle') : t('admin.projectsPage.modal.createTitle')}
            </h3>
            <button 
              onClick={onClose} 
              className="text-white hover:bg-white/20 rounded-xl p-2 transition-all duration-200 hover:scale-110 backdrop-blur-sm border border-white/30"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {!project && (
            <div>
              <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
                {t('admin.projectsPage.modal.studentLabel')}
              </label>
              <select
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="input-field focus:ring-indigo-500 focus:border-indigo-500"
                required={!project}
                disabled={!!project}
              >
                <option value="">{t('admin.projectsPage.modal.chooseStudent')}</option>
                {students?.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.name} ({student.studentNumber}) - {student.departmentName}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              {t('admin.projectsPage.modal.titleLabel')}
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input-field focus:ring-indigo-500 focus:border-indigo-500"
              placeholder={t('admin.projectsPage.modal.titlePlaceholder')}
              required
              minLength={5}
              maxLength={200}
            />
            <p className="text-xs text-gray-500 mt-1">{t('admin.projectsPage.modal.titleHelp')}</p>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              {t('admin.projectsPage.modal.descriptionLabel')}
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input-field focus:ring-indigo-500 focus:border-indigo-500 min-h-[120px] resize-none"
              placeholder={t('admin.projectsPage.modal.descriptionPlaceholder')}
              required
            />
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
            <button 
              type="button" 
              onClick={onClose} 
              className="btn-secondary px-6"
               style={{ backgroundColor: 'var(--color-surface)', color: 'var(--color-text)', border: '1px solid var(--color-border)', minWidth: '110px' }}
            >
              {t('common.cancel')}
            </button>
            <button
              type="submit"
              className="btn-primary px-6 py-2 shadow-lg hover:shadow-xl transition-shadow"
              style={{ minWidth: '110px' }}
              disabled={createMutation.isLoading || updateMutation.isLoading}
            >
              {createMutation.isLoading || updateMutation.isLoading
                ? t('saving')
                : project
                ? t('admin.projectsPage.modal.update')
                : t('admin.projectsPage.modal.create')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

