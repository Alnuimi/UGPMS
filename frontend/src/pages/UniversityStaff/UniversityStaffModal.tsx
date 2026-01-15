import React, { useState, useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { universityStaffService } from '../../services/universityStaffService'
import { departmentsService } from '../../services/departmentsService'
import { UniversityStaffDto, ACADEMIC_RANKS } from '../../types/universityStaff'
import { X ,MapPin, User2Icon, UserCog2, UserCheck} from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'

interface UniversityStaffModalProps {
  staff: UniversityStaffDto | null
  onClose: () => void
}

export default function UniversityStaffModal({ staff, onClose }: UniversityStaffModalProps) {
   const { t } = useTranslation()
  const [staffNumber, setStaffNumber] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [academicRank, setAcademicRank] = useState('')
  const [departmentId, setDepartmentId] = useState('')
  const [isHead, setIsHead] = useState(false)
  
  const queryClient = useQueryClient()
     const { data: departmentHead, isLoading: isLoadinDepartmentHead } = useQuery(
          ['departmentHead', departmentId],
          () => {
            
             
              return departmentsService.getById(departmentId)
          },
          { enabled: !!departmentId }
      )
  const { data: departments } = useQuery('departments', departmentsService.getAll)
  const [headName, setheadName] = useState<string>(departmentHead?.headName || '')   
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
useEffect(() => {
    console.log("isHead changed:", isHead);
}, [isHead]);

  const createMutation = useMutation(universityStaffService.create, {
    onSuccess: () => {
      queryClient.invalidateQueries('universityStaff')
      toast.success(t('staffs.messages.create.success'))
      onClose()
    },
    onError: (error: any) => {
       if(error?.response?.status === 403) {
        toast.error(t('staffs.messages.create.notAuthorized'))
        return
      }
      toast.error(error?.response?.data?.message || t('staffs.messages.create.error'))
    },
  })

  const updateMutation = useMutation(
    (data: { id: string; name: string; email: string; academicRank: string; departmentId: string }) =>
      universityStaffService.update(data.id, { name: data.name, email: data.email, academicRank: data.academicRank, departmentId: data.departmentId }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('universityStaff')
        toast.success(t('staffs.messages.edit.success'))
        onClose()
      },
      onError: (error: any) => {
         if(error?.response?.status === 403) {
        toast.error(t('staffs.messages.create.notAuthorized'))
        return
      }
        toast.error(error?.response?.data?.message || t('staffs.messages.edit.success'))
      },
    }
  )

  
    // React.useEffect(() => {
      const handleSelectDepartment = (departmentId: string,departmentName: string) => {
        
        setDepartmentId(departmentId)
        // Refetch projects when window regains focus (user might have approved discussion in another tab)
        console.log(departmentName);
      }
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (staff) {
      await updateMutation.mutateAsync({ id: staff.id, name, email, academicRank, departmentId })
    } else {
      if (!departmentId) {
        toast.error(t('staffs.messages.mustChooseCollege') ||'يرجى اختيار القسم')
        return
      }
      if (!staffNumber) {
        toast.error(t('staffs.messages.mustEnterEmpNum') ||'يرجى إدخال رقم الموظف')
        return
      }
      if (!academicRank) {
        toast.error(t('staffs.messages.mustSelectRank'))
        return
      }
      await createMutation.mutateAsync({ staffNumber, name, email, academicRank, departmentId,isHead })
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
              {staff ?  t('staffs.edit') : t('staffs.create')}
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
          {!staff && (
            <div>
              {/* <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
               {t('staffs.number')}
              </label> */}
                <label
                                className="block text-xs sm:text-sm font-semibold mb-1.5 sm:mb-2"
                                style={{ color: 'var(--color-text)', backgroundColor: 'var(--color-primary-soft)' }}
                            >
                                <UserCheck className="w-3 h-3 sm:w-4 sm:h-4 inline ml-1" />
                                 {t('staffs.number')}
                               
                            </label>
              <input
                type="text"
                value={staffNumber}
                onChange={(e) => setStaffNumber(e.target.value)}
                className="input-field focus:ring-indigo-500 focus:border-indigo-500 font-mono"
                placeholder={t('staffs.codePlaceholder')}
                required={!staff}
                disabled={!!staff}
              />
              {/* <p className="text-xs text-gray-500 mt-1" style={{color:'var(--color-danger)'}}>{t('staffs.codeUnique')}</p> */}
            </div>
          )}

          <div>
            {/* <label className="block text-sm font-semibold text-gray-700 mb-2" style={{ color: 'var(--color-text)' }}>
               {t('staffs.nameAcc')}
            </label> */}
               <label
                                className="block text-xs sm:text-sm font-semibold mb-1.5 sm:mb-2"
                                style={{ color: 'var(--color-text)', backgroundColor: 'var(--color-primary-soft)' }}
                            >
                                <UserCheck className="w-3 h-3 sm:w-4 sm:h-4 inline ml-1" />
                                  {t('staffs.nameAcc')}
                               
                            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field focus:ring-indigo-500 focus:border-indigo-500"
              placeholder={t('staffs.namePlaceholder')}
              required
            />
            {/* <p className="text-xs text-gray-500 mt-1" style={{color:'var(--color-danger)'}}>{t('staffs.codeRequired')}</p> */}
          </div>

          <div>
            {/* <label className="block text-sm font-semibold text-gray-700 mb-2" style={{ color: 'var(--color-text)' }}>
             {t('staffs.email')}
            </label> */}
            <label
                                className="block text-xs sm:text-sm font-semibold mb-1.5 sm:mb-2"
                                style={{ color: 'var(--color-text)', backgroundColor: 'var(--color-primary-soft)' }}
                            >
                                <UserCheck className="w-3 h-3 sm:w-4 sm:h-4 inline ml-1" />
                                  {t('staffs.email')}
                               
                            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="example@university.edu"
              required
            />
             {/* <p className="text-xs text-gray-500 mt-1" style={{color:'var(--color-danger)'}}>{t('staffs.codeRequired')}</p> */}
          </div>

          <div>
            {/* <label className="block text-sm font-semibold text-gray-700 mb-2" style={{ color: 'var(--color-text)' }}>
              {t('staffs.rank')}
            </label> */}
            <label
                                className="block text-xs sm:text-sm font-semibold mb-1.5 sm:mb-2"
                                style={{ color: 'var(--color-text)', backgroundColor: 'var(--color-primary-soft)' }}
                            >
                                <UserCheck className="w-3 h-3 sm:w-4 sm:h-4 inline ml-1" />
                                  {t('staffs.rank')}
                               
                            </label>
            <select
              value={academicRank}
              onChange={(e) => setAcademicRank(e.target.value)}
              className="input-field focus:ring-indigo-500 focus:border-indigo-500"
              required
            >
              <option value="">{t('staffs.selectRank')}</option>
              {ACADEMIC_RANKS.map((rank) => (
                <option key={rank.value} value={rank.value}>
                  {rank.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            {/* <label className="block text-sm font-semibold text-gray-700 mb-2" style={{ color: 'var(--color-text)' }}>
              {t('staffs.dept')}
            </label> */}
            <label
                                className="block text-xs sm:text-sm font-semibold mb-1.5 sm:mb-2"
                                style={{ color: 'var(--color-text)', backgroundColor: 'var(--color-primary-soft)' }}
                            >
                                <UserCheck className="w-3 h-3 sm:w-4 sm:h-4 inline ml-1" />
                                  {t('staffs.dept')}
                               
                            </label>
            <select
              value={departmentId}
              onChange={(e) => handleSelectDepartment(e.target.value, e.target.value)}
              className="input-field focus:ring-indigo-500 focus:border-indigo-500"
              required
            >
              <option value="">{t('staffs.selectDept')}</option>
              {departments?.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name} - {dept.collegeName}
                </option>
              ))}
            </select>
          </div>

              {departmentId && (
                        <div>
                            <label
                                className="block text-xs sm:text-sm font-semibold mb-1.5 sm:mb-2"
                                style={{ color: 'var(--color-text)', backgroundColor: 'var(--color-primary-soft)' }}
                            >
                                <UserCog2 className="w-3 h-3 sm:w-4 sm:h-4 inline ml-1" />
                                {t('staffs.deptHead')}
                                <span className="text-xs mr-2">({t('staffs.current')})</span>
                            </label>
                            {isLoadinDepartmentHead ? (
                                <p className="text-xs sm:text-sm" style={{ color: 'var(--color-muted)' }}>
                                    {t('common.loading') }
                                </p>
                            ) : (
                                // <select
                                //     value={headName}
                                //     onChange={(e) => setheadName(e.target.value)}
                                //     className="input-field text-sm sm:text-base"
                                // >
                                //     <option value="">
                                //         {t('discussions.change.chooseRoom') || 'اختر قاعة (اختياري)'}
                                //     </option>
                                //     {/* Show current room first if it exists */}
                                //     {departmentHead?.headId && (
                                //         <option key={departmentHead.headName} value={departmentHead.headId}>
                                //             {departmentHead.headName || t('discussions.change.currentRoom') || 'القاعة الحالية'} ({t('discussions.change.currentRoom') || 'الحالية'})
                                //         </option>
                                //     )}
                                   
                                // </select>
                                <label className="flex items-center gap-2 text-sm sm:text-base">
                                <input
                                    type="checkbox"
                                    checked={departmentHead?.headName ? true : isHead}
                                    disabled={!!departmentHead?.headName}
                                    onChange={(e) => {
                                        setIsHead(e.target.checked);
                                    }}
                                    className="accent-primary"
                                />

                                {departmentHead?.headName
                                    ? `${departmentHead.headName} (${t('staffs.current') })`
                                    : t('staffs.setHeadDept') }
                                </label>
                            )}
                            {departmentHead && !departmentHead.headId && (
                                <p className="text-xs sm:text-sm mt-1.5 sm:mt-2" style={{ color: 'var(--color-muted)' }}>
                                    {t('staffs.notFoundeDeptHead')}
                                </p>
                            )}
                        </div>
                    )} 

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
              disabled={createMutation.isLoading || updateMutation.isLoading}
               style={{ backgroundColor: 'var(--color-primary)' }}
            >
              {createMutation.isLoading || updateMutation.isLoading
                ? t('common.saving')
                : staff
                ? t('staffs.update')
                : t('staffs.create')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

