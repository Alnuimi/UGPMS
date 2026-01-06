import { useState } from 'react'
import { useTranslation } from '../../i18n/useTranslation'
import { useAuditLog } from '../../hooks/useAuditLog'
import { Calendar, Filter, RefreshCw, Clock, User, FileText, Loader2, AlertCircle } from 'lucide-react'

export default function AuditLog() {
  const { t, language } = useTranslation()
  const { auditLog, isLoading, isError, filters, updateFilters, clearFilters, refetch } = useAuditLog()
  const [showFilters, setShowFilters] = useState(false)

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleString(language === 'ar' ? 'ar-SA' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getActionColor = (action: string) => {
    if (action.includes('create') || action.includes('assign')) {
      return 'var(--color-success)'
    }
    if (action.includes('delete') || action.includes('remove')) {
      return 'var(--color-danger)'
    }
    if (action.includes('update')) {
      return 'var(--color-warning)'
    }
    return 'var(--color-primary)'
  }

  const getActionLabel = (action: string) => {
    const actionLabels: Record<string, string> = {
      'role_created': t('admin.audit.actions.roleCreated'),
      'role_updated': t('admin.audit.actions.roleUpdated'),
      'permission_assigned': t('admin.audit.actions.permissionAssigned'),
      'permission_removed': t('admin.audit.actions.permissionRemoved'),
      'user_role_assigned': t('admin.audit.actions.userRoleAssigned'),
      'user_role_removed': t('admin.audit.actions.userRoleRemoved'),
      'user_permission_assigned': t('admin.audit.actions.userPermissionAssigned'),
      'user_permission_removed': t('admin.audit.actions.userPermissionRemoved'),
    }
    return actionLabels[action] || action
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12 gap-2" style={{ color: 'var(--color-muted)' }}>
        <Loader2 className="w-5 h-5 animate-spin" />
        {t('common.loading')}
      </div>
    )
  }

  // إذا لم يكن الـ Audit Log متاحاً
  if (isError) {
    return (
      <div className="text-center py-12">
        <AlertCircle 
          className="w-16 h-16 mx-auto mb-4" 
          style={{ color: 'var(--color-muted)' }} 
        />
        <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
          {t('admin.audit.notAvailable')}
        </h3>
        <p style={{ color: 'var(--color-muted)' }}>
          {t('admin.audit.notAvailableDescription')}
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold" style={{ color: 'var(--color-text)' }}>
          {t('admin.audit.title')}
        </h2>
        <div className="flex gap-2">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`btn-secondary flex items-center gap-2 px-4 py-2 ${showFilters ? 'ring-2' : ''}`}
            // style={{ ringColor: showFilters ? 'var(--color-primary)' : undefined }}
          >
            <Filter className="w-4 h-4" />
            {t('admin.audit.filter')}
          </button>
          <button
            onClick={() => refetch()}
            className="btn-secondary flex items-center gap-2 px-4 py-2"
          >
            <RefreshCw className="w-4 h-4" />
            {t('admin.audit.refresh')}
          </button>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <div 
          className="p-4 rounded-xl border grid sm:grid-cols-2 lg:grid-cols-4 gap-4"
          style={{ 
            backgroundColor: 'var(--color-surface-2)',
            borderColor: 'var(--color-border)'
          }}
        >
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--color-text)' }}>
              {t('admin.audit.fromDate')}
            </label>
            <div className="relative">
              <Calendar 
                className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4" 
                style={{ color: 'var(--color-muted)' }} 
              />
              <input
                type="date"
                value={filters.fromDate || ''}
                onChange={(e) => updateFilters({ fromDate: e.target.value })}
                className="input-field w-full pr-10 pl-4 py-2"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--color-text)' }}>
              {t('admin.audit.toDate')}
            </label>
            <div className="relative">
              <Calendar 
                className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4" 
                style={{ color: 'var(--color-muted)' }} 
              />
              <input
                type="date"
                value={filters.toDate || ''}
                onChange={(e) => updateFilters({ toDate: e.target.value })}
                className="input-field w-full pr-10 pl-4 py-2"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--color-text)' }}>
              {t('admin.audit.actionType')}
            </label>
            <select
              value={filters.action || ''}
              onChange={(e) => updateFilters({ action: e.target.value })}
              className="input-field w-full px-4 py-2"
            >
              <option value="">{t('admin.audit.allActions')}</option>
              <option value="role_created">{t('admin.audit.actions.roleCreated')}</option>
              <option value="role_updated">{t('admin.audit.actions.roleUpdated')}</option>
              <option value="permission_assigned">{t('admin.audit.actions.permissionAssigned')}</option>
              <option value="permission_removed">{t('admin.audit.actions.permissionRemoved')}</option>
              <option value="user_role_assigned">{t('admin.audit.actions.userRoleAssigned')}</option>
              <option value="user_role_removed">{t('admin.audit.actions.userRoleRemoved')}</option>
              <option value="user_permission_assigned">{t('admin.audit.actions.userPermissionAssigned')}</option>
              <option value="user_permission_removed">{t('admin.audit.actions.userPermissionRemoved')}</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={clearFilters}
              className="btn-secondary w-full py-2"
            >
              {t('admin.audit.clearFilters')}
            </button>
          </div>
        </div>
      )}

      {/* Audit Log Timeline */}
      <div 
        className="rounded-xl border overflow-hidden"
        style={{ borderColor: 'var(--color-border)' }}
      >
        {auditLog.length === 0 ? (
          <div className="p-12 text-center">
            <FileText 
              className="w-16 h-16 mx-auto mb-4" 
              style={{ color: 'var(--color-muted)' }} 
            />
            <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              {t('admin.audit.noLogs')}
            </h3>
            <p style={{ color: 'var(--color-muted)' }}>
              {t('admin.audit.noLogsDescription')}
            </p>
          </div>
        ) : (
          <div className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
            {auditLog.map((entry) => (
              <div
                key={entry.id}
                className="p-4 flex gap-4 transition-colors"
                style={{ backgroundColor: 'var(--color-surface)' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--color-surface)'
                }}
              >
                {/* Action Indicator */}
                <div 
                  className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: `${getActionColor(entry.action)}20` }}
                >
                  <FileText 
                    className="w-5 h-5" 
                    style={{ color: getActionColor(entry.action) }} 
                  />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span 
                        className="font-semibold"
                        style={{ color: 'var(--color-text)' }}
                      >
                        {getActionLabel(entry.action)}
                      </span>
                      <span style={{ color: 'var(--color-muted)' }}> - </span>
                      <span style={{ color: 'var(--color-text)' }}>
                        {entry.targetName}
                      </span>
                    </div>
                    <div 
                      className="flex items-center gap-1 text-sm flex-shrink-0"
                      style={{ color: 'var(--color-muted)' }}
                    >
                      <Clock className="w-4 h-4" />
                      {formatDate(entry.createdAt)}
                    </div>
                  </div>

                  <div 
                    className="flex items-center gap-2 mt-1 text-sm"
                    style={{ color: 'var(--color-muted)' }}
                  >
                    <User className="w-4 h-4" />
                    {entry.userName}
                  </div>

                  {/* Before/After */}
                  {(entry.before || entry.after) && (
                    <div className="mt-3 grid sm:grid-cols-2 gap-3">
                      {entry.before && (
                        <div 
                          className="p-2 rounded-lg text-sm"
                          style={{ backgroundColor: 'rgba(244, 63, 94, 0.1)' }}
                        >
                          <span 
                            className="font-medium block mb-1"
                            style={{ color: 'var(--color-danger)' }}
                          >
                            {t('admin.audit.before')}:
                          </span>
                          <pre 
                            className="text-xs overflow-auto"
                            style={{ color: 'var(--color-text)' }}
                          >
                            {JSON.stringify(entry.before, null, 2)}
                          </pre>
                        </div>
                      )}
                      {entry.after && (
                        <div 
                          className="p-2 rounded-lg text-sm"
                          style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)' }}
                        >
                          <span 
                            className="font-medium block mb-1"
                            style={{ color: 'var(--color-success)' }}
                          >
                            {t('admin.audit.after')}:
                          </span>
                          <pre 
                            className="text-xs overflow-auto"
                            style={{ color: 'var(--color-text)' }}
                          >
                            {JSON.stringify(entry.after, null, 2)}
                          </pre>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

