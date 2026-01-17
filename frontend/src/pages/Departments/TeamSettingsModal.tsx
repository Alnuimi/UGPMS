import { useState, useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { departmentsService } from '../../services/departmentsService'
import { DepartmentDto } from '../../types/department'
import { X } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'

interface TeamSettingsModalProps {
  departmentId: string
  onClose: () => void
  onSuccess?: () => void
}

export default function TeamSettingsModal({ departmentId, onClose, onSuccess }: TeamSettingsModalProps) {
  const { t } = useTranslation()
  const [defaultMaxMembers, setDefaultMaxMembers] = useState(5)
  const queryClient = useQueryClient()

  const { data: settings, isLoading } = useQuery(
    ['departmentTeamSettings', departmentId],
    () => departmentsService.getTeamSettings(departmentId),
    {
      enabled: !!departmentId,
      onSuccess: (data) => {
        setDefaultMaxMembers(data.defaultMaxMembers)
      }
    }
  )

  const updateMutation = useMutation(
    (data: { defaultMaxMembers: number, departmentId: string }) =>
      departmentsService.updateTeamSettings(departmentId, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['departmentTeamSettings', departmentId])
        queryClient.invalidateQueries('departments')
        toast.success(t('departments.teamSettings.messages.update.success') || 'تم تحديث إعدادات الفرق بنجاح')
        onSuccess?.()
        onClose()
      },
      onError: (error: any) => {
        if (error?.response?.status === 403) {
          toast.error(t('departments.teamSettings.messages.update.notAuthorized') || 'غير مصرح لك بتحديث إعدادات الفرق')
          return
        }
        toast.error(error?.response?.data?.error?.message || error?.response?.data?.error?.message || t('departments.teamSettings.messages.update.error') || 'حدث خطأ أثناء تحديث الإعدادات')
      },
    }
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (defaultMaxMembers < 1) {
      toast.error(t('departments.teamSettings.messages.validation.minMembers') || 'يجب أن يكون الحد الأدنى للأعضاء 1 على الأقل')
      return
    }
    
    await updateMutation.mutateAsync({ defaultMaxMembers: defaultMaxMembers, departmentId: departmentId })
  }

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="card rounded-2xl shadow-2xl w-full max-w-md p-6">
          <p style={{ color: 'var(--color-text)' }}>جاري التحميل...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="card rounded-2xl shadow-2xl w-full max-w-md transform transition-all border" style={{ borderColor: 'var(--color-border)' }}>
        <div className="px-6 py-4 rounded-t-2xl relative overflow-hidden" style={{ backgroundColor: 'var(--color-primary)' }}>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          <div className="flex justify-between items-center relative z-10">
            <h3 className="text-xl font-bold text-white drop-shadow-lg">
              {t('departments.teamSettings.title') || 'إعدادات سعة الفرق'}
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
          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              {t('departments.teamSettings.defaultMaxMembers') || 'الحد الأقصى الافتراضي للأعضاء:'}
            </label>
            <input
              type="number"
              value={defaultMaxMembers}
              onChange={(e) => setDefaultMaxMembers(parseInt(e.target.value) || 1)}
              min={1}
              className="input-field focus:ring-indigo-500 focus:border-indigo-500"
              placeholder={t('departments.teamSettings.defaultMaxMembersPlaceholder') || 'أدخل الحد الأقصى للأعضاء'}
              required
            />
            <p className="text-xs mt-1" style={{ color: 'var(--color-muted)' }}>
              {t('departments.teamSettings.defaultMaxMembersHint') || 'سيتم تطبيق هذا الحد على جميع الفرق الجديدة في القسم'}
            </p>
          </div>

          <div className="flex justify-end space-x-2 space-x-reverse pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
            <button 
              type="button" 
              onClick={onClose} 
              className="btn-secondary px-6"
            >
              {t('common.cancel') || 'إلغاء'}
            </button>
            <button
              type="submit"
              className="btn-primary px-6 shadow-lg hover:shadow-xl transition-shadow"
              disabled={updateMutation.isLoading}
            >
              {updateMutation.isLoading
                ? (t('common.saving') || 'جاري الحفظ...')
                : (t('departments.teamSettings.update') || 'تحديث')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

