import { useTranslation } from '../../../i18n/useTranslation'
import { PendingChange } from '../../../types/admin'
import { X, AlertTriangle, Plus, Minus, Loader2 } from 'lucide-react'

interface ConfirmChangesModalProps {
  changes: PendingChange[]
  onConfirm: () => void
  onCancel: () => void
  isLoading: boolean
}

export default function ConfirmChangesModal({ 
  changes, 
  onConfirm, 
  onCancel, 
  isLoading 
}: ConfirmChangesModalProps) {
  const { t, language } = useTranslation()

  // تجميع التغييرات حسب الدور
  const changesByRole = changes.reduce((acc, change) => {
    if (!acc[change.roleName]) {
      acc[change.roleName] = { add: [], remove: [] }
    }
    if (change.type === 'add') {
      acc[change.roleName].add.push(change)
    } else {
      acc[change.roleName].remove.push(change)
    }
    return acc
  }, {} as Record<string, { add: PendingChange[]; remove: PendingChange[] }>)

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div 
        className="w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden border"
        style={{ 
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)'
        }}
      >
        {/* Header */}
        <div 
          className="px-6 py-4 flex items-center gap-3"
          style={{ backgroundColor: 'var(--color-warning)' }}
        >
          <AlertTriangle className="w-6 h-6 text-white" />
          <h3 className="text-lg font-bold text-white flex-1">
            {t('admin.confirm.title')}
          </h3>
          <button
            onClick={onCancel}
            disabled={isLoading}
            className="p-2 rounded-lg transition-colors text-white hover:bg-white hover:bg-opacity-20 disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
          <p style={{ color: 'var(--color-text)' }}>
            {t('admin.confirm.message')}
          </p>

          {/* Changes List */}
          <div className="space-y-4">
            {Object.entries(changesByRole).map(([roleName, roleChanges]) => (
              <div 
                key={roleName}
                className="rounded-xl border overflow-hidden"
                style={{ borderColor: 'var(--color-border)' }}
              >
                {/* Role Name Header */}
                <div 
                  className="px-4 py-2 font-semibold"
                  style={{ 
                    backgroundColor: 'var(--color-surface-2)',
                    color: 'var(--color-primary-dark)'
                  }}
                >
                  {roleName}
                </div>

                {/* Additions */}
                {roleChanges.add.length > 0 && (
                  <div className="px-4 py-2 space-y-1">
                    {roleChanges.add.map((change, index) => (
                      <div 
                        key={`add-${index}`}
                        className="flex items-center gap-2 text-sm"
                      >
                        <Plus className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--color-success)' }} />
                        <span style={{ color: 'var(--color-success)' }}>
                          {t('admin.confirm.add')}
                        </span>
                        <span style={{ color: 'var(--color-text)' }}>
                          {language === 'ar' ? change.permissionArabicName : change.permissionName}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Removals */}
                {roleChanges.remove.length > 0 && (
                  <div className="px-4 py-2 space-y-1">
                    {roleChanges.remove.map((change, index) => (
                      <div 
                        key={`remove-${index}`}
                        className="flex items-center gap-2 text-sm"
                      >
                        <Minus className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--color-danger)' }} />
                        <span style={{ color: 'var(--color-danger)' }}>
                          {t('admin.confirm.remove')}
                        </span>
                        <span style={{ color: 'var(--color-text)' }}>
                          {language === 'ar' ? change.permissionArabicName : change.permissionName}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Summary */}
          <div 
            className="flex items-center justify-between p-3 rounded-lg text-sm"
            style={{ backgroundColor: 'var(--color-surface-2)' }}
          >
            <span style={{ color: 'var(--color-muted)' }}>
              {t('admin.confirm.totalChanges')}
            </span>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1" style={{ color: 'var(--color-success)' }}>
                <Plus className="w-4 h-4" />
                {changes.filter(c => c.type === 'add').length}
              </span>
              <span className="flex items-center gap-1" style={{ color: 'var(--color-danger)' }}>
                <Minus className="w-4 h-4" />
                {changes.filter(c => c.type === 'remove').length}
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div 
          className="px-6 py-4 flex justify-end gap-3 border-t"
          style={{ borderColor: 'var(--color-border)' }}
        >
          <button
            onClick={onCancel}
            disabled={isLoading}
            className="btn-secondary px-4 py-2"
          >
            {t('common.cancel')}
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className="btn-primary flex items-center gap-2 px-4 py-2"
            style={{ backgroundColor: 'var(--color-warning)' }}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                {t('admin.confirm.applying')}
              </>
            ) : (
              t('admin.confirm.apply')
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

