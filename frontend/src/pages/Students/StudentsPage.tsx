import { useState, useEffect, useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { studentsService } from '../../services/studentsService'
import { StudentDto } from '../../types/student'
import StudentModal from './StudentModal'
import DeleteConfirmModal from '../../components/Common/DeleteConfirmModal'
import { Plus, Edit, Trash2, GraduationCap, User } from 'lucide-react'
import { useAuth } from '../../auth/useAuth'
import { getStaffIdFromToken } from '../../utils/jwtUtils'
import { useTranslation } from '../../i18n/useTranslation'
import { Search, Printer, Filter } from 'lucide-react'
import PrintLayout from '../../components/PrintLayout'
import { departmentsService } from '../../services/departmentsService'
import { universityStaffService } from '../../services/universityStaffService'
export default function StudentsPage() {
  const { t } = useTranslation()

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedStudent, setSelectedStudent] = useState<StudentDto | null>(null)
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; student: StudentDto | null }>({
    isOpen: false,
    student: null,
  })
  const { user, hasRole } = useAuth()
  const staffId = getStaffIdFromToken()
  const [pageNumber, setPageNumber] = useState(1)
  const [pageSize] = useState(10)
  const [searchTerm, setSearchTerm] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<string>('all')
  const [selectedDepartmentName, setSelectedDepartmentName] = useState<string>('all')
  const queryClient = useQueryClient()

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm)
      setPageNumber(1)
    }, 500)
    return () => clearTimeout(timer)
  }, [searchTerm])

  const userRole = useMemo(() => {
    if (!user) return null
    if (user.userType === 'Admin') return 'admin'
    if (user.userType === 'Staff' && hasRole('Supervisor')) return 'supervisor'
    if (user.userType === 'Staff' && hasRole('DepartmentHead')) return 'departmentHead'
    if (user.userType === 'Student') return 'student'
    if (user.userType === 'Staff') return 'staff' // Staff but not supervisor
    return null
  }, [user, hasRole])

  const { data: departments } = useQuery(
    'departments',
    () => departmentsService.getAll(),
    { enabled: userRole === 'admin' }
  )

  const { data: staffDept } = useQuery(
    ['staffDept', staffId],
    () => universityStaffService.getById(staffId!),
    {
      enabled: userRole === 'departmentHead',
    }
  )
useEffect(() => {
  if (userRole === 'departmentHead' && staffDept) {
    setSelectedDepartmentName(staffDept.departmentName!)
  }
}, [userRole, staffDept])
   const { data, isLoading } = useQuery(
    ['students', user?.userType, staffDept?.departmentId, pageNumber, pageSize, debouncedSearch, selectedDepartmentId],
    async () => {
      if (userRole === 'admin') {
        return studentsService.getPagedAll(
          pageNumber,
          pageSize,
          debouncedSearch,
          selectedDepartmentId === 'all' ? undefined : selectedDepartmentId
        )
      }

      if (
        userRole === 'departmentHead' &&
        staffDept?.departmentId
      ) {
        return studentsService.getPagedByDepartment(
          staffDept.departmentId,
          pageNumber,
          pageSize,
          debouncedSearch
        )
      }

      return { items: [], totalCount: 0, totalPages: 0, pageNumber: 1, pageSize: 10, hasNextPage: false, hasPreviousPage: false }
    },
    {
      enabled:
        userRole === 'admin' ||
        (userRole === 'departmentHead' && !!staffDept?.departmentId),

      onError: (error: any) => {
       if (error?.response?.status === 403) {
        toast.error(t('students.messages.notAuthorized'))
        return
      }
      toast.error(error?.response?.data?.error?.message ||  error?.response?.data?.message || t('students.messages.error'))
      },
      keepPreviousData: true
    }
  )

  // const { data, isLoading } = useQuery(
  //   ['students', pageNumber, pageSize, debouncedSearch]
  //   , async () => { return studentsService.getPagedAll(pageNumber, pageSize, debouncedSearch) }, {
  //   onError: (error: any) => {
  //     if (error?.response?.status === 403) {
  //       toast.error(t('students.messages.notAuthorized'))
  //       return
  //     }
  //     toast.error(error?.response?.data?.message || t('students.messages.error'))
  //   },
  //   keepPreviousData: true
  // })

  // const { data: students, isLoading } = useQuery('students', studentsService.getAll, {
  //   onError: (error: any) => {
  //     toast.error(error?.response?.data?.message || 'حدث خطأ أثناء تحميل الطلاب')
  //   },
  // })
  const students = data?.items || []

  const deleteMutation = useMutation(studentsService.delete, {
    onSuccess: () => {
      queryClient.invalidateQueries('students')
      toast.success('تم حذف الطالب بنجاح')
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.error?.message ||  error?.response?.data?.message || 'حدث خطأ أثناء حذف الطالب')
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
  const handlePrint = () => {
    window.print()
  }
  if (isLoading) {
    return (
      <div className="text-center py-8" style={{ color: 'var(--color-muted)' }}>
        جاري التحميل...
      </div>
    )
  }

  return (
    // <div id="print-area">
    <div className="space-y-6">
      <div className="flex justify-between items-center"  style={{ flexWrap: 'wrap'}}>
        <div>
          <h2 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>{t('students.title')}</h2>
          <p className='mb-2' style={{ color: 'var(--color-muted)' }}>{t('students.description')}</p>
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
            <span>{t('students.addNew')}</span>
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row gap-4 no-print">
        <div className="flex-1 relative">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: 'var(--color-muted)' }} />
          <input
            type="text"
            placeholder={t('students.searchPlaceholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field pr-12"
          />
        </div>


      {userRole === 'admin' && (
          <div className="w-full md:w-64 relative">
            <Filter className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: 'var(--color-muted)' }} />
            <select
              value={selectedDepartmentId}
              onChange={(e) => {
                setSelectedDepartmentId(e.target.value)
                setSelectedDepartmentName(e.currentTarget[e.target.selectedIndex].innerText)
                
                setPageNumber(1)
              }}
              className="input-field pr-12 appearance-none"
            >
              <option value="all">{t('admin.projectsPage.allDepartments')}</option>
              {departments?.map(dept => (
                <option key={dept.id} value={dept.id}>{dept.name}</option>
              ))}
            </select>
          </div>
        )}

        {userRole === 'departmentHead' && staffDept && (
          <div className="w-full md:w-64 relative opacity-75">
            <Filter className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: 'var(--color-muted)' }} />
            <select
              value={staffDept.departmentId}
              disabled
              className="input-field pr-12 appearance-none cursor-not-allowed"
            >
              <option value={staffDept.departmentId}>{staffDept.departmentName}</option>
            </select>
          </div>
        )}
      

      </div>

      {/* Print Header (Visible only when printing) */}
      {/* ====== PRINT LAYOUT ====== */}
      <PrintLayout
        title={t('students.reportTitle')}
        subtitle={t('students.reportSubtitle')}
        metaLeft={`${t('students.departments')}: ${selectedDepartmentName}`}
        metaRight={`${t('students.printDate')}: ${new Date().toLocaleDateString('ar-SA')}`}
      >



        {students && students.length === 0 ? (
          <div className="card text-center py-12">
            <div className="mb-4" style={{ color: 'var(--color-border)' }}>
              <GraduationCap className="w-16 h-16 mx-auto" />
            </div>
            <h3 className="text-xl font-semibold mb-2" style={{ color: 'var(--color-text)' }}>{t('students.noStudents')}</h3>
            <p className="mb-6" style={{ color: 'var(--color-muted)' }}>{t('students.startAdding')}</p>
            <button onClick={handleCreate} className="btn-primary">
              {t('students.addNew')}
            </button>
          </div>
        ) : (
          <div className="card overflow-hidden p-0">
            <div className="table-container">
              <table className="table">
                <thead className="table-header" style={{ background: 'var(--color-surface-2)' }}>
                  <tr>
                    <th className="table-header-cell">{t('students.table.studentNumber')}</th>
                    <th className="table-header-cell">{t('students.table.name')}</th>
                    <th className="table-header-cell">{t('students.table.email')}</th>
                    <th className="table-header-cell">{t('students.table.department')}</th>
                    <th className="table-header-cell">{t('students.table.enrollmentDate')}</th>

                    <th className="table-header-cell text-center no-print">{t('students.table.actions')}</th>
                  </tr>
                </thead>
                <tbody className="table-body">
                  {students?.map((student) => {

                    return (
                      <tr
                        key={student.id}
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
                              {student.studentNumber}
                            </span>
                            {/* {project.description && (
                            <div className="text-sm mt-1 line-clamp-1" style={{ color: 'var(--color-muted)' }}>
                              {project.description}
                            </div>
                          )} */}
                          </div>
                        </td>
                        <td className="table-cell">
                          <span style={{ color: 'var(--color-text)' }}>{student.name}</span>
                        </td>
                        <td className="table-cell">
                          <span style={{ color: 'var(--color-text)' }}>{student.email}</span>
                        </td>

                        <td className="table-cell">
                          <span style={{ color: 'var(--color-text)' }}>{student.departmentName}</span>
                        </td>

                        <td className="table-cell" style={{ color: 'var(--color-muted)' }}>
                          {new Date(student.enrollmentDate).toLocaleDateString('ar-SA', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </td>

                        <td className="table-cell no-print">
                          <div className="flex items-center justify-center space-x-2 space-x-reverse">

                            <button
                              onClick={() => handleEdit(student)}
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
                              title={t('students.edit')}
                            >
                              <Edit className="w-5 h-5" />
                            </button>
                            <button
                              onClick={() => handleDeleteClick(student)}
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
                              title={t('students.delete')}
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
        title={t('students.deleteModal.title')}
        message={t('students.deleteModal.message')}
        itemName={deleteModal.student ? `${t('students.deleteModal.itemName')}: ${deleteModal.student.name} (${deleteModal.student.studentNumber})` : undefined}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        isLoading={deleteMutation.isLoading}
      />

    </div>

  )
}
