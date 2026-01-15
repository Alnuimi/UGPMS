import { useQuery, useMutation, useQueryClient } from 'react-query'
import { adminService } from '../services/adminService'
import toast from 'react-hot-toast'
import { useTranslation } from '../i18n/useTranslation'
import { CreateUserData, UpdateUserData } from '../types/admin'

export function useUsers() {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  // Fetch all users
  const usersQuery = useQuery('users', adminService.getAllUsers, {
    staleTime: 30000,
    onError: (error: any) => {
      if (error?.response?.status === 403) {
        toast.error(t('api.errors.403'))
      }
    }
  })

  // Assign role to user
  const assignRoleMutation = useMutation(
    ({ userId, roleId }: { userId: string; roleId: string }) =>
      adminService.assignRoleToUser(userId, roleId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('users')
        toast.success(t('admin.users.assignSuccess'))
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.error?.message || t('admin.users.assignError'))
      }
    }
  )

  // Remove role from user
  const removeRoleMutation = useMutation(
    ({ userId, roleId }: { userId: string; roleId: string }) =>
      adminService.removeRoleFromUser(userId, roleId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('users')
        toast.success(t('admin.users.removeSuccess'))
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.error?.message || t('admin.users.removeError'))
      }
    }
  )

  // Create user
  const createUserMutation = useMutation(
    (data: CreateUserData) => adminService.createUser(data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('users')
        toast.success(t('admin.usersManagement.createSuccess'))
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.error?.message || t('admin.usersManagement.createError'))
      }
    }
  )

  // Update user
  const updateUserMutation = useMutation(
    ({ id, data }: { id: string; data: UpdateUserData }) => adminService.updateUser(id, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('users')
        toast.success(t('admin.usersManagement.updateSuccess'))
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.error?.message || t('admin.usersManagement.updateError'))
      }
    }
  )

  // Lock user
  const lockUserMutation = useMutation(
    (id: string) => adminService.lockUser(id),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('users')
        toast.success(t('admin.usersManagement.lockSuccess'))
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.error?.message || t('admin.usersManagement.lockError'))
      }
    }
  )

  // Unlock user
  const unlockUserMutation = useMutation(
    (id: string) => adminService.unlockUser(id),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('users')
        toast.success(t('admin.usersManagement.unlockSuccess'))
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.error?.message || t('admin.usersManagement.unlockError'))
      }
    }
  )

  return {
    users: usersQuery.data || [],
    isLoading: usersQuery.isLoading,
    isError: usersQuery.isError,
    refetch: usersQuery.refetch,
    assignRole: assignRoleMutation.mutateAsync,
    removeRole: removeRoleMutation.mutateAsync,
    isAssigning: assignRoleMutation.isLoading,
    isRemoving: removeRoleMutation.isLoading,
    createUser: createUserMutation.mutateAsync,
    updateUser: updateUserMutation.mutateAsync,
    lockUser: lockUserMutation.mutateAsync,
    unlockUser: unlockUserMutation.mutateAsync,
    isCreating: createUserMutation.isLoading,
    isUpdating: updateUserMutation.isLoading,
    isLocking: lockUserMutation.isLoading,
    isUnlocking: unlockUserMutation.isLoading
  }
}

