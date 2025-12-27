import api from './api'
import { Role, RoleDetail, Permission, AuditLogEntry, UserWithRoles, UserDetail } from '../types/admin'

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
    return response.data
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

