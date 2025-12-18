import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { collegesService } from '../../services/collegesService'
import { CollegeDto, CreateCollegeRequest } from '../../types/college'
import CollegeModal from './CollegeModal'
import DeleteConfirmModal from '../../components/Common/DeleteConfirmModal'
import { Plus, Edit, Trash2 } from 'lucide-react'

export default function CollegesPage() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedCollege, setSelectedCollege] = useState<CollegeDto | null>(null)
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; college: CollegeDto | null }>({
    isOpen: false,
    college: null,
  })
  const queryClient = useQueryClient()

  const { data: colleges, isLoading } = useQuery('colleges', collegesService.getAll, {
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'حدث خطأ أثناء تحميل الكليات')
    },
  })

  const deleteMutation = useMutation(collegesService.delete, {
    onSuccess: () => {
      queryClient.invalidateQueries('colleges')
      toast.success('تم حذف الكلية بنجاح')
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'حدث خطأ أثناء حذف الكلية')
    },
  })

  const handleCreate = () => {
    setSelectedCollege(null)
    setIsModalOpen(true)
  }

  const handleEdit = (college: CollegeDto) => {
    setSelectedCollege(college)
    setIsModalOpen(true)
  }

  const handleDeleteClick = (college: CollegeDto) => {
    setDeleteModal({ isOpen: true, college })
  }

  const handleDeleteConfirm = async () => {
    if (deleteModal.college) {
      try {
        await deleteMutation.mutateAsync(deleteModal.college.id)
        setDeleteModal({ isOpen: false, college: null })
      } catch (error) {
        // Error handled by onError callback
      }
    }
  }

  const handleDeleteCancel = () => {
    setDeleteModal({ isOpen: false, college: null })
  }

  if (isLoading) {
    return <div className="text-center py-8">جاري التحميل...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">إدارة الكليات</h2>
          <p className="text-gray-600">إدارة وتنظيم الكليات في النظام</p>
        </div>
        <button 
          onClick={handleCreate} 
          className="btn-primary flex items-center space-x-2 space-x-reverse shadow-lg hover:shadow-xl transition-shadow"
        >
          <Plus className="w-5 h-5" />
          <span>إضافة كلية جديدة</span>
        </button>
      </div>

      {colleges && colleges.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-gray-400 mb-4">
            <Plus className="w-16 h-16 mx-auto" />
          </div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">لا توجد كليات</h3>
          <p className="text-gray-500 mb-6">ابدأ بإضافة كلية جديدة</p>
          <button onClick={handleCreate} className="btn-primary">
            إضافة كلية جديدة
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
                  <th className="table-header-cell">عدد الأقسام</th>
                  <th className="table-header-cell">تاريخ الإنشاء</th>
                  <th className="table-header-cell text-center">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="table-body">
                {colleges?.map((college, index) => (
                  <tr 
                    key={college.id} 
                    className="hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0"
                  >
                    <td className="table-cell">
                      <span className="font-semibold text-indigo-700 bg-gradient-to-r from-indigo-50 to-purple-50 px-3 py-1.5 rounded-full text-sm border border-indigo-200">
                        {college.code}
                      </span>
                    </td>
                    <td className="table-cell font-medium text-gray-900">{college.name}</td>
                    <td className="table-cell">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-emerald-100 to-teal-100 text-emerald-700 border border-emerald-200">
                        {college.departmentCount} قسم
                      </span>
                    </td>
                    <td className="table-cell text-gray-600">
                      {new Date(college.createdAt).toLocaleDateString('ar-SA', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center justify-center space-x-2 space-x-reverse">
                        <button
                          onClick={() => handleEdit(college)}
                          className="p-2.5 text-indigo-600 hover:bg-gradient-to-r hover:from-indigo-50 hover:to-purple-50 rounded-xl transition-all duration-200 hover:scale-110 hover:shadow-md border border-transparent hover:border-indigo-200"
                          title="تعديل"
                        >
                          <Edit className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(college)}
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
        <CollegeModal
          college={selectedCollege}
          onClose={() => {
            setIsModalOpen(false)
            setSelectedCollege(null)
          }}
        />
      )}

      <DeleteConfirmModal
        isOpen={deleteModal.isOpen}
        title="تأكيد الحذف"
        message="هل أنت متأكد من حذف هذه الكلية؟"
        itemName={deleteModal.college ? `الكلية: ${deleteModal.college.name}` : undefined}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        isLoading={deleteMutation.isLoading}
      />
    </div>
  )
}

