import { useState, useMemo } from 'react'
import { useTranslation } from '../../i18n/useTranslation'
import { useUsers } from '../../hooks/useUsers'
import { useRoles } from '../../hooks/useRoles'
import { Search, UserCircle, Plus, X, Loader2, Shield } from 'lucide-react'
import { UserWithRoles } from '../../types/admin'

export default function UserRoleAssignment() {
  const { t } = useTranslation()
  const { users, isLoading: usersLoading, assignRole, removeRole, isAssigning, isRemoving } = useUsers()
  const { roles, isLoading: rolesLoading } = useRoles()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedUser, setSelectedUser] = useState<UserWithRoles | null>(null)
  const [showRoleDropdown, setShowRoleDropdown] = useState(false)

  // فلترة المستخدمين حسب البحث
  const filteredUsers = useMemo(() => {
    if (!searchQuery) return users
    const query = searchQuery.toLowerCase()
    return users.filter(
      user => 
        user.username.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query)
    )
  }, [users, searchQuery])

  // الأدوار المتاحة للتعيين (استثناء الأدوار الموجودة)
  const availableRoles = useMemo(() => {
    if (!selectedUser) return roles
    return roles.filter(role => !selectedUser.roles.includes(role.name))
  }, [roles, selectedUser])

  const handleAssignRole = async (roleId: string) => {
    if (!selectedUser) return
    try {
      await assignRole({ userId: selectedUser.id, roleId })
      // تحديث الـ UI
      setSelectedUser(prev => {
        if (!prev) return null
        const roleName = roles.find(r => r.id === roleId)?.name
        if (!roleName) return prev
        return { ...prev, roles: [...prev.roles, roleName] }
      })
      setShowRoleDropdown(false)
    } catch (error) {
      // Error handled by hook
    }
  }

  const handleRemoveRole = async (roleId: string) => {
    if (!selectedUser) return
    try {
      await removeRole({ userId: selectedUser.id, roleId })
      // تحديث الـ UI
      setSelectedUser(prev => {
        if (!prev) return null
        const roleName = roles.find(r => r.id === roleId)?.name
        if (!roleName) return prev
        return { ...prev, roles: prev.roles.filter(r => r !== roleName) }
      })
    } catch (error) {
      // Error handled by hook
    }
  }

  const isLoading = usersLoading || rolesLoading

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12 gap-2" style={{ color: 'var(--color-muted)' }}>
        <Loader2 className="w-5 h-5 animate-spin" />
        {t('common.loading')}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-semibold" style={{ color: 'var(--color-text)' }}>
          {t('admin.users.title')}
        </h2>
        <p className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>
          {t('admin.users.description')}
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Users List */}
        <div 
          className="rounded-xl border overflow-hidden"
          style={{ borderColor: 'var(--color-border)' }}
        >
          {/* Search */}
          <div 
            className="p-4 border-b"
            style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
          >
            <div className="relative">
              <Search 
                className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5" 
                style={{ color: 'var(--color-muted)' }} 
              />
              <input
                type="text"
                placeholder={t('admin.users.searchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-field w-full pr-10 pl-4 py-2.5"
              />
            </div>
          </div>

          {/* Users List */}
          <div 
            className="max-h-[500px] overflow-y-auto"
            style={{ backgroundColor: 'var(--color-surface)' }}
          >
            {filteredUsers.length === 0 ? (
              <div className="p-8 text-center" style={{ color: 'var(--color-muted)' }}>
                {t('admin.users.noUsers')}
              </div>
            ) : (
              filteredUsers.map(user => (
                <button
                  key={user.id}
                  onClick={() => setSelectedUser(user)}
                  className="w-full p-4 flex items-center gap-4 border-b transition-colors text-start"
                  style={{ 
                    borderColor: 'var(--color-border)',
                    backgroundColor: selectedUser?.id === user.id 
                      ? 'var(--color-primary-soft)' 
                      : 'transparent'
                  }}
                  onMouseEnter={(e) => {
                    if (selectedUser?.id !== user.id) {
                      e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (selectedUser?.id !== user.id) {
                      e.currentTarget.style.backgroundColor = 'transparent'
                    }
                  }}
                >
                  <div 
                    className="w-10 h-10 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: 'var(--color-primary-soft)' }}
                  >
                    <UserCircle className="w-6 h-6" style={{ color: 'var(--color-primary)' }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate" style={{ color: 'var(--color-text)' }}>
                      {user.username}
                    </div>
                    <div className="text-sm truncate" style={{ color: 'var(--color-muted)' }}>
                      {user.email}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {user.roles.slice(0, 2).map(role => (
                      <span
                        key={role}
                        className="px-2 py-0.5 rounded-full text-xs font-medium"
                        style={{ 
                          backgroundColor: role === 'Admin' ? 'var(--color-warning)' : 'var(--color-accent)',
                          color: 'white'
                        }}
                      >
                        {role}
                      </span>
                    ))}
                    {user.roles.length > 2 && (
                      <span
                        className="px-2 py-0.5 rounded-full text-xs"
                        style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-muted)' }}
                      >
                        +{user.roles.length - 2}
                      </span>
                    )}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Selected User Details */}
        <div 
          className="rounded-xl border p-6"
          style={{ 
            borderColor: 'var(--color-border)',
            backgroundColor: 'var(--color-surface)'
          }}
        >
          {selectedUser ? (
            <div className="space-y-6">
              {/* User Info */}
              <div className="flex items-center gap-4">
                <div 
                  className="w-16 h-16 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: 'var(--color-primary-soft)' }}
                >
                  <UserCircle className="w-10 h-10" style={{ color: 'var(--color-primary)' }} />
                </div>
                <div>
                  <h3 className="text-lg font-bold" style={{ color: 'var(--color-text)' }}>
                    {selectedUser.username}
                  </h3>
                  <p style={{ color: 'var(--color-muted)' }}>{selectedUser.email}</p>
                  <span 
                    className="text-xs px-2 py-0.5 rounded-full mt-1 inline-block"
                    style={{ 
                      backgroundColor: 'var(--color-surface-2)', 
                      color: 'var(--color-muted)' 
                    }}
                  >
                    {selectedUser.userType}
                  </span>
                </div>
              </div>

              {/* Current Roles */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold" style={{ color: 'var(--color-text)' }}>
                    {t('admin.users.currentRoles')}
                  </h4>
                  
                  {/* Add Role Button */}
                  <div className="relative">
                    <button
                      onClick={() => setShowRoleDropdown(!showRoleDropdown)}
                      className="btn-primary flex items-center gap-1 px-3 py-1.5 text-sm"
                      disabled={availableRoles.length === 0}
                    >
                      <Plus className="w-4 h-4" />
                      {t('admin.users.assignRole')}
                    </button>

                    {/* Dropdown */}
                    {showRoleDropdown && availableRoles.length > 0 && (
                      <div 
                        className="absolute top-full left-0 mt-2 w-48 rounded-xl border shadow-lg z-10 overflow-hidden"
                        style={{ 
                          backgroundColor: 'var(--color-surface)',
                          borderColor: 'var(--color-border)'
                        }}
                      >
                        {availableRoles.map(role => (
                          <button
                            key={role.id}
                            onClick={() => handleAssignRole(role.id)}
                            disabled={isAssigning}
                            className="w-full px-4 py-2.5 text-start flex items-center gap-2 transition-colors"
                            style={{ color: 'var(--color-text)' }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = 'transparent'
                            }}
                          >
                            <Shield className="w-4 h-4" style={{ color: 'var(--color-primary)' }} />
                            {role.name}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Roles List */}
                <div className="space-y-2">
                  {selectedUser.roles.length === 0 ? (
                    <p className="text-sm py-4 text-center" style={{ color: 'var(--color-muted)' }}>
                      {t('admin.users.noRoles')}
                    </p>
                  ) : (
                    selectedUser.roles.map(roleName => {
                      const role = roles.find(r => r.name === roleName)
                      return (
                        <div
                          key={roleName}
                          className="flex items-center justify-between p-3 rounded-lg border"
                          style={{ 
                            backgroundColor: 'var(--color-surface-2)',
                            borderColor: 'var(--color-border)'
                          }}
                        >
                          <div className="flex items-center gap-3">
                            <Shield 
                              className="w-5 h-5" 
                              style={{ 
                                color: roleName === 'Admin' ? 'var(--color-warning)' : 'var(--color-primary)' 
                              }} 
                            />
                            <div>
                              <div className="font-medium" style={{ color: 'var(--color-text)' }}>
                                {roleName}
                              </div>
                              {role && (
                                <div className="text-xs" style={{ color: 'var(--color-muted)' }}>
                                  {role.description}
                                </div>
                              )}
                            </div>
                          </div>
                          {roleName !== 'Admin' && role && (
                            <button
                              onClick={() => handleRemoveRole(role.id)}
                              disabled={isRemoving}
                              className="p-1.5 rounded-lg transition-colors"
                              style={{ color: 'var(--color-danger)' }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = 'rgba(244, 63, 94, 0.1)'
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = 'transparent'
                              }}
                              title={t('admin.users.removeRole')}
                            >
                              {isRemoving ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <X className="w-4 h-4" />
                              )}
                            </button>
                          )}
                        </div>
                      )
                    })
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center py-12 text-center">
              <UserCircle 
                className="w-16 h-16 mb-4" 
                style={{ color: 'var(--color-muted)' }} 
              />
              <p style={{ color: 'var(--color-muted)' }}>
                {t('admin.users.selectUser')}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Click outside to close dropdown */}
      {showRoleDropdown && (
        <div 
          className="fixed inset-0 z-0" 
          onClick={() => setShowRoleDropdown(false)}
        />
      )}
    </div>
  )
}

