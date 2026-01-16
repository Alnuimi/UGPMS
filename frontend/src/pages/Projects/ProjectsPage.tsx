import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { graduationProjectsService } from '../../services/graduationProjectsService'
import { GraduationProjectDto, PROJECT_STATUSES } from '../../types/graduationProject'
import ProjectModal from './ProjectModal'
import DeleteConfirmModal from '../../components/Common/DeleteConfirmModal'
import { useTranslation } from '../../i18n/useTranslation'
import { Plus, Edit, Trash2, GraduationCap, ArrowUpDown, CheckCircle, Archive } from 'lucide-react'
import { getStaffIdFromToken } from '../../utils/jwtUtils'
import { universityStaffService } from '../../services/universityStaffService'
import { useAuth } from '../../auth/useAuth'
import { useMemo, useEffect } from 'react'
import { Search, Printer, Filter } from 'lucide-react'
import { departmentsService } from '../../services/departmentsService'
import PrintLayout from '../../components/PrintLayout'

type ProjectTab = 'active' | 'archived'

export default function ProjectsPage() {
  const messagesSystem = {
    command: {
      changeProjectStatus: 'messagesSystem.projects.graduationProjects.command.ChangeProjectStatus.',
      deleteGraduationProject: 'messagesSystem.projects.graduationProjects.command.DeleteGraduationProject.'

    },
    query: {
      changeProjectStatus: 'messagesSystem.projects.graduationProjects.query.ChangeProjectStatus'
    }
  }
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
  const [archiveModal, setArchiveModal] = useState<{ isOpen: boolean; project: GraduationProjectDto | null }>({
    isOpen: false,
    project: null,
  })
  const { user, hasRole, hasPermission } = useAuth()
  const staffId = getStaffIdFromToken()
  
  const currentStaffId = useMemo(() => getStaffIdFromToken(), [])
  const [newStatus, setNewStatus] = useState('')
  const [pageNumber, setPageNumber] = useState(1)
  const [pageSize] = useState(10)
  const [searchTerm, setSearchTerm] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<string>('all')
  const [selectedDepartmentName, setSelectedDepartmentName] = useState<string>('all')
  const [activeTab, setActiveTab] = useState<ProjectTab>('active')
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
    ['myProjects', user?.userType, staffDept?.departmentId, pageNumber, pageSize, debouncedSearch, selectedDepartmentId],
    async () => {
      if (userRole === 'admin') {
        return graduationProjectsService.getPagedAll(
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
        return graduationProjectsService.getPagedByDepartment(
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
        toast.error(
          error?.response?.data?.message ||
          'حدث خطأ أثناء تحميل المشاريع'
        )
      },
      keepPreviousData: true
    }
  )

  const projects = data?.items || []

  // Mark as defended mutation
  const markAsDefendedMutation = useMutation(
    async (projectId: string) => {
      return graduationProjectsService.changeStatus(projectId, 'Defended')
    },
    {
      onSuccess: () => {
        toast.success(t('discussions.approved.defendedSuccess') || 'تم تأكيد إتمام المناقشة بنجاح')
        queryClient.invalidateQueries(['myProjects', user?.userType, staffDept?.departmentId, pageNumber, pageSize, debouncedSearch, selectedDepartmentId])
      },
      onError: (error: any) => {
        const errSystem = `${messagesSystem.command.changeProjectStatus}${error?.response?.data?.error?.code}`
                const translated = t(errSystem)
                const errorMessage =
                translated !== errSystem
                ? translated
                : error?.response?.data?.error?.message ||
                    error?.response?.data?.message || 
                    t('discussions.approved.defendedError') || 'حدث خطأ أثناء تأكيد إتمام المناقشة'
        toast.error(errorMessage)
      }
    }
  )

  const deleteMutation = useMutation(graduationProjectsService.delete, {
    onSuccess: () => {
      queryClient.invalidateQueries('myProjects')
      toast.success('تم حذف المشروع بنجاح')
    },
    onError: (error: any) => {
      const errSystem = `${messagesSystem.command.deleteGraduationProject}${error?.response?.data?.error?.code}`
                const translated = t(errSystem)
                const errorMessage =
                translated !== errSystem
                ? translated
                : error?.response?.data?.error?.message ||
                    error?.response?.data?.message || 
                    'حدث خطأ أثناء حذف المشروع'
      toast.error(errSystem)
    },
  })

  const statusChangeMutation = useMutation(
    ({ id, status }: { id: string; status: string }) => graduationProjectsService.changeStatus(id, status),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('myProjects')
        toast.success('تم تحديث حالة المشروع بنجاح')
        setStatusChangeModal({ isOpen: false, project: null })
        setNewStatus('')
      },
      onError: (error: any) => {
        const errSystem = `${messagesSystem.command.changeProjectStatus}${error?.response?.data?.error?.code}`
                const translated = t(errSystem)
                const errorMessage =
                translated !== errSystem
                ? translated
                : error?.response?.data?.error?.message ||
                    error?.response?.data?.message || 
                    'لم يتم تحديث حالة المشروع'
        toast.error(errorMessage)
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

  const handlePrint = () => {
    window.print()
  }

  const getStatusBadgeStyle = (status: string): React.CSSProperties => {

    const colorMap: Record<string, React.CSSProperties> = {
      Draft: { backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-muted)', border: '1px solid var(--color-border)' },
      Submitted: { backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-primary-dark)', border: '1px solid var(--color-primary)' },
      UnderReview: { backgroundColor: 'var(--color-warning)', color: 'white', border: 'none' },
      Approved: { backgroundColor: 'var(--color-success)', color: 'white', border: 'none' },
      Rejected: { backgroundColor: 'var(--color-danger)', color: 'white', border: 'none' },
      InProgress: { backgroundColor: 'var(--color-primary-dark)', color: 'white', border: 'none' },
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
      <div className="flex justify-between items-center"  style={{ flexWrap: 'wrap'}}>
        <div>
          <h2 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>{t('admin.projectsPage.title')}</h2>
          <p className='mb-2' style={{ color: 'var(--color-muted)' }}>{t('admin.projectsPage.subtitle')}</p>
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
            <span>{t('admin.projectsPage.addProject')}</span>
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row gap-4 no-print">
        <div className="flex-1 relative">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: 'var(--color-muted)' }} />
          <input
            type="text"
            placeholder={t('admin.projectsPage.searchPlaceholder')}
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
        )
        
        }
      </div>

      {/* Print Header (Visible only when printing) */}
      {/* <div className="hidden print-only py-8 border-b-2 mb-8" style={{ borderBottomColor: 'var(--color-primary)' }}>
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-2">{t('admin.projectsPage.reportTitle')}</h1>
          <div className="flex justify-between items-center text-sm mt-4">
            <div>
              <span>{t('admin.projectsPage.printDate')}: </span>
              <span className="font-semibold">{new Date().toLocaleDateString('ar-SA')}</span>
            </div>
            <div>
              <span>{t('admin.projectsPage.departmentLabel')}: </span>
              <span className="font-semibold">
                {selectedDepartmentId === 'all'
                  ? t('admin.projectsPage.allDepartments')
                  : (userRole === 'admin'
                    ? departments?.find(d => d.id === selectedDepartmentId)?.name
                    : staffDept?.departmentName)}
              </span>
            </div>
          </div>
        </div>
      </div> */}
      <PrintLayout
              title={t('admin.projectsPage.reportTitle')}
        subtitle={t('admin.projectsPage.reportSubtitle')}
       metaLeft={`${t('admin.projectsPage.departments')}: ${selectedDepartmentName}`}
        metaRight={`${t('admin.projectsPage.printDate')}: ${new Date().toLocaleDateString('ar-SA')}`}
            >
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
                  <th className="table-header-cell">{t('admin.projectsPage.table.department')}</th>
                  <th className="table-header-cell">{t('admin.projectsPage.table.status')}</th>
                  <th className="table-header-cell">{t('admin.projectsPage.table.createdDate')}</th>
                  <th className="table-header-cell">{t('admin.projectsPage.table.supervisors')}</th>
                  <th className="table-header-cell text-center no-print">{t('admin.projectsPage.table.actions')}</th>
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
                          {/* {project.description && (
                            <div className="text-sm mt-1 line-clamp-1" style={{ color: 'var(--color-muted)' }}>
                              {project.description}
                            </div>
                          )} */}
                        </div>
                      </td>
                      <td className="table-cell">
                        <span style={{ color: 'var(--color-text)' }}>{project.studentName || t('admin.projectsPage.notSpecified')}</span>
                      </td>
                      <td className="table-cell">
                        <span style={{ color: 'var(--color-text)' }}>{project.departmentName || t('admin.projectsPage.notSpecified')}</span>
                      </td>
                      <td className="table-cell">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold" style={getStatusBadgeStyle(project.status)}>
                          {statusInfo.label}
                        </span>
                      </td>
                      <td className="table-cell" style={{ color: 'var(--color-muted)' }}
                      >
                        {new Date(project.createdDate).toLocaleDateString('ar-SA', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </td>
                      <td className="table-cell">
                        <span style={{ color: 'var(--color-text)' }}>{t('admin.projectsPage.supervisorsCount', { count: project.supervisors.length })}</span>
                      </td>
                      <td className="table-cell no-print">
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
