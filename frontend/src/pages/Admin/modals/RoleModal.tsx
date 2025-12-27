import { useState } from 'react'
import { useTranslation } from '../../../i18n/useTranslation'
import { useRoles } from '../../../hooks/useRoles'
import { Role } from '../../../types/admin'
import { X, Save, Loader2 } from 'lucide-react'

interface RoleModalProps {
  role: Role
  onClose: () => void
}

export default function RoleModal({ role, onClose }: RoleModalProps) {
  const { t } = useTranslation()
  const { updateRole, isUpdating } = useRoles()
  const [description, setDescription] = useState(role.description)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      await updateRole({ id: role.id, data: { description } })
      onClose()
    } catch (error) {
      // Error handled by hook
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div 
        className="w-full max-w-md rounded-2xl shadow-2xl overflow-hidden border"
        style={{ 
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)'
        }}
      >
        {/* Header */}
        <div 
          className="px-6 py-4 flex items-center justify-between"
          style={{ backgroundColor: 'var(--color-primary)' }}
        >
          <h3 className="text-lg font-bold text-white">
            {t('admin.roles.editRole')}
          </h3>
          <button
            onClick={onClose}
            className="p-2 rounded-lg transition-colors text-white hover:bg-white hover:bg-opacity-20"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Role Name (Read-only) */}
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--color-text)' }}>
              {t('admin.roles.name')}
            </label>
            <input
              type="text"
              value={role.name}
              disabled
              className="input-field w-full px-4 py-2.5 bg-opacity-50"
              style={{ 
                backgroundColor: 'var(--color-surface-2)',
                color: 'var(--color-muted)'
              }}
            />
            <p className="text-xs mt-1" style={{ color: 'var(--color-muted)' }}>
              {t('admin.roles.nameReadonly')}
            </p>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--color-text)' }}>
              {t('admin.roles.description')}
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="input-field w-full px-4 py-2.5 resize-none"
              placeholder={t('admin.roles.descriptionPlaceholder')}
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary px-4 py-2"
            >
              {t('common.cancel')}
            </button>
            <button
              type="submit"
              disabled={isUpdating || description === role.description}
              className="btn-primary flex items-center gap-2 px-4 py-2"
            >
              {isUpdating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {t('common.saving')}
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  {t('common.save')}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

