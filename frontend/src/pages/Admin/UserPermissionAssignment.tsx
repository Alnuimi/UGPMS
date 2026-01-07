import { useState, useMemo } from 'react'
import { useTranslation } from '../../i18n/useTranslation'
import { useUserPermissions } from '../../hooks/useUserPermissions'
import { useQuery } from 'react-query'
import { adminService } from '../../services/adminService'
import { Search, UserCircle, Plus, X, Loader2, Key, ChevronDown, ChevronUp } from 'lucide-react'
import { UserWithRoles, Permission } from '../../types/admin'

export default function UserPermissionAssignment() {
  const { t, dir } = useTranslation()
   const isRTL = dir === 'rtl'
  const { 
    users, 
    permissions, 
    isLoading, 
    assignPermission, 
    removePermission, 
    isAssigning, 
    isRemoving 
  } = useUserPermissions()
  
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedUser, setSelectedUser] = useState<UserWithRoles | null>(null)
  const [showPermissionDropdown, setShowPermissionDropdown] = useState(false)
  const [expandedCategories, setExpandedCategories] = useState<string[]>([])

  // جلب تفاصيل المستخدم المحدد (للحصول على الصلاحيات المباشرة)
  const { data: userDetail, isLoading: userDetailLoading, refetch: refetchUserDetail } = useQuery(
    ['userDetail', selectedUser?.id],
    () => selectedUser ? adminService.getUserDetail(selectedUser.id) : null,
    { enabled: !!selectedUser }
  )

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

  // الصلاحيات حسب الفئة
  const permissionsByCategory = useMemo(() => {
    const grouped: { [category: string]: Permission[] } = {}
    permissions.forEach(permission => {
      if (!grouped[permission.category]) {
        grouped[permission.category] = []
      }
      grouped[permission.category].push(permission)
    })
    return grouped
  }, [permissions])

  // الصلاحيات المباشرة للمستخدم
  const userDirectPermissions = useMemo(() => {
    return userDetail?.permissions || []
  }, [userDetail])

  // الصلاحيات المتاحة للتعيين (استثناء الموجودة)
  const availablePermissions = useMemo(() => {
    if (!userDirectPermissions.length) return permissions
    return permissions.filter(p => !userDirectPermissions.includes(p.name))
  }, [permissions, userDirectPermissions])

  // تجميع الصلاحيات المتاحة حسب الفئة
  const availablePermissionsByCategory = useMemo(() => {
    const grouped: { [category: string]: Permission[] } = {}
    availablePermissions.forEach(permission => {
      if (!grouped[permission.category]) {
        grouped[permission.category] = []
      }
      grouped[permission.category].push(permission)
    })
    return grouped
  }, [availablePermissions])

  // الصلاحيات المباشرة مع التفاصيل
  const directPermissionsWithDetails = useMemo(() => {
    return userDirectPermissions
      .map(permName => permissions.find(p => p.name === permName))
      .filter((p): p is Permission => p !== undefined)
  }, [userDirectPermissions, permissions])

  // تجميع الصلاحيات المباشرة حسب الفئة
  const directPermissionsByCategory = useMemo(() => {
    const grouped: { [category: string]: Permission[] } = {}
    directPermissionsWithDetails.forEach(permission => {
      if (!grouped[permission.category]) {
        grouped[permission.category] = []
      }
      grouped[permission.category].push(permission)
    })
    return grouped
  }, [directPermissionsWithDetails])

  const toggleCategory = (category: string) => {
    setExpandedCategories(prev => 
      prev.includes(category) 
        ? prev.filter(c => c !== category)
        : [...prev, category]
    )
  }

  const handleAssignPermission = async (permissionId: string) => {
    if (!selectedUser) return
    try {
      await assignPermission({ userId: selectedUser.id, permissionId })
      await refetchUserDetail()
      setShowPermissionDropdown(false)
    } catch (error) {
      // Error handled by hook
    }
  }

  const handleRemovePermission = async (permissionId: string) => {
    if (!selectedUser) return
    try {
      await removePermission({ userId: selectedUser.id, permissionId })
      await refetchUserDetail()
    } catch (error) {
      // Error handled by hook
    }
  }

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
          {t('admin.userPermissions.title')}
        </h2>
        <p className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>
          {t('admin.userPermissions.description')}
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
                className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 w-5 h-5`}
                style={{ color: 'var(--color-muted)' }} 
              />
              <input
                type="text"
                placeholder={t('admin.userPermissions.searchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`input-field w-full ${isRTL ? 'pr-10 pl-4' : 'pl-10 pr-4'} py-2.5`}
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
                {t('admin.userPermissions.noUsers')}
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
                  <div className="text-xs" style={{ color: 'var(--color-muted)' }}>
                    {user.userType}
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

              {/* Direct Permissions */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold" style={{ color: 'var(--color-text)' }}>
                    {t('admin.userPermissions.directPermissions')}
                  </h4>
                  
                  {/* Add Permission Button */}
                  <div className="relative">
                    <button
                      onClick={() => setShowPermissionDropdown(!showPermissionDropdown)}
                      className="btn-primary flex items-center gap-1 px-3 py-1.5 text-sm"
                      disabled={availablePermissions.length === 0}
                    >
                      <Plus className="w-4 h-4" />
                      {t('admin.userPermissions.assignPermission')}
                    </button>

                    {/* Dropdown */}
                    {showPermissionDropdown && availablePermissions.length > 0 && (
                      <div 
                        className={`absolute top-full ${isRTL ? 'right-0' : 'left-0'} mt-2 w-72 max-h-80 rounded-xl border shadow-lg z-10 overflow-hidden`}
                        style={{ 
                          backgroundColor: 'var(--color-surface)',
                          borderColor: 'var(--color-border)'
                        }}
                      >
                        <div className="max-h-80 overflow-y-auto">
                          {Object.entries(availablePermissionsByCategory).map(([category, perms]) => (
                            <div key={category}>
                              <div 
                                className="px-4 py-2 text-xs font-semibold uppercase tracking-wide sticky top-0"
                                style={{ 
                                  backgroundColor: 'var(--color-surface-2)',
                                  color: 'var(--color-muted)' 
                                }}
                              >
                                {category}
                              </div>
                              {perms.map(permission => (
                                <button
                                  key={permission.id}
                                  onClick={() => handleAssignPermission(permission.id)}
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
                                  <Key className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--color-accent)' }} />
                                  <span className="truncate">
                                    {isRTL ? permission.arabicName : permission.name}
                                  </span>
                                </button>
                              ))}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Loading user detail */}
                {userDetailLoading ? (
                  <div className="flex items-center justify-center py-8 gap-2" style={{ color: 'var(--color-muted)' }}>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    {t('common.loading')}
                  </div>
                ) : (
                  <>
                    {/* Permissions List by Category */}
                    {directPermissionsWithDetails.length === 0 ? (
                      <p className="text-sm py-4 text-center" style={{ color: 'var(--color-muted)' }}>
                        {t('admin.userPermissions.noDirectPermissions')}
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {Object.entries(directPermissionsByCategory).map(([category, perms]) => (
                          <div 
                            key={category} 
                            className="rounded-lg border overflow-hidden"
                            style={{ borderColor: 'var(--color-border)' }}
                          >
                            {/* Category Header */}
                            <button
                              onClick={() => toggleCategory(category)}
                              className="w-full px-4 py-3 flex items-center justify-between transition-colors"
                              style={{ backgroundColor: 'var(--color-surface-2)' }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = 'var(--color-surface-3)'
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
                              }}
                            >
                              <span className="font-medium" style={{ color: 'var(--color-text)' }}>
                                {category}
                              </span>
                              <div className="flex items-center gap-2">
                                <span 
                                  className="px-2 py-0.5 rounded-full text-xs"
                                  style={{ backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-primary)' }}
                                >
                                  {perms.length}
                                </span>
                                {expandedCategories.includes(category) ? (
                                  <ChevronUp className="w-4 h-4" style={{ color: 'var(--color-muted)' }} />
                                ) : (
                                  <ChevronDown className="w-4 h-4" style={{ color: 'var(--color-muted)' }} />
                                )}
                              </div>
                            </button>

                            {/* Category Permissions */}
                            {expandedCategories.includes(category) && (
                              <div className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
                                {perms.map(permission => (
                                  <div
                                    key={permission.id}
                                    className="flex items-center justify-between px-4 py-3"
                                    style={{ backgroundColor: 'var(--color-surface)' }}
                                  >
                                    <div className="flex items-center gap-3">
                                      <Key 
                                        className="w-4 h-4 flex-shrink-0" 
                                        style={{ color: 'var(--color-accent)' }} 
                                      />
                                      <div>
                                        <div className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
                                          {isRTL ? permission.arabicName : permission.name}
                                        </div>
                                        <div className="text-xs" style={{ color: 'var(--color-muted)' }}>
                                          {isRTL ? permission.name : permission.arabicName}
                                        </div>
                                      </div>
                                    </div>
                                    <button
                                      onClick={() => handleRemovePermission(permission.id)}
                                      disabled={isRemoving}
                                      className="p-1.5 rounded-lg transition-colors"
                                      style={{ color: 'var(--color-danger)' }}
                                      onMouseEnter={(e) => {
                                        e.currentTarget.style.backgroundColor = 'rgba(244, 63, 94, 0.1)'
                                      }}
                                      onMouseLeave={(e) => {
                                        e.currentTarget.style.backgroundColor = 'transparent'
                                      }}
                                      title={t('admin.userPermissions.removePermission')}
                                    >
                                      {isRemoving ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                      ) : (
                                        <X className="w-4 h-4" />
                                      )}
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}

                {/* Info note */}
                <div 
                  className="mt-4 p-3 rounded-lg text-sm"
                  style={{ backgroundColor: 'var(--color-info-soft)', color: 'var(--color-info)' }}
                >
                  {t('admin.userPermissions.note')}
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
                {t('admin.userPermissions.selectUser')}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Click outside to close dropdown */}
      {showPermissionDropdown && (
        <div 
          className="fixed inset-0 z-0" 
          onClick={() => setShowPermissionDropdown(false)}
        />
      )}
    </div>
  )
}

