import { useQuery, useMutation, useQueryClient } from 'react-query'
import { adminService } from '../services/adminService'
import toast from 'react-hot-toast'
import { useTranslation } from '../i18n/useTranslation'
import { RoleDetail } from '../types/admin'

export function useRoles() {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  // Fetch all roles
  const rolesQuery = useQuery('roles', adminService.getAllRoles, {
    staleTime: 30000,
    onError: (error: any) => {
      if (error?.response?.status === 403) {
        toast.error(t('api.errors.403'))
      }
    }
  })

  // Fetch all permissions
  const permissionsQuery = useQuery('permissions', adminService.getAllPermissions, {
    staleTime: 60000,
    onError: (error: any) => {
      if (error?.response?.status === 403) {
        toast.error(t('api.errors.403'))
      }
    }
  })

  // Create role mutation
  const createRoleMutation = useMutation(
    (data: { name: string; description: string }) => adminService.createRole(data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('roles')
        toast.success(t('admin.roles.createSuccess'))
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.error?.message || t('admin.roles.createError'))
      }
    }
  )

  // Update role mutation
  const updateRoleMutation = useMutation(
    ({ id, data }: { id: string; data: { description: string } }) => 
      adminService.updateRole(id, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('roles')
        toast.success(t('admin.roles.updateSuccess'))
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.error?.message || t('admin.roles.updateError'))
      }
    }
  )

  // Assign permission mutation
  const assignPermissionMutation = useMutation(
    ({ roleId, permissionId }: { roleId: string; permissionId: string }) =>
      adminService.assignPermission(roleId, permissionId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('roles')
        queryClient.invalidateQueries('roleDetail')
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.error?.message || t('admin.permissions.assignError'))
      }
    }
  )

  // Remove permission mutation
  const removePermissionMutation = useMutation(
    ({ roleId, permissionId }: { roleId: string; permissionId: string }) =>
      adminService.removePermission(roleId, permissionId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('roles')
        queryClient.invalidateQueries('roleDetail')
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.error?.message || t('admin.permissions.removeError'))
      }
    }
  )

  // Get role details
  const useRoleDetail = (roleId: string | null) => {
    return useQuery<RoleDetail>(
      ['roleDetail', roleId],
      () => adminService.getRoleById(roleId!),
      {
        enabled: !!roleId,
        staleTime: 30000
      }
    )
  }

  return {
    roles: rolesQuery.data || [],
    permissions: permissionsQuery.data || [],
    isLoading: rolesQuery.isLoading || permissionsQuery.isLoading,
    isError: rolesQuery.isError || permissionsQuery.isError,
    refetch: () => {
      rolesQuery.refetch()
      permissionsQuery.refetch()
    },
    createRole: createRoleMutation.mutateAsync,
    updateRole: updateRoleMutation.mutateAsync,
    assignPermission: assignPermissionMutation.mutateAsync,
    removePermission: removePermissionMutation.mutateAsync,
    isCreating: createRoleMutation.isLoading,
    isUpdating: updateRoleMutation.isLoading,
    isAssigning: assignPermissionMutation.isLoading,
    isRemoving: removePermissionMutation.isLoading,
    useRoleDetail
  }
}

