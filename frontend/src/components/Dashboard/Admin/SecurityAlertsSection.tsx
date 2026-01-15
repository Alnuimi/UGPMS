import { useState, useEffect, useMemo } from 'react'
import { useTranslation } from '../../../i18n/useTranslation'
import { AlertTriangle, ShieldAlert, AlertOctagon, Info, Search, Filter, X } from 'lucide-react'
import { SecurityAlert } from '../../../services/securityService'

interface Props {
    alerts: SecurityAlert[]
}

export const SecurityAlertsSection = ({ alerts }: Props) => {
    const { t } = useTranslation()
    const [searchTerm, setSearchTerm] = useState('')
    const [debouncedSearch, setDebouncedSearch] = useState('')
    const [filterType, setFilterType] = useState<'all' | 'LoginFailure' | 'PermissionChange' | 'AdminActivity'>('all')
    const [filterSeverity, setFilterSeverity] = useState<'all' | 'High' | 'Medium' | 'Low'>('all')

    // Debounce search input
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchTerm.trim().toLowerCase())
        }, 300)
        return () => clearTimeout(timer)
    }, [searchTerm])

    // Filter alerts
    const filteredAlerts = useMemo(() => {
        return alerts.filter(alert => {
            // Search filter
            const matchesSearch = !debouncedSearch ||
                alert.message.toLowerCase().includes(debouncedSearch) ||
                alert.details?.toLowerCase().includes(debouncedSearch) ||
                alert.type.toLowerCase().includes(debouncedSearch)

            // Type filter
            const matchesType = filterType === 'all' || alert.type === filterType

            // Severity filter
            const matchesSeverity = filterSeverity === 'all' || alert.severity === filterSeverity

            return matchesSearch && matchesType && matchesSeverity
        })
    }, [alerts, debouncedSearch, filterType, filterSeverity])

    const getSeverityIcon = (severity: string) => {
        switch (severity) {
            case 'High': return <AlertOctagon className="text-[var(--color-danger)]" size={20} />
            case 'Medium': return <ShieldAlert className="text-[var(--color-warning)]" size={20} />
            default: return <Info className="text-[var(--color-info)]" size={20} />
        }
    }

    const hasActiveFilters = filterType !== 'all' || filterSeverity !== 'all' || searchTerm !== ''

    const clearFilters = () => {
        setSearchTerm('')
        setFilterType('all')
        setFilterSeverity('all')
    }

    return (
        <div className="card p-6 rounded-xl shadow-sm border border-[var(--color-border)] h-full flex flex-col">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                <h2 className="text-lg font-bold flex items-center gap-2 text-[var(--color-danger)]">
                    <AlertTriangle size={20} />
                    {t('adminDashboard.security.title')}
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
                        placeholder={t('adminDashboard.security.searchPlaceholder') || 'Search alerts...'}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="input-field w-full pr-10"
                    />
                </div>

                {/* Filter Chips */}
                <div className="flex flex-wrap gap-2">
                    {/* Type Filter */}
                    <div className="flex items-center gap-2 flex-wrap">
                        <Filter size={14} className="text-[var(--color-muted)]" />
                        <div className="flex gap-2 flex-wrap">
                            {(['all', 'LoginFailure', 'PermissionChange', 'AdminActivity'] as const).map((type) => (
                                <button
                                    key={type}
                                    onClick={() => setFilterType(type)}
                                    className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                                        filterType === type
                                            ? 'bg-[var(--color-primary)] text-white'
                                            : 'bg-[var(--color-surface-2)] text-[var(--color-muted)] hover:bg-[var(--color-surface)]'
                                    }`}
                                >
                                    {type === 'all' ? (t('common.all') || 'All') : type}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Severity Filter */}
                    <div className="flex gap-1 flex-wrap">
                        {(['all', 'High', 'Medium', 'Low'] as const).map((severity) => (
                            <button
                                key={severity}
                                onClick={() => setFilterSeverity(severity)}
                                className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                                    filterSeverity === severity
                                        ? severity === 'High'
                                            ? 'bg-[var(--color-danger)] text-white'
                                            : severity === 'Medium'
                                            ? 'bg-[var(--color-warning)] text-white'
                                            : 'bg-[var(--color-info)] text-white'
                                        : 'bg-[var(--color-surface-2)] text-[var(--color-muted)] hover:bg-[var(--color-surface)]'
                                }`}
                            >
                                {severity === 'all' ? (t('common.all') || 'All') : severity}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Alerts List with Scroll */}
            <div className="flex-1 overflow-y-auto max-h-[500px] scroll-smooth space-y-3" style={{ scrollbarWidth: 'thin' }}>
                {filteredAlerts.length === 0 ? (
                    <p className="text-[var(--color-muted)] text-center py-8">{t('adminDashboard.security.noAlerts') || 'No alerts found'}</p>
                ) : (
                    filteredAlerts.map((alert, index) => (
                        <div
                            key={alert.id}
                            className="p-3 rounded-lg border border-[var(--color-border)] hover:bg-[var(--color-surface-2)] transition-all duration-300 animate-in fade-in slide-in-from-bottom-2"
                            style={{ animationDelay: `${index * 50}ms` }}
                        >
                            <div className="flex items-start gap-3">
                                <div className="mt-1">{getSeverityIcon(alert.severity)}</div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-start">
                                        <h4 className="font-semibold text-sm">{alert.message}</h4>
                                        <span className="text-xs text-[var(--color-muted)]">
                                            {new Date(alert.timestamp).toLocaleTimeString()}
                                        </span>
                                    </div>
                                    <p className="text-xs text-[var(--color-muted)] mt-1">{alert.details}</p>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    )
}
