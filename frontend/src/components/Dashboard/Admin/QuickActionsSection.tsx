import { useTranslation } from '../../../i18n/useTranslation'
import { useNavigate } from 'react-router-dom'
import { ShieldPlus, Users, FileText, Settings } from 'lucide-react'

export const QuickActionsSection = () => {
    const { t } = useTranslation()
    const navigate = useNavigate()

    const actions = [
        {
            label: t('adminDashboard.actions.createRole'),
            icon: ShieldPlus,
            onClick: () => navigate('/admin/roles'), // Assuming route
            color: 'var(--color-primary)'
        },
        {
            label: t('adminDashboard.actions.manageUsers'),
            icon: Users,
            onClick: () => navigate('/admin/users'), // Assuming route
            color: 'var(--color-info)'
        },
        {
            label: t('adminDashboard.actions.auditLog'),
            icon: FileText,
            onClick: () => navigate('/admin/audit'), // Assuming route
            color: 'var(--color-warning)'
        },
        {
            label: t('adminDashboard.actions.systemSettings'),
            icon: Settings,
            onClick: () => navigate('/admin/settings'), // Assuming route
            color: 'var(--color-muted)'
        }
    ]

    return (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {actions.map((action, index) => {
                const Icon = action.icon
                return (
                    <button
                        key={index}
                        onClick={action.onClick}
                        className="card p-4 rounded-xl shadow-sm border border-[var(--color-border)] hover:shadow-md hover:scale-[1.02] transition-all flex flex-col items-center justify-center gap-2 text-center"
                    >
                        <div className="p-3 rounded-full bg-[var(--color-surface-2)]">
                            <Icon size={24} style={{ color: action.color }} />
                        </div>
                        <span className="font-medium text-sm">{action.label}</span>
                    </button>
                )
            })}
        </div>
    )
}
