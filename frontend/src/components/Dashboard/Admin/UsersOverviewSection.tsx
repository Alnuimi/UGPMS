import { useTranslation } from '../../../i18n/useTranslation'
import { Users, UserX, UserCheck, Shield } from 'lucide-react'
import { UsersOverview } from '../../../services/systemHealthService'

interface Props {
    stats: UsersOverview
}

export const UsersOverviewSection = ({ stats }: Props) => {
    const { t } = useTranslation()

    return (
        <div className="card p-6 rounded-xl shadow-sm border border-[var(--color-border)] h-full">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Users size={20} className="text-[var(--color-primary)]" />
                {t('adminDashboard.users.title')}
            </h2>

            <div className="space-y-4">
                <div className="flex items-center justify-between p-3 rounded-lg bg-[var(--color-surface-2)]">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-[var(--color-primary)] rounded-full text-white">
                            <Users size={16} />
                        </div>
                        <span className="font-medium">{t('adminDashboard.users.total')}</span>
                    </div>
                    <span className="text-xl font-bold">{stats.totalUsers}</span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bg-[var(--color-surface-2)]">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-[var(--color-danger)] rounded-full text-white">
                            <UserX size={16} />
                        </div>
                        <span className="font-medium">{t('adminDashboard.users.suspended')}</span>
                    </div>
                    <span className="text-xl font-bold text-[var(--color-danger)]">{stats.suspendedUsers}</span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bg-[var(--color-surface-2)]">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-[var(--color-warning)] rounded-full text-white">
                            <UserCheck size={16} />
                        </div>
                        <span className="font-medium">{t('adminDashboard.users.inactive')}</span>
                    </div>
                    <span className="text-xl font-bold text-[var(--color-warning)]">{stats.inactiveUsers}</span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bg-[var(--color-surface-2)]">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-[var(--color-accent)] rounded-full text-white">
                            <Shield size={16} />
                        </div>
                        <span className="font-medium">{t('adminDashboard.users.admins')}</span>
                    </div>
                    <span className="text-xl font-bold text-[var(--color-accent)]">{stats.activeAdmins}</span>
                </div>
            </div>
        </div>
    )
}
