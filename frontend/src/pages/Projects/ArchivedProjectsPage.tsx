import { useState, useMemo, useEffect } from 'react'
import { useQuery } from 'react-query'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { graduationProjectsService } from '../../services/graduationProjectsService'
import { GraduationProjectDto, PROJECT_STATUSES } from '../../types/graduationProject'
import { useTranslation } from '../../i18n/useTranslation'
import { GraduationCap, Search, Printer, Filter, Archive, FolderOpen,FileText, Calendar,User,Download,CheckCircle, Clock ,RefreshCw,XCircle} from 'lucide-react'
import { getStaffIdFromToken } from '../../utils/jwtUtils'
import { universityStaffService } from '../../services/universityStaffService'
import { useAuth } from '../../auth/useAuth'
import { departmentsService } from '../../services/departmentsService'
import {deliverablesService } from '../../services/deliverablesService'
import {DeliverableEvaluationDto} from  '../../types/deliverable'
import PrintLayout from '../../components/PrintLayout'

export default function ArchivedProjectsPage() {
  const { t } = useTranslation()
  const { user, hasRole } = useAuth()
  const navigate = useNavigate()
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

  const { data: departments, isLoading: departmentsLoading } = useQuery(
    'departments',
    () => departmentsService.getAll(),
    { 
      enabled: userRole === 'admin',
      staleTime: 5 * 60 * 1000, // Cache for 5 minutes
    }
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
          error?.response?.data?.error?.message || error?.response?.data?.message ||
          'حدث خطأ أثناء تحميل المشاريع المؤرشفة'
        )
      },
      keepPreviousData: true
    }
  )

  const projects = data?.items || []

  const handleViewFiles = (projectId: string) => {
    navigate(`/projects/archived/files?projectId=${projectId}`)
  }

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

  // Show loading if departments are being fetched for admin
  if (userRole === 'admin' && departmentsLoading) {
    return <div className="text-center py-8" style={{ color: 'var(--color-muted)' }}>{t('admin.projectsPage.loading')}</div>
  }

  if (isLoading) {
    return <div className="text-center py-8" style={{ color: 'var(--color-muted)' }}>{t('admin.projectsPage.loading')}</div>
  }

  // For admin, always show the page with department selector, even if no department is selected
  // Only show message if departments are loaded but no department is selected
  if (!departmentIdForQuery && userRole !== 'admin') {
    return (
      <div className="text-center py-8" style={{ color: 'var(--color-muted)' }}>
        {t('projects.archived.noAccess') || 'لا يمكن الوصول إلى هذه الصفحة'}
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
              <option value="all">{t('admin.projectsPage.allDepartments') || 'جميع الأقسام'}</option>
              {departmentsLoading ? (
                <option disabled>{t('common.loading') || 'جاري التحميل...'}</option>
              ) : departments && departments.length > 0 ? (
                departments.map(dept => (
                  <option key={dept.id} value={dept.id}>{dept.name}</option>
                ))
              ) : (
                <option disabled>{t('admin.projectsPage.noDepartments') || 'لا توجد أقسام'}</option>
              )}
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
                    <th className="table-header-cell">{t('admin.projectsPage.table.actions')}</th>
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
                        <td className="table-cell">
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              handleViewFiles(project.id)
                            }}
                            className="flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors text-sm"
                            style={{
                              backgroundColor: 'var(--color-primary)',
                              color: 'white'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.opacity = '0.9'
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.opacity = '1'
                            }}
                          >
                            <FolderOpen className="w-4 h-4" />
                            <span>{t('projects.archived.viewFiles')}</span>
                          </button>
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

// Component to display deliverables for a project
function ProjectDeliverablesRow({ projectId, projectTitle, t }: { projectId: string; projectTitle: string; t: any }) {
  const { data: deliverables, isLoading } = useQuery(
    ['deliverables', projectId],
    () => deliverablesService.getByProject(projectId),
    {
      enabled: !!projectId,
      onError: (error: any) => {
        toast.error(error?.response?.data?.message || t('projects.archived.deliverables.loadError'))
      }
    }
  )

  const getEvaluationStatus = (evaluations: DeliverableEvaluationDto[]) => {
    if (!evaluations || evaluations.length === 0) {
      return { status: 'pending', label: t('projects.archived.deliverables.statusPending'), color: '#f59e0b', icon: Clock }
    }
    const latest = [...evaluations].sort((a, b) => new Date(b.evaluationDate).getTime() - new Date(a.evaluationDate).getTime())[0]
    switch (latest.status) {
      case 'Approved':
        return { status: 'approved', label: t('projects.archived.deliverables.statusApproved'), color: '#10b981', icon: CheckCircle }
      case 'Rejected':
        return { status: 'rejected', label: t('projects.archived.deliverables.statusRejected'), color: '#ef4444', icon: XCircle }
      case 'RevisionRequested':
        return { status: 'revision', label: t('projects.archived.deliverables.statusRevision'), color: '#f97316', icon: RefreshCw }
      default:
        return { status: 'pending', label: t('projects.archived.deliverables.statusPending'), color: '#f59e0b', icon: Clock }
    }
  }

  const getTypeLabel = (type: string) => {
    const typeMap: Record<string, string> = {
      'Report': t('deliverables.type.report') || 'تقرير',
      'Presentation': t('deliverables.type.presentation') || 'عرض تقديمي',
      'Code': t('deliverables.type.code') || 'كود',
      'Documentation': t('deliverables.type.documentation') || 'وثائق',
      'Other': t('deliverables.type.other') || 'أخرى'
    }
    return typeMap[type] || type
  }

  if (isLoading) {
    return (
      <tr>
        <td colSpan={7} className="table-cell p-4">
          <div className="flex items-center justify-center gap-2" style={{ color: 'var(--color-muted)' }}>
            <div className="animate-spin rounded-full h-5 w-5 border-b-2" style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }}></div>
            {t('common.loading')}
          </div>
        </td>
      </tr>
    )
  }

  if (!deliverables || deliverables.length === 0) {
    return (
      <tr>
        <td colSpan={7} className="table-cell p-4">
          <div className="text-center" style={{ color: 'var(--color-muted)' }}>
            {t('projects.archived.deliverables.noDeliverables')}
          </div>
        </td>
      </tr>
    )
  }

  return (
    <tr>
      <td colSpan={7} className="table-cell p-0">
        <div className="p-4" style={{ backgroundColor: 'var(--color-surface-2)' }}>
          <h4 className="font-semibold mb-3" style={{ color: 'var(--color-text)' }}>
            {t('projects.archived.deliverables.title')} - {projectTitle}
          </h4>
          <div className="space-y-3">
            {deliverables.map((deliverable, index) => {
              const evalStatus = getEvaluationStatus(deliverable.evaluations)
              const latestEvaluation = deliverable.evaluations && deliverable.evaluations.length > 0
                ? [...deliverable.evaluations].sort((a, b) => new Date(b.evaluationDate).getTime() - new Date(a.evaluationDate).getTime())[0]
                : null
              const StatusIcon = evalStatus.icon

              return (
                <div
                  key={deliverable.id}
                  className="rounded-lg border p-4 transition-all"
                  style={{ 
                    borderColor: 'var(--color-border)',
                    backgroundColor: 'var(--color-surface)',
                    animation: `fadeIn 0.3s ease-in-out ${index * 0.05}s both`
                  }}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <FileText className="w-4 h-4" style={{ color: 'var(--color-muted)' }} />
                        <h5 className="font-semibold" style={{ color: 'var(--color-text)' }}>
                          {deliverable.title}
                        </h5>
                        <span 
                          className="px-2 py-1 rounded text-xs font-medium"
                          style={{ 
                            backgroundColor: 'var(--color-surface-2)',
                            color: 'var(--color-muted)'
                          }}
                        >
                          {getTypeLabel(deliverable.type)}
                        </span>
                      </div>
                      
                      {deliverable.description && (
                        <p className="text-sm mb-3" style={{ color: 'var(--color-muted)' }}>
                          {deliverable.description}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" style={{ color: 'var(--color-muted)' }} />
                          <span style={{ color: 'var(--color-muted)' }}>
                            {t('projects.archived.deliverables.submittedDate')}: {new Date(deliverable.submittedDate).toLocaleDateString('ar-SA', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <StatusIcon className="w-4 h-4" style={{ color: evalStatus.color }} />
                          <span 
                            className="px-2 py-1 rounded text-xs font-medium"
                            style={{ 
                              backgroundColor: `${evalStatus.color}20`,
                              color: evalStatus.color
                            }}
                          >
                            {evalStatus.label}
                          </span>
                        </div>

                        {latestEvaluation && (
                          <>
                            {latestEvaluation.score !== undefined && latestEvaluation.score !== null && (
                              <div className="flex items-center gap-2">
                                <span style={{ color: 'var(--color-muted)' }}>
                                  {t('projects.archived.deliverables.score')}: <strong style={{ color: 'var(--color-text)' }}>{latestEvaluation.score}</strong>
                                </span>
                              </div>
                            )}
                            {latestEvaluation.evaluatedByName && (
                              <div className="flex items-center gap-2">
                                <User className="w-4 h-4" style={{ color: 'var(--color-muted)' }} />
                                <span style={{ color: 'var(--color-muted)' }}>
                                  {t('projects.archived.deliverables.evaluatedBy')}: {latestEvaluation.evaluatedByName}
                                </span>
                              </div>
                            )}
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4" style={{ color: 'var(--color-muted)' }} />
                              <span style={{ color: 'var(--color-muted)' }}>
                                {t('projects.archived.deliverables.evaluationDate')}: {new Date(latestEvaluation.evaluationDate).toLocaleDateString('ar-SA', {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </span>
                            </div>
                          </>
                        )}
                      </div>

                      {latestEvaluation?.comments && (
                        <div className="mt-3 p-3 rounded" style={{ backgroundColor: 'var(--color-surface-2)' }}>
                          <p className="text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>
                            {t('projects.archived.deliverables.comments')}:
                          </p>
                          <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
                            {latestEvaluation.comments}
                          </p>
                        </div>
                      )}
                    </div>

                    {deliverable.fileLink && (
                      <a
                        href={deliverable.fileLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-3 py-2 rounded-lg transition-colors"
                        style={{ 
                          backgroundColor: 'var(--color-primary)',
                          color: 'white'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.opacity = '0.9'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.opacity = '1'
                        }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Download className="w-4 h-4" />
                        <span className="text-sm">{t('projects.archived.deliverables.download')}</span>
                      </a>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
        <style>{`
          @keyframes fadeIn {
            from {
              opacity: 0;
              transform: translateY(10px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
        `}</style>
      </td>
    </tr>
  )
}

