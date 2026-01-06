import { useMemo } from 'react'
import { useQuery, useQueryClient } from 'react-query'
import { graduationProjectsService } from '../services/graduationProjectsService'
import { universityStaffService } from '../services/universityStaffService'
import { studentsService } from '../services/studentsService'
import { getStaffIdFromToken } from '../utils/jwtUtils'

export const useDepartmentHeadStats = () => {
    const queryClient = useQueryClient()
    const staffId = getStaffIdFromToken()
    const { data: staffDept, isLoading: staffDeptLoading } = useQuery(
        'staffDept', () =>
        universityStaffService.getById(staffId!)
    )

    //console.log(staffDept)
    // Fetch all necessary data
   
    const { data: projects, isLoading: projectsLoading } = useQuery(
    
        ['myProjects', staffDept],
        () => graduationProjectsService
   
            .getProjectsByDepartment(staffDept!.departmentId)
    )

    const { data: staff, isLoading: staffLoading } = useQuery(
        'allStaff',
        universityStaffService.getAll
    )

    const { data: students, isLoading: studentsLoading } = useQuery(
        ['allStudents',staffDept],
       () => studentsService.getPagedByDepartment(staffDept!.departmentId).then(res => {
        return res.items
       })
    )

    const isLoading = projectsLoading || staffLoading || studentsLoading
     || staffDeptLoading

    const stats = useMemo(() => {
        if (!projects || !staff || !students) return null

        // 1. Top KPIs
        const totalProjects = projects.length
        const activeProjects = projects.filter(p => p.status === 'InProgress').length
        const delayedProjects = projects.filter(p => {
            if (p.status !== 'InProgress') return false
            const created = new Date(p.createdDate)
            const now = new Date()
            const diffTime = Math.abs(now.getTime() - created.getTime())
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
            return diffDays > 3
        }).length

        const readyForDefense = projects.filter(p => p.status === 'Defended').length
        const totalStudents = students.length

        const totalSupervisors = new Set(
            projects.flatMap(p => p.supervisors || []).map(s => s.staffId)
        ).size

        // 2. Project Status Distribution
        const statusDistribution = {
            inProgress: activeProjects,
            pendingApproval: projects.filter(p => p.status === 'Submitted' || p.status === 'UnderReview').length,
            pendingCommittee: projects.filter(p => p.status === 'Defended').length,
            completed: projects.filter(p => p.status === 'Completed').length,
            delayed: delayedProjects
        }

        // 3. Smart Alerts
        const alerts = []

        if (delayedProjects > 0) {
            alerts.push({
                id: 'delayed-projects',
                type: 'warning',
                title: 'delayedProjects',
                count: delayedProjects,
                priority: 'high'
            })
        }

        // 4. Supervisor Performance
        const supervisorMap = new Map<string, { name: string, count: number, totalCompletion: number }>()

        const getProjectCompletion = (status: string): number => {
            switch (status) {
                case 'Completed': return 100
                case 'Defended': return 95
                case 'ReadyForDefense': return 90
                case 'InProgress': return 50
                case 'Approved': return 25
                case 'UnderReview': return 15
                case 'Submitted': return 10
                case 'Draft': return 0
                default: return 0
            }
        }

        projects.forEach(p => {
            if (p.supervisors) {
                const completion = getProjectCompletion(p.status)
                p.supervisors.forEach(s => {
                    if (!supervisorMap.has(s.staffId)) {
                        supervisorMap.set(s.staffId, { name: s.staffName || 'Unknown', count: 0, totalCompletion: 0 })
                    }
                    const entry = supervisorMap.get(s.staffId)!
                    entry.count++
                    entry.totalCompletion += completion
                })
            }
        })

        const supervisorStats = Array.from(supervisorMap.entries()).map(([id, data]) => ({
            id: id,
            name: data.name,
            projectCount: data.count,
            completionRate: data.count > 0 ? Math.round(data.totalCompletion / data.count) : 0,
            status: 'Good'
        }))

        // 5. Projects Near Defense
        const nearDefense = projects
            .filter(p => p.status === 'InProgress')
            .slice(0, 5)

        return {
            kpis: {
                totalProjects,
                activeProjects,
                delayedProjects,
                readyForDefense,
                totalStudents,
                totalSupervisors
            },
            statusDistribution,
            alerts,
            supervisorStats,
            nearDefense
        }
    }, [projects, staff, students])

    return {
        stats,
        projects,
        staff,
        students,
        isLoading,
        refetchProjects: () => queryClient.invalidateQueries('allProjects')
    }
}
