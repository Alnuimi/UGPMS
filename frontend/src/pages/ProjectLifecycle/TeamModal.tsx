import { useState } from 'react'
import { useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { teamsService } from '../../services/teamsService'
import { X } from 'lucide-react'

interface TeamModalProps {
  onClose: () => void
  students: any[]
}

export default function TeamModal({ onClose, students }: TeamModalProps) {
  const [leaderId, setLeaderId] = useState('')
  const queryClient = useQueryClient()

  const createMutation = useMutation(teamsService.create, {
    onSuccess: () => {
      queryClient.invalidateQueries('myTeams')
      toast.success('تم إنشاء الفريق بنجاح')
      onClose()
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || error?.response?.data?.title || 'حدث خطأ أثناء إنشاء الفريق'
      toast.error(errorMessage)
    },
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!leaderId) {
      toast.error('يرجى اختيار قائد الفريق')
      return
    }

    await createMutation.mutateAsync(leaderId)
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md transform transition-all border border-gray-100">
        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 px-6 py-4 rounded-t-2xl relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          <div className="flex justify-between items-center relative z-10">
            <h3 className="text-xl font-bold text-white drop-shadow-lg">إنشاء فريق جديد</h3>
            <button 
              onClick={onClose} 
              className="text-white hover:bg-white/20 rounded-xl p-2 transition-all duration-200 hover:scale-110 backdrop-blur-sm border border-white/30"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              قائد الفريق
            </label>
            <select
              value={leaderId}
              onChange={(e) => setLeaderId(e.target.value)}
              className="input-field focus:ring-indigo-500 focus:border-indigo-500"
              required
            >
              <option value="">اختر قائد الفريق</option>
              {students?.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.name} ({student.studentNumber}) - {student.departmentName}
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-1">سيتم إنشاء رابط انضمام تلقائياً</p>
          </div>

          <div className="flex justify-end space-x-2 space-x-reverse pt-4 border-t border-gray-200">
            <button 
              type="button" 
              onClick={onClose} 
              className="btn-secondary px-6"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="btn-primary px-6 shadow-lg hover:shadow-xl transition-shadow"
              disabled={createMutation.isLoading}
            >
              {createMutation.isLoading ? 'جاري الإنشاء...' : 'إنشاء'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
