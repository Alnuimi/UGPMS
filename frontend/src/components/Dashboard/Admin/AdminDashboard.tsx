import { useTranslation } from '../../../i18n/useTranslation'
import { useAdminDashboardStats } from '../../../hooks/useAdminDashboardStats'
import { SystemHealthSection } from './SystemHealthSection'
import { RolesOverviewSection } from './RolesOverviewSection'
import { SecurityAlertsSection } from './SecurityAlertsSection'
import { SensitiveActivitiesSection } from './SensitiveActivitiesSection'
import { UsersOverviewSection } from './UsersOverviewSection'
import { QuickActionsSection } from './QuickActionsSection'

export const AdminDashboard = () => {
    const { t } = useTranslation()
    const {
        isLoading,
        systemHealth,
        rolesStats,
        sensitiveActivities,
        securityAlerts,
        usersOverview
    } = useAdminDashboardStats()

    if (isLoading || !systemHealth || !rolesStats || !sensitiveActivities || !securityAlerts || !usersOverview) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 rounded-full animate-spin mx-auto mb-4" style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }}></div>
                    <p style={{ color: 'var(--color-muted)' }}>{t('dashboard.loading')}</p>
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="rounded-lg sm:rounded-xl p-4 sm:p-6 lg:p-8 text-white shadow-lg" style={{ backgroundColor: 'var(--color-primary)' }}>
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold mb-1 sm:mb-2">
                    {t('adminDashboard.title')}
                </h1>
                <p className="text-xs sm:text-sm lg:text-base" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>
                    {t('adminDashboard.subtitle')}
                </p>
            </div>

            {/* 1. System Health KPIs */}
            <SystemHealthSection health={systemHealth} />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* 2. Roles Overview */}
                <div className="lg:col-span-2">
                    <RolesOverviewSection stats={rolesStats} />
                </div>

                {/* 5. Users Overview */}
                <div className="lg:col-span-1">
                    <UsersOverviewSection stats={usersOverview} />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* 4. Security Alerts */}
                <div className="lg:col-span-1">
                    <SecurityAlertsSection alerts={securityAlerts} />
                </div>

                {/* 3. Sensitive Activities */}
                <div className="lg:col-span-2">
                    <SensitiveActivitiesSection activities={sensitiveActivities} />
                </div>
            </div>

            {/* 6. Quick Actions */}
            <QuickActionsSection />
        </div>
    )
}
