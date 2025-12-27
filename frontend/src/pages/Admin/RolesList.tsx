import { useState } from 'react'
import { useTranslation } from '../../i18n/useTranslation'
import { useRoles } from '../../hooks/useRoles'
import { Role } from '../../types/admin'
import { Edit, Shield, ShieldCheck, Lock } from 'lucide-react'
import RoleModal from './modals/RoleModal'

export default function RolesList() {
  const { t } = useTranslation()
  const { roles, isLoading } = useRoles()
  const [selectedRole, setSelectedRole] = useState<Role | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const handleEdit = (role: Role) => {
    // لا يمكن تعديل الأدوار النظامية
    if (role.isSystemRole) {
      return
    }
    setSelectedRole(role)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedRole(null)
  }

  if (isLoading) {
    return (
      <div className="text-center py-12" style={{ color: 'var(--color-muted)' }}>
        {t('common.loading')}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold" style={{ color: 'var(--color-text)' }}>
          {t('admin.roles.title')}
        </h2>
      </div>

      {/* Roles Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {roles.map((role) => (
          <div
            key={role.id}
            className="relative p-5 rounded-xl border transition-all duration-200 hover:shadow-lg"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: role.isSystemRole ? 'var(--color-primary)' : 'var(--color-border)',
            }}
          >
            {/* System Role Badge */}
            {role.isSystemRole && (
              <div 
                className="absolute top-3 left-3 px-2 py-0.5 rounded-full text-xs font-medium flex items-center gap-1"
                style={{ 
                  backgroundColor: 'var(--color-primary-soft)', 
                  color: 'var(--color-primary-dark)' 
                }}
              >
                <Lock className="w-3 h-3" />
                {t('admin.roles.isSystemRole')}
              </div>
            )}

            {/* Role Icon */}
            <div 
              className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
              style={{ 
                backgroundColor: role.name === 'Admin' 
                  ? 'var(--color-warning)' 
                  : 'var(--color-primary-soft)' 
              }}
            >
              {role.name === 'Admin' ? (
                <ShieldCheck className="w-6 h-6" style={{ color: 'white' }} />
              ) : (
                <Shield className="w-6 h-6" style={{ color: 'var(--color-primary)' }} />
              )}
            </div>

            {/* Role Info */}
            <h3 
              className="font-bold text-lg mb-1" 
              style={{ color: 'var(--color-text)' }}
            >
              {role.name}
            </h3>
            <p 
              className="text-sm mb-4 line-clamp-2" 
              style={{ color: 'var(--color-muted)' }}
            >
              {role.description}
            </p>

            {/* Stats & Actions */}
            <div className="flex items-center justify-between pt-3 border-t" style={{ borderColor: 'var(--color-border)' }}>
              <span 
                className="text-sm px-3 py-1 rounded-full"
                style={{ 
                  backgroundColor: 'var(--color-surface-2)', 
                  color: 'var(--color-muted)' 
                }}
              >
                {role.permissionCount || 0} {t('admin.roles.permissionCount')}
              </span>

              {!role.isSystemRole && (
                <button
                  onClick={() => handleEdit(role)}
                  className="p-2 rounded-lg transition-colors"
                  style={{ color: 'var(--color-primary)' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--color-primary-soft)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent'
                  }}
                  title={t('admin.roles.edit')}
                >
                  <Edit className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Edit Modal */}
      {isModalOpen && selectedRole && (
        <RoleModal
          role={selectedRole}
          onClose={handleCloseModal}
        />
      )}
    </div>
  )
}

