import { useTranslation } from '../../../i18n/useTranslation'
import { Shield, Key, UserCheck, Lock } from 'lucide-react'

interface Props {
    stats: {
        totalRoles: number
        totalPermissions: number
        assignedRolesCount: number
        emptyRolesCount: number
    }
}

export const RolesOverviewSection = ({ stats }: Props) => {
    const { t } = useTranslation()

    return (
        <div className="card p-8 rounded-xl shadow-sm border border-[var(--color-border)]">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Shield size={20} className="text-[var(--color-primary)]" />
                {t('adminDashboard.roles.title')}
            </h2>

            <div className="grid grid-cols-2 gap-10">
                <div className="p-6 rounded-lg bg-[var(--color-surface-2)]">
                    <div className="flex items-center gap-2 mb-2 text-[var(--color-muted)]">
                        <Shield size={16} />
                        <span className="text-sm">{t('adminDashboard.roles.totalRoles')}</span>
                    </div>
                    <p className="text-2xl font-bold">{stats.totalRoles}</p>
                </div>

                <div className="p-6 rounded-lg bg-[var(--color-surface-2)]">
                    <div className="flex items-center gap-2 mb-2 text-[var(--color-muted)]">
                        <Key size={16} />
                        <span className="text-sm">{t('adminDashboard.roles.totalPermissions')}</span>
                    </div>
                    <p className="text-2xl font-bold">{stats.totalPermissions}</p>
                </div>

                <div className="p-6 rounded-lg bg-[var(--color-surface-2)]">
                    <div className="flex items-center gap-2 mb-2 text-[var(--color-muted)]">
                        <UserCheck size={16} />
                        <span className="text-sm">{t('adminDashboard.roles.assignedRoles')}</span>
                    </div>
                    <p className="text-2xl font-bold">{stats.assignedRolesCount}</p>
                </div>

                <div className="p-6 rounded-lg bg-[var(--color-surface-2)]">
                    <div className="flex items-center gap-2 mb-2 text-[var(--color-muted)]">
                        <Lock size={16} />
                        <span className="text-sm">{t('adminDashboard.roles.emptyRoles')}</span>
                    </div>
                    <p className="text-2xl font-bold">{stats.emptyRolesCount}</p>
                </div>
            </div>
        </div>
    )
}
