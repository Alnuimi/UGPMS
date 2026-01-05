import { useTranslation } from '../../../i18n/useTranslation'
import { Activity, Users, Server, AlertTriangle, Clock } from 'lucide-react'
import { SystemHealth } from '../../../services/systemHealthService'

interface Props {
    health: SystemHealth
}

export const SystemHealthSection = ({ health }: Props) => {
    const { t } = useTranslation()

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Online': return 'var(--color-success)'
            case 'Degraded': return 'var(--color-warning)'
            case 'Down': return 'var(--color-danger)'
            default: return 'var(--color-muted)'
        }
    }

    const cards = [
        {
            title: t('adminDashboard.health.status'),
            value: t(`adminDashboard.health.status_${health.status}`),
            icon: Server,
            color: getStatusColor(health.status)
        },
        {
            title: t('adminDashboard.health.activeUsers'),
            value: health.activeUsers,
            icon: Users,
            color: 'var(--color-primary)'
        },
        {
            title: t('adminDashboard.health.dailyOps'),
            value: health.dailyOperations,
            icon: Activity,
            color: 'var(--color-info)'
        },
        {
            title: t('adminDashboard.health.errors'),
            value: health.criticalErrors,
            icon: AlertTriangle,
            color: health.criticalErrors > 0 ? 'var(--color-danger)' : 'var(--color-success)'
        },
        {
            title: t('adminDashboard.health.responseTime'),
            value: `${health.responseTime}ms`,
            icon: Clock,
            color: health.responseTime > 200 ? 'var(--color-warning)' : 'var(--color-success)'
        }
    ]

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {cards.map((card, index) => {
                const Icon = card.icon
                return (
                    <div
                        key={index}
                        className="card p-4 rounded-xl shadow-sm hover:shadow-md transition-all border border-[var(--color-border)]"
                    >
                        <div className="flex items-center justify-between mb-2">
                            <div className="p-2 rounded-lg" style={{ backgroundColor: `${card.color}20` }}>
                                <Icon size={20} style={{ color: card.color }} />
                            </div>
                        </div>
                        <h3 className="text-sm text-[var(--color-muted)] mb-1">{card.title}</h3>
                        <p className="text-xl font-bold" style={{ color: 'var(--color-text)' }}>{card.value}</p>
                    </div>
                )
            })}
        </div>
    )
}
