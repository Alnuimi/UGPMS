import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { graduationProjectsService } from '../../services/graduationProjectsService'
import { GraduationProjectDto, PROJECT_STATUSES } from '../../types/graduationProject'
import ProjectModal from './ProjectModal'
import DeleteConfirmModal from '../../components/Common/DeleteConfirmModal'
import { useTranslation } from '../../i18n/useTranslation'
import { Plus, Edit, Trash2, GraduationCap, ArrowUpDown } from 'lucide-react'
import { getStaffIdFromToken } from '../../utils/jwtUtils'
import { universityStaffService } from '../../services/universityStaffService'

export default function ProjectsPage() {
    const { t } = useTranslation()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedProject, setSelectedProject] = useState<GraduationProjectDto | null>(null)
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; project: GraduationProjectDto | null }>({
    isOpen: false,
    project: null,
  })
  const [statusChangeModal, setStatusChangeModal] = useState<{ isOpen: boolean; project: GraduationProjectDto | null }>({
    isOpen: false,
    project: null,
  })
   const staffId = getStaffIdFromToken()
  const [newStatus, setNewStatus] = useState('')
  const queryClient = useQueryClient()
const { data: staffDept, isLoading: staffDeptLoading } = useQuery(
        'staffDept', () =>
        universityStaffService.getById(staffId!)
    )

  
  const { data: projects, isLoading } = useQuery(
     ['myProjects', staffDept],
        () => graduationProjectsService
   
            .getProjectsByDepartment(staffDept!.departmentId)
    , {
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'حدث خطأ أثناء تحميل المشاريع')
    },
  })

  const deleteMutation = useMutation(graduationProjectsService.delete, {
    onSuccess: () => {
      queryClient.invalidateQueries('graduationProjects')
      toast.success('تم حذف المشروع بنجاح')
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'حدث خطأ أثناء حذف المشروع')
    },
  })

  const statusChangeMutation = useMutation(
    ({ id, status }: { id: string; status: string }) => graduationProjectsService.changeStatus(id, status),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('graduationProjects')
        toast.success('تم تحديث حالة المشروع بنجاح')
        setStatusChangeModal({ isOpen: false, project: null })
        setNewStatus('')
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.message || 'حدث خطأ أثناء تحديث حالة المشروع')
      },
    }
  )

  const handleCreate = () => {
    setSelectedProject(null)
    setIsModalOpen(true)
  }

  const handleEdit = (project: GraduationProjectDto) => {
    setSelectedProject(project)
    setIsModalOpen(true)
  }

  const handleDeleteClick = (project: GraduationProjectDto) => {
    setDeleteModal({ isOpen: true, project })
  }

  const handleDeleteConfirm = async () => {
    if (deleteModal.project) {
      try {
        await deleteMutation.mutateAsync(deleteModal.project.id)
        setDeleteModal({ isOpen: false, project: null })
      } catch (error) {
        // Error handled by onError callback
      }
    }
  }

  const handleDeleteCancel = () => {
    setDeleteModal({ isOpen: false, project: null })
  }

  const handleStatusChangeClick = (project: GraduationProjectDto) => {
    setNewStatus(project.status)
    setStatusChangeModal({ isOpen: true, project })
  }

  const handleStatusChangeConfirm = async () => {
    if (statusChangeModal.project && newStatus) {
      try {
        await statusChangeMutation.mutateAsync({ id: statusChangeModal.project.id, status: newStatus })
      } catch (error) {
        // Error handled by onError callback
      }
    }
  }

  const handleStatusChangeCancel = () => {
    setStatusChangeModal({ isOpen: false, project: null })
    setNewStatus('')
  }

  const getStatusInfo = (status: string) => {
    return PROJECT_STATUSES.find(s => s.value === status) || { label: status, color: 'gray' }
  }

  const getStatusBadgeStyle = (status: string): React.CSSProperties => {
    const colorMap: Record<string, React.CSSProperties> = {
      Draft: { backgroundColor: 'var(--color-surface-2)', color: 'var(--color-muted)', border: '1px solid var(--color-border)' },
      Submitted: { backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-primary-dark)', border: '1px solid var(--color-primary)' },
      UnderReview: { backgroundColor: 'var(--color-warning)', color: 'white', border: 'none' },
      Approved: { backgroundColor: 'var(--color-success)', color: 'white', border: 'none' },
      Rejected: { backgroundColor: 'var(--color-danger)', color: 'white', border: 'none' },
      Defended: { backgroundColor: 'var(--color-accent)', color: 'white', border: 'none' },
      Completed: { backgroundColor: 'var(--color-primary)', color: 'white', border: 'none' },
    }
    return colorMap[status] || colorMap.Draft
  }

  if (isLoading) {
    return <div className="text-center py-8" style={{ color: 'var(--color-muted)' }}>{t('admin.projectsPage.loading')}</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>{t('admin.projectsPage.title')}</h2>
          <p style={{ color: 'var(--color-muted)' }}>{t('admin.projectsPage.subtitle')}</p>
        </div>
        <button 
          onClick={handleCreate} 
          className="btn-primary flex items-center space-x-2 space-x-reverse shadow-lg hover:shadow-xl transition-shadow"
        >
          <Plus className="w-5 h-5" />
          <span>{t('admin.projectsPage.addProject')}</span>
        </button>
      </div>

      {projects && projects.length === 0 ? (
        <div className="card text-center py-12">
          <div className="mb-4" style={{ color: 'var(--color-border)' }}>
            <GraduationCap className="w-16 h-16 mx-auto" />
          </div>
          <h3 className="text-xl font-semibold mb-2" style={{ color: 'var(--color-text)' }}>{t('admin.projectsPage.empty.title')}</h3>
          <p className="mb-6" style={{ color: 'var(--color-muted)' }}>{t('admin.projectsPage.empty.description')}</p>
          <button onClick={handleCreate} className="btn-primary">
            {t('admin.projectsPage.empty.addButton')}
          </button>
        </div>
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="table-container">
            <table className="table">
              <thead className="table-header" style={{ background: 'var(--color-surface-2)' }}>
                <tr>
                  <th className="table-header-cell">{t('admin.projectsPage.table.title')}</th>
                  <th className="table-header-cell">{t('admin.projectsPage.table.student')}</th>
                  <th className="table-header-cell">{t('admin.projectsPage.table.status')}</th>
                  <th className="table-header-cell">{t('admin.projectsPage.table.createdDate')}</th>
                  <th className="table-header-cell">{t('admin.projectsPage.table.supervisors')}</th>
                  <th className="table-header-cell text-center">{t('admin.projectsPage.table.actions')}</th>
                </tr>
              </thead>
              <tbody className="table-body">
                {projects?.map((project) => {
                  const statusInfo = getStatusInfo(project.status)
                  return (
                    <tr 
                      key={project.id} 
                      className="transition-colors border-b last:border-0"
                      style={{ borderBottomColor: 'var(--color-border)' }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent'
                      }}
                    >
                      <td className="table-cell">
                        <div>
                          <div className="font-medium" style={{ color: 'var(--color-text)' }}>{project.title}</div>
                          {project.description && (
                            <div className="text-sm mt-1 line-clamp-1" style={{ color: 'var(--color-muted)' }}>
                              {project.description}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="table-cell">
                        <span style={{ color: 'var(--color-text)' }}>{project.studentName || t('admin.projectsPage.notSpecified')}</span>
                      </td>
                      <td className="table-cell">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold" style={getStatusBadgeStyle(project.status)}>
                          {statusInfo.label}
                        </span>
                      </td>
                      <td className="table-cell" style={{ color: 'var(--color-muted)' }}>
                        {new Date(project.createdDate).toLocaleDateString('ar-SA', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </td>
                      <td className="table-cell">
                        <span style={{ color: 'var(--color-text)' }}>{t('admin.projectsPage.supervisorsCount', { count: project.supervisors.length })}</span>
                      </td>
                      <td className="table-cell">
                        <div className="flex items-center justify-center space-x-2 space-x-reverse">
                          <button
                            onClick={() => handleStatusChangeClick(project)}
                            className="p-2.5 rounded-xl transition-all duration-200 hover:scale-110 hover:shadow-md border border-transparent"
                            style={{ color: 'var(--color-accent)', backgroundColor: 'transparent' }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = 'var(--color-primary-soft)'
                              e.currentTarget.style.borderColor = 'var(--color-primary)'
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = 'transparent'
                              e.currentTarget.style.borderColor = 'transparent'
                            }}
                            title={t('admin.projectsPage.tooltips.changeStatus')}
                          >
                            <ArrowUpDown className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleEdit(project)}
                            className="p-2.5 rounded-xl transition-all duration-200 hover:scale-110 hover:shadow-md border border-transparent"
                            style={{ color: 'var(--color-primary)', backgroundColor: 'transparent' }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = 'var(--color-primary-soft)'
                              e.currentTarget.style.borderColor = 'var(--color-primary)'
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = 'transparent'
                              e.currentTarget.style.borderColor = 'transparent'
                            }}
                            title={t('admin.projectsPage.tooltips.edit')}
                          >
                            <Edit className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleDeleteClick(project)}
                            disabled={deleteMutation.isLoading}
                            className="p-2.5 rounded-xl transition-all duration-200 hover:scale-110 hover:shadow-md border border-transparent disabled:opacity-50"
                            style={{ color: 'var(--color-danger)', backgroundColor: 'transparent' }}
                            onMouseEnter={(e) => {
                              if (!deleteMutation.isLoading) {
                                e.currentTarget.style.backgroundColor = 'rgba(244, 63, 94, 0.1)'
                                e.currentTarget.style.borderColor = 'var(--color-danger)'
                              }
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = 'transparent'
                              e.currentTarget.style.borderColor = 'transparent'
                            }}
                            title={t('admin.projectsPage.tooltips.delete')}
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {isModalOpen && (
        <ProjectModal
          project={selectedProject}
          onClose={() => {
            setIsModalOpen(false)
            setSelectedProject(null)
          }}
        />
      )}

      <DeleteConfirmModal
        isOpen={deleteModal.isOpen}
        title={t('admin.projectsPage.deleteConfirm.title')}
        message={t('admin.projectsPage.deleteConfirm.message')}
        itemName={deleteModal.project ? `${t('admin.projectsPage.deleteConfirm.itemPrefix')} ${deleteModal.project.title}` : undefined}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        isLoading={deleteMutation.isLoading}
      />

      {/* Status Change Modal */}
      {statusChangeModal.isOpen && statusChangeModal.project && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="rounded-2xl shadow-2xl w-full max-w-md transform transition-all border" style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }}>
            <div className="px-6 py-4 rounded-t-2xl" style={{ backgroundColor: 'var(--color-primary)' }}>
              <h3 className="text-xl font-bold text-white">{t('admin.projectsPage.statusChange.title')}</h3>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
                  {t('admin.projectsPage.statusChange.current')}
                </label>
                <div style={{ color: 'var(--color-muted)' }}>
                  {getStatusInfo(statusChangeModal.project.status).label}
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
                  {t('admin.projectsPage.statusChange.new')}
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="input-field"
                  required
                >
                  {PROJECT_STATUSES.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end space-x-2 space-x-reverse pt-4 border-t" style={{ borderTopColor: 'var(--color-border)' }}>
                <button 
                  type="button" 
                  onClick={handleStatusChangeCancel} 
                  className="btn-secondary px-6"
                >
                  {t('cancel')}
                </button>
                <button
                  type="button"
                  onClick={handleStatusChangeConfirm}
                  className="btn-primary px-6 shadow-lg hover:shadow-xl transition-shadow"
                  disabled={statusChangeMutation.isLoading || newStatus === statusChangeModal.project.status}
                >
                  {statusChangeMutation.isLoading ? t('admin.projectsPage.statusChange.updating') : t('admin.projectsPage.statusChange.update')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
