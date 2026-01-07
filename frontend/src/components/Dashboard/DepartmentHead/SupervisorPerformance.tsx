import React from 'react'
import { useTranslation } from '../../../i18n/useTranslation'

interface SupervisorPerformanceProps {
    supervisors: Array<{
        id: string
        name: string
        projectCount: number
        completionRate: number
        status: string
    }>
}

export const SupervisorPerformance: React.FC<SupervisorPerformanceProps> = ({ supervisors }) => {
    const { t } = useTranslation()

    // Mock data for now if empty, to show UI
    const displaySupervisors = supervisors.length > 0 ? supervisors : [
        { id: '1', name: 'Dr. Ahmed', projectCount: 5, completionRate: 80, status: 'Good' },
        { id: '2', name: 'Dr. Sarah', projectCount: 8, completionRate: 40, status: 'Warning' },
        { id: '3', name: 'Dr. Mohammed', projectCount: 3, completionRate: 95, status: 'Good' },
    ]

    const getStatusBadge = (status: string) => {
        const styles = {
            Good: { bg: 'var(--color-success-soft)', color: 'var(--color-success)' },
            Warning: { bg: 'var(--color-warning-soft)', color: 'var(--color-warning)' },
            Danger: { bg: 'var(--color-danger-soft)', color: 'var(--color-danger)' },
        }[status] || { bg: 'gray', color: 'white' }

        return (
            <span
                className="px-2 py-1 rounded-full text-xs font-medium"
                style={{ backgroundColor: styles.bg, color: styles.color }}
            >
                {t(`dashboard.departmentHead.performance.${status}`)}
            </span>
        )
    }

    return (
        <div className="card p-6 rounded-xl border" style={{ borderColor: 'var(--color-border)' }}>
            <h3 className="text-lg font-bold mb-6" style={{ color: 'var(--color-text)' }}>
                {t('dashboard.departmentHead.supervisorPerformance')}
            </h3>

            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left rtl:text-right">
                    <thead className="text-xs uppercase bg-gray-50 dark:bg-gray-800" style={{ color: 'var(--color-muted)' }}>
                        <tr>
                            <th className="px-4 py-3 rounded-s-lg">{t('dashboard.departmentHead.supervisorName')}</th>
                            <th className="px-4 py-3">{t('dashboard.departmentHead.projectCount')}</th>
                            <th className="px-4 py-3">{t('dashboard.departmentHead.completionRate')}</th>
                            <th className="px-4 py-3 rounded-e-lg">{t('dashboard.departmentHead.statusLabel')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {displaySupervisors.map((supervisor) => (
                            <tr key={supervisor.id} className="border-b last:border-0" style={{ borderColor: 'var(--color-border)' }}>
                                <td className="px-4 py-3 font-medium" style={{ color: 'var(--color-text)' }}>
                                    {supervisor.name}
                                </td>
                                <td className="px-4 py-3" style={{ color: 'var(--color-text)' }}>
                                    {supervisor.projectCount}
                                </td>
                                <td className="px-4 py-3">
                                    <div className="flex items-center gap-2">
                                        <div className="w-16 h-1.5 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden">
                                            <div
                                                className="h-full rounded-full bg-blue-500"
                                                style={{ width: `${supervisor.completionRate}%` }}
                                            />
                                        </div>
                                        <span className="text-xs text-gray-500">{supervisor.completionRate}%</span>
                                    </div>
                                </td>
                                <td className="px-4 py-3">
                                    {getStatusBadge(supervisor.status)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
