import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { projectProposalsService } from '../../services/projectProposalsService'
import { studentsService } from '../../services/studentsService'
import { universityStaffService } from '../../services/universityStaffService'
import { X } from 'lucide-react'

interface ProposalModalProps {
  onClose: () => void
  students: any[]
}

export default function ProposalModal({ onClose, students }: ProposalModalProps) {
  const [proposalType, setProposalType] = useState<'General' | 'TeamSpecific'>('General')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [proposedByStaffId, setProposedByStaffId] = useState('')
  const [proposedByStudentId, setProposedByStudentId] = useState('')
  const queryClient = useQueryClient()

  const { data: staff } = useQuery('universityStaff', universityStaffService.getAll)

  const createGeneralMutation = useMutation(projectProposalsService.createGeneral, {
    onSuccess: () => {
      queryClient.invalidateQueries('proposals')
      toast.success('تم إنشاء الاقتراح العام بنجاح')
      onClose()
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || error?.response?.data?.title || 'حدث خطأ أثناء إنشاء الاقتراح'
      toast.error(errorMessage)
    },
  })

  const createTeamMutation = useMutation(projectProposalsService.createTeam, {
    onSuccess: () => {
      queryClient.invalidateQueries('proposals')
      toast.success('تم إنشاء الاقتراح الخاص بالفريق بنجاح')
      onClose()
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || error?.response?.data?.title || 'حدث خطأ أثناء إنشاء الاقتراح'
      toast.error(errorMessage)
    },
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (proposalType === 'General') {
      if (!proposedByStaffId) {
        toast.error('يرجى اختيار عضو هيئة التدريس')
        return
      }
      await createGeneralMutation.mutateAsync({
        title,
        description,
        proposedByStaffId
      })
    } else {
      if (!proposedByStudentId) {
        toast.error('يرجى اختيار الطالب')
        return
      }
      await createTeamMutation.mutateAsync({
        title,
        description,
        proposedByStudentId
      })
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl transform transition-all border border-gray-100">
        <div className="bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 px-6 py-4 rounded-t-2xl relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          <div className="flex justify-between items-center relative z-10">
            <h3 className="text-xl font-bold text-white drop-shadow-lg">إنشاء اقتراح مشروع</h3>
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
              نوع الاقتراح
            </label>
            <div className="flex space-x-4 space-x-reverse">
              <button
                type="button"
                onClick={() => setProposalType('General')}
                className={`flex-1 px-4 py-3 rounded-lg font-medium transition-all ${
                  proposalType === 'General'
                    ? 'bg-purple-600 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                اقتراح عام
              </button>
              <button
                type="button"
                onClick={() => setProposalType('TeamSpecific')}
                className={`flex-1 px-4 py-3 rounded-lg font-medium transition-all ${
                  proposalType === 'TeamSpecific'
                    ? 'bg-indigo-600 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                اقتراح خاص بالفريق
              </button>
            </div>
          </div>

          {proposalType === 'General' ? (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                عضو هيئة التدريس
              </label>
              <select
                value={proposedByStaffId}
                onChange={(e) => setProposedByStaffId(e.target.value)}
                className="input-field focus:ring-purple-500 focus:border-purple-500"
                required
              >
                <option value="">اختر عضو هيئة التدريس</option>
                {staff?.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} - {s.departmentName}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                الطالب
              </label>
              <select
                value={proposedByStudentId}
                onChange={(e) => setProposedByStudentId(e.target.value)}
                className="input-field focus:ring-indigo-500 focus:border-indigo-500"
                required
              >
                <option value="">اختر الطالب</option>
                {students?.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.name} ({student.studentNumber})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              عنوان الاقتراح
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input-field focus:ring-purple-500 focus:border-purple-500"
              placeholder="أدخل عنوان الاقتراح"
              required
              minLength={5}
              maxLength={200}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              وصف الاقتراح
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input-field focus:ring-purple-500 focus:border-purple-500 min-h-[120px] resize-none"
              placeholder="أدخل وصف الاقتراح"
              required
            />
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
              disabled={createGeneralMutation.isLoading || createTeamMutation.isLoading}
            >
              {createGeneralMutation.isLoading || createTeamMutation.isLoading
                ? 'جاري الإنشاء...'
                : 'إنشاء'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
