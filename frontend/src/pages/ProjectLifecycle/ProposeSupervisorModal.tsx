import { useState } from 'react'
import { useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { graduationProjectsService } from '../../services/graduationProjectsService'
import { GraduationProjectDto } from '../../types/graduationProject'
import { X } from 'lucide-react'

interface ProposeSupervisorModalProps {
  project: GraduationProjectDto
  staff: any[]
  onClose: () => void
}

export default function ProposeSupervisorModal({ project, staff, onClose }: ProposeSupervisorModalProps) {
  const [supervisorStaffId, setSupervisorStaffId] = useState('')
  const queryClient = useQueryClient()

  const proposeMutation = useMutation(
    ({ projectId, supervisorStaffId }: { projectId: string; supervisorStaffId: string }) =>
      graduationProjectsService.proposeSupervisor(projectId, { projectId, supervisorStaffId }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('graduationProjects')
        toast.success('تم اقتراح المشرف بنجاح')
        onClose()
      },
      onError: (error: any) => {
        const errorMessage = error?.response?.data?.message || error?.response?.data?.title || 'حدث خطأ أثناء اقتراح المشرف'
        toast.error(errorMessage)
      },
    }
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!supervisorStaffId) {
      toast.error('يرجى اختيار المشرف')
      return
    }

    await proposeMutation.mutateAsync({
      projectId: project.id,
      supervisorStaffId
    })
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md transform transition-all border border-gray-100">
        <div className="bg-gradient-to-r from-orange-600 via-yellow-600 to-orange-600 px-6 py-4 rounded-t-2xl relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          <div className="flex justify-between items-center relative z-10">
            <h3 className="text-xl font-bold text-white drop-shadow-lg">اقتراح مشرف</h3>
            <button 
              onClick={onClose} 
              className="text-white hover:bg-white/20 rounded-xl p-2 transition-all duration-200 hover:scale-110 backdrop-blur-sm border border-white/30"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
            <p className="text-sm font-semibold text-indigo-700 mb-2">المشروع:</p>
            <p className="text-gray-700">{project.title}</p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              المشرف
            </label>
            <select
              value={supervisorStaffId}
              onChange={(e) => setSupervisorStaffId(e.target.value)}
              className="input-field focus:ring-orange-500 focus:border-orange-500"
              required
            >
              <option value="">اختر المشرف</option>
              {staff?.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} - {s.departmentName} ({s.academicRank})
                </option>
              ))}
            </select>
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
              disabled={proposeMutation.isLoading}
            >
              {proposeMutation.isLoading ? 'جاري الاقتراح...' : 'اقتراح'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
