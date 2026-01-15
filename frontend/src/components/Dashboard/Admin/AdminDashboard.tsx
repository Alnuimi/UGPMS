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

    // Progressive Loading: Show page as data becomes available
    const hasAnyData = systemHealth || rolesStats || sensitiveActivities || securityAlerts || usersOverview

    // Show loading only if nothing has loaded yet
    if (isLoading && !hasAnyData) {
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
            {/* Header - Always visible */}
            <div className="rounded-lg sm:rounded-xl p-4 sm:p-6 lg:p-8 text-white shadow-lg" style={{ backgroundColor: 'var(--color-primary)' }}>
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold mb-1 sm:mb-2">
                    {t('adminDashboard.title')}
                </h1>
                <p className="text-xs sm:text-sm lg:text-base" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>
                    {t('adminDashboard.subtitle')}
                </p>
            </div>

            {/* 1. System Health KPIs - Show if available */}
            {systemHealth && <SystemHealthSection health={systemHealth} />}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* 2. Roles Overview - Show if available */}
                <div className="md:col-span-2">
                    {rolesStats ? (
                        <RolesOverviewSection stats={rolesStats} />
                    ) : (
                        <div className="card rounded-lg p-6">
                            <div className="flex items-center justify-center min-h-[200px]">
                                <div className="text-center">
                                    <div className="w-8 h-8 border-2 rounded-full animate-spin mx-auto mb-2" style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }}></div>
                                    <p className="text-sm" style={{ color: 'var(--color-muted)' }}>{t('dashboard.loading')}</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* 5. Users Overview - Show if available */}
                <div className="lg:col-span-1">
                    {usersOverview ? (
                        <UsersOverviewSection stats={usersOverview} />
                    ) : (
                        <div className="card rounded-lg p-6">
                            <div className="flex items-center justify-center min-h-[200px]">
                                <div className="text-center">
                                    <div className="w-8 h-8 border-2 rounded-full animate-spin mx-auto mb-2" style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }}></div>
                                    <p className="text-sm" style={{ color: 'var(--color-muted)' }}>{t('dashboard.loading')}</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* 4. Security Alerts - Show if available */}
                <div className="lg:col-span-1">
                    {securityAlerts ? (
                        <SecurityAlertsSection alerts={securityAlerts} />
                    ) : (
                        <div className="card rounded-lg p-6">
                            <div className="flex items-center justify-center min-h-[200px]">
                                <div className="text-center">
                                    <div className="w-8 h-8 border-2 rounded-full animate-spin mx-auto mb-2" style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }}></div>
                                    <p className="text-sm" style={{ color: 'var(--color-muted)' }}>{t('dashboard.loading')}</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* 3. Sensitive Activities - Show if available */}
                <div className="lg:col-span-2">
                    {sensitiveActivities ? (
                        <SensitiveActivitiesSection activities={sensitiveActivities} />
                    ) : (
                        <div className="card rounded-lg p-6">
                            <div className="flex items-center justify-center min-h-[200px]">
                                <div className="text-center">
                                    <div className="w-8 h-8 border-2 rounded-full animate-spin mx-auto mb-2" style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }}></div>
                                    <p className="text-sm" style={{ color: 'var(--color-muted)' }}>{t('dashboard.loading')}</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* 6. Quick Actions - Always visible */}
            <QuickActionsSection />
        </div>
    )
}
