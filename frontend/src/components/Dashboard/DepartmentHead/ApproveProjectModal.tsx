import { useQueryClient,useMutation } from 'react-query'
import React, { useState } from 'react'
import toast from 'react-hot-toast'
import { useTranslation } from '../../../i18n/useTranslation'
import { GraduationProjectDto } from '../../../types/graduationProject'
import { projectProposalsService } from '../../../services/projectProposalsService'
import { X, CheckSquare, Search, AlertCircle, Check, XCircle } from 'lucide-react'
// import UpdateConfirmModal from '../Common/UpdateConfirmModal'
interface ApproveProjectModalProps {
    isOpen: boolean
    onClose: () => void
    projects: GraduationProjectDto[]
    onSuccess: () => void
}

export const ApproveProjectModal: React.FC<ApproveProjectModalProps> = ({
    isOpen,
    onClose,
    projects,
    onSuccess
}) => {
    const [action, setAction] = useState<'approve' | 'reject' | null>(null)
    const [reason, setReason] = useState('')
    const [proposalIds, setProposalIds] = useState<string>('')

    const { t } = useTranslation()
    const [loading, setLoading] = useState<string | null>(null)
    const [searchTerm, setSearchTerm] = useState('')
      const queryClient = useQueryClient()
    // const [isModalOpen, setIsModalOpen] = useState(false)

 const approveMutation = useMutation(
    ({ proposalId }: { proposalId: string }) =>
      projectProposalsService.approve(proposalId, { proposalId }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('myProjects')
        queryClient.invalidateQueries('allStaff')
        queryClient.invalidateQueries('allStudents')
        toast.success('تمت الموافقة المبدئية على الفكرة. في انتظار موافقة المشرف')
        onClose()
      },
      onError: (error: any) => {
        const errorMessage = error?.response?.data?.message || error?.response?.data?.title || 'حدث خطأ أثناء الموافقة'
        toast.error(errorMessage)
      },
    }
  )

  const rejectMutation = useMutation(
    ({ proposalId, reason }: { proposalId: string; reason?: string }) =>
      projectProposalsService.reject(proposalId, { proposalId, reason }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('myProjects')
        queryClient.invalidateQueries('allStaff')
        queryClient.invalidateQueries('allStudents')
        toast.success('تم رفض الفكرة')
        onClose()
      },
      onError: (error: any) => {
        const errorMessage = error?.response?.data?.message || error?.response?.data?.title || 'حدث خطأ أثناء الرفض'
        toast.error(errorMessage)
      },
    }
  )

     if (!isOpen) {
    return (
      <div style={{ display: 'none' }} />
    )
  }
    // Filter projects that need approval (Submitted or UnderReview)
    const projectsPendingApproval = projects.filter(p =>
        p.status === 'Submitted' || p.status === 'UnderReview'
    )
    projectsPendingApproval
    // Filter projects based on search
    const filteredProjects = projectsPendingApproval.filter(p =>
        p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.studentName?.toLowerCase().includes(searchTerm.toLowerCase())
    )

   

  const handleApproveSubmit = async (e: React.FormEvent,proposalId: string ) => {
    e.preventDefault()

    // if (!departmentHeadId) {
    //   toast.error('لم يتم العثور على معرف رئيس القسم. يرجى تسجيل الدخول مرة أخرى')
    //   return
    // }

    
      await approveMutation.mutateAsync({
        proposalId:proposalId
      })
    
  }

  const handleRejectSubmit = async (e: React.FormEvent,proposalId: string ) => {
    e.preventDefault()

    // if (!departmentHeadId) {
    //   toast.error('لم يتم العثور على معرف رئيس القسم. يرجى تسجيل الدخول مرة أخرى')
    //   return
    // }


      await rejectMutation.mutateAsync({
        proposalId: proposalId,
        reason: reason || undefined
      })
    
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // if (!departmentHeadId) {
    //   toast.error('لم يتم العثور على معرف رئيس القسم. يرجى تسجيل الدخول مرة أخرى')
    //   return
    // }

    if (action === 'approve' && proposalIds != null) {
      await approveMutation.mutateAsync({
        proposalId:proposalIds
      })
    } else if (action === 'reject' && proposalIds != null) {
      await rejectMutation.mutateAsync({
        proposalId: proposalIds,
        reason: reason || undefined
      })
    }
  }
    // const handleApprove = async (projectId: string,projectProposalId?: string ) => {
    //    // if (!confirm(t('dashboard.departmentHead.confirmApprove'))) return

    //     setLoading(projectId)
    //     try {
    //         proposalId
    //         await projectProposalsService.approve(projectId, projectProposalId)
    //         onSuccess()
    //     } catch (error) {
    //         console.error('Failed to approve project', error)
    //     } finally {
    //         setLoading(null)
    //     }
    // }

    // const handleReject = async (projectId: string, projectProposalId?: string ) => {
    //     //if (!confirm(t('dashboard.departmentHead.confirmReject'))) return

    //     setLoading(projectId)
    //     try {
    //         await projectProposalsService.approve(projectId, projectProposalId)
    //         onSuccess()
    //     } catch (error) {
    //         console.error('Failed to reject project', error)
    //     } finally {
    //         setLoading(null)
    //     }
    // }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-3xl max-h-[80vh] flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-800">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-success/10 rounded-lg text-success">
                            <CheckSquare className="w-6 h-6" style={{ color: 'var(--color-success)' }} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                {t('dashboard.departmentHead.actions.approveProject')}
                            </h2>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                {projectsPendingApproval.length} مشاريع بانتظار الموافقة
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
                    >
                        <X className="w-5 h-5 text-gray-500" />
                    </button>
                </div>

                {/* Search */}
                <div className="p-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50">
                    <div className="relative">
                        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="بحث عن مشروع أو طالب..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-4 pr-10 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-success/50 outline-none"
                        />
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                    {filteredProjects.length === 0 ? (
                        <div className="text-center py-12 text-gray-500">
                            <AlertCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                            <p>لا توجد مشاريع بانتظار الموافقة حالياً</p>
                        </div>
                    ) : (
                        filteredProjects.map(project => (
                            <form 
                             key={project.id}
                            onSubmit={handleSubmit} className="p-6 space-y-6">
                            <div
                               
                                className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-xl border border-gray-200 dark:border-gray-800 hover:border-success/50 hover:shadow-md transition-all bg-white dark:bg-gray-800"
                            >
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                        <h3 className="font-bold text-gray-900 dark:text-white">
                                            {project.title}
                                        </h3>
                                        <span className={`text-xs px-2 py-0.5 rounded-full ${project.status === 'Submitted' ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'
                                            }`}>
                                            {project.status === 'Submitted' ? 'تم التقديم' : 'قيد المراجعة'}
                                        </span>
                                    </div>
                                    <p className="text-sm text-gray-500 mb-1">
                                        الطالب: {project.studentName || 'غير محدد'}
                                    </p>
                                    <p className="text-xs text-gray-400 line-clamp-2">
                                        {project.description}
                                    </p>
                                </div>

                                <div className="flex items-center gap-2 w-full sm:w-auto">
                                    <button
                                        onClick={() => {() => {
                                           
                                            setAction('reject')
                                            setProposalIds(project.projectProposalId!)
                                        }}}
                                        disabled={loading === project.id}
                                        className="flex-1 sm:flex-none px-3 py-2 border border-red-200 text-red-600 hover:bg-red-50 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-1"
                                    >
                                        <XCircle className="w-4 h-4" />
                                        رفض
                                    </button>

                                    <button
                                        onClick={() => {
                                            setAction('approve')
                                            setProposalIds(project.projectProposalId!)
                                        }}
                                        disabled={loading === project.id}
                                        className="flex-1 sm:flex-none px-4 py-2 bg-green-600 text-white hover:bg-green-700 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-1"
                                        style={{ backgroundColor: 'var(--color-success)' }}
                                    >
                                        {loading === project.id ? (
                                            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        ) : (
                                            <Check className="w-4 h-4" />
                                        )}
                                        موافقة
                                    </button>
                                </div>
                            </div>
                            </form>
                        ))
                    )}
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-gray-200 dark:border-gray-800 flex justify-end">
                    <button
                        onClick={onClose}
                        className="px-6 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                    >
                        إغلاق
                    </button>
                </div>
            </div>
        </div>
    )
}
