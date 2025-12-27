import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { universityStaffService } from '../../services/universityStaffService'
import { UniversityStaffDto, ACADEMIC_RANKS } from '../../types/universityStaff'
import UniversityStaffModal from './UniversityStaffModal'
import DeleteConfirmModal from '../../components/Common/DeleteConfirmModal'
import { Plus, Edit, Trash2, Users } from 'lucide-react'

export default function UniversityStaffPage() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedStaff, setSelectedStaff] = useState<UniversityStaffDto | null>(null)
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; staff: UniversityStaffDto | null }>({
    isOpen: false,
    staff: null,
  })
  const queryClient = useQueryClient()

  const { data: staff, isLoading } = useQuery('universityStaff', universityStaffService.getAll, {
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'حدث خطأ أثناء تحميل أعضاء هيئة التدريس')
    },
  })

  const deleteMutation = useMutation(universityStaffService.delete, {
    onSuccess: () => {
      queryClient.invalidateQueries('universityStaff')
      toast.success('تم حذف عضو هيئة التدريس بنجاح')
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'حدث خطأ أثناء حذف عضو هيئة التدريس')
    },
  })

  const handleCreate = () => {
    setSelectedStaff(null)
    setIsModalOpen(true)
  }

  const handleEdit = (staffMember: UniversityStaffDto) => {
    setSelectedStaff(staffMember)
    setIsModalOpen(true)
  }

  const handleDeleteClick = (staffMember: UniversityStaffDto) => {
    setDeleteModal({ isOpen: true, staff: staffMember })
  }

  const handleDeleteConfirm = async () => {
    if (deleteModal.staff) {
      try {
        await deleteMutation.mutateAsync(deleteModal.staff.id)
        setDeleteModal({ isOpen: false, staff: null })
      } catch (error) {
        // Error handled by onError callback
      }
    }
  }

  const handleDeleteCancel = () => {
    setDeleteModal({ isOpen: false, staff: null })
  }

  const getAcademicRankLabel = (rank: string) => {
    return ACADEMIC_RANKS.find(r => r.value === rank)?.label || rank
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
          <h2 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>إدارة أعضاء هيئة التدريس</h2>
          <p style={{ color: 'var(--color-muted)' }}>إدارة وتنظيم أعضاء هيئة التدريس في الأقسام</p>
        </div>
        <button 
          onClick={handleCreate} 
          className="btn-primary flex items-center space-x-2 space-x-reverse shadow-lg hover:shadow-xl transition-shadow"
        >
          <Plus className="w-5 h-5" />
          <span>إضافة عضو جديد</span>
        </button>
      </div>

      {staff && staff.length === 0 ? (
        <div className="card text-center py-12">
          <div className="mb-4" style={{ color: 'var(--color-muted)' }}>
            <Users className="w-16 h-16 mx-auto" />
          </div>
          <h3 className="text-xl font-semibold mb-2" style={{ color: 'var(--color-text)' }}>لا يوجد أعضاء هيئة تدريس</h3>
          <p className="mb-6" style={{ color: 'var(--color-muted)' }}>ابدأ بإضافة عضو جديد</p>
          <button onClick={handleCreate} className="btn-primary">
            إضافة عضو جديد
          </button>
        </div>
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="table-container">
            <table className="table">
              <thead className="table-header" style={{ backgroundColor: 'var(--color-surface-2)' }}>
                <tr>
                  <th className="table-header-cell">رقم الموظف</th>
                  <th className="table-header-cell">الاسم</th>
                  <th className="table-header-cell">البريد الإلكتروني</th>
                  <th className="table-header-cell">الرتبة الأكاديمية</th>
                  <th className="table-header-cell">القسم</th>
                  <th className="table-header-cell text-center">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="table-body">
                {staff?.map((staffMember) => (
                  <tr 
                    key={staffMember.id} 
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
                      <span className="font-semibold text-indigo-700 bg-gradient-to-r from-indigo-50 to-purple-50 px-3 py-1.5 rounded-full text-sm border border-indigo-200 font-mono">
                        {staffMember.staffNumber}
                      </span>
                    </td>
                    <td className="table-cell font-medium" style={{ color: 'var(--color-text)' }}>{staffMember.name}</td>
                    <td className="table-cell">
                      <span style={{ color: 'var(--color-text)' }}>{staffMember.email}</span>
                    </td>
                    <td className="table-cell">
                      <span 
                        className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border"
                        style={{
                          backgroundColor: 'var(--color-accent)',
                          color: 'white',
                          borderColor: 'var(--color-accent)',
                          opacity: 0.1
                        }}
                      >
                        {getAcademicRankLabel(staffMember.academicRank)}
                      </span>
                    </td>
                    <td className="table-cell">
                      <span style={{ color: 'var(--color-text)' }}>{staffMember.departmentName || 'غير محدد'}</span>
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center justify-center space-x-2 space-x-reverse">
                        <button
                          onClick={() => handleEdit(staffMember)}
                          className="p-2.5 text-indigo-600 hover:bg-gradient-to-r hover:from-indigo-50 hover:to-purple-50 rounded-xl transition-all duration-200 hover:scale-110 hover:shadow-md border border-transparent hover:border-indigo-200"
                          title="تعديل"
                        >
                          <Edit className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(staffMember)}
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
        <UniversityStaffModal
          staff={selectedStaff}
          onClose={() => {
            setIsModalOpen(false)
            setSelectedStaff(null)
          }}
        />
      )}

      <DeleteConfirmModal
        isOpen={deleteModal.isOpen}
        title="تأكيد الحذف"
        message="هل أنت متأكد من حذف هذا العضو؟"
        itemName={deleteModal.staff ? `عضو هيئة التدريس: ${deleteModal.staff.name} (${deleteModal.staff.staffNumber})` : undefined}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        isLoading={deleteMutation.isLoading}
      />
    </div>
  )
}

