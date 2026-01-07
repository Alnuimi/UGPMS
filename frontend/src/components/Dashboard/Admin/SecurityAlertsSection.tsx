import { useTranslation } from '../../../i18n/useTranslation'
import { AlertTriangle, ShieldAlert, AlertOctagon, Info } from 'lucide-react'
import { SecurityAlert } from '../../../services/securityService'

interface Props {
    alerts: SecurityAlert[]
}

export const SecurityAlertsSection = ({ alerts }: Props) => {
    const { t } = useTranslation()

    const getSeverityIcon = (severity: string) => {
        switch (severity) {
            case 'High': return <AlertOctagon className="text-[var(--color-danger)]" size={20} />
            case 'Medium': return <ShieldAlert className="text-[var(--color-warning)]" size={20} />
            default: return <Info className="text-[var(--color-info)]" size={20} />
        }
    }

    return (
        <div className="card p-6 rounded-xl shadow-sm border border-[var(--color-border)] h-full">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2 text-[var(--color-danger)]">
                <AlertTriangle size={20} />
                {t('adminDashboard.security.title')}
            </h2>

            <div className="space-y-3">
                {alerts.length === 0 ? (
                    <p className="text-[var(--color-muted)] text-center py-4">{t('adminDashboard.security.noAlerts')}</p>
                ) : (
                    alerts.map((alert) => (
                        <div
                            key={alert.id}
                            className="p-3 rounded-lg border border-[var(--color-border)] hover:bg-[var(--color-surface-2)] transition-colors"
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
