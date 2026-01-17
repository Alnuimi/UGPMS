import { useState, useEffect } from 'react'
import { useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { useTranslation } from '../../i18n/useTranslation'
import { collegesService } from '../../services/collegesService'
import { CollegeDto } from '../../types/college'
import { X,UserCheck } from 'lucide-react'

interface CollegeModalProps {
  college: CollegeDto | null
  onClose: () => void
}

export default function CollegeModal({ college, onClose }: CollegeModalProps) {
  const { t } = useTranslation()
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
      toast.success(t('colleges.messages.create.success'))
      onClose()
    },
    onError: (error: any) => {
      if(error?.response?.status === 403) {
        toast.error(t('colleges.messages.create.notAuthorized'))
        return
      }
      toast.error(error?.response?.data?.error?.message || error?.response?.data?.message || t('colleges.messages.create.error'))
    },
  })

  const updateMutation = useMutation(
    (data: { id: string; name: string; code: string }) =>
      collegesService.update(data.id, { name: data.name, code: data.code }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('colleges')
        toast.success(t('colleges.messages.edit.success'))
        onClose()
      },
      onError: (error: any) => {
        if(error?.response?.status === 403) {
          toast.error(t('colleges.messages.edit.notAuthorized'))
          return
        }
        toast.error(error?.response?.data?.error?.message || error?.response?.data?.message || t('colleges.messages.edit.error'))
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
 <div className="fixed  inset-0 bg-slate-900/10 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
      <div className="card rounded-xl sm:rounded-2xl shadow-2xl max-w-4xl transform transition-all border my-4 sm:my-8 max-h-[95vh] flex flex-col" style={{ borderColor: 'var(--color-border)' }}>
        <div className="px-4 sm:px-6 py-3 sm:py-4 rounded-t-xl sm:rounded-t-2xl relative overflow-hidden flex-shrink-0"  style={{ backgroundColor: 'var(--color-surface-2)'}}>
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent" style={{ backgroundColor: 'var(--color-surface-2)' }}></div>
          <div className="flex justify-between items-center relative z-10"  style={{ flexWrap: 'wrap'}}>
            <h3  className="text-xl font-bold"
            style={{color: 'var(--color-text)'}}>
              {college ? t('colleges.edit') : t('colleges.create')}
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
          <div>
            {/* <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              {t('colleges.name')}
            </label> */}
                 <label
                                className="block text-xs sm:text-sm font-semibold mb-1.5 sm:mb-2"
                                style={{ color: 'var(--color-text)', backgroundColor: 'var(--color-primary-soft)' }}
                            >
                                <UserCheck className="w-3 h-3 sm:w-4 sm:h-4 inline ml-1" />
                                  {t('colleges.name')}
                               
                            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field focus:ring-indigo-500 focus:border-indigo-500"
              placeholder={t('colleges.namePlaceholder')}
              required
            />
          </div>

          <div>
            {/* <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              {t('colleges.code')}
            </label> */}
                 <label
                                className="block text-xs sm:text-sm font-semibold mb-1.5 sm:mb-2"
                                style={{ color: 'var(--color-text)', backgroundColor: 'var(--color-primary-soft)' }}
                            >
                                <UserCheck className="w-3 h-3 sm:w-4 sm:h-4 inline ml-1" />
                                   {t('colleges.code')}
                               
                            </label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              className="input-field focus:ring-indigo-500 focus:border-indigo-500 font-mono"
              placeholder={t('colleges.codePlaceholder')}
              required
            />
            <p className="text-xs text-gray-500 mt-1">{t('colleges.codeUnique')}</p>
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
                : college
                ? t('colleges.update')
                : t('colleges.create')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

