import React from 'react'
import { useTranslation } from '../../../i18n/useTranslation'
import { AlertCircle, ArrowRight } from 'lucide-react'

interface SmartAlertsProps {
    alerts: Array<{
        id: string
        type: string
        title: string
        count: number
        priority: string
    }>
}

export const SmartAlerts: React.FC<SmartAlertsProps> = ({ alerts }) => {
    const { t, dir } = useTranslation()
    const isRTL = dir === 'rtl'

    return (
        <div className="card p-6 rounded-xl border h-full" style={{ borderColor: 'var(--color-border)' }}>
            <h3 className="text-lg font-bold mb-6 flex items-center gap-2" style={{ color: 'var(--color-text)' }}>
                <AlertCircle className="w-5 h-5 text-red-500" />
                {t('dashboard.departmentHead.needsAttention')}
            </h3>

            <div className="space-y-3">
                {alerts.length > 0 ? (
                    alerts.map((alert) => (
                        <div
                            key={alert.id}
                            className="p-4 rounded-lg border flex items-center justify-between group cursor-pointer hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors"
                            style={{ borderColor: 'var(--color-danger-soft)' }}
                        >
                            <div className="flex items-center gap-3">
                                <div className="w-2 h-2 rounded-full bg-red-500" />
                                <div>
                                    <p className="font-medium text-sm" style={{ color: 'var(--color-text)' }}>
                                        {t(`dashboard.departmentHead.alerts.${alert.title}`)}
                                    </p>
                                    <p className="text-xs text-red-500 font-medium mt-0.5">
                                        {alert.count} {t('dashboard.departmentHead.items')}
                                    </p>
                                </div>
                            </div>
                            <button className="text-xs font-medium flex items-center gap-1 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                {t('dashboard.viewDetails')}
                                <ArrowRight className={`w-3 h-3 ${isRTL ? 'rotate-180' : ''}`} />
                            </button>
                        </div>
                    ))
                ) : (
                    <div className="text-center py-8 text-gray-400">
                        <CheckCircle className="w-12 h-12 mx-auto mb-2 opacity-20" />
                        <p className="text-sm">{t('dashboard.departmentHead.noAlerts')}</p>
                    </div>
                )}
            </div>
        </div>
    )
}

import { CheckCircle } from 'lucide-react'
