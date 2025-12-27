import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { useTranslation } from '../../i18n/useTranslation'
import { collegesService } from '../../services/collegesService'
import { CollegeDto, CreateCollegeRequest } from '../../types/college'
import CollegeModal from './CollegeModal'
import DeleteConfirmModal from '../../components/Common/DeleteConfirmModal'
import { Plus, Edit, Trash2 } from 'lucide-react'

export default function CollegesPage() {
  const { t } = useTranslation()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedCollege, setSelectedCollege] = useState<CollegeDto | null>(null)
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; college: CollegeDto | null }>({
    isOpen: false,
    college: null,
  })
  const queryClient = useQueryClient()

  const { data: colleges, isLoading } = useQuery('colleges', collegesService.getAll, {
    onError: (error: any) => {
      if(error?.response?.status === 403) {
        toast.error(t('colleges.messages.notAuthorized'))
        return
      }
      toast.error(error?.response?.data?.message || t('colleges.messages.error'))
    },
  })

  const deleteMutation = useMutation(collegesService.delete, {
    onSuccess: () => {
      queryClient.invalidateQueries('colleges')
      toast.success(t('colleges.messages.delete.success'))
    },
    onError: (error: any) => {
      if(error?.response?.status === 403) {
        toast.error(t('colleges.messages.delete.notAuthorized'))
        return
      }
      toast.error(error?.response?.data?.message || t('colleges.messages.delete.error'))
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
    return (
      <div className="text-center py-8" style={{ color: 'var(--color-muted)' }}>
        {t('common.loading')}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>{t('colleges.title')}</h2>
          <p style={{ color: 'var(--color-muted)' }}>{t('colleges.description')}</p>
        </div>
        <button 
          onClick={handleCreate} 
          className="btn-primary flex items-center space-x-2 space-x-reverse shadow-lg hover:shadow-xl transition-shadow"
        >
          <Plus className="w-5 h-5" />
          <span>{t('colleges.create')}</span>
        </button>
      </div>

      {colleges && colleges.length === 0 ? (
        <div className="card text-center py-12">
          <div className="mb-4" style={{ color: 'var(--color-muted)' }}>
            <Plus className="w-16 h-16 mx-auto" />
          </div>
          <h3 className="text-xl font-semibold mb-2" style={{ color: 'var(--color-text)' }}>{t('colleges.noColleges')}</h3>
          <p className="mb-6" style={{ color: 'var(--color-muted)' }}>{t('colleges.startCreating')}</p>
          <button onClick={handleCreate} className="btn-primary">
            {t('colleges.create')}
          </button>
        </div>
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="table-container">
            <table className="table">
              <thead className="table-header" style={{ backgroundColor: 'var(--color-surface-2)' }}>
                <tr>
                  <th className="table-header-cell">{t('colleges.code')}</th>
                  <th className="table-header-cell">{t('colleges.name')}</th>
                  <th className="table-header-cell">{t('colleges.countDepartments')}</th>
                  <th className="table-header-cell">{t('colleges.createdAt')}</th>
                  <th className="table-header-cell text-center">{t('colleges.actions')}</th>
                </tr>
              </thead>
              <tbody className="table-body">
                {colleges?.map((college, index) => (
                  <tr 
                    key={college.id} 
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
                        {college.code}
                      </span>
                    </td>
                    <td className="table-cell font-medium" style={{ color: 'var(--color-text)' }}>{college.name}</td>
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
                        {college.departmentCount} {t('colleges.department')}
                      </span>
                    </td>
                    <td className="table-cell" style={{ color: 'var(--color-muted)' }}>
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
                          title={t('colleges.edit')}
                        >
                          <Edit className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(college)}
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
                          title={t('colleges.delete')}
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
        title={t('colleges.deleteConfirm')}
        message={t('colleges.deleteConfirmMessage')}
        itemName={deleteModal.college ? `${t('colleges.college')}: ${deleteModal.college.name}` : undefined}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        isLoading={deleteMutation.isLoading}
      />
    </div>
  )
}

