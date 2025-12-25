import { useState, useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { universityStaffService } from '../../services/universityStaffService'
import { departmentsService } from '../../services/departmentsService'
import { UniversityStaffDto, ACADEMIC_RANKS } from '../../types/universityStaff'
import { X } from 'lucide-react'

interface UniversityStaffModalProps {
  staff: UniversityStaffDto | null
  onClose: () => void
}

export default function UniversityStaffModal({ staff, onClose }: UniversityStaffModalProps) {
  const [staffNumber, setStaffNumber] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [academicRank, setAcademicRank] = useState('')
  const [departmentId, setDepartmentId] = useState('')
  const queryClient = useQueryClient()

  const { data: departments } = useQuery('departments', departmentsService.getAll)

  useEffect(() => {
    if (staff) {
      setStaffNumber(staff.staffNumber)
      setName(staff.name)
      setEmail(staff.email)
      setAcademicRank(staff.academicRank)
      setDepartmentId(staff.departmentId)
    } else {
      setStaffNumber('')
      setName('')
      setEmail('')
      setAcademicRank('')
      setDepartmentId('')
    }
  }, [staff])

  const createMutation = useMutation(universityStaffService.create, {
    onSuccess: () => {
      queryClient.invalidateQueries('universityStaff')
      toast.success('تم إنشاء عضو هيئة التدريس بنجاح')
      onClose()
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'حدث خطأ أثناء إنشاء عضو هيئة التدريس')
    },
  })

  const updateMutation = useMutation(
    (data: { id: string; name: string; email: string; academicRank: string; departmentId: string }) =>
      universityStaffService.update(data.id, { name: data.name, email: data.email, academicRank: data.academicRank, departmentId: data.departmentId }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('universityStaff')
        toast.success('تم تحديث عضو هيئة التدريس بنجاح')
        onClose()
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.message || 'حدث خطأ أثناء تحديث عضو هيئة التدريس')
      },
    }
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (staff) {
      await updateMutation.mutateAsync({ id: staff.id, name, email, academicRank, departmentId })
    } else {
      if (!departmentId) {
        toast.error('يرجى اختيار القسم')
        return
      }
      if (!staffNumber) {
        toast.error('يرجى إدخال رقم الموظف')
        return
      }
      if (!academicRank) {
        toast.error('يرجى اختيار الرتبة الأكاديمية')
        return
      }
      await createMutation.mutateAsync({ staffNumber, name, email, academicRank, departmentId })
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="card rounded-2xl shadow-2xl w-full max-w-md transform transition-all border" style={{ borderColor: 'var(--color-border)' }}>
        <div className="px-6 py-4 rounded-t-2xl relative overflow-hidden" style={{ backgroundColor: 'var(--color-primary)' }}>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          <div className="flex justify-between items-center relative z-10">
            <h3 className="text-xl font-bold text-white drop-shadow-lg">
              {staff ? 'تعديل عضو هيئة التدريس' : 'إضافة عضو هيئة تدريس جديد'}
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
          {!staff && (
            <div>
              <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
                رقم الموظف
              </label>
              <input
                type="text"
                value={staffNumber}
                onChange={(e) => setStaffNumber(e.target.value)}
                className="input-field focus:ring-indigo-500 focus:border-indigo-500 font-mono"
                placeholder="مثال: STF001"
                required={!staff}
                disabled={!!staff}
              />
              <p className="text-xs text-gray-500 mt-1">يجب أن يكون الرقم فريداً</p>
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              الاسم
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="أدخل الاسم"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              البريد الإلكتروني
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="example@university.edu"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              الرتبة الأكاديمية
            </label>
            <select
              value={academicRank}
              onChange={(e) => setAcademicRank(e.target.value)}
              className="input-field focus:ring-indigo-500 focus:border-indigo-500"
              required
            >
              <option value="">اختر الرتبة الأكاديمية</option>
              {ACADEMIC_RANKS.map((rank) => (
                <option key={rank.value} value={rank.value}>
                  {rank.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              القسم
            </label>
            <select
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              className="input-field focus:ring-indigo-500 focus:border-indigo-500"
              required
            >
              <option value="">اختر القسم</option>
              {departments?.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name} - {dept.collegeName}
                </option>
              ))}
            </select>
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
                : staff
                ? 'تحديث'
                : 'إضافة'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

