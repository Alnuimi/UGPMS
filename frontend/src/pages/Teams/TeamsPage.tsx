import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { teamsService } from '../../services/teamsService'
import { studentsService } from '../../services/studentsService'
import { TeamDto } from '../../types/team'
import { Plus, Users, Copy, CheckCircle } from 'lucide-react'

export default function TeamsPage() {
  const [selectedStudentId, setSelectedStudentId] = useState<string>('')
  const queryClient = useQueryClient()

  const { data: students } = useQuery('students', studentsService.getAll)

  const createMutation = useMutation(teamsService.create, {
    onSuccess: () => {
      queryClient.invalidateQueries('teams')
      toast.success('تم إنشاء الفريق بنجاح')
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'حدث خطأ أثناء إنشاء الفريق')
    },
  })

  const handleCreateTeam = async () => {
    if (!selectedStudentId) {
      toast.error('يرجى اختيار الطالب')
      return
    }
    await createMutation.mutateAsync(selectedStudentId)
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">إدارة الفرق</h2>
          <p className="text-gray-600">إدارة فرق الطلاب ومشاريع التخرج</p>
        </div>
        <div className="flex items-center space-x-4 space-x-reverse">
          <select
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            className="input-field focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="">اختر الطالب (قائد الفريق)</option>
            {students?.map((student) => (
              <option key={student.id} value={student.id}>
                {student.name} ({student.studentNumber})
              </option>
            ))}
          </select>
          <button 
            onClick={handleCreateTeam} 
            className="btn-primary flex items-center space-x-2 space-x-reverse shadow-lg hover:shadow-xl transition-shadow"
            disabled={createMutation.isLoading || !selectedStudentId}
          >
            <Plus className="w-5 h-5" />
            <span>إنشاء فريق</span>
          </button>
        </div>
      </div>

      <div className="card text-center py-12">
        <div className="text-gray-400 mb-4">
          <Users className="w-16 h-16 mx-auto" />
        </div>
        <h3 className="text-xl font-semibold text-gray-700 mb-2">إدارة الفرق</h3>
        <p className="text-gray-500">استخدم المعرف أعلاه لإنشاء فريق جديد</p>
      </div>
    </div>
  )
}

