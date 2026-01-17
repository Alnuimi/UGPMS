import api from './api'
import { Role, RoleDetail, Permission, AuditLogEntry, UserWithRoles, UserDetail, CreateUserData, UpdateUserData } from '../types/admin'

export const adminService = {
  // ========== Roles ==========
  getAllRoles: async (): Promise<Role[]> => {
    const response = await api.get('/Roles')
    return response.data
  },

  getRoleById: async (id: string): Promise<RoleDetail> => {
    const response = await api.get(`/Roles/${id}`)
    return response.data
  },

  createRole: async (data: { name: string; description: string }): Promise<string> => {
    const response = await api.post('/Roles', data)
    return response.data
  },

  updateRole: async (id: string, data: { description: string }): Promise<void> => {
    await api.put(`/Roles/${id}`, data)
  },

  // ========== Role Permissions ==========
  assignPermission: async (roleId: string, permissionId: string): Promise<void> => {
    await api.post(`/Roles/${roleId}/permissions`, { permissionId })
  },

  removePermission: async (roleId: string, permissionId: string): Promise<void> => {
    await api.delete(`/Roles/${roleId}/permissions/${permissionId}`)
  },

  // ========== Permissions (Read-Only) ==========
  getAllPermissions: async (): Promise<Permission[]> => {
    const response = await api.get('/Permissions')
    return response.data
  },

  // ========== Users with Roles ==========
  getAllUsers: async (): Promise<UserWithRoles[]> => {
    const response = await api.get('/Users')
    const users = response.data
    console.log(users[0])
    
    // Log first user to check structure
    if (users && users.length > 0) {
      console.log('Sample user from API:', {
        user: users[0],
        hasId: !!users[0].id,
        idValue: users[0].id,
        allKeys: Object.keys(users[0])
      })
    }
    
    return users
  },

  getUserById: async (id: string): Promise<UserWithRoles> => {
    const response = await api.get(`/Users/${id}`)
    return response.data
  },

  assignRoleToUser: async (userId: string, roleId: string): Promise<void> => {
    await api.post(`/Users/${userId}/roles`, { roleId })
  },

  removeRoleFromUser: async (userId: string, roleId: string): Promise<void> => {
    await api.delete(`/Users/${userId}/roles/${roleId}`)
  },

  // ========== User Permissions ==========
  getUserDetail: async (id: string): Promise<UserDetail> => {
    const response = await api.get(`/Users/${id}`)
    return response.data
  },

  assignPermissionToUser: async (userId: string, permissionId: string): Promise<void> => {
    await api.post(`/Users/${userId}/permissions`, { permissionId })
  },

  removePermissionFromUser: async (userId: string, permissionId: string): Promise<void> => {
    await api.delete(`/Users/${userId}/permissions/${permissionId}`)
  },

  // ========== User Management ==========
  createUser: async (data: CreateUserData): Promise<string> => {
    const response = await api.post('/Users', data)
    return response.data
  },

  updateUser: async (id: string, data: UpdateUserData): Promise<void> => {
    console.log('updateUser called with:', { id, idType: typeof id, data })
    
    // Check if id is null, undefined, or empty
    if (id === null || id === undefined) {
      console.error('User ID is null or undefined:', id)
      throw new Error('User ID is required')
    }
    
    // Convert to string
    const idString = String(id)
    
    // Trim and validate
    const userId = idString.trim()
    if (!userId || userId === 'undefined' || userId === 'null' || userId === '') {
      console.error('Invalid user ID after processing:', {
        originalId: id,
        idType: typeof id,
        idString,
        userId,
        userIdLength: userId.length
      })
      throw new Error('User ID is required')
    }
    
    console.log('Calling updateUser API:', { userId, data })
    
    try {
      await api.put(`/Users/${userId}`, data, {
        headers: {
          'Content-Type': 'application/json'
        }
      })
    } catch (error: any) {
      console.error('API call failed:', {
        error,
        userId,
        url: `/Users/${userId}`,
        data
      })
      throw error
    }
  },

  lockUser: async (id: string): Promise<void> => {
    await api.post(`/Users/${id}/lock`)
  },

  unlockUser: async (id: string): Promise<void> => {
    await api.post(`/Users/${id}/unlock`)
  },

  // ========== Audit Log ==========
  getAuditLog: async (filters?: {
    fromDate?: string
    toDate?: string
    userId?: string
    action?: string
  }): Promise<AuditLogEntry[]> => {
    const params = new URLSearchParams()
    if (filters?.fromDate) params.append('fromDate', filters.fromDate)
    if (filters?.toDate) params.append('toDate', filters.toDate)
    if (filters?.userId) params.append('userId', filters.userId)
    if (filters?.action) params.append('action', filters.action)
    
    const queryString = params.toString()
    const url = queryString ? `/AuditLog?${queryString}` : '/AuditLog'
    const response = await api.get(url)
    return response.data
  },

  // ========== Import/Export ==========
  exportCurrentState: async (): Promise<{
    roles: Role[]
    permissions: Permission[]
    rolePermissions: { roleName: string; permissionNames: string[] }[]
  }> => {
    const [roles, permissions] = await Promise.all([
      adminService.getAllRoles(),
      adminService.getAllPermissions()
    ])

    // Get detailed roles with permissions
    const rolesWithPermissions = await Promise.all(
      roles.map(async (role) => {
        const detail = await adminService.getRoleById(role.id)
        return {
          roleName: role.name,
          permissionNames: detail.permissions?.map(p => p.name) || []
        }
      })
    )

    return {
      roles,
      permissions,
      rolePermissions: rolesWithPermissions
    }
  }
}

