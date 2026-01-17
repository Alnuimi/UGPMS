import { useState, useMemo, useEffect } from 'react'
import { useQuery } from 'react-query'
import { useSearchParams, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { graduationProjectsService } from '../../services/graduationProjectsService'
import { deliverablesService } from '../../services/deliverablesService'
import { DeliverableDto, DeliverableEvaluationDto } from '../../types/deliverable'
import { GraduationProjectDto } from '../../types/graduationProject'
import { useTranslation } from '../../i18n/useTranslation'
import { useAuth } from '../../auth/useAuth'
import { getStaffIdFromToken } from '../../utils/jwtUtils'
import { tokenStorage } from '../../auth/tokenStorage'
import { universityStaffService } from '../../services/universityStaffService'
import { departmentsService } from '../../services/departmentsService'
import {
  Folder,
  FolderOpen,
  FileText,
  FileCode,
  Presentation,
  FileCheck,
  File,
  ChevronRight,
  ChevronDown,
  Download,
  Calendar,
  CheckCircle,
  XCircle,
  RefreshCw,
  Clock,
  User,
  Search,
  ArrowLeft,
  X,
  Eye
} from 'lucide-react'

export default function ArchivedProjectsFilesPage() {
  const { t, dir } = useTranslation()
  const { user, hasRole } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const staffId = getStaffIdFromToken()
  
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(
    searchParams.get('projectId')
  )
  const [expandedProjects, setExpandedProjects] = useState<Set<string>>(new Set())
  const [searchTerm, setSearchTerm] = useState('')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [viewingFile, setViewingFile] = useState<{ url: string; title: string; type: string; blobUrl?: string } | null>(null)

  // Helper function to get full URL for file links
  const getFullFileUrl = (fileLink: string): string => {
    if (!fileLink) return ''
    
    // If already absolute URL, return as-is
    if (fileLink.startsWith('http://') || fileLink.startsWith('https://')) {
      return fileLink
    }
    
    // If relative URL starting with /, use current origin (Vite proxy will handle it)
    if (fileLink.startsWith('/')) {
      // In development, Vite proxy will route /uploads to backend
      // In production, use the same origin or configured API URL
      return `${window.location.origin}${fileLink}`
    }
    
    // Otherwise, assume it's relative to current path
    return fileLink
  }

  // Determine user role
  const userRole = useMemo(() => {
    if (!user) return null
    if (user.userType === 'Admin') return 'admin'
    if (user.userType === 'Staff' && hasRole('DepartmentHead')) return 'departmentHead'
    if (user.userType === 'Staff' && hasRole('Supervisor')) return 'supervisor'
    return null
  }, [user, hasRole])

  // Get department ID for query
  const { data: staffDept } = useQuery(
    ['staffDept', staffId],
    () => universityStaffService.getById(staffId!),
    { enabled: userRole === 'departmentHead' && !!staffId }
  )

  const departmentIdForQuery = useMemo(() => {
    if (userRole === 'departmentHead' && staffDept?.departmentId) {
      return staffDept.departmentId
    }
    return null
  }, [userRole, staffDept])

  // Fetch archived projects
  const { data: archivedProjects, isLoading: projectsLoading } = useQuery(
    ['archivedProjects', departmentIdForQuery, staffId, userRole],
    async () => {
      if (userRole === 'supervisor' && staffId) {
        return graduationProjectsService.getArchivedProjectsBySupervisor(staffId)
      } else if ((userRole === 'departmentHead' || userRole === 'admin') && departmentIdForQuery) {
        const result = await graduationProjectsService.getArchivedProjectsByDepartment(
          departmentIdForQuery,
          1,
          1000, // Get all projects
          ''
        )
        return result.items || []
      }
      return []
    },
    {
      enabled: (userRole === 'supervisor' && !!staffId) || (!!departmentIdForQuery && (userRole === 'departmentHead' || userRole === 'admin')),
      onError: (error: any) => {
        toast.error(error?.response?.data?.error?.message || error?.response?.data?.message || t('projects.archived.files.loadError'))
      }
    }
  )

  // Fetch deliverables for selected project
  const { data: deliverables, isLoading: deliverablesLoading } = useQuery(
    ['deliverables', selectedProjectId],
    () => deliverablesService.getByProject(selectedProjectId!),
    {
      enabled: !!selectedProjectId,
      onError: (error: any) => {
        toast.error(error?.response?.data?.error?.message ||  error?.response?.data?.message || t('projects.archived.files.loadDeliverablesError'))
      }
    }
  )

  // Auto-expand selected project
  useEffect(() => {
    if (selectedProjectId && archivedProjects) {
      setExpandedProjects(prev => new Set([...prev, selectedProjectId]))
    }
  }, [selectedProjectId, archivedProjects])

  // Filter projects by search term
  const filteredProjects = useMemo(() => {
    if (!archivedProjects) return []
    if (!searchTerm) return archivedProjects
    const term = searchTerm.toLowerCase()
    return archivedProjects.filter(p => 
      p.title.toLowerCase().includes(term) ||
      p.description?.toLowerCase().includes(term) ||
      p.studentName?.toLowerCase().includes(term)
    )
  }, [archivedProjects, searchTerm])

  // Filter deliverables by search term
  const filteredDeliverables = useMemo(() => {
    if (!deliverables) return []
    if (!searchTerm) return deliverables
    const term = searchTerm.toLowerCase()
    return deliverables.filter(d =>
      d.title.toLowerCase().includes(term) ||
      d.description?.toLowerCase().includes(term) ||
      d.type.toLowerCase().includes(term)
    )
  }, [deliverables, searchTerm])

  // Toggle project expansion
  const toggleProject = (projectId: string) => {
    setExpandedProjects(prev => {
      const newSet = new Set(prev)
      if (newSet.has(projectId)) {
        newSet.delete(projectId)
        if (selectedProjectId === projectId) {
          setSelectedProjectId(null)
        }
      } else {
        newSet.add(projectId)
      }
      return newSet
    })
  }

  // Select project
  const selectProject = (projectId: string) => {
    setSelectedProjectId(projectId)
    navigate(`/projects/archived/files?projectId=${projectId}`, { replace: true })
  }

  // Get evaluation status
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

  // Get file icon by type
  const getFileIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'report':
        return FileText
      case 'code':
        return FileCode
      case 'presentation':
        return Presentation
      case 'documentation':
        return FileCheck
      default:
        return File
    }
  }

  // Get type label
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

  // Get file extension from URL
  const getFileExtension = (url: string): string => {
    if (!url) return ''
    
    try {
      const urlObj = new URL(url)
      const pathname = urlObj.pathname
      
      // Extract extension from pathname (before query params and hash)
      const pathMatch = pathname.match(/\.([a-zA-Z0-9]+)$/)
      if (pathMatch) return pathMatch[1].toLowerCase()
      
      // Try to get from filename in pathname
      const filenameMatch = pathname.match(/\/([^/]+)\.([a-zA-Z0-9]+)$/)
      if (filenameMatch) return filenameMatch[2].toLowerCase()
      
      return ''
    } catch {
      // If URL parsing fails, try regex on the whole string
      // Remove query params and hash first
      const cleanUrl = url.split('?')[0].split('#')[0]
      const match = cleanUrl.match(/\.([a-zA-Z0-9]+)$/)
      return match ? match[1].toLowerCase() : ''
    }
  }

  // Get file type from URL for viewing
  const getFileTypeFromUrl = (url: string): 'pdf' | 'image' | 'text' | 'video' | 'other' => {
    if (!url) return 'other'
    
    const ext = getFileExtension(url)
    const lowerUrl = url.toLowerCase()
    
    // PDF files
    if (ext === 'pdf' || lowerUrl.includes('.pdf') || lowerUrl.includes('application/pdf')) return 'pdf'
    
    // Image files
    if (['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg', 'ico', 'jfif'].includes(ext) ||
        lowerUrl.includes('image/') || lowerUrl.includes('img')) return 'image'
    
    // Text files
    if (['txt', 'md', 'json', 'xml', 'html', 'htm', 'css', 'js', 'ts', 'jsx', 'tsx', 'py', 'java', 'cpp', 'c', 'cs', 'php', 'rb', 'go', 'rs', 'sh', 'bat', 'yaml', 'yml', 'log'].includes(ext) ||
        lowerUrl.includes('text/') || lowerUrl.includes('text/plain')) return 'text'
    
    // Video files
    if (['mp4', 'webm', 'ogg', 'ogv', 'mov', 'avi', 'wmv', 'flv', 'mkv', 'm4v', '3gp'].includes(ext) ||
        lowerUrl.includes('video/')) return 'video'
    
    return 'other'
  }

  // Check if file can be viewed in browser
  const canViewInBrowser = (url: string): boolean => {
    const fileType = getFileTypeFromUrl(url)
    return fileType === 'pdf' || fileType === 'image' || fileType === 'text' || fileType === 'video'
  }

  // Handle file view/download
  const handleFileAction = async (fileLink: string, title: string, deliverableType: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    const fullUrl = getFullFileUrl(fileLink)
    
    if (canViewInBrowser(fullUrl)) {
      const fileType = getFileTypeFromUrl(fullUrl)
      
      // For images and videos, fetch as blob to avoid CORS issues
      if (fileType === 'image' || fileType === 'video') {
        try {
          const token = tokenStorage.getAccessToken()
          
          const response = await fetch(fullUrl, {
            method: 'GET',
            credentials: 'include',
            headers: token ? {
              'Authorization': `Bearer ${token}`
            } : {}
          })
          
          if (!response.ok) {
            throw new Error(`Failed to fetch: ${response.status}`)
          }
          
          // Check if response is actually a file (not HTML error page)
          const contentType = response.headers.get('content-type') || ''
          if (contentType.includes('text/html')) {
            const htmlContent = await response.text()
            console.error('Received HTML instead of file:', htmlContent.substring(0, 500))
            throw new Error('Server returned HTML instead of file.')
          }
          
          const blob = await response.blob()
          
          // Check blob size
          if (blob.size < 1000) {
            console.warn('Blob size is very small:', blob.size, 'bytes')
            const text = await blob.text()
            if (text.includes('<html') || text.includes('<!DOCTYPE')) {
              throw new Error('Received HTML error page instead of file.')
            }
          }
          
          const blobUrl = URL.createObjectURL(blob)
          
          setViewingFile({ url: blobUrl, title, type: fileType, blobUrl })
        } catch (error) {
          console.error('Error loading file for viewing:', error)
          toast.error('فشل تحميل الملف للعرض. سيتم تنزيله بدلاً من ذلك.')
          await handleDownload(fullUrl, title, e)
        }
      } else {
        // For PDF and text files, use direct URL
        setViewingFile({ url: fullUrl, title, type: fileType })
      }
    } else {
      // For files that can't be viewed, download directly
      await handleDownload(fullUrl, title, e)
    }
  }
  
  // Cleanup blob URLs when modal closes
  useEffect(() => {
    return () => {
      if (viewingFile?.blobUrl) {
        URL.revokeObjectURL(viewingFile.blobUrl)
      }
    }
  }, [viewingFile])

  // Force download file with original extension
  const handleDownload = async (fileLink: string, title: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    const fullUrl = getFullFileUrl(fileLink)
    const extension = getFileExtension(fullUrl)
    let fileName = title || 'file'
    
    // Clean filename from invalid characters
    fileName = fileName.replace(/[<>:"/\\|?*]/g, '_')
    
    // Add extension if not present
    if (extension && !fileName.toLowerCase().endsWith(`.${extension}`)) {
      fileName = `${fileName}.${extension}`
    }
    
    try {
      // Get auth token for the request
      const token = tokenStorage.getAccessToken()
      
      // Fetch the file as a blob to ensure proper download
      const response = await fetch(fullUrl, {
        method: 'GET',
        credentials: 'include', // Include cookies for authentication if needed
        headers: token ? {
          'Authorization': `Bearer ${token}`
        } : {}
      })
      
      if (!response.ok) {
        // Try to get error message from response
        const errorText = await response.text()
        console.error('Failed to fetch file:', {
          status: response.status,
          statusText: response.statusText,
          url: fullUrl,
          errorText: errorText.substring(0, 200) // First 200 chars
        })
        throw new Error(`Failed to fetch file: ${response.status} ${response.statusText}`)
      }
      
      // Check if response is actually a file (not HTML error page)
      const contentType = response.headers.get('content-type') || ''
      const contentLength = response.headers.get('content-length')
      
      console.log('File response:', {
        contentType,
        contentLength,
        url: fullUrl
      })
      
      // Get the blob first
      const blob = await response.blob()
      
      // If content-type is HTML, it's probably an error page
      if (contentType.includes('text/html')) {
        const text = await blob.text()
        console.error('Received HTML instead of file:', text.substring(0, 500))
        throw new Error('Server returned HTML instead of file. The file may not exist or you may not have permission to access it.')
      }
      
      // Check blob size - if it's very small, it might be an error page
      if (blob.size < 1000 && !contentType.includes('text/plain') && !contentType.includes('application/json')) {
        console.warn('Blob size is very small:', blob.size, 'bytes. Checking if it\'s an error page...')
        // Clone blob to read as text without consuming the original
        const blobClone = blob.slice()
        const text = await blobClone.text()
        if (text.includes('<html') || text.includes('<!DOCTYPE') || text.includes('Error') || text.includes('error')) {
          console.error('Received HTML/error page:', text.substring(0, 500))
          throw new Error('Server returned an error page instead of the file. The file may not exist or you may not have permission to access it.')
        }
        // If it's not HTML, it might be a small valid file, so continue
      }
      
      // Log file info for debugging
      console.log('Downloading file:', {
        fileName,
        size: blob.size,
        contentType,
        url: fullUrl
      })
      
      // Try to get extension from Content-Type header if not found in URL
      let finalExtension = extension
      if (!finalExtension && response.headers.get('content-type')) {
        const contentType = response.headers.get('content-type') || ''
        const contentTypeMap: Record<string, string> = {
          'application/pdf': 'pdf',
          'image/jpeg': 'jpg',
          'image/jpg': 'jpg',
          'image/png': 'png',
          'image/gif': 'gif',
          'image/webp': 'webp',
          'image/bmp': 'bmp',
          'text/plain': 'txt',
          'text/html': 'html',
          'text/css': 'css',
          'application/json': 'json',
          'application/xml': 'xml',
          'video/mp4': 'mp4',
          'video/webm': 'webm',
          'video/quicktime': 'mov',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
          'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx',
          'application/msword': 'doc',
          'application/vnd.ms-excel': 'xls',
          'application/vnd.ms-powerpoint': 'ppt',
          'application/zip': 'zip',
          'application/x-zip-compressed': 'zip',
          'application/x-rar-compressed': 'rar'
        }
        
        // Check for exact match first
        if (contentTypeMap[contentType]) {
          finalExtension = contentTypeMap[contentType]
        } else {
          // Check for partial match
          for (const [type, ext] of Object.entries(contentTypeMap)) {
            if (contentType.includes(type)) {
              finalExtension = ext
              break
            }
          }
        }
        
        if (finalExtension && !fileName.toLowerCase().endsWith(`.${finalExtension}`)) {
          fileName = `${fileName}.${finalExtension}`
        }
      }
      
      // Create blob URL and download
      const blobUrl = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = blobUrl
      link.download = fileName
      link.style.display = 'none'
      
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      
      // Clean up blob URL after a delay
      setTimeout(() => URL.revokeObjectURL(blobUrl), 100)
      
      toast.success('تم تنزيل الملف بنجاح')
    } catch (error) {
      console.error('Error downloading file:', error)
      toast.error('فشل تنزيل الملف. يرجى المحاولة مرة أخرى.')
      
      // Fallback: try direct download link
      try {
        const link = document.createElement('a')
        link.href = fullUrl
        link.download = fileName
        link.target = '_blank'
        link.rel = 'noopener noreferrer'
        link.style.display = 'none'
        
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
      } catch (fallbackError) {
        // Last resort: open in new tab
        window.open(fullUrl, '_blank', 'noopener,noreferrer')
      }
    }
  }

  const selectedProject = archivedProjects?.find(p => p.id === selectedProjectId)

  return (
    <div className="h-full flex flex-col" dir={dir}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/projects/archived')}
            className="flex items-center gap-2 px-3 py-2 rounded-lg transition-colors"
            style={{ 
              backgroundColor: 'var(--color-surface-2)',
              color: 'var(--color-text)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--color-surface)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
            }}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t('common.back')}</span>
          </button>
          <div>
            <h2 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>
              {t('projects.archived.files.title')}
            </h2>
            <p style={{ color: 'var(--color-muted)' }}>
              {t('projects.archived.files.subtitle')}
            </p>
          </div>
        </div>
      </div>

      {/* Main Content - Windows Explorer Style */}
      <div className="flex-1 flex flex-col sm:flex-row gap-4 overflow-hidden">
        {/* Sidebar - Projects (Folders) */}
        <div className="w-full sm:w-80 flex-shrink-0 card overflow-hidden flex flex-col">
          <div className="p-4 border-b" style={{ borderColor: 'var(--color-border)' }}>
            <div className="relative">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--color-muted)' }} />
              <input
                type="text"
                placeholder={t('projects.archived.files.searchProjects')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pr-10 pl-4 py-2 rounded-lg border text-sm"
                style={{ 
                  backgroundColor: 'var(--color-surface)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text)'
                }}
              />
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-2">
            {projectsLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2" style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }}></div>
              </div>
            ) : filteredProjects.length === 0 ? (
              <div className="text-center py-8" style={{ color: 'var(--color-muted)' }}>
                {t('projects.archived.files.noProjects')}
              </div>
            ) : (
              <div className="space-y-1">
                {filteredProjects.map((project) => {
                  const isExpanded = expandedProjects.has(project.id)
                  const isSelected = selectedProjectId === project.id
                  const FolderIcon = isExpanded ? FolderOpen : Folder

                  return (
                    <div key={project.id}>
                      <div
                        onClick={() => {
                          toggleProject(project.id)
                          selectProject(project.id)
                        }}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors ${
                          isSelected ? 'font-semibold' : ''
                        }`}
                        style={{
                          backgroundColor: isSelected ? 'var(--color-primary)' : 'transparent',
                          color: isSelected ? 'white' : 'var(--color-text)'
                        }}
                        onMouseEnter={(e) => {
                          if (!isSelected) {
                            e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!isSelected) {
                            e.currentTarget.style.backgroundColor = 'transparent'
                          }
                        }}
                      >
                        {isExpanded ? (
                          <ChevronDown className="w-4 h-4 flex-shrink-0" />
                        ) : (
                          <ChevronRight className="w-4 h-4 flex-shrink-0" />
                        )}
                        <FolderIcon className="w-5 h-5 flex-shrink-0" />
                        <span className="flex-1 truncate text-sm">{project.title}</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* Main Area - Files */}
        <div className="flex-1 card overflow-hidden flex flex-col">
          {selectedProjectId ? (
            <>
              {/* Files Header */}
              <div className="p-4 border-b" style={{ borderColor: 'var(--color-border)' }}>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold mb-1" style={{ color: 'var(--color-text)' }}>
                      {selectedProject?.title || t('projects.archived.files.selectProject')}
                    </h3>
                    <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
                      {deliverables?.length || 0} {t('projects.archived.files.filesCount')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
                      className="px-3 py-1.5 rounded-lg text-sm transition-colors"
                      style={{
                        backgroundColor: 'var(--color-surface-2)',
                        color: 'var(--color-text)'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'var(--color-surface)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
                      }}
                    >
                      {viewMode === 'grid' ? t('projects.archived.files.listView') : t('projects.archived.files.gridView')}
                    </button>
                  </div>
                </div>
              </div>

              {/* Files Content */}
              <div className="flex-1 overflow-y-auto p-4">
                {deliverablesLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }}></div>
                  </div>
                ) : !filteredDeliverables || filteredDeliverables.length === 0 ? (
                  <div className="text-center py-12">
                    <File className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--color-muted)' }} />
                    <p style={{ color: 'var(--color-muted)' }}>
                      {t('projects.archived.files.noDeliverables')}
                    </p>
                  </div>
                ) : viewMode === 'grid' ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {filteredDeliverables.map((deliverable, index) => {
                      const evalStatus = getEvaluationStatus(deliverable.evaluations)
                      const latestEvaluation = deliverable.evaluations && deliverable.evaluations.length > 0
                        ? [...deliverable.evaluations].sort((a, b) => new Date(b.evaluationDate).getTime() - new Date(a.evaluationDate).getTime())[0]
                        : null
                      const FileIcon = getFileIcon(deliverable.type)
                      const StatusIcon = evalStatus.icon

                      return (
                        <div
                          key={deliverable.id}
                          className="rounded-lg border p-4 cursor-pointer transition-all hover:shadow-md"
                          style={{
                            borderColor: 'var(--color-border)',
                            backgroundColor: 'var(--color-surface)',
                            animation: `fadeIn 0.3s ease-in-out ${index * 0.05}s both`
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.borderColor = 'var(--color-primary)'
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.borderColor = 'var(--color-border)'
                          }}
                        >
                          <div className="flex flex-col items-center text-center mb-3">
                            <div className="relative mb-2">
                              <FileIcon className="w-12 h-12" style={{ color: 'var(--color-primary)' }} />
                              <div className="absolute -bottom-1 -right-1">
                                <StatusIcon className="w-5 h-5" style={{ color: evalStatus.color }} />
                              </div>
                            </div>
                            <h4 className="font-semibold text-sm mb-1 line-clamp-2" style={{ color: 'var(--color-text)' }}>
                              {deliverable.title}
                            </h4>
                            <span className="text-xs px-2 py-0.5 rounded" style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-muted)' }}>
                              {getTypeLabel(deliverable.type)}
                            </span>
                          </div>
                          
                          <div className="space-y-2 text-xs" style={{ color: 'var(--color-muted)' }}>
                            <div className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              <span>{new Date(deliverable.submittedDate).toLocaleDateString('ar-SA')}</span>
                            </div>
                            {latestEvaluation?.score !== undefined && latestEvaluation.score !== null && (
                              <div>
                                {t('projects.archived.deliverables.score')}: <strong style={{ color: 'var(--color-text)' }}>{latestEvaluation.score}</strong>
                              </div>
                            )}
                          </div>

                          {deliverable.fileLink && (
                            <div className="mt-3 flex gap-2">
                              {canViewInBrowser(deliverable.fileLink) && (
                                <button
                                  onClick={(e) => handleFileAction(deliverable.fileLink!, deliverable.title, deliverable.type, e)}
                                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg transition-colors text-sm"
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
                                  <Eye className="w-4 h-4" />
                                  {t('projects.archived.deliverables.view') || 'عرض'}
                                </button>
                              )}
                              <button
                                onClick={(e) => handleDownload(deliverable.fileLink!, deliverable.title, e)}
                                className={`flex items-center justify-center gap-2 px-3 py-2 rounded-lg transition-colors text-sm ${canViewInBrowser(deliverable.fileLink) ? '' : 'flex-1'}`}
                                style={{
                                  backgroundColor: 'var(--color-surface-2)',
                                  color: 'var(--color-text)',
                                  border: '1px solid var(--color-border)'
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.backgroundColor = 'var(--color-surface)'
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
                                }}
                              >
                                <Download className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {filteredDeliverables.map((deliverable, index) => {
                      const evalStatus = getEvaluationStatus(deliverable.evaluations)
                      const latestEvaluation = deliverable.evaluations && deliverable.evaluations.length > 0
                        ? [...deliverable.evaluations].sort((a, b) => new Date(b.evaluationDate).getTime() - new Date(a.evaluationDate).getTime())[0]
                        : null
                      const FileIcon = getFileIcon(deliverable.type)
                      const StatusIcon = evalStatus.icon

                      return (
                        <div
                          key={deliverable.id}
                          className="flex items-center gap-4 p-3 rounded-lg border transition-all hover:shadow-sm"
                          style={{
                            borderColor: 'var(--color-border)',
                            backgroundColor: 'var(--color-surface)',
                            animation: `fadeIn 0.3s ease-in-out ${index * 0.05}s both`
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'var(--color-surface)'
                          }}
                        >
                          <FileIcon className="w-8 h-8 flex-shrink-0" style={{ color: 'var(--color-primary)' }} />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-semibold text-sm" style={{ color: 'var(--color-text)' }}>
                                {deliverable.title}
                              </h4>
                              <StatusIcon className="w-4 h-4 flex-shrink-0" style={{ color: evalStatus.color }} />
                              <span className="text-xs px-2 py-0.5 rounded" style={{ backgroundColor: `${evalStatus.color}20`, color: evalStatus.color }}>
                                {evalStatus.label}
                              </span>
                            </div>
                            <div className="flex items-center gap-4 text-xs" style={{ color: 'var(--color-muted)' }}>
                              <span>{getTypeLabel(deliverable.type)}</span>
                              <div className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                <span>{new Date(deliverable.submittedDate).toLocaleDateString('ar-SA')}</span>
                              </div>
                              {latestEvaluation?.score !== undefined && latestEvaluation.score !== null && (
                                <span>
                                  {t('projects.archived.deliverables.score')}: <strong>{latestEvaluation.score}</strong>
                                </span>
                              )}
                            </div>
                          </div>
                          {deliverable.fileLink && (
                            <div className="flex flex-col sm:flex-row gap-2 flex-shrink-0">
                              {canViewInBrowser(deliverable.fileLink) && (
                                <button
                                  onClick={(e) => handleFileAction(deliverable.fileLink!, deliverable.title, deliverable.type, e)}
                                  className="flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg transition-colors text-sm"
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
                                  <Eye className="w-4 h-4" />
                                  <span className="hidden sm:inline">{t('projects.archived.deliverables.view') || 'عرض'}</span>
                                  <span className="sm:hidden">{t('projects.archived.deliverables.view') || 'عرض'}</span>
                                </button>
                              )}
                              <button
                                onClick={(e) => handleDownload(deliverable.fileLink!, deliverable.title, e)}
                                className={`flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg transition-colors text-sm ${canViewInBrowser(deliverable.fileLink) ? '' : 'flex-1'}`}
                                style={{
                                  backgroundColor: 'var(--color-surface-2)',
                                  color: 'var(--color-text)',
                                  border: '1px solid var(--color-border)'
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.backgroundColor = 'var(--color-surface)'
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
                                }}
                              >
                                <Download className="w-4 h-4" />
                                <span className="hidden sm:inline">{t('projects.archived.deliverables.download')}</span>
                              </button>
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <Folder className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--color-muted)' }} />
                <p style={{ color: 'var(--color-muted)' }}>
                  {t('projects.archived.files.selectProjectMessage')}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* File Viewer Modal */}
      {viewingFile && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.75)' }}
          onClick={() => setViewingFile(null)}
        >
          <div
            className="relative w-full h-full max-w-7xl max-h-[95vh] sm:max-h-[90vh] flex flex-col rounded-lg overflow-hidden shadow-2xl"
            style={{ backgroundColor: 'var(--color-surface)' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-3 sm:p-4 border-b flex-shrink-0" style={{ borderColor: 'var(--color-border)' }}>
              <h3 className="text-base sm:text-lg font-semibold truncate flex-1 mr-2" style={{ color: 'var(--color-text)' }}>
                {viewingFile.title}
              </h3>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    handleDownload(viewingFile.url, viewingFile.title, e)
                  }}
                  className="p-2 rounded-lg transition-colors"
                  style={{
                    backgroundColor: 'var(--color-surface-2)',
                    color: 'var(--color-text)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--color-surface)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
                  }}
                  title={t('projects.archived.deliverables.download')}
                >
                  <Download className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
                <button
                  onClick={() => {
                    if (viewingFile?.blobUrl) {
                      URL.revokeObjectURL(viewingFile.blobUrl)
                    }
                    setViewingFile(null)
                  }}
                  className="p-2 rounded-lg transition-colors"
                  style={{
                    backgroundColor: 'var(--color-surface-2)',
                    color: 'var(--color-text)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--color-surface)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
                  }}
                >
                  <X className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-auto p-2 sm:p-4 min-h-0">
              {viewingFile.type === 'pdf' && (
                <iframe
                  src={viewingFile.url}
                  className="w-full h-full min-h-[400px] sm:min-h-[600px] rounded-lg border"
                  style={{ borderColor: 'var(--color-border)' }}
                  title={viewingFile.title}
                  allow="fullscreen"
                  onLoad={() => {
                    // Check if iframe loaded successfully
                    const iframe = document.querySelector('iframe[title="' + viewingFile.title + '"]') as HTMLIFrameElement
                    if (iframe) {
                      try {
                        // Try to access iframe content to check if it loaded
                        const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document
                        if (!iframeDoc) {
                          // CORS issue - content not accessible
                          console.warn('Cannot access iframe content - CORS issue')
                        }
                      } catch (e) {
                        // CORS error - this is expected for cross-origin content
                        console.warn('CORS error accessing iframe:', e)
                      }
                    }
                  }}
                  onError={() => {
                    toast.error('فشل تحميل ملف PDF. يرجى المحاولة مرة أخرى أو تنزيل الملف.')
                  }}
                />
              )}
              {viewingFile.type === 'image' && (
                <div className="flex items-center justify-center h-full min-h-[400px]">
                  <img
                    src={viewingFile.url}
                    alt={viewingFile.title}
                    className="max-w-full max-h-full object-contain rounded-lg"
                    style={{ maxHeight: 'calc(95vh - 120px)' }}
                    onError={(e) => {
                      toast.error('فشل تحميل الصورة. يرجى المحاولة مرة أخرى أو تنزيل الملف.')
                      const target = e.target as HTMLImageElement
                      target.style.display = 'none'
                    }}
                  />
                </div>
              )}
              {viewingFile.type === 'text' && (
                <div className="w-full h-full min-h-[400px] sm:min-h-[600px]">
                  <iframe
                    src={viewingFile.url}
                    className="w-full h-full rounded-lg border"
                    style={{ borderColor: 'var(--color-border)' }}
                    title={viewingFile.title}
                    onLoad={() => {
                      // Check if iframe loaded successfully
                      const iframe = document.querySelector('iframe[title="' + viewingFile.title + '"]') as HTMLIFrameElement
                      if (iframe) {
                        try {
                          const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document
                          if (!iframeDoc) {
                            console.warn('Cannot access iframe content - CORS issue')
                          }
                        } catch (e) {
                          console.warn('CORS error accessing iframe:', e)
                        }
                      }
                    }}
                    onError={() => {
                      toast.error('فشل تحميل الملف النصي. يرجى المحاولة مرة أخرى أو تنزيل الملف.')
                    }}
                  />
                </div>
              )}
              {viewingFile.type === 'video' && (
                <div className="flex items-center justify-center h-full min-h-[400px]">
                  <video
                    src={viewingFile.url}
                    controls
                    className="max-w-full max-h-full rounded-lg"
                    style={{ maxHeight: 'calc(95vh - 120px)' }}
                    onError={() => {
                      toast.error('فشل تحميل الفيديو. يرجى المحاولة مرة أخرى أو تنزيل الملف.')
                    }}
                  >
                    {t('projects.archived.deliverables.videoNotSupported') || 'متصفحك لا يدعم عرض الفيديو'}
                  </video>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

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
    </div>
  )
}

