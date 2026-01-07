import { useTranslation } from '../../../i18n/useTranslation'
import { Activity, User, Settings, Trash2, Edit } from 'lucide-react'
import { SensitiveActivity } from '../../../services/securityService'

interface Props {
    activities: SensitiveActivity[]
}

export const SensitiveActivitiesSection = ({ activities }: Props) => {
    const { t } = useTranslation()

    const getActionIcon = (action: string) => {
        if (action.includes('Delete')) return <Trash2 size={16} className="text-[var(--color-danger)]" />
        if (action.includes('Edit') || action.includes('Update')) return <Edit size={16} className="text-[var(--color-warning)]" />
        if (action.includes('User')) return <User size={16} className="text-[var(--color-primary)]" />
        return <Settings size={16} className="text-[var(--color-muted)]" />
    }

    return (
        <div className="card p-6 rounded-xl shadow-sm border border-[var(--color-border)]">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Activity size={20} className="text-[var(--color-primary)]" />
                {t('adminDashboard.activities.title')}
            </h2>

            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left rtl:text-right">
                    <thead className="text-xs text-[var(--color-muted)] uppercase bg-[var(--color-surface-2)]">
                        <tr>
                            <th className="px-4 py-3 rounded-s-lg">{t('adminDashboard.activities.actor')}</th>
                            <th className="px-4 py-3">{t('adminDashboard.activities.action')}</th>
                            <th className="px-4 py-3">{t('adminDashboard.activities.target')}</th>
                            <th className="px-4 py-3">{t('adminDashboard.activities.time')}</th>
                            <th className="px-4 py-3 rounded-e-lg">{t('adminDashboard.activities.status')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {activities.map((activity) => (
                            <tr key={activity.id} className="border-b border-[var(--color-border)] hover:bg-[var(--color-surface-2)] transition-colors">
                                <td className="px-4 py-3 font-medium">{activity.actor}</td>
                                <td className="px-4 py-3 flex items-center gap-2">
                                    {getActionIcon(activity.action)}
                                    {activity.action}
                                </td>
                                <td className="px-4 py-3 text-[var(--color-muted)]">{activity.target}</td>
                                <td className="px-4 py-3 text-[var(--color-muted)]">
                                    {new Date(activity.timestamp).toLocaleString()}
                                </td>
                                <td className="px-4 py-3">
                                    <span
                                        className={`px-2 py-1 rounded-full text-xs ${activity.status === 'Success'
                                            ? 'bg-[var(--color-success-soft)] text-[var(--color-success)]'
                                            : 'bg-[var(--color-danger-soft)] text-[var(--color-danger)]'
                                            }`}
                                    >
                                        {activity.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
