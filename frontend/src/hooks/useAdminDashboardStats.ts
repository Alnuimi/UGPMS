import { useQuery } from 'react-query'
import { adminService } from '../services/adminService'
import { systemHealthService } from '../services/systemHealthService'
import { securityService } from '../services/securityService'

export const useAdminDashboardStats = () => {
    // 1. System Health
    const { data: systemHealth, isLoading: healthLoading } = useQuery(
        'systemHealth',
        systemHealthService.getSystemHealth,
        { refetchInterval: 30000 } // Poll every 30s
    )

    // 2. Roles & Permissions Overview
    const { data: roles, isLoading: rolesLoading } = useQuery(
        'allRoles',
        adminService.getAllRoles
    )
    const { data: permissions, isLoading: permissionsLoading } = useQuery(
        'allPermissions',
        adminService.getAllPermissions
    )
    // We need to know how many roles are assigned. This might be heavy if we fetch all users.
    // For dashboard overview, maybe we can get a summary or just count from a lighter endpoint if available.
    // adminService.getAllUsers() fetches all users with roles.
    const { data: usersWithRoles, isLoading: usersLoading } = useQuery(
        'usersWithRoles',
        adminService.getAllUsers
    )

    // 3. Sensitive Activities
    const { data: sensitiveActivities, isLoading: activitiesLoading } = useQuery(
        'sensitiveActivities',
        securityService.getSensitiveActivities
    )

    // 4. Security Alerts
    const { data: securityAlerts, isLoading: alertsLoading } = useQuery(
        'securityAlerts',
        securityService.getSecurityAlerts,
        { refetchInterval: 60000 } // Poll every 1m
    )

    // 5. Users Overview
    const { data: usersOverview, isLoading: overviewLoading } = useQuery(
        'usersOverview',
        systemHealthService.getUsersOverview
    )

    const isLoading = healthLoading || rolesLoading || permissionsLoading || usersLoading || activitiesLoading || alertsLoading || overviewLoading

    // Derived Stats
    const rolesStats = {
        totalRoles: roles?.length || 0,
        totalPermissions: permissions?.length || 0,
        assignedRolesCount: usersWithRoles?.filter(u => u.roles && u.roles.length > 0).length || 0,
        emptyRolesCount: roles?.filter(r => {
            // This logic is tricky without checking every user against every role.
            // Simplified: We can't easily know "Roles without users" without iterating all users.
            // Let's approximate or calculate if users list is not huge.
            if (!usersWithRoles) return false
            const roleIdsInUse = new Set(usersWithRoles.flatMap(u => u.roles.map(ur => ur.id)))
            return !roleIdsInUse.has(r.id)
        }).length || 0
    }

    return {
        isLoading,
        systemHealth,
        rolesStats,
        sensitiveActivities,
        securityAlerts,
        usersOverview
    }
}
