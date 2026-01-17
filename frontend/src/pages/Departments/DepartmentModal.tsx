import { useState, useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { departmentsService } from '../../services/departmentsService'
import { collegesService } from '../../services/collegesService'
import { DepartmentDto } from '../../types/department'
import { X ,UserCheck} from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'

interface DepartmentModalProps {
  department: DepartmentDto | null
  onClose: () => void
}

export default function DepartmentModal({ department, onClose }: DepartmentModalProps) {
  const { t } = useTranslation()
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [collegeId, setCollegeId] = useState('')
  const queryClient = useQueryClient()

  const { data: colleges } = useQuery('departments', collegesService.getAll)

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
      toast.success(t('departments.messages.create.success'))
      onClose()
    },
    onError: (error: any) => {
       if(error?.response?.status === 403) {
        toast.error(t('departments.messages.create.notAuthorized'))
        return
      }
      toast.error(error?.response?.data?.error?.message || error?.response?.data?.message || t('departments.messages.create.success'))
    },
  })

  const updateMutation = useMutation(
    (data: { id: string; name: string; code: string }) =>
      departmentsService.update(data.id, { name: data.name, code: data.code }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('departments')
        toast.success(t('departments.messages.edit.success'))
        onClose()
      },
      onError: (error: any) => {
         if(error?.response?.status === 403) {
          toast.error(t('departments.messages.edit.notAuthorized'))
          return
        }
        toast.error(error?.response?.data?.error?.message || error?.response?.data?.message ||  t('departments.messages.edit.error'))
      },
    }
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (department) {
      await updateMutation.mutateAsync({ id: department.id, name, code })
    } else {
      if (!collegeId) {
        toast.error( t('departments.messages.mustChooseCollege'))
        return
      }
      await createMutation.mutateAsync({ name, code, collegeId })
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
              {department ? t('departments.edit') : t('departments.create')}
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
          {!department && (
            <div>
              {/* <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
                {t('departments.collegeName')}
              </label> */}
                <label
                                className="block text-xs sm:text-sm font-semibold mb-1.5 sm:mb-2"
                                style={{ color: 'var(--color-text)', backgroundColor: 'var(--color-primary-soft)' }}
                            >
                                <UserCheck className="w-3 h-3 sm:w-4 sm:h-4 inline ml-1" />
                                  {t('departments.collegeName')}
                               
                            </label>
              <select
                value={collegeId}
                onChange={(e) => setCollegeId(e.target.value)}
                className="input-field focus:ring-indigo-500 focus:border-indigo-500"
                required={!department}
                disabled={!!department}
              >
                <option value="">{t('departments.selectCollege')}</option>
                {colleges?.map((college) => (
                  <option key={college.id} value={college.id}>
                    {college.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            {/* <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
             {t('departments.name')}
            </label> */}
              <label
                                className="block text-xs sm:text-sm font-semibold mb-1.5 sm:mb-2"
                                style={{ color: 'var(--color-text)', backgroundColor: 'var(--color-primary-soft)' }}
                            >
                                <UserCheck className="w-3 h-3 sm:w-4 sm:h-4 inline ml-1" />
                                   {t('departments.name')}
                               
                            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field focus:ring-indigo-500 focus:border-indigo-500"
              placeholder={t('departments.namePlaceholder')}
              required
            />
          </div>

          <div>
            {/* <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
             {t('departments.code')}
            </label> */}
              <label
                                className="block text-xs sm:text-sm font-semibold mb-1.5 sm:mb-2"
                                style={{ color: 'var(--color-text)', backgroundColor: 'var(--color-primary-soft)' }}
                            >
                                <UserCheck className="w-3 h-3 sm:w-4 sm:h-4 inline ml-1" />
                                   {t('departments.code')}
                               
                            </label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              className="input-field focus:ring-indigo-500 focus:border-indigo-500 font-mono"
              placeholder={t('departments.codePlaceholder')}
              required
            />
            <p className="text-xs text-gray-500 mt-1">{t('departments.codeUnique')}</p>
          </div>

          <div className="flex justify-end space-x-2 space-x-reverse pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
            <button 
              type="button" 
              onClick={onClose} 
              className="btn-secondary px-6 opacity-100 hover:opacity-100"
              style={{backgroundColor: 'var(--color-warning)', color:'white',borderColor:'var(--color-border)'}}
            >
              {t('common.cancel')}
            </button>
            <button
              type="submit"
               className="px-6 py-2.5 text-white rounded-lg font-medium shadow-lg hover:shadow-xl transition-shadow disabled:opacity-50 disabled:cursor-not-allowed"
                 style={{ backgroundColor: 'var(--color-primary)' }}
              disabled={createMutation.isLoading || updateMutation.isLoading}
            >
              {createMutation.isLoading || updateMutation.isLoading
                ? t('common.saving')
                : department
                ? t('departments.update')
                : t('departments.create')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

