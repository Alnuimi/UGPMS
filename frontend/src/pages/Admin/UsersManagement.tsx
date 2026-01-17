import { useState, useMemo } from 'react'
import { useTranslation } from '../../i18n/useTranslation'
import { useUsers } from '../../hooks/useUsers'
import { Search, Plus, Edit, Lock, Unlock, Loader2, X, UserCircle, Mail, Phone, Shield, Calendar } from 'lucide-react'
import { UserWithRoles, CreateUserData, UpdateUserData } from '../../types/admin'

export default function UsersManagement() {
  const { t, dir } = useTranslation()
  const { 
    users, 
    isLoading, 
    createUser, 
    updateUser, 
    lockUser, 
    unlockUser,
    isCreating,
    isUpdating,
    isLocking,
    isUnlocking
  } = useUsers()
  
  const [searchQuery, setSearchQuery] = useState('')
  const [filterUserType, setFilterUserType] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [selectedUser, setSelectedUser] = useState<UserWithRoles | null>(null)

  // Create form state
  const [createForm, setCreateForm] = useState<CreateUserData>({
    username: '',
    email: '',
    phoneNumber: '',
    password: '',
    userType: 'Student',
    verificationMethod: 'Email',
    studentNumber: '',
    staffNumber: ''
  })

  // Edit form state
  const [editForm, setEditForm] = useState<UpdateUserData>({
    email: '',
    phoneNumber: ''
  })

  // Filtered users
  const filteredUsers = useMemo(() => {
    let filtered = users

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        user =>
          user.username.toLowerCase().includes(query) ||
          user.email.toLowerCase().includes(query) ||
          user.phoneNumber?.toLowerCase().includes(query)
      )
    }

    // UserType filter
    if (filterUserType !== 'all') {
      filtered = filtered.filter(user => user.userType === filterUserType)
    }

    // Status filter
    if (filterStatus === 'active') {
      filtered = filtered.filter(user => user.isActive && !user.isLocked)
    } else if (filterStatus === 'inactive') {
      filtered = filtered.filter(user => !user.isActive)
    } else if (filterStatus === 'locked') {
      filtered = filtered.filter(user => user.isLocked)
    }

    return filtered
  }, [users, searchQuery, filterUserType, filterStatus])

  const handleCreateUser = async () => {
    try {
      await createUser(createForm)
      setShowCreateModal(false)
      setCreateForm({
        username: '',
        email: '',
        phoneNumber: '',
        password: '',
        userType: 'Student',
        verificationMethod: 'Email',
        studentNumber: '',
        staffNumber: ''
      })
    } catch (error) {
      // Error handled by hook
    }
  }

  const handleEditUser = (user: UserWithRoles) => {
    if (!user) {
      console.error('User is null or undefined')
      return
    }
    
    // Check for id in multiple possible formats (id, Id, ID)
    const userId = user.id || (user as any).Id || (user as any).ID
    if (!userId) {
      console.error('User ID is missing:', {
        user,
        hasId: !!user.id,
        hasIdCapital: !!(user as any).Id,
        hasID: !!(user as any).ID,
        allKeys: Object.keys(user)
      })
      return
    }
    
    console.log('Editing user:', { userId, user })
    
    setSelectedUser(user)
    setEditForm({
      email: user.email || '',
      phoneNumber: user.phoneNumber || ''
    })
    setShowEditModal(true)
  }

  const handleUpdateUser = async () => {
    // Store selectedUser in a local variable to prevent it from being cleared
    const currentUser = selectedUser
    if (!currentUser) {
      console.error('Selected user is missing')
      return
    }
    
    // Check for id in multiple possible formats (id, Id, ID)
    let userId = currentUser.id || (currentUser as any).Id || (currentUser as any).ID
    
    // If still no id, try to get it from the user object directly
    if (!userId) {
      console.error('User ID is missing in all formats:', {
        user: currentUser,
        hasId: !!currentUser.id,
        hasIdCapital: !!(currentUser as any).Id,
        hasID: !!(currentUser as any).ID,
        allKeys: Object.keys(currentUser),
        userString: JSON.stringify(currentUser)
      })
      return
    }
    
    // Convert to string and validate
    userId = String(userId).trim()
    if (!userId || userId === 'undefined' || userId === 'null' || userId === '') {
      console.error('User ID is invalid after conversion:', {
        originalId: currentUser.id,
        convertedId: userId,
        user: currentUser
      })
      return
    }
    
    // Prepare update data - convert empty string to null for phoneNumber
    const email = editForm.email?.trim()
    if (!email) {
      console.error('Email is required')
      return
    }
    
    const updateData: UpdateUserData = {
      email: email,
      phoneNumber: editForm.phoneNumber?.trim() || undefined
    }
    
    try {
      console.log('Updating user - Final check:', { 
        userId, 
        userIdType: typeof userId,
        userIdLength: userId.length,
        updateData, 
        currentUser,
        selectedUser,
        hasId: !!currentUser.id,
        idValue: currentUser.id
      })
      
      // Double check before calling
      if (!userId || userId === 'undefined' || userId === 'null' || userId === '') {
        throw new Error(`Invalid user ID: ${userId}`)
      }
      
      // updateUser expects an object with id and data, not separate parameters
      await updateUser({ id: userId, data: updateData })
      setShowEditModal(false)
      setSelectedUser(null)
      setEditForm({ email: '', phoneNumber: '' })
    } catch (error: any) {
      // Error handled by hook
      console.error('Error updating user:', error)
      console.error('Error details:', {
        errorMessage: error?.message,
        errorStack: error?.stack,
        userId,
        currentUser
      })
      // Don't clear selectedUser on error so user can retry
    }
  }

  const handleLockUser = async (userId: string) => {
    try {
      await lockUser(userId)
    } catch (error) {
      // Error handled by hook
    }
  }

  const handleUnlockUser = async (userId: string) => {
    try {
      await unlockUser(userId)
    } catch (error) {
      // Error handled by hook
    }
  }

  const formatDate = (dateString?: string) => {
    // console.log(dateString)
    if (!dateString) return '-'
    return new Date(dateString).toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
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
    <div className="space-y-6" dir={dir}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold" style={{ color: 'var(--color-text)' }}>
            {t('admin.usersManagement.title')}
          </h2>
          <p className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>
            {t('admin.usersManagement.description')}
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors"
          style={{
            backgroundColor: 'var(--color-primary)',
            color: 'white'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.opacity = '0.9'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.opacity = '1'
          }}
        >
          <Plus className="w-4 h-4" />
          {t('admin.usersManagement.createUser')}
        </button>
      </div>

      {/* Filters */}
      <div 
        className="p-4 rounded-xl border"
        style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
      >
        <div className="flex flex-wrap gap-4">
          {/* Search */}
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search 
                className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5" 
                style={{ color: 'var(--color-muted)' }} 
              />
              <input
                type="text"
                placeholder={t('admin.usersManagement.searchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-field w-full pr-10 pl-4 py-2"
              />
            </div>
          </div>

          {/* UserType Filter */}
          <select
            value={filterUserType}
            onChange={(e) => setFilterUserType(e.target.value)}
            className="input-field px-4 py-2"
            style={{ minWidth: '150px' }}
          >
            <option value="all">{t('common.all')}</option>
            <option value="Student">{t('auth.register.student')}</option>
            <option value="Staff">{t('auth.register.staff')}</option>
            <option value="Admin">{t('admin.usersManagement.userTypeAdmin')}</option>
          </select>

          {/* Status Filter */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="input-field px-4 py-2"
            style={{ minWidth: '150px' }}
          >
            <option value="all">{t('common.all')}</option>
            <option value="active">{t('admin.usersManagement.statusActive')}</option>
            <option value="inactive">{t('admin.usersManagement.statusInactive')}</option>
            <option value="locked">{t('admin.usersManagement.statusLocked')}</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div 
        className="rounded-xl border overflow-hidden"
        style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-surface)' }}
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
                <th className="px-4 py-3 text-right text-sm font-semibold border-b" style={{ color: 'var(--color-text)' }}>
                  {t('admin.usersManagement.username')}
                </th>
                <th className="px-4 py-3 text-right text-sm font-semibold border-b" style={{ color: 'var(--color-text)' }}>
                  {t('admin.usersManagement.name')}
                </th>
                <th className="px-4 py-3 text-right text-sm font-semibold border-b" style={{ color: 'var(--color-text)' }}>
                  {t('admin.usersManagement.number')}
                </th>
                <th className="px-4 py-3 text-right text-sm font-semibold border-b" style={{ color: 'var(--color-text)' }}>
                  {t('admin.usersManagement.email')}
                </th>
                <th className="px-4 py-3 text-right text-sm font-semibold border-b" style={{ color: 'var(--color-text)' }}>
                  {t('admin.usersManagement.phoneNumber')}
                </th>
                <th className="px-4 py-3 text-right text-sm font-semibold border-b" style={{ color: 'var(--color-text)' }}>
                  {t('admin.usersManagement.department')}
                </th>
                <th className="px-4 py-3 text-right text-sm font-semibold border-b" style={{ color: 'var(--color-text)' }}>
                  {t('admin.usersManagement.userType')}
                </th>
                <th className="px-4 py-3 text-right text-sm font-semibold border-b" style={{ color: 'var(--color-text)' }}>
                  {t('admin.usersManagement.status')}
                </th>
                <th className="px-4 py-3 text-right text-sm font-semibold border-b" style={{ color: 'var(--color-text)' }}>
                  {t('admin.usersManagement.lastLogin')}
                </th>
                <th className="px-4 py-3 text-right text-sm font-semibold border-b" style={{ color: 'var(--color-text)' }}>
                  {t('admin.usersManagement.createAt')}
                </th>
                <th className="px-4 py-3 text-right text-sm font-semibold border-b" style={{ color: 'var(--color-text)' }}>
                  {t('admin.usersManagement.actions')}
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-8 text-center" style={{ color: 'var(--color-muted)' }}>
                    {t('admin.usersManagement.noUsers')}
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user, index) => (
                  <tr
                    key={user.id}
                    className="border-b transition-colors"
                    style={{ 
                      borderColor: 'var(--color-border)',
                      animation: `fadeIn 0.3s ease-in-out ${index * 0.05}s both`
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent'
                    }}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <UserCircle className="w-4 h-4" style={{ color: 'var(--color-muted)' }} />
                        <span style={{ color: 'var(--color-text)' }}>{user.username}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span style={{ color: 'var(--color-text)' }}>
                        {user.studentName || user.staffName || '-'}
                      </span>
                    </td>
                     <td className="px-4 py-3">
                      <span style={{ color: 'var(--color-text)' }}>
                        {user.studentNumber || user.staffName || '-'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4" style={{ color: 'var(--color-muted)' }} />
                        <span style={{ color: 'var(--color-text)' }}>{user.email}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4" style={{ color: 'var(--color-muted)' }} />
                        <span style={{ color: 'var(--color-text)' }}>{user.phoneNumber || '-'}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span style={{ color: 'var(--color-text)' }}>
                        {user.departmentName || '-'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span 
                        className="px-2 py-1 rounded text-xs font-medium"
                        style={{ 
                          backgroundColor: user.userType === 'Admin' ? 'var(--color-primary-soft)' : 'var(--color-surface-2)',
                          color: 'var(--color-text)'
                        }}
                      >
                        {user.userType === 'Student' ? t('auth.register.student') :
                         user.userType === 'Staff' ? t('auth.register.staff') :
                         t('admin.usersManagement.userTypeAdmin')}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        {user.isLocked ? (
                          <span 
                            className="px-2 py-1 rounded text-xs font-medium w-fit"
                            style={{ backgroundColor: '#fee2e2', color: '#dc2626' }}
                          >
                            {t('admin.usersManagement.locked')}
                          </span>
                        ) : user.isActive ? (
                          <span 
                            className="px-2 py-1 rounded text-xs font-medium w-fit"
                            style={{ backgroundColor: '#d1fae5', color: '#059669' }}
                          >
                            {t('admin.usersManagement.active')}
                          </span>
                        ) : (
                          <span 
                            className="px-2 py-1 rounded text-xs font-medium w-fit"
                            style={{ backgroundColor: '#f3f4f6', color: '#6b7280' }}
                          >
                            {t('admin.usersManagement.inactive')}
                          </span>
                        )}
                        {user.roles.length > 0 && (
                          <div className="flex items-center gap-1">
                            <Shield className="w-3 h-3" style={{ color: 'var(--color-muted)' }} />
                            <span className="text-xs" style={{ color: 'var(--color-muted)' }}>
                              {user.roles.length} {t('admin.usersManagement.roles')}
                            </span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" style={{ color: 'var(--color-muted)' }} />
                        <span className="text-sm" style={{ color: 'var(--color-text)' }}>
                          {formatDate(user.lastLoginDate)}
                        </span>
                      </div>
                    </td>
                     <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" style={{ color: 'var(--color-muted)' }} />
                        <span className="text-sm" style={{ color: 'var(--color-text)' }}>
                       
                          {formatDate(user.createAt)}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEditUser(user)}
                          className="p-2 rounded transition-colors"
                          style={{ 
                            color: 'var(--color-primary)',
                            backgroundColor: 'transparent'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = 'var(--color-primary-soft)'
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'transparent'
                          }}
                          title={t('admin.usersManagement.edit')}
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        {user.isLocked ? (
                          <button
                            onClick={() => handleUnlockUser(user.id)}
                            disabled={isUnlocking}
                            className="p-2 rounded transition-colors disabled:opacity-50"
                            style={{ 
                              color: '#059669',
                              backgroundColor: 'transparent'
                            }}
                            onMouseEnter={(e) => {
                              if (!isUnlocking) {
                                e.currentTarget.style.backgroundColor = '#d1fae5'
                              }
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = 'transparent'
                            }}
                            title={t('admin.usersManagement.unlock')}
                          >
                            {isUnlocking ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Unlock className="w-4 h-4" />
                            )}
                          </button>
                        ) : (
                          <button
                            onClick={() => handleLockUser(user.id)}
                            disabled={isLocking}
                            className="p-2 rounded transition-colors disabled:opacity-50"
                            style={{ 
                              color: '#dc2626',
                              backgroundColor: 'transparent'
                            }}
                            onMouseEnter={(e) => {
                              if (!isLocking) {
                                e.currentTarget.style.backgroundColor = '#fee2e2'
                              }
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = 'transparent'
                            }}
                            title={t('admin.usersManagement.lock')}
                          >
                            {isLocking ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Lock className="w-4 h-4" />
                            )}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create User Modal */}
      {showCreateModal && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
          onClick={() => setShowCreateModal(false)}
        >
          <div 
            className="w-full max-w-md rounded-xl border p-6 space-y-4"
            style={{ 
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold" style={{ color: 'var(--color-text)' }}>
                {t('admin.usersManagement.createUser')}
              </h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-1 rounded transition-colors"
                style={{ color: 'var(--color-muted)' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent'
                }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>
                  {t('auth.register.username')} *
                </label>
                <input
                  type="text"
                  value={createForm.username}
                  onChange={(e) => setCreateForm({ ...createForm, username: e.target.value })}
                  className="input-field w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>
                  {t('auth.register.email')} *
                </label>
                <input
                  type="email"
                  value={createForm.email}
                  onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                  className="input-field w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>
                  {t('auth.register.phoneNumber')} ({t('auth.register.optional')})
                </label>
                <input
                  type="tel"
                  value={createForm.phoneNumber}
                  onChange={(e) => setCreateForm({ ...createForm, phoneNumber: e.target.value })}
                  className="input-field w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>
                  {t('auth.register.password')} *
                </label>
                <input
                  type="password"
                  value={createForm.password}
                  onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                  className="input-field w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>
                  {t('auth.register.userType')} *
                </label>
                <select
                  value={createForm.userType}
                  onChange={(e) => {
                    setCreateForm({ 
                      ...createForm, 
                      userType: e.target.value,
                      studentNumber: e.target.value === 'Student' ? createForm.studentNumber : '',
                      staffNumber: e.target.value === 'Staff' ? createForm.staffNumber : ''
                    })
                  }}
                  className="input-field w-full"
                >
                  <option value="Student">{t('auth.register.student')}</option>
                  <option value="Staff">{t('auth.register.staff')}</option>
                  <option value="Admin">{t('admin.usersManagement.userTypeAdmin')}</option>
                </select>
              </div>

              {createForm.userType === 'Student' && (
                <div>
                  <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>
                    {t('auth.register.studentNumber')} *
                  </label>
                  <input
                    type="text"
                    value={createForm.studentNumber}
                    onChange={(e) => setCreateForm({ ...createForm, studentNumber: e.target.value })}
                    className="input-field w-full"
                    placeholder={t('auth.register.studentNumber')}
                  />
                </div>
              )}

              {createForm.userType === 'Staff' && (
                <div>
                  <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>
                    {t('auth.register.staffNumber')} *
                  </label>
                  <input
                    type="text"
                    value={createForm.staffNumber}
                    onChange={(e) => setCreateForm({ ...createForm, staffNumber: e.target.value })}
                    className="input-field w-full"
                    placeholder={t('auth.register.staffNumber')}
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>
                  {t('auth.register.verificationMethod')} *
                </label>
                <select
                  value={createForm.verificationMethod}
                  onChange={(e) => setCreateForm({ ...createForm, verificationMethod: e.target.value })}
                  className="input-field w-full"
                >
                  <option value="Email">{t('auth.register.emailVerification')}</option>
                  <option value="WhatsApp">{t('auth.register.whatsappVerification')}</option>
                </select>
              </div>
            </div>

            <div className="flex gap-2 pt-4">
              <button
                onClick={handleCreateUser}
                disabled={
                  isCreating || 
                  !createForm.username || 
                  !createForm.email || 
                  !createForm.password ||
                  (createForm.userType === 'Student' && !createForm.studentNumber) ||
                  (createForm.userType === 'Staff' && !createForm.staffNumber)
                }
                className="flex-1 px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
                style={{ backgroundColor: 'var(--color-primary)', color: 'white' }}
              >
                {isCreating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin inline mr-2" />
                    {t('common.saving')}
                  </>
                ) : (
                  t('common.create')
                )}
              </button>
              <button
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 rounded-lg font-medium transition-colors"
                style={{ 
                  backgroundColor: 'var(--color-surface-2)',
                  color: 'var(--color-text)'
                }}
              >
                {t('common.cancel')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {showEditModal && selectedUser && selectedUser.id && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
          onClick={(e) => {
            // Only close if clicking the backdrop, not the modal content
            if (e.target === e.currentTarget) {
              setShowEditModal(false)
              setSelectedUser(null)
            }
          }}
        >
          <div 
            className="w-full max-w-md rounded-xl border p-6 space-y-4"
            style={{ 
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold" style={{ color: 'var(--color-text)' }}>
                {t('admin.usersManagement.editUser')} - {selectedUser.username}
              </h3>
              <button
                onClick={() => {
                  setShowEditModal(false)
                  setSelectedUser(null)
                }}
                className="p-1 rounded transition-colors"
                style={{ color: 'var(--color-muted)' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent'
                }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>
                  {t('auth.register.email')} *
                </label>
                <input
                  type="email"
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  className="input-field w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>
                  {t('auth.register.phoneNumber')} ({t('auth.register.optional')})
                </label>
                <input
                  type="tel"
                  value={editForm.phoneNumber}
                  onChange={(e) => setEditForm({ ...editForm, phoneNumber: e.target.value })}
                  className="input-field w-full"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-4">
              <button
                onClick={handleUpdateUser}
                disabled={isUpdating || !editForm.email}
                className="flex-1 px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
                style={{ backgroundColor: 'var(--color-primary)', color: 'white' }}
              >
                {isUpdating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin inline mr-2" />
                    {t('common.saving')}
                  </>
                ) : (
                  t('common.save')
                )}
              </button>
              <button
                onClick={() => {
                  setShowEditModal(false)
                  setSelectedUser(null)
                }}
                className="px-4 py-2 rounded-lg font-medium transition-colors"
                style={{ 
                  backgroundColor: 'var(--color-surface-2)',
                  color: 'var(--color-text)'
                }}
              >
                {t('common.cancel')}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  )
}

