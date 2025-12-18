import { useQuery } from 'react-query'
import { collegesService } from '../services/collegesService'
import { projectsService } from '../services/projectsService'
import { Building2, GraduationCap, Users, FolderKanban } from 'lucide-react'

export default function Dashboard() {
  const { data: colleges } = useQuery('colleges', collegesService.getAll)
  const { data: projects } = useQuery('projects', projectsService.getAll)

  const stats = [
    {
      title: 'الكليات',
      value: colleges?.length || 0,
      icon: Building2,
      color: 'bg-blue-500',
    },
    {
      title: 'مشاريع التخرج',
      value: projects?.length || 0,
      icon: GraduationCap,
      color: 'bg-green-500',
    },
    {
      title: 'المشاريع النشطة',
      value: projects?.filter(p => p.status !== 'Completed').length || 0,
      icon: FolderKanban,
      color: 'bg-yellow-500',
    },
    {
      title: 'المشاريع المكتملة',
      value: projects?.filter(p => p.status === 'Completed').length || 0,
      icon: GraduationCap,
      color: 'bg-purple-500',
    },
  ]

  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-900 mb-8">لوحة التحكم</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.title} className="card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">{stat.title}</p>
                  <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-xl font-bold text-gray-900 mb-4">آخر المشاريع</h3>
          <div className="space-y-3">
            {projects?.slice(0, 5).map((project) => (
              <div key={project.id} className="border-b border-gray-200 pb-3 last:border-0">
                <p className="font-medium text-gray-900">{project.title}</p>
                <p className="text-sm text-gray-600">
                  الحالة: <span className="font-medium">{project.status}</span>
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

