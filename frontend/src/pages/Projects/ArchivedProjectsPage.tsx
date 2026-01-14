import { useState, useMemo, useEffect } from 'react'
import { useQuery } from 'react-query'
import toast from 'react-hot-toast'
import { graduationProjectsService } from '../../services/graduationProjectsService'
import { GraduationProjectDto, PROJECT_STATUSES } from '../../types/graduationProject'
import { useTranslation } from '../../i18n/useTranslation'
import { GraduationCap, Search, Printer, Filter, Archive } from 'lucide-react'
import { getStaffIdFromToken } from '../../utils/jwtUtils'
import { universityStaffService } from '../../services/universityStaffService'
import { useAuth } from '../../auth/useAuth'
import { departmentsService } from '../../services/departmentsService'
import PrintLayout from '../../components/PrintLayout'

export default function ArchivedProjectsPage() {
  const { t } = useTranslation()
  const { user, hasRole } = useAuth()
  const staffId = getStaffIdFromToken()
  
  const [pageNumber, setPageNumber] = useState(1)
  const [pageSize] = useState(10)
  const [searchTerm, setSearchTerm] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<string>('all')
  const [selectedDepartmentName, setSelectedDepartmentName] = useState<string>('all')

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
    if (user.userType === 'Staff' && hasRole('DepartmentHead')) return 'departmentHead'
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
      setSelectedDepartmentId(staffDept.departmentId!)
    }
  }, [userRole, staffDept])

  // Determine department ID for query
  const departmentIdForQuery = useMemo(() => {
    if (userRole === 'departmentHead' && staffDept?.departmentId) {
      return staffDept.departmentId
    }
    if (userRole === 'admin' && selectedDepartmentId !== 'all') {
      return selectedDepartmentId
    }
    return null
  }, [userRole, staffDept, selectedDepartmentId])

  const { data, isLoading } = useQuery(
    ['archivedProjects', departmentIdForQuery, pageNumber, pageSize, debouncedSearch],
    async () => {
      if (!departmentIdForQuery) {
        return { items: [], totalCount: 0, totalPages: 0, pageNumber: 1, pageSize: 10, hasNextPage: false, hasPreviousPage: false }
      }
      return graduationProjectsService.getArchivedProjectsByDepartment(
        departmentIdForQuery,
        pageNumber,
        pageSize,
        debouncedSearch
      )
    },
    {
      enabled: !!departmentIdForQuery,
      onError: (error: any) => {
        toast.error(
          error?.response?.data?.message ||
          'حدث خطأ أثناء تحميل المشاريع المؤرشفة'
        )
      },
      keepPreviousData: true
    }
  )

  const projects = data?.items || []

  const getStatusInfo = (status: string) => {
    const statusInfo = PROJECT_STATUSES.find(s => s.value === status)
    return {
      label: statusInfo?.label || status,
      color: statusInfo?.color || 'gray'
    }
  }

  const getStatusBadgeStyle = (status: string): React.CSSProperties => {
    const statusInfo = getStatusInfo(status)
    const colorMap: Record<string, React.CSSProperties> = {
      'Archived': { backgroundColor: '#6B7280', color: 'white' },
      'Completed': { backgroundColor: 'var(--color-success)', color: 'white' },
      'Defended': { backgroundColor: 'var(--color-accent)', color: 'white' },
      'InProgress': { backgroundColor: 'var(--color-primary)', color: 'white' },
    }
    return colorMap[status] || { backgroundColor: 'var(--color-surface-2)', color: 'var(--color-muted)', border: '1px solid var(--color-border)' }
  }

  const handlePrint = () => {
    window.print()
  }

  if (isLoading) {
    return <div className="text-center py-8" style={{ color: 'var(--color-muted)' }}>{t('admin.projectsPage.loading')}</div>
  }

  if (!departmentIdForQuery) {
    return (
      <div className="text-center py-8" style={{ color: 'var(--color-muted)' }}>
        {userRole === 'admin' ? 'يرجى اختيار قسم لعرض المشاريع المؤرشفة' : 'لا يمكن الوصول إلى هذه الصفحة'}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>
            {t('projects.archived.title') || 'المشاريع المؤرشفة'}
          </h2>
          <p style={{ color: 'var(--color-muted)' }}>
            {t('projects.archived.subtitle') || 'عرض جميع المشاريع المؤرشفة'}
          </p>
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
        )}
      </div>

      <PrintLayout
        title={t('projects.archived.title') || 'المشاريع المؤرشفة'}
        subtitle={t('projects.archived.subtitle') || 'عرض جميع المشاريع المؤرشفة'}
        metaLeft={`${t('admin.projectsPage.departments')}: ${selectedDepartmentName}`}
        metaRight={`${t('admin.projectsPage.printDate')}: ${new Date().toLocaleDateString('ar-SA')}`}
      >
        {projects && projects.length === 0 ? (
          <div className="card text-center py-12">
            <div className="mb-4" style={{ color: 'var(--color-border)' }}>
              <Archive className="w-16 h-16 mx-auto" />
            </div>
            <h3 className="text-xl font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              {t('projects.archived.noProjects') || 'لا توجد مشاريع مؤرشفة'}
            </h3>
            <p style={{ color: 'var(--color-muted)' }}>
              {t('projects.archived.noProjectsDescription') || 'لا توجد مشاريع مؤرشفة في هذا القسم حالياً.'}
            </p>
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
                          <div className="font-semibold" style={{ color: 'var(--color-text)' }}>
                            {project.title}
                          </div>
                        </td>
                        <td className="table-cell" style={{ color: 'var(--color-muted)' }}>
                          {project.studentName || '-'}
                        </td>
                        <td className="table-cell" style={{ color: 'var(--color-muted)' }}>
                          {project.departmentName || '-'}
                        </td>
                        <td className="table-cell">
                          <span
                            className="px-2 py-1 rounded-full text-xs font-semibold"
                            style={getStatusBadgeStyle(project.status)}
                          >
                            {statusInfo.label}
                          </span>
                        </td>
                        <td className="table-cell" style={{ color: 'var(--color-muted)' }}>
                          {new Date(project.createdDate).toLocaleDateString('ar-SA')}
                        </td>
                        <td className="table-cell" style={{ color: 'var(--color-muted)' }}>
                          {project.supervisors?.length > 0
                            ? project.supervisors.map(s => s.staffName || '-').join(', ')
                            : '-'}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {data && data.totalCount > 0 && (
              <div className="flex items-center justify-between p-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
                <div className="text-sm" style={{ color: 'var(--color-muted)' }}>
                  {t('admin.projectsPage.pagination.page')} {data.pageNumber} {t('admin.projectsPage.pagination.of')} {data.totalPages}
                </div>
                <div className="flex items-center space-x-2 space-x-reverse">
                  <button
                    onClick={() => setPageNumber(p => Math.max(1, p - 1))}
                    disabled={!data.hasPreviousPage}
                    className="px-4 py-2 rounded-lg border transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{ borderColor: 'var(--color-border)', color: 'var(--color-text)' }}
                  >
                    {t('admin.projectsPage.pagination.previous')}
                  </button>
                  <button
                    onClick={() => setPageNumber(p => Math.min(data.totalPages, p + 1))}
                    disabled={!data.hasNextPage}
                    className="px-4 py-2 rounded-lg border transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{ borderColor: 'var(--color-border)', color: 'var(--color-text)' }}
                  >
                    {t('admin.projectsPage.pagination.next')}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </PrintLayout>
    </div>
  )
}

