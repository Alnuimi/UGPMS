import { useState, useMemo, useEffect } from 'react'
import { useTranslation } from '../../i18n/useTranslation'
import { useRoles } from '../../hooks/useRoles'
import { Check, X, Save, AlertTriangle, Loader2 } from 'lucide-react'
import { PendingChange, PermissionsByCategory, RoleDetail } from '../../types/admin'
import ConfirmChangesModal from './modals/ConfirmChangesModal'
import { useQuery } from 'react-query'
import { adminService } from '../../services/adminService'
import toast from 'react-hot-toast'

export default function PermissionMatrix() {
  const { t, language } = useTranslation()
  const { roles, permissions, isLoading, assignPermission, removePermission } = useRoles()
  const [pendingChanges, setPendingChanges] = useState<PendingChange[]>([])
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [isApplying, setIsApplying] = useState(false)
  const [rolePermissionsMap, setRolePermissionsMap] = useState<Record<string, string[]>>({})

  // فلترة الأدوار القابلة للتعديل (استثناء Admin)
  const editableRoles = useMemo(() => {
    return roles.filter(r => r.name !== 'Admin')
  }, [roles])

  // جلب تفاصيل كل دور
  const roleDetailsQueries = useQuery(
    ['allRoleDetails', editableRoles.map(r => r.id)],
    async () => {
      const details = await Promise.all(
        editableRoles.map(role => adminService.getRoleById(role.id))
      )
      return details
    },
    {
      enabled: editableRoles.length > 0,
      staleTime: 30000,
      onSuccess: (details) => {
        const map: Record<string, string[]> = {}
        details.forEach((detail: RoleDetail) => {
          map[detail.id] = detail.permissions?.map(p => p.name) || []
        })
        setRolePermissionsMap(map)
      }
    }
  )

  // تجميع الصلاحيات حسب Category
  const permissionsByCategory = useMemo<PermissionsByCategory>(() => {
    return permissions.reduce((acc, perm) => {
      if (!acc[perm.category]) {
        acc[perm.category] = []
      }
      acc[perm.category].push(perm)
      return acc
    }, {} as PermissionsByCategory)
  }, [permissions])

  // التحقق من وجود الصلاحية (مع مراعاة التغييرات المعلقة)
  const hasPermission = (roleId: string, permissionName: string): boolean => {
    const rolePerms = rolePermissionsMap[roleId] || []
    const originalHas = rolePerms.includes(permissionName)
    
    // تحقق من التغييرات المعلقة
    const pendingAdd = pendingChanges.find(
      c => c.roleId === roleId && c.permissionName === permissionName && c.type === 'add'
    )
    const pendingRemove = pendingChanges.find(
      c => c.roleId === roleId && c.permissionName === permissionName && c.type === 'remove'
    )
    
    if (pendingAdd) return true
    if (pendingRemove) return false
    return originalHas
  }

  // التحقق من وجود تغيير معلق
  const isPendingChange = (roleId: string, permissionName: string): boolean => {
    return pendingChanges.some(
      c => c.roleId === roleId && c.permissionName === permissionName
    )
  }

  // التبديل
  const togglePermission = (roleId: string, roleName: string, permission: any) => {
    const role = roles.find(r => r.id === roleId)
    
    // منع تعديل الأدوار النظامية
    if (role?.isSystemRole && role.name === 'Admin') {
      return
    }

    const currentHas = hasPermission(roleId, permission.name)
    const rolePerms = rolePermissionsMap[roleId] || []
    const originalHas = rolePerms.includes(permission.name)
    
    // إزالة أي تغيير معلق مضاد
    const filteredChanges = pendingChanges.filter(
      c => !(c.roleId === roleId && c.permissionName === permission.name)
    )
    
    // إضافة التغيير الجديد
    if (currentHas === originalHas) {
      // تغيير جديد
      setPendingChanges([
        ...filteredChanges,
        {
          type: currentHas ? 'remove' : 'add',
          roleId,
          roleName,
          permissionId: permission.id,
          permissionName: permission.name,
          permissionArabicName: permission.arabicName
        }
      ])
    } else {
      // العودة للحالة الأصلية - لا حاجة لتغيير معلق
      setPendingChanges(filteredChanges)
    }
  }

  // تطبيق التغييرات
  const applyChanges = async () => {
    setIsApplying(true)
    let successCount = 0
    let errorCount = 0

    try {
      for (const change of pendingChanges) {
        try {
          if (change.type === 'add') {
            await assignPermission({ roleId: change.roleId, permissionId: change.permissionId })
          } else {
            await removePermission({ roleId: change.roleId, permissionId: change.permissionId })
          }
          successCount++
        } catch (error) {
          errorCount++
        }
      }
      
      if (successCount > 0) {
        toast.success(t('admin.permissions.applySuccess', { count: successCount }))
      }
      if (errorCount > 0) {
        toast.error(t('admin.permissions.applyPartialError', { count: errorCount }))
      }
      
      setPendingChanges([])
      setShowConfirmModal(false)
      roleDetailsQueries.refetch()
    } catch (error) {
      toast.error(t('admin.permissions.applyError'))
    } finally {
      setIsApplying(false)
    }
  }

  // إلغاء التغييرات
  const cancelChanges = () => {
    setPendingChanges([])
  }

  if (isLoading || roleDetailsQueries.isLoading) {
    return (
      <div className="flex items-center justify-center py-12 gap-2" style={{ color: 'var(--color-muted)' }}>
        <Loader2 className="w-5 h-5 animate-spin" />
        {t('common.loading')}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Header مع زر التطبيق */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold" style={{ color: 'var(--color-text)' }}>
          {t('admin.permissions.title')}
        </h2>
      </div>

      {/* Pending Changes Banner */}
      {pendingChanges.length > 0 && (
        <div 
          className="flex items-center justify-between p-4 rounded-xl border"
          style={{ 
            backgroundColor: 'rgba(249, 115, 22, 0.1)',
            borderColor: 'var(--color-warning)' 
          }}
        >
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5" style={{ color: 'var(--color-warning)' }} />
            <span style={{ color: 'var(--color-text)' }}>
              {t('admin.permissions.pendingChanges', { count: pendingChanges.length })}
            </span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={cancelChanges}
              className="btn-secondary px-4 py-2"
            >
              {t('common.cancel')}
            </button>
            <button
              onClick={() => setShowConfirmModal(true)}
              className="btn-primary flex items-center gap-2 px-4 py-2"
            >
              <Save className="w-4 h-4" />
              {t('admin.permissions.apply')}
            </button>
          </div>
        </div>
      )}

      {/* Matrix Table */}
      <div className="overflow-x-auto rounded-xl border" style={{ borderColor: 'var(--color-border)' }}>
        <table className="w-full border-collapse min-w-[800px]">
          <thead>
            <tr style={{ backgroundColor: 'var(--color-surface-2)' }}>
              <th 
                className="sticky right-0 z-10 px-4 py-3 text-start font-semibold border-l"
                style={{ 
                  backgroundColor: 'var(--color-surface-2)',
                  color: 'var(--color-primary-dark)',
                  minWidth: '250px',
                  borderColor: 'var(--color-border)'
                }}
              >
                {t('admin.permissions.permission')}
              </th>
              {editableRoles.map(role => (
                <th 
                  key={role.id}
                  className="px-4 py-3 text-center font-semibold"
                  style={{ color: 'var(--color-primary-dark)', minWidth: '100px' }}
                >
                  <div className="flex flex-col items-center">
                    <span>{role.name}</span>
                    <span className="text-xs font-normal" style={{ color: 'var(--color-muted)' }}>
                      ({rolePermissionsMap[role.id]?.length || 0})
                    </span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Object.entries(permissionsByCategory).map(([category, perms]) => (
              <>
                {/* Category Header */}
                <tr key={`category-${category}`}>
                  <td 
                    colSpan={editableRoles.length + 1}
                    className="px-4 py-2.5 font-bold text-sm uppercase tracking-wider"
                    style={{ 
                      backgroundColor: 'var(--color-primary-soft)',
                      color: 'var(--color-primary-dark)'
                    }}
                  >
                    {category}
                  </td>
                </tr>
                {/* Permissions in Category */}
                {perms.map((perm, index) => (
                  <tr 
                    key={perm.id}
                    className="transition-colors"
                    style={{ 
                      borderBottom: index === perms.length - 1 ? 'none' : `1px solid var(--color-border)`,
                      backgroundColor: 'var(--color-surface)'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--color-surface)'
                    }}
                  >
                    <td 
                      className="sticky right-0 px-4 py-3 border-l"
                      style={{ 
                        backgroundColor: 'inherit',
                        borderColor: 'var(--color-border)'
                      }}
                    >
                      <div>
                        <div className="font-medium" style={{ color: 'var(--color-text)' }}>
                          {language === 'ar' ? perm.arabicName : perm.name}
                        </div>
                        <div className="text-xs" style={{ color: 'var(--color-muted)' }}>
                          {perm.name}
                        </div>
                      </div>
                    </td>
                    {editableRoles.map(role => {
                      const has = hasPermission(role.id, perm.name)
                      const pending = isPendingChange(role.id, perm.name)
                      
                      return (
                        <td key={role.id} className="px-4 py-3 text-center">
                          <button
                            onClick={() => togglePermission(role.id, role.name, perm)}
                            className={`w-9 h-9 rounded-lg flex items-center justify-center mx-auto transition-all duration-200 ${
                              pending ? 'ring-2 ring-offset-2' : ''
                            }`}
                            style={{
                              backgroundColor: has ? 'var(--color-success)' : 'var(--color-surface-2)',
                              color: has ? 'white' : 'var(--color-muted)',
                              // ringColor: pending ? 'var(--color-warning)' : undefined,
                              border: has ? 'none' : '1px solid var(--color-border)'
                            }}
                          >
                            {has ? <Check className="w-5 h-5" /> : <X className="w-5 h-5" />}
                          </button>
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </>
            ))}
          </tbody>
        </table>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-6 text-sm" style={{ color: 'var(--color-muted)' }}>
        <div className="flex items-center gap-2">
          <div 
            className="w-6 h-6 rounded flex items-center justify-center"
            style={{ backgroundColor: 'var(--color-success)', color: 'white' }}
          >
            <Check className="w-4 h-4" />
          </div>
          <span>{t('admin.permissions.hasPermission')}</span>
        </div>
        <div className="flex items-center gap-2">
          <div 
            className="w-6 h-6 rounded flex items-center justify-center border"
            style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
          >
            <X className="w-4 h-4" style={{ color: 'var(--color-muted)' }} />
          </div>
          <span>{t('admin.permissions.noPermission')}</span>
        </div>
        <div className="flex items-center gap-2">
          <div 
            className="w-6 h-6 rounded ring-2 ring-offset-2"
            style={{ 
              backgroundColor: 'var(--color-surface-2)', 
              // ringColor: 'var(--color-warning)' 
            }}
          />
          <span>{t('admin.permissions.pendingChange')}</span>
        </div>
      </div>

      {/* Confirm Modal */}
      {showConfirmModal && (
        <ConfirmChangesModal
          changes={pendingChanges}
          onConfirm={applyChanges}
          onCancel={() => setShowConfirmModal(false)}
          isLoading={isApplying}
        />
      )}
    </div>
  )
}

