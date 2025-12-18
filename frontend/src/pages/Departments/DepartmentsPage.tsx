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
    return <div className="text-center py-8">جاري التحميل...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">إدارة الأقسام</h2>
          <p className="text-gray-600">إدارة وتنظيم الأقسام في الكليات</p>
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
          <div className="text-gray-400 mb-4">
            <Building2 className="w-16 h-16 mx-auto" />
          </div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">لا توجد أقسام</h3>
          <p className="text-gray-500 mb-6">ابدأ بإضافة قسم جديد</p>
          <button onClick={handleCreate} className="btn-primary">
            إضافة قسم جديد
          </button>
        </div>
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="table-container">
            <table className="table">
              <thead className="table-header bg-gradient-to-r from-gray-50 to-gray-100">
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
                    className="hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0"
                  >
                    <td className="table-cell">
                      <span className="font-semibold text-indigo-700 bg-gradient-to-r from-indigo-50 to-purple-50 px-3 py-1.5 rounded-full text-sm border border-indigo-200">
                        {department.code}
                      </span>
                    </td>
                    <td className="table-cell font-medium text-gray-900">{department.name}</td>
                    <td className="table-cell">
                      <span className="text-gray-700">{department.collegeName || 'غير محدد'}</span>
                    </td>
                    <td className="table-cell">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-emerald-100 to-teal-100 text-emerald-700 border border-emerald-200">
                        {department.studentCount} طالب
                      </span>
                    </td>
                    <td className="table-cell text-gray-600">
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
                          className="p-2.5 text-indigo-600 hover:bg-gradient-to-r hover:from-indigo-50 hover:to-purple-50 rounded-xl transition-all duration-200 hover:scale-110 hover:shadow-md border border-transparent hover:border-indigo-200"
                          title="تعديل"
                        >
                          <Edit className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(department)}
                          disabled={deleteMutation.isLoading}
                          className="p-2.5 text-rose-600 hover:bg-gradient-to-r hover:from-rose-50 hover:to-pink-50 rounded-xl transition-all duration-200 hover:scale-110 hover:shadow-md border border-transparent hover:border-rose-200 disabled:opacity-50"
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
