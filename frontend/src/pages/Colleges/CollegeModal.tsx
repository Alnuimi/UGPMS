import { useState, useEffect } from 'react'
import { useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { collegesService } from '../../services/collegesService'
import { CollegeDto } from '../../types/college'
import { X } from 'lucide-react'

interface CollegeModalProps {
  college: CollegeDto | null
  onClose: () => void
}

export default function CollegeModal({ college, onClose }: CollegeModalProps) {
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const queryClient = useQueryClient()

  useEffect(() => {
    if (college) {
      setName(college.name)
      setCode(college.code)
    } else {
      setName('')
      setCode('')
    }
  }, [college])

  const createMutation = useMutation(collegesService.create, {
    onSuccess: () => {
      queryClient.invalidateQueries('colleges')
      toast.success('تم إنشاء الكلية بنجاح')
      onClose()
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'حدث خطأ أثناء إنشاء الكلية')
    },
  })

  const updateMutation = useMutation(
    (data: { id: string; name: string; code: string }) =>
      collegesService.update(data.id, { name: data.name, code: data.code }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('colleges')
        toast.success('تم تحديث الكلية بنجاح')
        onClose()
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.message || 'حدث خطأ أثناء تحديث الكلية')
      },
    }
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (college) {
      await updateMutation.mutateAsync({ id: college.id, name, code })
    } else {
      await createMutation.mutateAsync({ name, code })
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="card rounded-2xl shadow-2xl w-full max-w-md transform transition-all border" style={{ borderColor: 'var(--color-border)' }}>
        <div className="px-6 py-4 rounded-t-2xl relative overflow-hidden" style={{ backgroundColor: 'var(--color-primary)' }}>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          <div className="flex justify-between items-center relative z-10">
            <h3 className="text-xl font-bold text-white drop-shadow-lg">
              {college ? 'تعديل الكلية' : 'إضافة كلية جديدة'}
            </h3>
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
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              اسم الكلية
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="أدخل اسم الكلية"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              كود الكلية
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
                : college
                ? 'تحديث'
                : 'إضافة'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

