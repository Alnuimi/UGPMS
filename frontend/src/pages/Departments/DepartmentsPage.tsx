import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { departmentsService } from '../../services/departmentsService'
import { DepartmentDto } from '../../types/department'
import DepartmentModal from './DepartmentModal'
import DeleteConfirmModal from '../../components/Common/DeleteConfirmModal'
import { Plus, Edit, Trash2, Building2 } from 'lucide-react'

export default function DepartmentsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedDepartment, setSelectedDepartment] = useState<DepartmentDto | null>(null)
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; department: DepartmentDto | null }>({
    isOpen: false,
    department: null,
  })
  const queryClient = useQueryClient()

  const { data: departments, isLoading } = useQuery('departments', departmentsService.getAll, {
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'حدث خطأ أثناء تحميل الأقسام')
    },
  })

  const deleteMutation = useMutation(departmentsService.delete, {
    onSuccess: () => {
      queryClient.invalidateQueries('departments')
      toast.success('تم حذف القسم بنجاح')
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'حدث خطأ أثناء حذف القسم')
    },
  })

  const handleCreate = () => {
    setSelectedDepartment(null)
    setIsModalOpen(true)
  }

  const handleEdit = (department: DepartmentDto) => {
    setSelectedDepartment(department)
    setIsModalOpen(true)
  }

  const handleDeleteClick = (department: DepartmentDto) => {
    setDeleteModal({ isOpen: true, department })
  }

  const handleDeleteConfirm = async () => {
    if (deleteModal.department) {
      try {
        await deleteMutation.mutateAsync(deleteModal.department.id)
        setDeleteModal({ isOpen: false, department: null })
      } catch (error) {
        // Error handled by onError callback
      }
    }
  }

  const handleDeleteCancel = () => {
    setDeleteModal({ isOpen: false, department: null })
  }

  if (isLoading) {
    return (
      <div className="text-center py-8" style={{ color: 'var(--color-muted)' }}>
        جاري التحميل...
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>إدارة الأقسام</h2>
          <p style={{ color: 'var(--color-muted)' }}>إدارة وتنظيم الأقسام في الكليات</p>
        </div>
        <button 
          onClick={handleCreate} 
          className="btn-primary flex items-center space-x-2 space-x-reverse shadow-lg hover:shadow-xl transition-shadow"
        >
          <Plus className="w-5 h-5" />
          <span>إضافة قسم جديد</span>
        </button>
      </div>

      {departments && departments.length === 0 ? (
        <div className="card text-center py-12">
          <div className="mb-4" style={{ color: 'var(--color-muted)' }}>
            <Building2 className="w-16 h-16 mx-auto" />
          </div>
          <h3 className="text-xl font-semibold mb-2" style={{ color: 'var(--color-text)' }}>لا توجد أقسام</h3>
          <p className="mb-6" style={{ color: 'var(--color-muted)' }}>ابدأ بإضافة قسم جديد</p>
          <button onClick={handleCreate} className="btn-primary">
            إضافة قسم جديد
          </button>
        </div>
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="table-container">
            <table className="table">
              <thead className="table-header" style={{ backgroundColor: 'var(--color-surface-2)' }}>
                <tr>
                  <th className="table-header-cell">الكود</th>
                  <th className="table-header-cell">الاسم</th>
                  <th className="table-header-cell">الكلية</th>
                  <th className="table-header-cell">عدد الطلاب</th>
                  <th className="table-header-cell">تاريخ الإنشاء</th>
                  <th className="table-header-cell text-center">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="table-body">
                {departments?.map((department) => (
                  <tr 
                    key={department.id} 
                    className="transition-colors border-b last:border-0"
                    style={{ borderColor: 'var(--color-border)' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent'
                    }}
                  >
                    <td className="table-cell">
                      <span 
                        className="font-semibold px-3 py-1.5 rounded-full text-sm border"
                        style={{
                          color: 'var(--color-primary-dark)',
                          backgroundColor: 'var(--color-primary-soft)',
                          borderColor: 'var(--color-primary)'
                        }}
                      >
                        {department.code}
                      </span>
                    </td>
                    <td className="table-cell font-medium" style={{ color: 'var(--color-text)' }}>{department.name}</td>
                    <td className="table-cell">
                      <span style={{ color: 'var(--color-text)' }}>{department.collegeName || 'غير محدد'}</span>
                    </td>
                    <td className="table-cell">
                      <span 
                        className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border"
                        style={{
                          backgroundColor: 'var(--color-success)',
                          color: 'white',
                          borderColor: 'var(--color-success)',
                          opacity: 0.1
                        }}
                      >
                        {department.studentCount} طالب
                      </span>
                    </td>
                    <td className="table-cell" style={{ color: 'var(--color-muted)' }}>
                      {new Date(department.createdAt).toLocaleDateString('ar-SA', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center justify-center space-x-2 space-x-reverse">
                        <button
                          onClick={() => handleEdit(department)}
                          className="p-2.5 rounded-xl transition-all duration-200 hover:scale-110 hover:shadow-md border border-transparent"
                          style={{ color: 'var(--color-primary)' }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = 'var(--color-primary-soft)'
                            e.currentTarget.style.borderColor = 'var(--color-primary)'
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'transparent'
                            e.currentTarget.style.borderColor = 'transparent'
                          }}
                          title="تعديل"
                        >
                          <Edit className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(department)}
                          disabled={deleteMutation.isLoading}
                          className="p-2.5 rounded-xl transition-all duration-200 hover:scale-110 hover:shadow-md border border-transparent disabled:opacity-50"
                          style={{ color: 'var(--color-danger)' }}
                          onMouseEnter={(e) => {
                            if (!deleteMutation.isLoading) {
                              e.currentTarget.style.backgroundColor = 'var(--color-danger)'
                              e.currentTarget.style.opacity = '0.1'
                            }
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'transparent'
                            e.currentTarget.style.opacity = '1'
                          }}
                          title="حذف"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {isModalOpen && (
        <DepartmentModal
          department={selectedDepartment}
          onClose={() => {
            setIsModalOpen(false)
            setSelectedDepartment(null)
          }}
        />
      )}

      <DeleteConfirmModal
        isOpen={deleteModal.isOpen}
        title="تأكيد الحذف"
        message="هل أنت متأكد من حذف هذا القسم؟"
        itemName={deleteModal.department ? `القسم: ${deleteModal.department.name}` : undefined}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        isLoading={deleteMutation.isLoading}
      />
    </div>
  )
}
