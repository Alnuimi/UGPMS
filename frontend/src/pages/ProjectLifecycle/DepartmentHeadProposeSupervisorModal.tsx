import { useState, useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { graduationProjectsService } from '../../services/graduationProjectsService'
import { universityStaffService } from '../../services/universityStaffService'
import { GraduationProjectDto } from '../../types/graduationProject'
import { UniversityStaffDto, ACADEMIC_RANKS } from '../../types/universityStaff'
import { X, Search, UserCheck, Loader2 } from 'lucide-react'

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
        const errorMessage = error?.response?.data?.message || error?.response?.data?.title || 'حدث خطأ أثناء اقتراح المشرف'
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
        <div className="bg-gradient-to-r from-orange-600 via-yellow-600 to-orange-600 px-6 py-4 rounded-t-2xl relative overflow-hidden flex-shrink-0">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          <div className="flex justify-between items-center relative z-10">
            <h3 className="text-xl font-bold text-white drop-shadow-lg">اقتراح مشرف للمشروع</h3>
            <button 
              onClick={onClose} 
              className="text-white hover:bg-white/20 rounded-xl p-2 transition-all duration-200 hover:scale-110 backdrop-blur-sm border border-white/30"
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
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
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
              <UserCheck className="w-16 h-16 mx-auto text-gray-400 mb-4" />
              <h4 className="text-lg font-semibold text-gray-700 mb-2">
                {searchTerm ? 'لم يتم العثور على أكاديميين' : 'لا يوجد أكاديميين في القسم'}
              </h4>
              <p className="text-sm text-gray-500">
                {searchTerm 
                  ? 'جرب البحث بكلمات مختلفة' 
                  : 'لا يوجد أكاديميين في نفس قسم الفريق'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-gray-600">
                تم العثور على {filteredStaff.length} أكاديمي
              </p>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {filteredStaff.map((staff) => (
                  <div
                    key={staff.id}
                    className="border border-gray-200 rounded-lg p-4 hover:border-orange-300 hover:shadow-md transition-all"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900">{staff.name}</h4>
                        <div className="mt-1 space-y-1 text-sm text-gray-600">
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

        <div className="flex justify-end space-x-2 space-x-reverse p-6 border-t border-gray-200 flex-shrink-0">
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

