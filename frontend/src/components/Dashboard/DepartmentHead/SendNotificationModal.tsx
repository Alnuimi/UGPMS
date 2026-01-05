import React, { useState } from 'react'
import { useTranslation } from '../../../i18n/useTranslation'
import { GraduationProjectDto } from '../../../types/graduationProject'
import { UniversityStaffDto } from '../../../types/universityStaff'
import { StudentDto } from '../../../types/student'
import { notificationsService } from '../../../services/notificationsService'
import { X, Send, Users, User, AlertCircle } from 'lucide-react'

interface SendNotificationModalProps {
    isOpen: boolean
    onClose: () => void
    projects: GraduationProjectDto[]
    staff: UniversityStaffDto[]
    students: StudentDto[]
    onSuccess: () => void
}

type RecipientType = 'all_students' | 'all_supervisors' | 'specific_project' | 'specific_supervisor'

export const SendNotificationModal: React.FC<SendNotificationModalProps> = ({
    isOpen,
    onClose,
    projects,
    staff,
    students,
    onSuccess
}) => {
    const { t } = useTranslation()
    const [loading, setLoading] = useState(false)
    const [recipientType, setRecipientType] = useState<RecipientType>('all_students')
    const [selectedId, setSelectedId] = useState('')
    const [title, setTitle] = useState('')
    const [message, setMessage] = useState('')
    const [error, setError] = useState('')

    if (!isOpen) return null

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!title.trim() || !message.trim()) {
            setError(t('dashboard.departmentHead.actionsCards.sendNotification.messages.validation'))
            return
        }

        setLoading(true)
        setError('')

        try {
            let userIds: string[] = []

            switch (recipientType) {
                case 'all_students':
                    // Use all student IDs from students list
                    userIds = students
                        .map(s => s.id)
                        .filter(id => id && id !== '00000000-0000-0000-0000-000000000000')
                    break
                case 'all_supervisors':
                    // Collect all unique supervisor staff IDs directly from projects
                    userIds = Array.from(new Set(
                        projects.flatMap(p => p.supervisors?.map(s => s.staffId) || [])
                    )).filter(id => id && id !== '00000000-0000-0000-0000-000000000000')
                    break
                case 'specific_project':
                    const project = projects.find(p => p.id === selectedId)
                    if (project && project.teamId && project.teamId !== '00000000-0000-0000-0000-000000000000') {
                        try {
                            // Fetch team details to get member IDs
                            const { teamsService } = await import('../../../services/teamsService')
                            const team = await teamsService.getById(project.teamId)
                            if (team && team.members && team.members.length > 0) {
                                userIds = team.members
                                    .map(m => m.studentId)
                                    .filter(id => id && id !== '00000000-0000-0000-0000-000000000000')
                            }
                        } catch (err) {
                            console.error('Failed to fetch team', err)
                            setError(t('dashboard.departmentHead.actionsCards.sendNotification.messages.errorGetTeam'))
                            setLoading(false)
                            return
                        }
                    }
                    break
                case 'specific_supervisor':
                    // selectedId is the staff ID from the dropdown
                    if (selectedId && selectedId !== '00000000-0000-0000-0000-000000000000') {
                        userIds = [selectedId]
                    }
                    break
            }

            if (userIds.length === 0) {
                setError(t('dashboard.departmentHead.actionsCards.sendNotification.messages.usersNotSelected'))
                setLoading(false)
                return
            }

            await notificationsService.send({
                userIds,
                title,
                message,
                type: 'General'
            })

            onSuccess()
            onClose()
            // Reset form
            setTitle('')
            setMessage('')
            setRecipientType('all_students')
            setSelectedId('')
        } catch (err) {
            console.error('Failed to send notification', err)
            setError(t('dashboard.departmentHead.actionsCards.sendNotification.messages.falidSendNotification'))
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-2xl flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-800">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-warning/10 rounded-lg text-warning">
                            <Send className="w-6 h-6" style={{ color: 'var(--color-warning)' }} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                {t('dashboard.departmentHead.actions.sendNotification')}
                            </h2>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                               {t('dashboard.departmentHead.actionsCards.sendNotification.description')}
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

                {/* Content */}
                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {error && (
                        <div className="p-4 bg-red-50 text-red-600 rounded-lg flex items-center gap-2 text-sm">
                            <AlertCircle className="w-4 h-4" />
                            {error}
                        </div>
                    )}

                    {/* Recipient Selection */}
                    <div className="space-y-3">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                           {t('dashboard.departmentHead.actionsCards.sendNotification.questionToSend')}
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <button
                                type="button"
                                onClick={() => setRecipientType('all_students')}
                                className={`p-3 rounded-lg border text-right transition-all flex items-center gap-3 ${recipientType === 'all_students'
                                    ? 'border-primary bg-primary/5 ring-1 ring-primary'
                                    : 'border-gray-200 dark:border-gray-700 hover:border-primary/50'
                                    }`}
                                style={recipientType === 'all_students' ? { borderColor: 'var(--color-primary)' } : {}}
                            >
                                <Users className="w-5 h-5 text-gray-500" />
                                <span className="text-sm font-medium">{t('dashboard.departmentHead.actionsCards.sendNotification.allStudent')}</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setRecipientType('all_supervisors')}
                                className={`p-3 rounded-lg border text-right transition-all flex items-center gap-3 ${recipientType === 'all_supervisors'
                                    ? 'border-primary bg-primary/5 ring-1 ring-primary'
                                    : 'border-gray-200 dark:border-gray-700 hover:border-primary/50'
                                    }`}
                                style={recipientType === 'all_supervisors' ? { borderColor: 'var(--color-primary)' } : {}}
                            >
                                <User className="w-5 h-5 text-gray-500" />
                                <span className="text-sm font-medium">{t('dashboard.departmentHead.actionsCards.sendNotification.allSupervisors')}</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setRecipientType('specific_project')}
                                className={`p-3 rounded-lg border text-right transition-all flex items-center gap-3 ${recipientType === 'specific_project'
                                    ? 'border-primary bg-primary/5 ring-1 ring-primary'
                                    : 'border-gray-200 dark:border-gray-700 hover:border-primary/50'
                                    }`}
                                style={recipientType === 'specific_project' ? { borderColor: 'var(--color-primary)' } : {}}
                            >
                                <Users className="w-5 h-5 text-gray-500" />
                                <span className="text-sm font-medium">{t('dashboard.departmentHead.actionsCards.sendNotification.specificProject')}</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setRecipientType('specific_supervisor')}
                                className={`p-3 rounded-lg border text-right transition-all flex items-center gap-3 ${recipientType === 'specific_supervisor'
                                    ? 'border-primary bg-primary/5 ring-1 ring-primary'
                                    : 'border-gray-200 dark:border-gray-700 hover:border-primary/50'
                                    }`}
                                style={recipientType === 'specific_supervisor' ? { borderColor: 'var(--color-primary)' } : {}}
                            >
                                <User className="w-5 h-5 text-gray-500" />
                                <span className="text-sm font-medium">{t('dashboard.departmentHead.actionsCards.sendNotification.specificSupervisor')}</span>
                            </button>
                        </div>
                    </div>

                    {/* Specific Selection Dropdown */}
                    {recipientType === 'specific_project' && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                {t('dashboard.departmentHead.actionsCards.sendNotification.selectProject')} 
                            </label>
                            <select
                                value={selectedId}
                                onChange={(e) => setSelectedId(e.target.value)}
                                className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary/50 outline-none"
                                required
                            >
                                <option value="">{t('dashboard.departmentHead.actionsCards.sendNotification.select')}</option>
                                {projects.map(p => (
                                    <option key={p.id} value={p.id}>{p.title}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    {recipientType === 'specific_supervisor' && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                               {t('dashboard.departmentHead.actionsCards.sendNotification.selectSupervisor')}
                            </label>
                            <select
                                value={selectedId}
                                onChange={(e) => setSelectedId(e.target.value)}
                                className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary/50 outline-none"
                                required
                            >
                                <option value="">{t('dashboard.departmentHead.actionsCards.sendNotification.select')}</option>
                                {staff.map(s => (
                                    <option key={s.id} value={s.id}>{s.name}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    {/* Message Details */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                           {t('dashboard.departmentHead.actionsCards.sendNotification.titleNotfifcation')}
                        </label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary/50 outline-none"
                            placeholder={t('dashboard.departmentHead.actionsCards.sendNotification.placeholderNotification')}
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            {t('dashboard.departmentHead.actionsCards.sendNotification.messageBody')}
                        </label>
                        <textarea
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            rows={4}
                            className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary/50 outline-none resize-none"
                            placeholder={t('dashboard.departmentHead.actionsCards.sendNotification.placeholderMessage')}
                            required
                        />
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-800">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                        >
                            {t('dashboard.departmentHead.actionsCards.common.cancel')}
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-6 py-2 bg-warning text-white hover:bg-warning-dark rounded-lg font-medium transition-colors flex items-center gap-2"
                            style={{ backgroundColor: 'var(--color-warning)' }}
                        >
                            {loading ? (
                                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <Send className="w-4 h-4" />
                            )}
                            {t('dashboard.departmentHead.actionsCards.sendNotification.send')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
