import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { graduationProjectsService } from '../../services/graduationProjectsService'
import { GraduationProjectDto, PROJECT_STATUSES } from '../../types/graduationProject'
import ProjectModal from './ProjectModal'
import DeleteConfirmModal from '../../components/Common/DeleteConfirmModal'
import { Plus, Edit, Trash2, GraduationCap, ArrowUpDown } from 'lucide-react'

export default function ProjectsPage() {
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
  const [newStatus, setNewStatus] = useState('')
  const queryClient = useQueryClient()

  const { data: projects, isLoading } = useQuery('graduationProjects', graduationProjectsService.getAll, {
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

  const getStatusBadgeClass = (status: string) => {
    const colorMap: Record<string, string> = {
      Draft: 'bg-gray-100 text-gray-700 border-gray-200',
      Submitted: 'bg-blue-100 text-blue-700 border-blue-200',
      UnderReview: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      Approved: 'bg-emerald-100 text-emerald-700 border-emerald-200',
      Rejected: 'bg-rose-100 text-rose-700 border-rose-200',
      Defended: 'bg-purple-100 text-purple-700 border-purple-200',
      Completed: 'bg-indigo-100 text-indigo-700 border-indigo-200',
    }
    return colorMap[status] || colorMap.Draft
  }

  if (isLoading) {
    return <div className="text-center py-8">جاري التحميل...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">إدارة مشاريع التخرج</h2>
          <p className="text-gray-600">إدارة وتنظيم مشاريع التخرج للطلاب</p>
        </div>
        <button 
          onClick={handleCreate} 
          className="btn-primary flex items-center space-x-2 space-x-reverse shadow-lg hover:shadow-xl transition-shadow"
        >
          <Plus className="w-5 h-5" />
          <span>إضافة مشروع جديد</span>
        </button>
      </div>

      {projects && projects.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-gray-400 mb-4">
            <GraduationCap className="w-16 h-16 mx-auto" />
          </div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">لا يوجد مشاريع</h3>
          <p className="text-gray-500 mb-6">ابدأ بإضافة مشروع جديد</p>
          <button onClick={handleCreate} className="btn-primary">
            إضافة مشروع جديد
          </button>
        </div>
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="table-container">
            <table className="table">
              <thead className="table-header bg-gradient-to-r from-gray-50 to-gray-100">
                <tr>
                  <th className="table-header-cell">العنوان</th>
                  <th className="table-header-cell">الطالب</th>
                  <th className="table-header-cell">الحالة</th>
                  <th className="table-header-cell">تاريخ الإنشاء</th>
                  <th className="table-header-cell">المشرفين</th>
                  <th className="table-header-cell text-center">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="table-body">
                {projects?.map((project) => {
                  const statusInfo = getStatusInfo(project.status)
                  return (
                    <tr 
                      key={project.id} 
                      className="hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0"
                    >
                      <td className="table-cell">
                        <div>
                          <div className="font-medium text-gray-900">{project.title}</div>
                          {project.description && (
                            <div className="text-sm text-gray-500 mt-1 line-clamp-1">
                              {project.description}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="table-cell">
                        <span className="text-gray-700">{project.studentName || 'غير محدد'}</span>
                      </td>
                      <td className="table-cell">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${getStatusBadgeClass(project.status)}`}>
                          {statusInfo.label}
                        </span>
                      </td>
                      <td className="table-cell text-gray-600">
                        {new Date(project.createdDate).toLocaleDateString('ar-SA', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </td>
                      <td className="table-cell">
                        <span className="text-gray-700">{project.supervisors.length} مشرف</span>
                      </td>
                      <td className="table-cell">
                        <div className="flex items-center justify-center space-x-2 space-x-reverse">
                          <button
                            onClick={() => handleStatusChangeClick(project)}
                            className="p-2.5 text-purple-600 hover:bg-gradient-to-r hover:from-purple-50 hover:to-indigo-50 rounded-xl transition-all duration-200 hover:scale-110 hover:shadow-md border border-transparent hover:border-purple-200"
                            title="تغيير الحالة"
                          >
                            <ArrowUpDown className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleEdit(project)}
                            className="p-2.5 text-indigo-600 hover:bg-gradient-to-r hover:from-indigo-50 hover:to-purple-50 rounded-xl transition-all duration-200 hover:scale-110 hover:shadow-md border border-transparent hover:border-indigo-200"
                            title="تعديل"
                          >
                            <Edit className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleDeleteClick(project)}
                            disabled={deleteMutation.isLoading}
                            className="p-2.5 text-rose-600 hover:bg-gradient-to-r hover:from-rose-50 hover:to-pink-50 rounded-xl transition-all duration-200 hover:scale-110 hover:shadow-md border border-transparent hover:border-rose-200 disabled:opacity-50"
                            title="حذف"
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
        title="تأكيد الحذف"
        message="هل أنت متأكد من حذف هذا المشروع؟"
        itemName={deleteModal.project ? `المشروع: ${deleteModal.project.title}` : undefined}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        isLoading={deleteMutation.isLoading}
      />

      {/* Status Change Modal */}
      {statusChangeModal.isOpen && statusChangeModal.project && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md transform transition-all border border-gray-100">
            <div className="bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 px-6 py-4 rounded-t-2xl">
              <h3 className="text-xl font-bold text-white">تغيير حالة المشروع</h3>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  الحالة الحالية
                </label>
                <div className="text-gray-600">
                  {getStatusInfo(statusChangeModal.project.status).label}
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  الحالة الجديدة
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="input-field focus:ring-purple-500 focus:border-purple-500"
                  required
                >
                  {PROJECT_STATUSES.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end space-x-2 space-x-reverse pt-4 border-t border-gray-200">
                <button 
                  type="button" 
                  onClick={handleStatusChangeCancel} 
                  className="btn-secondary px-6"
                >
                  إلغاء
                </button>
                <button
                  type="button"
                  onClick={handleStatusChangeConfirm}
                  className="btn-primary px-6 shadow-lg hover:shadow-xl transition-shadow"
                  disabled={statusChangeMutation.isLoading || newStatus === statusChangeModal.project.status}
                >
                  {statusChangeMutation.isLoading ? 'جاري التحديث...' : 'تحديث'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
