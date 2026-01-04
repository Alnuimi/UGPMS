import React from 'react'
import { useTranslation } from '../../../i18n/useTranslation'
import { UserPlus, Users, CheckSquare, Send } from 'lucide-react'

export const QuickActions: React.FC = () => {
    const { t } = useTranslation()

    const actions = [
        {
            label: t('dashboard.departmentHead.actions.assignSupervisor'),
            icon: UserPlus,
            color: 'var(--color-primary)',
            onClick: () => console.log('Assign Supervisor'),
        },
        {
            label: t('dashboard.departmentHead.actions.formCommittee'),
            icon: Users,
            color: 'var(--color-accent)',
            onClick: () => console.log('Form Committee'),
        },
        {
            label: t('dashboard.departmentHead.actions.approveProject'),
            icon: CheckSquare,
            color: 'var(--color-success)',
            onClick: () => console.log('Approve Project'),
        },
        {
            label: t('dashboard.departmentHead.actions.sendNotification'),
            icon: Send,
            color: 'var(--color-warning)',
            onClick: () => console.log('Send Notification'),
        },
    ]

    return (
        <div className="card p-6 rounded-xl border" style={{ borderColor: 'var(--color-border)' }}>
            <h3 className="text-lg font-bold mb-6" style={{ color: 'var(--color-text)' }}>
                {t('dashboard.departmentHead.quickActions')}
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {actions.map((action, index) => {
                    const Icon = action.icon
                    return (
                        <button
                            key={index}
                            onClick={action.onClick}
                            className="flex flex-col items-center justify-center p-4 rounded-xl border border-dashed hover:border-solid hover:shadow-md transition-all group"
                            style={{ borderColor: 'var(--color-border)' }}
                        >
                            <div
                                className="p-3 rounded-full mb-3 group-hover:scale-110 transition-transform"
                                style={{ backgroundColor: `${action.color}20` }} // 20% opacity
                            >
                                <Icon className="w-6 h-6" style={{ color: action.color }} />
                            </div>
                            <span className="text-sm font-medium text-center" style={{ color: 'var(--color-text)' }}>
                                {action.label}
                            </span>
                        </button>
                    )
                })}
            </div>
        </div>
    )
}
