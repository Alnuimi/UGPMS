import { useState, useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { studentsService } from '../../services/studentsService'
import { departmentsService } from '../../services/departmentsService'
import { StudentDto } from '../../types/student'
import { X,UserCheck } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'

interface StudentModalProps {
  student: StudentDto | null
  onClose: () => void
}

export default function StudentModal({ student, onClose }: StudentModalProps) {
    const { t } = useTranslation()
  const [studentNumber, setStudentNumber] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [departmentId, setDepartmentId] = useState('')
  const queryClient = useQueryClient()

  const { data: departments } = useQuery('departments', departmentsService.getAll)

  useEffect(() => {
    if (student) {
      setStudentNumber(student.studentNumber)
      setName(student.name)
      setEmail(student.email)
      setDepartmentId(student.departmentId)
    } else {
      setStudentNumber('')
      setName('')
      setEmail('')
      setDepartmentId('')
    }
  }, [student])

  const createMutation = useMutation(studentsService.create, {
    onSuccess: () => {
      queryClient.invalidateQueries('students')
      toast.success('تم إنشاء الطالب بنجاح')
      onClose()
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.error?.message || error?.response?.data?.message || 'حدث خطأ أثناء إنشاء الطالب')
    },
  })

  const updateMutation = useMutation(
    (data: { id: string; name: string; email: string; departmentId: string }) =>
      studentsService.update(data.id, { name: data.name, email: data.email, departmentId: data.departmentId }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('students')
        toast.success('تم تحديث الطالب بنجاح')
        onClose()
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.error?.message ||  error?.response?.data?.message || 'حدث خطأ أثناء تحديث الطالب')
      },
    }
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (student) {
      await updateMutation.mutateAsync({ id: student.id, name, email, departmentId })
    } else {
      if (!departmentId) {
        toast.error('يرجى اختيار القسم')
        return
      }
      if (!studentNumber) {
        toast.error('يرجى إدخال رقم الطالب')
        return
      }
      await createMutation.mutateAsync({ studentNumber, name, email, departmentId })
    }
  }

  return (
     <div className="fixed  inset-0 bg-slate-900/10 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
      <div className="card rounded-xl sm:rounded-2xl shadow-2xl max-w-4xl transform transition-all border my-4 sm:my-8 max-h-[95vh] flex flex-col" style={{ borderColor: 'var(--color-border)' }}>
        <div className="px-4 sm:px-6 py-3 sm:py-4 rounded-t-xl sm:rounded-t-2xl relative overflow-hidden flex-shrink-0"  style={{ backgroundColor: 'var(--color-surface-2)'}}>
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent" style={{ backgroundColor: 'var(--color-surface-2)' }}></div>
          <div className="flex justify-between items-center relative z-10"  style={{ flexWrap: 'wrap'}}>
            <h3  className="text-xl font-bold"
            style={{color: 'var(--color-text)'}}>
              {student ? 'تعديل الطالب' : 'إضافة طالب جديد'}
            </h3>
           <button 
                         onClick={onClose} 
                         className="text-white hover:bg-white/20 rounded-xl p-2 transition-all duration-200 hover:scale-110 backdrop-blur-sm border border-white/30"
                         style={{backgroundColor: 'var(--color-warning)'}}
                       >
                         <X className="w-5 h-5" />
                       </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {!student && (
            <div>
              {/* <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
                رقم الطالب
              </label> */}
              <label
                                className="block text-xs sm:text-sm font-semibold mb-1.5 sm:mb-2"
                                style={{ color: 'var(--color-text)', backgroundColor: 'var(--color-primary-soft)' }}
                            >
                                <UserCheck className="w-3 h-3 sm:w-4 sm:h-4 inline ml-1" />
                                  {/* {t('staffs.nameAcc')} */}
                                   رقم الطالب
                            </label>
              <input
                type="text"
                value={studentNumber}
                onChange={(e) => setStudentNumber(e.target.value)}
                className="input-field focus:ring-indigo-500 focus:border-indigo-500 font-mono"
                placeholder="مثال: 2021001"
                required={!student}
                disabled={!!student}
              />
              <p className="text-xs text-gray-500 mt-1">يجب أن يكون الرقم فريداً</p>
            </div>
          )}

          <div>
            {/* <label className="block text-sm font-semibold text-gray-700 mb-2">
              اسم الطالب
            </label> */}
            <label
                                className="block text-xs sm:text-sm font-semibold mb-1.5 sm:mb-2"
                                style={{ color: 'var(--color-text)', backgroundColor: 'var(--color-primary-soft)' }}
                            >
                                <UserCheck className="w-3 h-3 sm:w-4 sm:h-4 inline ml-1" />
                                  {/* {t('staffs.nameAcc')} */}
                                 اسم الطالب
                            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="أدخل اسم الطالب"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              البريد الإلكتروني
            </label>
            <label
                                className="block text-xs sm:text-sm font-semibold mb-1.5 sm:mb-2"
                                style={{ color: 'var(--color-text)', backgroundColor: 'var(--color-primary-soft)' }}
                            >
                                <UserCheck className="w-3 h-3 sm:w-4 sm:h-4 inline ml-1" />
                                  {/* {t('staffs.nameAcc')} */}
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
            {/* <label className="block text-sm font-semibold text-gray-700 mb-2">
              القسم
            </label> */}
            <label
                                className="block text-xs sm:text-sm font-semibold mb-1.5 sm:mb-2"
                                style={{ color: 'var(--color-text)', backgroundColor: 'var(--color-primary-soft)' }}
                            >
                                <UserCheck className="w-3 h-3 sm:w-4 sm:h-4 inline ml-1" />
                                  {/* {t('staffs.nameAcc')} */}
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
              className="btn-secondary px-6 opacity-100 hover:opacity-100"
              style={{backgroundColor: 'var(--color-warning)', color:'white',borderColor:'var(--color-border)'}}
            >
              الغاء
              {/* {t('common.cancel')} */}
            </button>
            <button
              type="submit"
              className="btn-primary px-6 shadow-lg hover:shadow-xl transition-shadow"
              disabled={createMutation.isLoading || updateMutation.isLoading}
            >
              {createMutation.isLoading || updateMutation.isLoading
                ? 'جاري الحفظ...'
                : student
                ? 'تحديث'
                : 'إضافة'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

