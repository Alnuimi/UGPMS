import { useState, useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { departmentsService } from '../../services/departmentsService'
import { collegesService } from '../../services/collegesService'
import { DepartmentDto } from '../../types/department'
import { X } from 'lucide-react'

interface DepartmentModalProps {
  department: DepartmentDto | null
  onClose: () => void
}

export default function DepartmentModal({ department, onClose }: DepartmentModalProps) {
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [collegeId, setCollegeId] = useState('')
  const queryClient = useQueryClient()

  const { data: colleges } = useQuery('colleges', collegesService.getAll)

  useEffect(() => {
    if (department) {
      setName(department.name)
      setCode(department.code)
      setCollegeId(department.collegeId)
    } else {
      setName('')
      setCode('')
      setCollegeId('')
    }
  }, [department])

  const createMutation = useMutation(departmentsService.create, {
    onSuccess: () => {
      queryClient.invalidateQueries('departments')
      toast.success('تم إنشاء القسم بنجاح')
      onClose()
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'حدث خطأ أثناء إنشاء القسم')
    },
  })

  const updateMutation = useMutation(
    (data: { id: string; name: string; code: string }) =>
      departmentsService.update(data.id, { name: data.name, code: data.code }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('departments')
        toast.success('تم تحديث القسم بنجاح')
        onClose()
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.message || 'حدث خطأ أثناء تحديث القسم')
      },
    }
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (department) {
      await updateMutation.mutateAsync({ id: department.id, name, code })
    } else {
      if (!collegeId) {
        toast.error('يرجى اختيار الكلية')
        return
      }
      await createMutation.mutateAsync({ name, code, collegeId })
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="card rounded-2xl shadow-2xl w-full max-w-md transform transition-all border" style={{ borderColor: 'var(--color-border)' }}>
        <div className="px-6 py-4 rounded-t-2xl relative overflow-hidden" style={{ backgroundColor: 'var(--color-primary)' }}>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          <div className="flex justify-between items-center relative z-10">
            <h3 className="text-xl font-bold text-white drop-shadow-lg">
              {department ? 'تعديل القسم' : 'إضافة قسم جديد'}
            </h3>
            <button 
              onClick={onClose} 
              className="text-white rounded-xl p-2 transition-all duration-200 hover:scale-110 backdrop-blur-sm border"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                borderColor: 'rgba(255, 255, 255, 0.3)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.3)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.2)'
              }}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {!department && (
            <div>
              <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
                الكلية
              </label>
              <select
                value={collegeId}
                onChange={(e) => setCollegeId(e.target.value)}
                className="input-field focus:ring-indigo-500 focus:border-indigo-500"
                required={!department}
                disabled={!!department}
              >
                <option value="">اختر الكلية</option>
                {colleges?.map((college) => (
                  <option key={college.id} value={college.id}>
                    {college.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              اسم القسم
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="أدخل اسم القسم"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              كود القسم
            </label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              className="input-field focus:ring-indigo-500 focus:border-indigo-500 font-mono"
              placeholder="مثال: CS"
              required
            />
            <p className="text-xs text-gray-500 mt-1">يجب أن يكون الكود فريداً</p>
          </div>

          <div className="flex justify-end space-x-2 space-x-reverse pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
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
              disabled={createMutation.isLoading || updateMutation.isLoading}
            >
              {createMutation.isLoading || updateMutation.isLoading
                ? 'جاري الحفظ...'
                : department
                ? 'تحديث'
                : 'إضافة'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

