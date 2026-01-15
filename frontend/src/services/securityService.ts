import api from './api'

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
        const response = await api.get<SecurityAlert[]>('/System/security-alerts')
        return response.data
    },

    getSensitiveActivities: async (): Promise<SensitiveActivity[]> => {
        const response = await api.get<SensitiveActivity[]>('/System/sensitive-activities')
        return response.data
    }
}
