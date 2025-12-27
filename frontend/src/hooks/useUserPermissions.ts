import { useQuery, useMutation, useQueryClient } from 'react-query'
import { adminService } from '../services/adminService'
import toast from 'react-hot-toast'
import { useTranslation } from '../i18n/useTranslation'

export function useUserPermissions() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()

  // جلب جميع المستخدمين
  const usersQuery = useQuery('users', adminService.getAllUsers, {
    staleTime: 30000,
    onError: (error: any) => {
      if (error?.response?.status === 403) {
        toast.error(t('api.errors.403'))
      }
    }
  })

  // جلب جميع الصلاحيات
  const permissionsQuery = useQuery('permissions', adminService.getAllPermissions, {
    staleTime: 30000,
    onError: (error: any) => {
      if (error?.response?.status === 403) {
        toast.error(t('api.errors.403'))
      }
    }
  })

  // تعيين صلاحية لمستخدم
  const assignPermissionMutation = useMutation(
    ({ userId, permissionId }: { userId: string; permissionId: string }) =>
      adminService.assignPermissionToUser(userId, permissionId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('users')
        toast.success(t('admin.userPermissions.assignSuccess'))
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.error?.message || t('admin.userPermissions.assignError'))
      }
    }
  )

  // إزالة صلاحية من مستخدم
  const removePermissionMutation = useMutation(
    ({ userId, permissionId }: { userId: string; permissionId: string }) =>
      adminService.removePermissionFromUser(userId, permissionId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('users')
        toast.success(t('admin.userPermissions.removeSuccess'))
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.error?.message || t('admin.userPermissions.removeError'))
      }
    }
  )

  return {
    users: usersQuery.data || [],
    permissions: permissionsQuery.data || [],
    isLoading: usersQuery.isLoading || permissionsQuery.isLoading,
    assignPermission: assignPermissionMutation.mutateAsync,
    removePermission: removePermissionMutation.mutateAsync,
    isAssigning: assignPermissionMutation.isLoading,
    isRemoving: removePermissionMutation.isLoading
  }
}
