import React from 'react'
import { useTranslation } from '../../../i18n/useTranslation'
import {
    BookOpen,
    Activity,
    AlertTriangle,
    CheckCircle,
    Users,
    UserCheck
} from 'lucide-react'

interface KPIsSectionProps {
    stats: {
        totalProjects: number
        activeProjects: number
        delayedProjects: number
        readyForDefense: number
        totalStudents: number
        totalSupervisors: number
    }
}

export const KPIsSection: React.FC<KPIsSectionProps> = ({ stats }) => {
    const { t } = useTranslation()

    const kpis = [
        {
            title: t('dashboard.departmentHead.totalProjects'),
            value: stats.totalProjects,
            icon: BookOpen,
            color: 'var(--color-primary)',
            bgColor: 'var(--color-primary-soft)',
        },
        {
            title: t('dashboard.departmentHead.activeProjects'),
            value: stats.activeProjects,
            icon: Activity,
            color: 'var(--color-info)',
            bgColor: 'var(--color-info-soft)',
        },
        {
            title: t('dashboard.departmentHead.delayedProjects'),
            value: stats.delayedProjects,
            icon: AlertTriangle,
            color: 'var(--color-danger)',
            bgColor: 'var(--color-danger-soft)',
        },
        {
            title: t('dashboard.departmentHead.readyForDefense'),
            value: stats.readyForDefense,
            icon: CheckCircle,
            color: 'var(--color-success)',
            bgColor: 'var(--color-success-soft)',
        },
        {
            title: t('dashboard.departmentHead.totalStudents'),
            value: stats.totalStudents,
            icon: Users,
            color: 'var(--color-warning)',
            bgColor: 'var(--color-warning-soft)',
        },
        {
            title: t('dashboard.departmentHead.totalSupervisors'),
            value: stats.totalSupervisors,
            icon: UserCheck,
            color: 'var(--color-accent)',
            bgColor: 'var(--color-accent-soft)',
        },
    ]

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            {kpis.map((kpi, index) => {
                const Icon = kpi.icon
                return (
                    <div
                        key={index}
                        className="card p-4 rounded-xl border transition-all hover:shadow-lg cursor-pointer"
                        style={{ borderColor: 'var(--color-border)' }}
                    >
                        <div className="flex items-center justify-between mb-2">
                            <div className="p-2 rounded-lg" style={{ backgroundColor: kpi.bgColor }}>
                                <Icon className="w-5 h-5" style={{ color: kpi.color }} />
                            </div>
                            <span className="text-2xl font-bold" style={{ color: 'var(--color-text)' }}>
                                {kpi.value}
                            </span>
                        </div>
                        <p className="text-sm font-medium" style={{ color: 'var(--color-muted)' }}>
                            {kpi.title}
                        </p>
                    </div>
                )
            })}
        </div>
    )
}
