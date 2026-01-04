import React from 'react'
import { useTranslation } from '../../../i18n/useTranslation'

interface ProjectsStatusChartProps {
    distribution: {
        inProgress: number
        pendingApproval: number
        pendingCommittee: number
        completed: number
        delayed: number
    }
}

export const ProjectsStatusChart: React.FC<ProjectsStatusChartProps> = ({ distribution }) => {
    const { t } = useTranslation()

    const total = Object.values(distribution).reduce((a, b) => a + b, 0)

    const getPercentage = (value: number) => total > 0 ? (value / total) * 100 : 0

    const items = [
        { label: t('dashboard.departmentHead.status.inProgress'), value: distribution.inProgress, color: 'var(--color-primary)', percent: getPercentage(distribution.inProgress) },
        { label: t('dashboard.departmentHead.status.pendingApproval'), value: distribution.pendingApproval, color: 'var(--color-warning)', percent: getPercentage(distribution.pendingApproval) },
        { label: t('dashboard.departmentHead.status.pendingCommittee'), value: distribution.pendingCommittee, color: 'var(--color-info)', percent: getPercentage(distribution.pendingCommittee) },
        { label: t('dashboard.departmentHead.status.completed'), value: distribution.completed, color: 'var(--color-success)', percent: getPercentage(distribution.completed) },
        { label: t('dashboard.departmentHead.status.delayed'), value: distribution.delayed, color: 'var(--color-danger)', percent: getPercentage(distribution.delayed) },
    ]

    return (
        <div className="card p-6 rounded-xl border h-full" style={{ borderColor: 'var(--color-border)' }}>
            <h3 className="text-lg font-bold mb-6" style={{ color: 'var(--color-text)' }}>
                {t('dashboard.departmentHead.projectStatusDistribution')}
            </h3>

            <div className="space-y-4">
                {items.map((item, index) => (
                    <div key={index} className="group">
                        <div className="flex justify-between text-sm mb-1">
                            <span style={{ color: 'var(--color-text)' }}>{item.label}</span>
                            <span className="font-medium" style={{ color: 'var(--color-muted)' }}>
                                {item.value} ({item.percent.toFixed(1)}%)
                            </span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
                            <div
                                className="h-full rounded-full transition-all duration-500"
                                style={{
                                    width: `${item.percent}%`,
                                    backgroundColor: item.color
                                }}
                            />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
