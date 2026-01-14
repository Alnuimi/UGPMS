import { UserWithRoles } from '../types/admin'
import api from './api'
// Types for System Health
export interface SystemHealth {
    status: 'Online' | 'Degraded' | 'Down'
    activeUsers: number
    dailyOperations: number
    criticalErrors: number
    responseTime: number // in ms
    lastUpdate: string
}

export interface UsersOverview {
    totalUsers: number
    suspendedUsers: number
    inactiveUsers: number
    activeAdmins: number
}

// Mock Data Service
export const systemHealthService = {
    getSystemHealth: async (): Promise<SystemHealth> => {
        const response = await api.get<SystemHealth>('/System/health')
         return response.data
        // Simulate API call
        // return new Promise((resolve) => {
        //     setTimeout(() => {
        //         resolve({
        //             status: 'Online',
        //             activeUsers: 124,
        //             dailyOperations: 4521,
        //             criticalErrors: 2,
        //             responseTime: 45,
        //             lastUpdate: new Date().toISOString()
        //         })
        //     }, 500)
        // })
    },

    getUsersOverview: async (): Promise<UsersOverview> => {
        // Simulate API call
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    totalUsers: 1250,
                    suspendedUsers: 5,
                    inactiveUsers: 42,
                    activeAdmins: 3
                })
            }, 5)
        })
    }
}
