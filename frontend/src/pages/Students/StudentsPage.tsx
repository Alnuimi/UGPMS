import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { studentsService } from '../../services/studentsService'
import { StudentDto } from '../../types/student'
import StudentModal from './StudentModal'
import DeleteConfirmModal from '../../components/Common/DeleteConfirmModal'
import { Plus, Edit, Trash2, User } from 'lucide-react'

export default function StudentsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedStudent, setSelectedStudent] = useState<StudentDto | null>(null)
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; student: StudentDto | null }>({
    isOpen: false,
    student: null,
  })
  const queryClient = useQueryClient()

  const { data: students, isLoading } = useQuery('students', studentsService.getAll, {
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'حدث خطأ أثناء تحميل الطلاب')
    },
  })

  const deleteMutation = useMutation(studentsService.delete, {
    onSuccess: () => {
      queryClient.invalidateQueries('students')
      toast.success('تم حذف الطالب بنجاح')
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'حدث خطأ أثناء حذف الطالب')
    },
  })

  const handleCreate = () => {
    setSelectedStudent(null)
    setIsModalOpen(true)
  }

  const handleEdit = (student: StudentDto) => {
    setSelectedStudent(student)
    setIsModalOpen(true)
  }

  const handleDeleteClick = (student: StudentDto) => {
    setDeleteModal({ isOpen: true, student })
  }

  const handleDeleteConfirm = async () => {
    if (deleteModal.student) {
      try {
        await deleteMutation.mutateAsync(deleteModal.student.id)
        setDeleteModal({ isOpen: false, student: null })
      } catch (error) {
        // Error handled by onError callback
      }
    }
  }

  const handleDeleteCancel = () => {
    setDeleteModal({ isOpen: false, student: null })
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
          <h2 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>إدارة الطلاب</h2>
          <p style={{ color: 'var(--color-muted)' }}>إدارة وتنظيم الطلاب المسجلين في الأقسام</p>
        </div>
        <button 
          onClick={handleCreate} 
          className="btn-primary flex items-center space-x-2 space-x-reverse shadow-lg hover:shadow-xl transition-shadow"
        >
          <Plus className="w-5 h-5" />
          <span>إضافة طالب جديد</span>
        </button>
      </div>

      {students && students.length === 0 ? (
        <div className="card text-center py-12">
          <div className="mb-4" style={{ color: 'var(--color-muted)' }}>
            <User className="w-16 h-16 mx-auto" />
          </div>
          <h3 className="text-xl font-semibold mb-2" style={{ color: 'var(--color-text)' }}>لا يوجد طلاب</h3>
          <p className="mb-6" style={{ color: 'var(--color-muted)' }}>ابدأ بإضافة طالب جديد</p>
          <button onClick={handleCreate} className="btn-primary">
            إضافة طالب جديد
          </button>
        </div>
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="table-container">
            <table className="table">
              <thead className="table-header" style={{ backgroundColor: 'var(--color-surface-2)' }}>
                <tr>
                  <th className="table-header-cell">رقم الطالب</th>
                  <th className="table-header-cell">الاسم</th>
                  <th className="table-header-cell">البريد الإلكتروني</th>
                  <th className="table-header-cell">القسم</th>
                  <th className="table-header-cell">تاريخ التسجيل</th>
                  <th className="table-header-cell text-center">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="table-body">
                {students?.map((student) => (
                  <tr 
                    key={student.id} 
                    className="hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0"
                  >
                    <td className="table-cell">
                      <span 
                        className="font-semibold px-3 py-1.5 rounded-full text-sm border font-mono"
                        style={{
                          color: 'var(--color-primary-dark)',
                          backgroundColor: 'var(--color-primary-soft)',
                          borderColor: 'var(--color-primary)'
                        }}
                      >
                        {student.studentNumber}
                      </span>
                    </td>
                    <td className="table-cell font-medium text-gray-900">{student.name}</td>
                    <td className="table-cell">
                      <span className="text-gray-700">{student.email}</span>
                    </td>
                    <td className="table-cell">
                      <span className="text-gray-700">{student.departmentName || 'غير محدد'}</span>
                    </td>
                    <td className="table-cell text-gray-600">
                      {new Date(student.enrollmentDate).toLocaleDateString('ar-SA', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center justify-center space-x-2 space-x-reverse">
                        <button
                          onClick={() => handleEdit(student)}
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
                          onClick={() => handleDeleteClick(student)}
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
        <StudentModal
          student={selectedStudent}
          onClose={() => {
            setIsModalOpen(false)
            setSelectedStudent(null)
          }}
        />
      )}

      <DeleteConfirmModal
        isOpen={deleteModal.isOpen}
        title="تأكيد الحذف"
        message="هل أنت متأكد من حذف هذا الطالب؟"
        itemName={deleteModal.student ? `الطالب: ${deleteModal.student.name} (${deleteModal.student.studentNumber})` : undefined}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        isLoading={deleteMutation.isLoading}
      />
    </div>
  )
}
