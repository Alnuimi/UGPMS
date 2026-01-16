import React, { useState } from 'react'
import { useTranslation } from '../../../i18n/useTranslation'
import { GraduationProjectDto } from '../../../types/graduationProject'
import { UniversityStaffDto } from '../../../types/universityStaff'
import { graduationProjectsService } from '../../../services/graduationProjectsService'
import { X, UserPlus, Search, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import {useMutation} from 'react-query'
interface AssignSupervisorModalProps {
    isOpen: boolean
    onClose: () => void
    projects: GraduationProjectDto[]
    staff: UniversityStaffDto[]
    onSuccess: () => void
}

export const AssignSupervisorModal: React.FC<AssignSupervisorModalProps> = ({
    isOpen,
    onClose,
    projects,
    staff,
    onSuccess
}) => {

    const messagesSystem = {
        command: {
            proposeSupervisor: 'messagesSystem.projects.graduationProjects.command.ProposeSupervisor.'
        },
        query: {
            proposeSupervisor: 'messagesSystem.projects.graduationProjects.query.ProposeSupervisor'
        }
    }
    const { t } = useTranslation()
    const [selectedStaffIds, setSelectedStaffIds] = useState<Record<string, string>>({})
    const [loading, setLoading] = useState<string | null>(null)
    const [searchTerm, setSearchTerm] = useState('')

    if (!isOpen) return null

    // Filter projects that don't have supervisors
    const projectsNeedingSupervisor = projects.filter(p => !p.supervisors || p.supervisors.length === 0)

    // Filter projects based on search
    const filteredProjects = projectsNeedingSupervisor.filter(p =>
        p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.studentName?.toLowerCase().includes(searchTerm.toLowerCase())
    )

    const assignMutation = useMutation(
       ({projectId, staffId}: {projectId: string,staffId: string }) =>  graduationProjectsService.proposeSupervisor(projectId, {
                projectId,
                supervisorStaffId: staffId
            }),
            {
                onSuccess: ()=>{ 
                    
                    onSuccess()
                    toast.success(t('projectLifecycle.step.proposeSupervisor.messages.proposeSupervisorSuccess'))
                },
                onError: (error: any) => {
                    const errSystem = `${messagesSystem.command.proposeSupervisor}${error?.response?.data?.error?.code}`
                    const translated = t(errSystem)
                    const errorMessage =
                    translated !== errSystem
                    ? translated
                    : error?.response?.data?.error?.message ||
                        error?.response?.data?.message || 
                       t('projectLifecycle.step.proposeSupervisor.messages.proposeSupervisorError')|| 'حدث خطأ اثناء اقتراح هذا المشرف'
                    toast.error(errorMessage)
                 },
            }



    )
    // const handleAssign = async (projectId: string) => {
    //     const staffId = selectedStaffIds[projectId]
    //     if (!staffId) return

    //     setLoading(projectId)
    //     try {
    //         await graduationProjectsService.proposeSupervisor(projectId, {
    //             projectId,
    //             supervisorStaffId: staffId
    //         })
    //         // Remove the project from the list locally or refresh
    //         onSuccess()
    //         // Clear selection
    //         const newSelected = { ...selectedStaffIds }
    //         delete newSelected[projectId]
    //         setSelectedStaffIds(newSelected)
    //     } catch (error) {
            
    //         console.error('Failed to assign supervisor', error)
    //     } finally {
    //         setLoading(null)
    //     }
    // }
    
    const handleAssign = async (projectId: string) => {
         const staffId = selectedStaffIds[projectId]
         if (!staffId) return
        setLoading(projectId)
               try {
                await assignMutation.mutateAsync({projectId, staffId});
          
           
            // Clear selection
            const newSelected = { ...selectedStaffIds }
            delete newSelected[projectId]
            setSelectedStaffIds(newSelected)
        } catch (error) {
            
            console.error('Failed to assign supervisor', error)
        } finally {
            setLoading(null)
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-3xl max-h-[80vh] flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-800">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg text-primary">
                            <UserPlus className="w-6 h-6" style={{ color: 'var(--color-primary)' }} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                {t('dashboard.departmentHead.actions.assignSupervisor')}
                            </h2>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                {projectsNeedingSupervisor.length} {t('dashboard.departmentHead.actionsCards.assignSupervisor.description')}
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
                            placeholder={t('dashboard.departmentHead.actionsCards.assignSupervisor.searchPlaceholder')}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-4 pr-10 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary/50 outline-none"
                        />
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                    {filteredProjects.length === 0 ? (
                        <div className="text-center py-12 text-gray-500">
                            <AlertCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                            <p>{t('dashboard.departmentHead.actionsCards.assignSupervisor.notFound')}</p>
                        </div>
                    ) : (
                        filteredProjects.map(project => (
                            <div
                                key={project.id}
                                className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-xl border border-gray-200 dark:border-gray-800 hover:border-primary/50 hover:shadow-md transition-all bg-white dark:bg-gray-800"
                            >
                                <div className="flex-1">
                                    <h3 className="font-bold text-gray-900 dark:text-white mb-1">
                                        {project.title}
                                    </h3>
                                    <p className="text-sm text-gray-500">
                                        {t('dashboard.departmentHead.actionsCards.assignSupervisor.teamName')}
                                         {project.studentName ||
                                           t('dashboard.departmentHead.actionsCards.assignSupervisor.notSepecifc')
                                           }
                                    </p>
                                </div>

                                <div className="flex items-center gap-3 w-full sm:w-auto">
                                    <select
                                        value={selectedStaffIds[project.id] || ''}
                                        onChange={(e) => setSelectedStaffIds(prev => ({ ...prev, [project.id]: e.target.value }))}
                                        className="flex-1 sm:w-64 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-sm focus:ring-2 focus:ring-primary/50 outline-none"
                                    >
                                        <option value="">{t('dashboard.departmentHead.actionsCards.assignSupervisor.selectSupervisor')}</option>
                                        {staff.map(s => (
                                            <option key={s.id} value={s.id}>
                                                {s.name} ({s.academicRank})
                                            </option>
                                        ))}
                                    </select>

                                    <button
                                        onClick={() => handleAssign(project.id)}
                                        disabled={!selectedStaffIds[project.id] || loading === project.id}
                                        className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed transition-colors min-w-[100px]"
                                        style={{ backgroundColor: 'var(--color-primary)' }}
                                    >
                                        {loading === project.id ? t('dashboard.departmentHead.actionsCards.assignSupervisor.selecting')
                                         : t('dashboard.departmentHead.actionsCards.assignSupervisor.select')}
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-gray-200 dark:border-gray-800 flex justify-end">
                    <button
                        onClick={onClose}
                        className="px-6 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                    >
                        {t('dashboard.departmentHead.actionsCards.common.close')}
                    </button>
                </div>
            </div>
        </div>
    )
}
