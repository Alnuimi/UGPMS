import { useQuery, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { graduationProjectsService } from '../../services/graduationProjectsService'
import { GraduationProjectDto, PROJECT_STATUSES } from '../../types/graduationProject'
import { GraduationCap, Users, UserCheck } from 'lucide-react'
import SupervisorApprovalModal from '../ProjectLifecycle/SupervisorApprovalModal'
import { useState, useMemo } from 'react'
import { getStaffIdFromToken } from '../../utils/jwtUtils'

export default function SupervisorProjectsPage() {
  const [selectedProject, setSelectedProject] = useState<GraduationProjectDto | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const queryClient = useQueryClient()

  // Get supervisor staff ID from JWT token
  const supervisorStaffId = useMemo(() => getStaffIdFromToken(), [])

  const { data: projects, isLoading } = useQuery(
    ['projectsPendingSupervisorApproval', supervisorStaffId],
    () => {
      if (!supervisorStaffId) {
        throw new Error('Supervisor staff ID not found')
      }
      return graduationProjectsService.getProjectsPendingSupervisorApproval(supervisorStaffId)
    },
    {
      enabled: !!supervisorStaffId,
      onError: (error: any) => {
        const errorMessage = error?.response?.data?.message || error?.response?.data?.title || 'حدث خطأ أثناء جلب المشاريع'
        toast.error(errorMessage)
      },
    }
  )

  const handleReview = (project: GraduationProjectDto) => {
    setSelectedProject(project)
    setIsModalOpen(true)
  }

  const handleModalClose = () => {
    setIsModalOpen(false)
    setSelectedProject(null)
    queryClient.invalidateQueries(['projectsPendingSupervisorApproval', supervisorStaffId])
    queryClient.invalidateQueries('graduationProjects')
  }

  if (!supervisorStaffId) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center bg-white p-8 rounded-xl shadow-lg max-w-md">
          <UserCheck className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">غير متاح</h3>
          <p className="text-gray-600 mb-4">يجب أن تكون عضو هيئة تدريس (Staff) للوصول إلى هذه الصفحة</p>
          <p className="text-sm text-gray-500">إذا كنت عضو هيئة تدريس ولم تتمكن من الوصول، يرجى الاتصال بالمسؤول</p>
        </div>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">جاري التحميل...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">المشاريع المطلوب الإشراف عليها</h2>
          <p className="text-gray-600">مراجعة وموافقة/رفض طلبات الإشراف على المشاريع</p>
        </div>
      </div>

      {/* Projects List */}
      {!projects || projects.length === 0 ? (
        <div className="text-center py-12 bg-gradient-to-br from-teal-50 to-cyan-50 rounded-xl border-2 border-dashed border-teal-200">
          <GraduationCap className="w-16 h-16 mx-auto text-teal-400 mb-4" />
          <h4 className="text-xl font-semibold text-gray-700 mb-2">لا توجد مشاريع معلقة</h4>
          <p className="text-gray-500">لا توجد مشاريع في انتظار موافقتك على الإشراف حالياً</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => {
            const statusInfo = PROJECT_STATUSES.find(s => s.value === project.status)
            return (
              <div
                key={project.id}
                className="card hover:shadow-lg transition-all border-2 hover:border-teal-300"
              >
                <div className="flex justify-between items-start mb-3">
                  <h4 className="text-lg font-bold text-gray-900 flex-1">{project.title}</h4>
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ml-2 ${
                    statusInfo?.value === 'Draft' ? 'bg-gray-100 text-gray-700' :
                    statusInfo?.value === 'Submitted' ? 'bg-blue-100 text-blue-700' :
                    statusInfo?.value === 'UnderReview' ? 'bg-yellow-100 text-yellow-700' :
                    statusInfo?.value === 'Approved' ? 'bg-green-100 text-green-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {statusInfo?.label || project.status}
                  </span>
                </div>
                
                <p className="text-gray-600 text-sm mb-4 line-clamp-3">{project.description}</p>
                
                <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                  <div className="flex items-center space-x-1 space-x-reverse">
                    <Users className="w-4 h-4" />
                    <span>{project.supervisors.length > 0 ? `${project.supervisors.length} مشرف` : 'لا يوجد مشرفين'}</span>
                  </div>
                  <span>{new Date(project.createdDate).toLocaleDateString('ar-SA')}</span>
                </div>

                <div className="flex items-center justify-end pt-4 border-t border-gray-200">
                  <button
                    onClick={() => handleReview(project)}
                    className="btn-primary text-sm px-4 py-2"
                  >
                    مراجعة
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Approval Modal */}
      {isModalOpen && selectedProject && (
        <SupervisorApprovalModal
          project={selectedProject}
          onClose={handleModalClose}
        />
      )}
    </div>
  )
}
