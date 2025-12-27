import { useState } from 'react'
import { useTranslation } from '../../i18n/useTranslation'
import { Shield, Users, FileText, Download, History, Key } from 'lucide-react'
import RolesList from './RolesList'
import PermissionMatrix from './PermissionMatrix'
import UserRoleAssignment from './UserRoleAssignment'
import UserPermissionAssignment from './UserPermissionAssignment'
import AuditLog from './AuditLog'
import ImportExport from './ImportExport'

type TabType = 'roles' | 'permissions' | 'users' | 'user-permissions' | 'audit' | 'import-export'

export default function AdminPage() {
  const { t, dir } = useTranslation()
  const [activeTab, setActiveTab] = useState<TabType>('roles')

  const tabs = [
    { id: 'roles' as const, label: t('admin.tabs.roles'), icon: Shield },
    { id: 'permissions' as const, label: t('admin.tabs.permissions'), icon: FileText },
    { id: 'users' as const, label: t('admin.tabs.users'), icon: Users },
    { id: 'user-permissions' as const, label: t('admin.tabs.userPermissions'), icon: Key },
    { id: 'audit' as const, label: t('admin.tabs.audit'), icon: History },
    { id: 'import-export' as const, label: t('admin.tabs.importExport'), icon: Download },
  ]

  return (
    <div className="space-y-6" dir={dir}>
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold" style={{ color: 'var(--color-text)' }}>
          {t('admin.title')}
        </h1>
        <p style={{ color: 'var(--color-muted)' }}>{t('admin.description')}</p>
      </div>

      {/* Tabs */}
      <div 
        className="flex flex-wrap gap-2 p-1.5 rounded-xl border"
        style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
      >
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all duration-200 ${
                isActive ? 'shadow-md' : 'hover:bg-opacity-50'
              }`}
              style={{
                backgroundColor: isActive ? 'var(--color-primary)' : 'transparent',
                color: isActive ? 'white' : 'var(--color-muted)',
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = 'var(--color-surface)'
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = 'transparent'
                }
              }}
            >
              <Icon className="w-4 h-4" />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          )
        })}
      </div>

      {/* Content */}
      <div className="card">
        {activeTab === 'roles' && <RolesList />}
        {activeTab === 'permissions' && <PermissionMatrix />}
        {activeTab === 'users' && <UserRoleAssignment />}
        {activeTab === 'user-permissions' && <UserPermissionAssignment />}
        {activeTab === 'audit' && <AuditLog />}
        {activeTab === 'import-export' && <ImportExport />}
      </div>
    </div>
  )
}

