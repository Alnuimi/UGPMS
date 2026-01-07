export interface SecurityAlert {
    id: string
    type: 'LoginFailure' | 'PermissionChange' | 'RoleConflict' | 'AdminActivity'
    severity: 'High' | 'Medium' | 'Low'
    message: string
    timestamp: string
    details?: string
}

export interface SensitiveActivity {
    id: string
    actor: string
    action: string
    target: string
    timestamp: string
    status: 'Success' | 'Failure'
    isHighRisk: boolean
}

// Mock Data Service
export const securityService = {
    getSecurityAlerts: async (): Promise<SecurityAlert[]> => {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve([
                    {
                        id: '1',
                        type: 'LoginFailure',
                        severity: 'High',
                        message: 'Multiple failed login attempts detected',
                        timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(), // 15 mins ago
                        details: 'IP: 192.168.1.105, User: admin_backup'
                    },
                    {
                        id: '2',
                        type: 'PermissionChange',
                        severity: 'Medium',
                        message: 'Unusual permission modification',
                        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
                        details: 'Role: Supervisor, Added: DeleteProject'
                    },
                    {
                        id: '3',
                        type: 'RoleConflict',
                        severity: 'Low',
                        message: 'Potential role conflict detected',
                        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
                        details: 'User: John Doe has both Student and Staff roles'
                    }
                ])
            }, 600)
        })
    },

    getSensitiveActivities: async (): Promise<SensitiveActivity[]> => {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve([
                    {
                        id: '101',
                        actor: 'SuperAdmin',
                        action: 'Delete Role',
                        target: 'Guest Role',
                        timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
                        status: 'Success',
                        isHighRisk: true
                    },
                    {
                        id: '102',
                        actor: 'System',
                        action: 'Backup Database',
                        target: 'Main DB',
                        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
                        status: 'Success',
                        isHighRisk: false
                    },
                    {
                        id: '103',
                        actor: 'Admin_2',
                        action: 'Grant Permission',
                        target: 'User: Sarah',
                        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
                        status: 'Success',
                        isHighRisk: true
                    },
                    {
                        id: '104',
                        actor: 'Admin_2',
                        action: 'Disable User',
                        target: 'User: Spammer123',
                        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
                        status: 'Failure',
                        isHighRisk: false
                    }
                ])
            }, 700)
        })
    }
}
