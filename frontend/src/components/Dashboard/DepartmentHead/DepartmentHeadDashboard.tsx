import React from 'react'
import { useDepartmentHeadStats } from '../../../hooks/useDepartmentHeadStats'
import { KPIsSection } from './KPIsSection'
import { ProjectsStatusChart } from './ProjectsStatusChart'
import { SmartAlerts } from './SmartAlerts'
import { SupervisorPerformance } from './SupervisorPerformance'
import { ProjectsNearDefense } from './ProjectsNearDefense'
import { QuickActions } from './QuickActions'
import { PendingDiscussionsWidget } from './PendingDiscussionsWidget'
import { useTranslation } from '../../../i18n/useTranslation'

export const DepartmentHeadDashboard: React.FC = () => {
    const { stats, projects, staff, students, isLoading, refetchProjects } = useDepartmentHeadStats()
    const { t } = useTranslation()
    const [firstStudent] = students ?? []
    if (isLoading || !stats) {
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
        <div className="space-y-6 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold" style={{ color: 'var(--color-text)' }}>
                        {t('dashboard.departmentHead.title')}
                    </h1>
                    <p className="text-sm mt-1 flex items-center gap-3" style={{ color: 'var(--color-muted)' }}>
  <span>{t('dashboard.departmentHead.subtitle')}</span>
  <span className="h-3 w-px bg-current opacity-40" />
  <span className="font-medium">{firstStudent?.departmentName}</span>
</p>
                </div>
                <div className="text-sm font-medium px-4 py-2 rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400">
                    {new Date().toLocaleDateString('ar-SA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </div>
            </div>

            {/* 1. KPIs Section */}
            <KPIsSection stats={stats.kpis} />

            {/* 2. Charts & Alerts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Status Chart - 1 col */}
                <div className="lg:col-span-1">
                    <ProjectsStatusChart distribution={stats.statusDistribution} />
                </div>

                {/* Smart Alerts - 1 col */}
                <div className="lg:col-span-1">
                    <SmartAlerts alerts={stats.alerts} />
                </div>

                {/* Pending Discussions - 1 col */}
                <div className="lg:col-span-1">
                    <PendingDiscussionsWidget />
                </div>
            </div>

            {/* 2.5. Projects Near Defense */}
            <div className="grid grid-cols-1 lg:grid-cols-1 gap-6">
                <ProjectsNearDefense projects={stats.nearDefense} />
            </div>

            {/* 3. Supervisor Performance & Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Supervisor Performance - 2 cols */}
                <div className="lg:col-span-2">
                    <SupervisorPerformance supervisors={stats.supervisorStats} />
                </div>

                {/* Quick Actions - 1 col */}
                <div className="lg:col-span-1">
                    <QuickActions
                        projects={projects || []}
                        staff={staff || []}
                        students={students || []}
                        onProjectUpdate={refetchProjects}
                    />
                </div>
            </div>
        </div>
    )
}
