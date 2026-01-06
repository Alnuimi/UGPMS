import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { universityStaffService } from '../../services/universityStaffService'
import { UniversityStaffDto, ACADEMIC_RANKS } from '../../types/universityStaff'
import UniversityStaffModal from './UniversityStaffModal'
import DeleteConfirmModal from '../../components/Common/DeleteConfirmModal'
import { Plus, Edit, Trash2, GraduationCap, Users } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'
import { Search, Printer } from 'lucide-react'
import PrintLayout from '../../components/PrintLayout'
export default function UniversityStaffPage() {
  const { t } = useTranslation()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedStaff, setSelectedStaff] = useState<UniversityStaffDto | null>(null)
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; staff: UniversityStaffDto | null }>({
    isOpen: false,
    staff: null,
  })

  const [pageNumber, setPageNumber] = useState(1)
  const [pageSize] = useState(10)
  const [searchTerm, setSearchTerm] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')

  const queryClient = useQueryClient()

  useEffect(() => {
        const timer = setTimeout(() => {
          setDebouncedSearch(searchTerm)
          setPageNumber(1)
        }, 500)
        return () => clearTimeout(timer)
      }, [searchTerm])

 const { data, isLoading } = useQuery(
    ['universityStaff', pageNumber, pageSize, debouncedSearch]
    ,async () => {return  universityStaffService.getPagedAll(pageNumber, pageSize, debouncedSearch)}, {
    onError: (error: any) => {
      if(error?.response?.status === 403) {
        toast.error(t('staffs.messages.notAuthorized'))
        return
      }
      toast.error(error?.response?.data?.message || t('staffs.messages.error'))
    },
    keepPreviousData: true
  })
      
  // const { data: staff, isLoading } = useQuery('universityStaff', universityStaffService.getAll, {
  //   onError: (error: any) => {
  //     toast.error(error?.response?.data?.message || 'حدث خطأ أثناء تحميل أعضاء هيئة التدريس')
  //   },
  // })
    const staffs = data?.items || []

  const deleteMutation = useMutation(universityStaffService.delete, {
    onSuccess: () => {
      queryClient.invalidateQueries('universityStaff')
      toast.success(t('staffs.messages.delete.notAuthorized'))
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || t('staffs.messages.delete.error'))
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

  const handlePrint = () => {
    window.print()
  }

  if (isLoading) {
    return (
      <div className="text-center py-8" style={{ color: 'var(--color-muted)' }}>
       {t('common.loading')}
      </div>
    )
  }

  return (
    // <div id="print-area">
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>{t('staffs.title')}</h2>
          <p style={{ color: 'var(--color-muted)' }}>{t('staffs.description')}</p>
        </div>
        <div className="flex items-center space-x-3 space-x-reverse">
          <button
            onClick={handlePrint}
            className="flex items-center space-x-2 space-x-reverse px-4 py-2 rounded-xl transition-all border hover:bg-opacity-10 no-print"
            style={{ borderColor: 'var(--color-border)', color: 'var(--color-text)' }}
          >
            <Printer className="w-5 h-5" />
            <span>{t('common.printReport')}</span>
          </button>
          <button
            onClick={handleCreate}
            className="btn-primary flex items-center space-x-2 space-x-reverse shadow-lg hover:shadow-xl transition-shadow no-print"
          >
            <Plus className="w-5 h-5" />
            <span>{t('staffs.create')}</span>
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row gap-4 no-print">
        <div className="flex-1 relative">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: 'var(--color-muted)' }} />
          <input
            type="text"
            placeholder={t('staffs.searchPlaceholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field pr-12"
          />
        </div>

        

        
      </div>

      {/* Print Header (Visible only when printing) */}
     {/* ====== PRINT LAYOUT ====== */}
      <PrintLayout
        title={t('staffs.reportTitle')}
  subtitle={t('staffs.reportSubtitle')}
  metaLeft={t('staffs.departments')}
  metaRight={`${t('staffs.printDate')}: ${new Date().toLocaleDateString('ar-SA')}`}
      >
        {staffs.length === 0 ? (
          <div className="card text-center py-12">
            <GraduationCap className="w-16 h-16 mx-auto" />
            <h3>{t('staffs.noDepartments')}</h3>
          </div>
        ) : (
          <div className="card overflow-hidden p-0">
            <div className="table-container">
              <table className="table">
                {/* thead / tbody كما هي بدون أي تغيير */}
              </table>
            </div>
          </div>
        )}
   

      {staffs && staffs.length === 0 ? (
        <div className="card text-center py-12">
          <div className="mb-4" style={{ color: 'var(--color-border)' }}>
            <GraduationCap className="w-16 h-16 mx-auto" />
          </div>
          <h3 className="text-xl font-semibold mb-2" style={{ color: 'var(--color-text)' }}>{t('staffs.noDepartments')}</h3>
          <p className="mb-6" style={{ color: 'var(--color-muted)' }}>{t('staffs.startCreating')}</p>
          <button onClick={handleCreate} className="btn-primary">
            {t('staffs.create')}
          </button>
        </div>
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="table-container">
            <table className="table">
              <thead className="table-header" style={{ background: 'var(--color-surface-2)' }}>
                <tr>
                  <th className="table-header-cell">{t('staffs.number')}</th>
                  <th className="table-header-cell">{t('staffs.name')}</th>
                  <th className="table-header-cell">{t('staffs.email')}</th>
                  <th className="table-header-cell">{t('staffs.rank')}</th>
                  <th className="table-header-cell">{t('staffs.dept')}</th>
                  <th className="table-header-cell">{t('staffs.createdAt')}</th>
                  
                  <th className="table-header-cell text-center no-print">{t('staffs.actions')}</th>
                </tr>
              </thead>
              <tbody className="table-body">
                {staffs?.map((staff) => {
                  
                  return (
                    <tr
                      key={staff.id}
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
                              <span 
                            className="font-semibold px-3 py-1.5 rounded-full text-sm border"
                            style={{
                              color: 'var(--color-primary-dark)',
                              backgroundColor: 'var(--color-primary-soft)',
                              borderColor: 'var(--color-primary)'
                            }}
                          >
                            {staff.staffNumber}
                          </span>
                          {/* {project.description && (
                            <div className="text-sm mt-1 line-clamp-1" style={{ color: 'var(--color-muted)' }}>
                              {project.description}
                            </div>
                          )} */}
                        </div>
                      </td>
                      <td className="table-cell">
                        <span style={{ color: 'var(--color-text)' }}>{staff.name}</span>
                      </td>
                      <td className="table-cell">
                      <span style={{ color: 'var(--color-text)' }}>{staff.email}</span>
                    </td>
                       <td className="table-cell">
                      <span 
                        className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border"
                        style={{
                          backgroundColor: 'var(--color-accent)',
                          color: 'white',
                          borderColor: 'var(--color-accent)',
                          
                        }}
                      >
                        {getAcademicRankLabel(staff.academicRank)}
                      </span>
                    </td>
                       <td className="table-cell">
                      <span style={{ color: 'var(--color-text)' }}>{staff.departmentName}</span>
                    </td>
                      
                      <td className="table-cell" style={{ color: 'var(--color-muted)' }}>
                        {new Date(staff.createdAt).toLocaleDateString('ar-SA', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </td>
                      
                      <td className="table-cell no-print">
                        <div className="flex items-center justify-center space-x-2 space-x-reverse">
                        
                          <button
                            onClick={() => handleEdit(staff)}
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
                            title={t('staffs.edit')}
                          >
                            <Edit className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleDeleteClick(staff)}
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
                            title={t('staffs.delete')}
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

          {/* Pagination */}
          {data && data.totalPages > 0 && (
            <div className="px-6 py-4 flex items-center justify-between border-t" style={{ borderTopColor: 'var(--color-border)' }}>
              <div className="flex-1 flex justify-between sm:hidden">
                <button
                  onClick={() => setPageNumber(prev => Math.max(prev - 1, 1))}
                  disabled={!data.hasPreviousPage}
                  className="btn-secondary px-4 py-2 disabled:opacity-50"
                >
                  {t('admin.projectsPage.pagination.previous')}
                </button>
                <button
                  onClick={() => setPageNumber(prev => Math.min(prev + 1, data.totalPages))}
                  disabled={!data.hasNextPage}
                  className="btn-secondary px-4 py-2 disabled:opacity-50"
                >
                  {t('admin.projectsPage.pagination.next')}
                </button>
              </div>
              <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
                    {t('admin.projectsPage.pagination.page')}{' '}
                    <span className="font-medium" style={{ color: 'var(--color-text)' }}>{data.pageNumber}</span>{' '}
                    {t('admin.projectsPage.pagination.of')}{' '}
                    <span className="font-medium" style={{ color: 'var(--color-text)' }}>{data.totalPages}</span>
                    <span className="mx-2">|</span>
                    <span>{t('admin.projectsPage.pagination.total', { count: data.totalCount })}</span>
                  </p>
                </div>
                <div>
                  <nav className="relative z-0 inline-flex rounded-xl shadow-sm -space-x-px space-x-reverse" aria-label="Pagination">
                    <button
                      onClick={() => setPageNumber(prev => Math.max(prev - 1, 1))}
                      disabled={!data.hasPreviousPage}
                      className="relative inline-flex items-center px-4 py-2 rounded-r-xl border text-sm font-medium hover:bg-opacity-10 focus:z-10 disabled:opacity-30 transition-all"
                      style={{ borderColor: 'var(--color-border)', color: 'var(--color-text)', backgroundColor: 'transparent' }}
                      onMouseEnter={(e) => {
                        if (data.hasPreviousPage) e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent'
                      }}
                    >
                      {t('admin.projectsPage.pagination.previous')}
                    </button>
                    {Array.from({ length: data.totalPages }, (_, i) => i + 1).map((page) => (
                      <button
                        key={page}
                        onClick={() => setPageNumber(page)}
                        className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium transition-all ${data.pageNumber === page
                          ? 'z-10'
                          : 'hover:bg-opacity-10'
                          }`}
                        style={{
                          borderColor: 'var(--color-border)',
                          color: data.pageNumber === page ? 'white' : 'var(--color-text)',
                          backgroundColor: data.pageNumber === page ? 'var(--color-primary)' : 'transparent',
                        }}
                        onMouseEnter={(e) => {
                          if (data.pageNumber !== page) e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
                        }}
                        onMouseLeave={(e) => {
                          if (data.pageNumber !== page) e.currentTarget.style.backgroundColor = 'transparent'
                        }}
                      >
                        {page}
                      </button>
                    ))}
                    <button
                      onClick={() => setPageNumber(prev => Math.min(prev + 1, data.totalPages))}
                      disabled={!data.hasNextPage}
                      className="relative inline-flex items-center px-4 py-2 rounded-l-xl border text-sm font-medium hover:bg-opacity-10 focus:z-10 disabled:opacity-30 transition-all"
                      style={{ borderColor: 'var(--color-border)', color: 'var(--color-text)', backgroundColor: 'transparent' }}
                      onMouseEnter={(e) => {
                        if (data.hasNextPage) e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent'
                      }}
                    >
                      {t('admin.projectsPage.pagination.next')}
                    </button>
                  </nav>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Print Styles */}
      
         </PrintLayout>
      
   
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
        title={t('departments.deleteConfirm')}
        message={t('departments.deleteConfirmMessage')}
        itemName={deleteModal.staff ? `${t('staffs.department')}: ${deleteModal.staff.name} (${deleteModal.staff.staffNumber})` : undefined}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        isLoading={deleteMutation.isLoading}
      />

    </div>
   
  )
}

