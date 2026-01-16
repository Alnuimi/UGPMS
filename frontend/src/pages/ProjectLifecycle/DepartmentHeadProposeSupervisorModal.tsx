import { useState, useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { graduationProjectsService } from '../../services/graduationProjectsService'
import { universityStaffService } from '../../services/universityStaffService'
import { GraduationProjectDto } from '../../types/graduationProject'
import { UniversityStaffDto, ACADEMIC_RANKS } from '../../types/universityStaff'
import { X, Search, UserCheck, Loader2 } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'

interface DepartmentHeadProposeSupervisorModalProps {
  project: GraduationProjectDto
  teamDepartmentId?: string // ID القسم للفريق
  onClose: () => void
}

export default function DepartmentHeadProposeSupervisorModal({ 
  project, 
  teamDepartmentId,
  onClose 
}: DepartmentHeadProposeSupervisorModalProps) {

    const messagesSystem = {
        command: {
            proposeSupervisor: 'messagesSystem.projects.graduationProjects.command.ProposeSupervisor.'
        },
        query: {
            proposeSupervisor: 'messagesSystem.projects.graduationProjects.query.ProposeSupervisor'
        }
    }
  const { t } = useTranslation()
  const [searchTerm, setSearchTerm] = useState('')
  const [proposingStaffId, setProposingStaffId] = useState<string | null>(null)
  const queryClient = useQueryClient()

  // جلب قائمة الأكاديميين
  const { data: allStaff, isLoading: staffLoading } = useQuery(
    'universityStaff',
    universityStaffService.getAll
  )

  // تصفية الأكاديميين حسب القسم والبحث بالاسم
  const filteredStaff = useMemo(() => {
    if (!allStaff) return []

    let filtered = allStaff

    // تصفية حسب القسم (نفس قسم الفريق)
    if (teamDepartmentId) {
      filtered = filtered.filter(s => s.departmentId === teamDepartmentId)
    }

    // البحث بالاسم (case-insensitive)
    if (searchTerm.trim()) {
      const searchLower = searchTerm.toLowerCase()
      filtered = filtered.filter(s => 
        s.name.toLowerCase().includes(searchLower) ||
        s.email.toLowerCase().includes(searchLower) ||
        s.staffNumber.toLowerCase().includes(searchLower)
      )
    }

    return filtered
  }, [allStaff, teamDepartmentId, searchTerm])

  const proposeMutation = useMutation(
    ({ projectId, supervisorStaffId }: { projectId: string; supervisorStaffId: string }) =>
      graduationProjectsService.proposeSupervisor(projectId, { projectId, supervisorStaffId }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('graduationProjects')
        queryClient.invalidateQueries('submittedProposalsForDepartmentHead')
        toast.success('تم اقتراح المشرف بنجاح')
        setProposingStaffId(null)
        onClose()
      },
      onError: (error: any) => {
        const errSystem = `${messagesSystem.command.proposeSupervisor}${error?.response?.data?.error?.code}`
                    const translated = t(errSystem)
                    const errorMessage =
                    translated !== errSystem
                    ? translated
                    : error?.response?.data?.error?.message ||
                        error?.response?.data?.message || 
                       t('projectLifecycle.step.proposeSupervisor.messages.proposeSupervisorError')|| 'حدث خطأ اثناء اقتراح هذا المشرف'
        // const errorMessage = error?.response?.data?.message || error?.response?.data?.title || 'حدث خطأ أثناء اقتراح المشرف'
        toast.error(errorMessage)
        setProposingStaffId(null)
      },
    }
  )

  const handlePropose = async (staffId: string) => {
    setProposingStaffId(staffId)
    try {
      await proposeMutation.mutateAsync({
        projectId: project.id,
        supervisorStaffId: staffId
      })
    } catch (error) {
      // Error handling is done in onError callback
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="card rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] transform transition-all border flex flex-col" style={{ borderColor: 'var(--color-border)' }}>
        <div className="px-6 py-4 rounded-t-2xl relative overflow-hidden flex-shrink-0" style={{ backgroundColor: 'var(--color-warning)' }}>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          <div className="flex justify-between items-center relative z-10">
            <h3 className="text-xl font-bold text-white drop-shadow-lg">اقتراح مشرف للمشروع</h3>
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

        <div className="p-6 space-y-4 flex-1 overflow-y-auto">
          {/* Project Info */}
          <div className="rounded-lg p-4 border" style={{ backgroundColor: 'var(--color-primary-soft)', borderColor: 'var(--color-primary)' }}>
            <p className="text-sm font-semibold mb-2" style={{ color: 'var(--color-primary-dark)' }}>المشروع:</p>
            <p className="font-medium" style={{ color: 'var(--color-text)' }}>{project.title}</p>
            <p className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>{project.description}</p>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5" style={{ color: 'var(--color-muted)' }} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ابحث عن الأكاديمي بالاسم، البريد الإلكتروني، أو الرقم الوظيفي..."
              className="input-field pr-10 w-full"
            />
          </div>

          {/* Staff List */}
          {staffLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'var(--color-muted)' }} />
              <span className="text-sm mr-2" style={{ color: 'var(--color-muted)' }}>جاري تحميل الأكاديميين...</span>
            </div>
          ) : filteredStaff.length === 0 ? (
            <div className="text-center py-12 rounded-lg border-2 border-dashed" style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
              <UserCheck className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--color-border)' }} />
              <h4 className="text-lg font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
                {searchTerm ? 'لم يتم العثور على أكاديميين' : 'لا يوجد أكاديميين في القسم'}
              </h4>
              <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
                {searchTerm 
                  ? 'جرب البحث بكلمات مختلفة' 
                  : 'لا يوجد أكاديميين في نفس قسم الفريق'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
                تم العثور على {filteredStaff.length} أكاديمي
              </p>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {filteredStaff.map((staff) => (
                  <div
                    key={staff.id}
                    className="border rounded-lg p-4 hover:shadow-md transition-all"
                    style={{ borderColor: 'var(--color-border)' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = 'var(--color-warning)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = 'var(--color-border)'
                    }}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h4 className="font-semibold" style={{ color: 'var(--color-text)' }}>{staff.name}</h4>
                        <div className="mt-1 space-y-1 text-sm" style={{ color: 'var(--color-muted)' }}>
                          <p>
                            <span className="font-medium">الرتبة:</span> {
                              ACADEMIC_RANKS.find(r => r.value === staff.academicRank)?.label || staff.academicRank
                            }
                          </p>
                          <p>
                            <span className="font-medium">القسم:</span> {staff.departmentName || 'غير محدد'}
                          </p>
                          <p>
                            <span className="font-medium">البريد:</span> {staff.email}
                          </p>
                          <p>
                            <span className="font-medium">الرقم الوظيفي:</span> {staff.staffNumber}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => handlePropose(staff.id)}
                        disabled={proposingStaffId !== null}
                        className="btn-primary whitespace-nowrap mr-4 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {proposingStaffId === staff.id ? 'جاري الاقتراح...' : 'اقتراح'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end space-x-2 space-x-reverse p-6 border-t flex-shrink-0" style={{ borderColor: 'var(--color-border)' }}>
          <button 
            type="button" 
            onClick={onClose} 
            className="btn-secondary px-6"
          >
            إلغاء
          </button>
        </div>
      </div>
    </div>
  )
}

