import { useState, useEffect, useMemo } from 'react'
import { useTranslation } from '../../../i18n/useTranslation'
import { Activity, User, Settings, Trash2, Edit, Search, Filter, X } from 'lucide-react'
import { SensitiveActivity } from '../../../services/securityService'

interface Props {
    activities: SensitiveActivity[]
}

export const SensitiveActivitiesSection = ({ activities }: Props) => {
    const { t } = useTranslation()
    const [searchTerm, setSearchTerm] = useState('')
    const [debouncedSearch, setDebouncedSearch] = useState('')
    const [filterAction, setFilterAction] = useState<'all' | 'Delete' | 'Grant' | 'Remove'>('all')
    const [filterStatus, setFilterStatus] = useState<'all' | 'Success' | 'Failure'>('all')
    const [filterIsHighRisk, setFilterIsHighRisk] = useState<'all' | 'high' | 'normal'>('all')

    // Debounce search input
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchTerm.trim().toLowerCase())
        }, 300)
        return () => clearTimeout(timer)
    }, [searchTerm])

    // Filter activities
    const filteredActivities = useMemo(() => {
        return activities.filter(activity => {
            // Search filter
            const matchesSearch = !debouncedSearch || 
                activity.actor.toLowerCase().includes(debouncedSearch) ||
                activity.action.toLowerCase().includes(debouncedSearch) ||
                activity.target.toLowerCase().includes(debouncedSearch)

            // Action filter
            const matchesAction = filterAction === 'all' ||
                (filterAction === 'Delete' && activity.action.includes('Delete')) ||
                (filterAction === 'Grant' && activity.action.includes('Grant')) ||
                (filterAction === 'Remove' && activity.action.includes('Remove'))

            // Status filter
            const matchesStatus = filterStatus === 'all' || activity.status === filterStatus

            // High risk filter
            const matchesRisk = filterIsHighRisk === 'all' ||
                (filterIsHighRisk === 'high' && activity.isHighRisk) ||
                (filterIsHighRisk === 'normal' && !activity.isHighRisk)

            return matchesSearch && matchesAction && matchesStatus && matchesRisk
        })
    }, [activities, debouncedSearch, filterAction, filterStatus, filterIsHighRisk])

    const getActionIcon = (action: string) => {
        if (action.includes('Delete')) return <Trash2 size={16} className="text-[var(--color-danger)]" />
        if (action.includes('Edit') || action.includes('Update')) return <Edit size={16} className="text-[var(--color-warning)]" />
        if (action.includes('User')) return <User size={16} className="text-[var(--color-primary)]" />
        return <Settings size={16} className="text-[var(--color-muted)]" />
    }

    const hasActiveFilters = filterAction !== 'all' || filterStatus !== 'all' || filterIsHighRisk !== 'all' || searchTerm !== ''

    const clearFilters = () => {
        setSearchTerm('')
        setFilterAction('all')
        setFilterStatus('all')
        setFilterIsHighRisk('all')
    }

    return (
        <div className="card p-6 rounded-xl shadow-sm border border-[var(--color-border)]">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold flex items-center gap-2">
                    <Activity size={20} className="text-[var(--color-primary)]" />
                    {t('adminDashboard.activities.title')}
                </h2>
                {hasActiveFilters && (
                    <button
                        onClick={clearFilters}
                        className="text-xs text-[var(--color-muted)] hover:text-[var(--color-primary)] flex items-center gap-1 transition-colors"
                    >
                        <X size={14} />
                        {t('common.clearFilters') || 'Clear filters'}
                    </button>
                )}
            </div>

            {/* Search and Filters */}
            <div className="mb-4 space-y-3">
                {/* Search Input */}
                <div className="relative">
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: 'var(--color-muted)' }} />
                    <input
                        type="text"
                        placeholder={t('adminDashboard.activities.searchPlaceholder') || 'Search activities...'}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="input-field w-full pr-10"
                    />
                </div>

                {/* Filter Chips */}
                <div className="flex flex-wrap gap-2">
                    {/* Action Filter */}
                    <div className="flex items-center gap-2">
                        <Filter size={14} className="text-[var(--color-muted)]" />
                        <div className="flex gap-1">
                            {(['all', 'Delete', 'Grant', 'Remove'] as const).map((action) => (
                                <button
                                    key={action}
                                    onClick={() => setFilterAction(action)}
                                    className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                                        filterAction === action
                                            ? 'bg-[var(--color-primary)] text-white'
                                            : 'bg-[var(--color-surface-2)] text-[var(--color-muted)] hover:bg-[var(--color-surface)]'
                                    }`}
                                >
                                    {action === 'all' ? (t('common.all') || 'All') : action}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Status Filter */}
                    <div className="flex gap-1">
                        {(['all', 'Success', 'Failure'] as const).map((status) => (
                            <button
                                key={status}
                                onClick={() => setFilterStatus(status)}
                                className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                                    filterStatus === status
                                        ? status === 'Success'
                                            ? 'bg-[var(--color-success)] text-white'
                                            : 'bg-[var(--color-danger)] text-white'
                                        : 'bg-[var(--color-surface-2)] text-[var(--color-muted)] hover:bg-[var(--color-surface)]'
                                }`}
                            >
                                {status === 'all' ? (t('common.all') || 'All') : status}
                            </button>
                        ))}
                    </div>

                    {/* Risk Filter */}
                    <div className="flex gap-1">
                        {(['all', 'high', 'normal'] as const).map((risk) => (
                            <button
                                key={risk}
                                onClick={() => setFilterIsHighRisk(risk)}
                                className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                                    filterIsHighRisk === risk
                                        ? risk === 'high'
                                            ? 'bg-[var(--color-danger)] text-white'
                                            : 'bg-[var(--color-surface-2)] text-[var(--color-text)]'
                                        : 'bg-[var(--color-surface-2)] text-[var(--color-muted)] hover:bg-[var(--color-surface)]'
                                }`}
                            >
                                {risk === 'all' ? (t('common.all') || 'All') : risk === 'high' ? 'High Risk' : 'Normal'}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Table with Scroll */}
            <div className="overflow-x-auto max-h-[600px] overflow-y-auto scroll-smooth" style={{ scrollbarWidth: 'thin' }}>
                <table className="w-full text-sm text-left rtl:text-right">
                    <thead className="text-xs text-[var(--color-muted)] uppercase bg-[var(--color-surface-2)] sticky top-0 z-10">
                        <tr>
                            <th className="px-4 py-3 rounded-s-lg">{t('adminDashboard.activities.actor')}</th>
                            <th className="px-4 py-3">{t('adminDashboard.activities.action')}</th>
                            <th className="px-4 py-3">{t('adminDashboard.activities.target')}</th>
                            <th className="px-4 py-3">{t('adminDashboard.activities.time')}</th>
                            <th className="px-4 py-3 rounded-e-lg">{t('adminDashboard.activities.status')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredActivities.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-4 py-8 text-center text-[var(--color-muted)]">
                                    {t('adminDashboard.activities.noResults') || 'No activities found'}
                                </td>
                            </tr>
                        ) : (
                            filteredActivities.map((activity, index) => (
                                <tr
                                    key={activity.id}
                                    className="border-b border-[var(--color-border)] hover:bg-[var(--color-surface-2)] transition-all duration-300 animate-in fade-in slide-in-from-bottom-2"
                                    style={{ animationDelay: `${index * 50}ms` }}
                                >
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
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
