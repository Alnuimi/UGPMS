// Admin Types - مطابقة تماماً لـ JSON الخاص بالنظام

export interface Permission {
  id: string
  name: string
  arabicName: string
  category: string
}

export interface Role<TPermission = string> {
  id: string
  name: string
  description: string
  isSystemRole: boolean
  permissionCount?: number
  permissions?:  TPermission[]
}

export interface RoleDetail extends Role<PermissionDto> {} {
 
}

export interface PermissionDto {
  id: string
  name: string
  description: string
  category: string
}

export interface RolePermissionUpdate {
  roleId: string
  permissionName: string
  action: 'add' | 'remove'
}

export interface UserWithRoles {
  id: string
  username: string
  email: string
  phoneNumber?: string
  userType: string
  isActive: boolean
  isLocked: boolean
  lockedUntil?: string
  lastLoginDate?: string
  isEmailVerified: boolean
  isWhatsAppVerified: boolean
  roles: string[]
  permissions?: string[]
  studentName?: string
  staffName?: string
  departmentName?: string,
  studentNumber?: string,
  staffNumber?: string,
  createAt?: string
}

export interface UserDetail {
  id: string
  username: string
  email: string
  phoneNumber?: string
  userType: string
  isActive: boolean
  isLocked: boolean
  lockedUntil?: string
  lastLoginDate?: string
  isEmailVerified: boolean
  isWhatsAppVerified: boolean
  roles: string[]
  permissions: string[]
}

export interface CreateUserData {
  username: string
  email: string
  phoneNumber?: string
  password: string
  userType: string
  verificationMethod: string
  studentNumber?: string
  staffNumber?: string
}

export interface UpdateUserData {
  email: string
  phoneNumber?: string
}

export interface UserPermissionUpdate {
  userId: string
  permissionId: string
  action: 'add' | 'remove'
}

export interface AuditLogEntry {
  id: string
  userId: string
  userName: string
  action: string
  targetType: 'role' | 'permission' | 'user'
  targetId: string
  targetName: string
  before: Record<string, any> | null
  after: Record<string, any> | null
  createdAt: string
}

export interface PermissionsByCategory {
  [category: string]: Permission[]
}

export interface PendingChange {
  type: 'add' | 'remove'
  roleId: string
  roleName: string
  permissionId: string
  permissionName: string
  permissionArabicName: string
}

export interface ImportPreview {
  roles: {
    name: string
    action: 'add' | 'update' | 'unchanged'
    permissions: string[]
  }[]
  isValid: boolean
  errors: string[]
}

