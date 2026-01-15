import { useMemo } from 'react'
import { useQuery } from 'react-query'
import { adminService } from '../services/adminService'
import { systemHealthService } from '../services/systemHealthService'
import { securityService } from '../services/securityService'

export const useAdminDashboardStats = () => {
    // 1. System Health
    const { data: systemHealth, isLoading: healthLoading } = useQuery(
        'systemHealth',
        systemHealthService.getSystemHealth,
        { 
            refetchInterval: 30000, // Poll every 30s
            staleTime: 10000, // Consider data fresh for 10s
            cacheTime: 5 * 60 * 1000 // Keep in cache for 5 minutes
        }
    )

    // 2. Roles & Permissions Overview
    const { data: roles, isLoading: rolesLoading } = useQuery(
        'allRoles',
        adminService.getAllRoles,
        {
            staleTime: 2 * 60 * 1000, // Consider data fresh for 2 minutes
            cacheTime: 10 * 60 * 1000 // Keep in cache for 10 minutes
        }
    )
    const { data: permissions, isLoading: permissionsLoading } = useQuery(
        'allPermissions',
        adminService.getAllPermissions,
        {
            staleTime: 2 * 60 * 1000, // Consider data fresh for 2 minutes
            cacheTime: 10 * 60 * 1000 // Keep in cache for 10 minutes
        }
    )
    // We need to know how many roles are assigned. This might be heavy if we fetch all users.
    // For dashboard overview, maybe we can get a summary or just count from a lighter endpoint if available.
    // adminService.getAllUsers() fetches all users with roles.
    const { data: usersWithRoles, isLoading: usersLoading } = useQuery(
        'usersWithRoles',
        adminService.getAllUsers,
        {
            staleTime: 2 * 60 * 1000, // Consider data fresh for 2 minutes
            cacheTime: 10 * 60 * 1000 // Keep in cache for 10 minutes
        }
    )

    // 3. Sensitive Activities
    const { data: sensitiveActivities, isLoading: activitiesLoading } = useQuery(
        'sensitiveActivities',
        securityService.getSensitiveActivities,
        {
            staleTime: 30 * 1000, // Consider data fresh for 30s
            cacheTime: 5 * 60 * 1000 // Keep in cache for 5 minutes
        }
    )

    // 4. Security Alerts
    const { data: securityAlerts, isLoading: alertsLoading } = useQuery(
        'securityAlerts',
        securityService.getSecurityAlerts,
        { 
            refetchInterval: 60000, // Poll every 1m
            staleTime: 30 * 1000, // Consider data fresh for 30s
            cacheTime: 5 * 60 * 1000 // Keep in cache for 5 minutes
        }
    )

    // 5. Users Overview
    const { data: usersOverview, isLoading: overviewLoading } = useQuery(
        'usersOverview',
        systemHealthService.getUsersOverview,
        {
            staleTime: 2 * 60 * 1000, // Consider data fresh for 2 minutes
            cacheTime: 10 * 60 * 1000 // Keep in cache for 10 minutes
        }
    )

    const isLoading = healthLoading || rolesLoading || permissionsLoading || usersLoading || activitiesLoading || alertsLoading || overviewLoading

    // Derived Stats - Memoized to avoid recalculation on every render
    const rolesStats = useMemo(() => {
        if (!roles || !usersWithRoles) {
            return {
                totalRoles: roles?.length || 0,
                totalPermissions: permissions?.length || 0,
                assignedRolesCount: 0,
                emptyRolesCount: 0
            }
        }

        // Optimize: Calculate roleIdsInUse once
        const roleIdsInUse = new Set<string>()
        usersWithRoles.forEach(user => {
            if (user.roles && user.roles.length > 0) {
                user.roles.forEach(role => {
                    // Fix: Use role.id instead of u.id
                    if (role) {
                        roleIdsInUse.add(role)
                    }
                })
            }
        })

        const assignedRolesCount = usersWithRoles.filter(u => u.roles && u.roles.length > 0).length
        const emptyRolesCount = roles.filter(r => !roleIdsInUse.has(r.id)).length

        return {
            totalRoles: roles.length,
            totalPermissions: permissions?.length || 0,
            assignedRolesCount,
            emptyRolesCount
        }
    }, [roles, permissions, usersWithRoles])

    return {
        isLoading,
        systemHealth,
        rolesStats,
        sensitiveActivities,
        securityAlerts,
        usersOverview
    }
}
