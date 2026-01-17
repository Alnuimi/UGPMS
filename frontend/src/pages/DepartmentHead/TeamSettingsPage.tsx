import { useState, useMemo } from 'react'
import { useMutation, useQuery, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { departmentsService } from '../../services/departmentsService'
import { universityStaffService } from '../../services/universityStaffService'
import { teamsService } from '../../services/teamsService'
import { getStaffIdFromToken } from '../../utils/jwtUtils'
import { Settings, Building2, Users, Info, FileText, AlertCircle } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'
import { TeamIncreaseRequestDto, TeamDto } from '../../types/team'
import ApproveIncreaseRequestModal from './ApproveIncreaseRequestModal'
import RejectIncreaseRequestModal from './RejectIncreaseRequestModal'

export default function TeamSettingsPage() {
  const { t } = useTranslation()
  const [activeTab, setActiveTab] = useState<'public' | 'private' | 'requests'>('public')
  const [defaultMaxMembers, setDefaultMaxMembers] = useState(5)
  const [selectedRequest, setSelectedRequest] = useState<TeamIncreaseRequestDto | null>(null)
  const [approveModalOpen, setApproveModalOpen] = useState(false)
  const [rejectModalOpen, setRejectModalOpen] = useState(false)
  const queryClient = useQueryClient()

  // Get StaffId from token
  const staffId = useMemo(() => getStaffIdFromToken(), [])

  // Fetch staff record to get departmentId
  const { data: staff, isLoading: staffLoading } = useQuery(
    ['staff', staffId],
    () => universityStaffService.getById(staffId!),
    {
      enabled: !!staffId,
      onError: (error: any) => {
        toast.error(error?.response?.data?.error?.message || error?.response?.data?.message || t('teamSettingsPage.messages.fetchStaffError') || 'حدث خطأ أثناء جلب معلومات الموظف')
      }
    }
  )

  const departmentId = staff?.departmentId

  // Fetch current team settings
  const { data: settings, isLoading: settingsLoading } = useQuery(
    ['departmentTeamSettings', departmentId],
    () => departmentsService.getTeamSettings(departmentId!),
    {
      enabled: !!departmentId,
      onSuccess: (data) => {
        setDefaultMaxMembers(data.defaultMaxMembers)
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.error?.message || error?.response?.data?.message || t('teamSettingsPage.messages.fetchError') || 'حدث خطأ أثناء جلب إعدادات الفرق')
      }
    }
  )

  // Fetch department info for display
  const { data: department, isLoading: departmentLoading } = useQuery(
    ['department', departmentId],
    () => departmentsService.getById(departmentId!),
    {
      enabled: !!departmentId,
      onError: (error: any) => {
        // Silently fail - not critical for display
      }
    }
  )

  // Fetch pending increase requests for department
  const { data: pendingRequests, isLoading: requestsLoading } = useQuery(
    ['pendingIncreaseRequests', departmentId],
    () => teamsService.getPendingIncreaseRequestsForDepartment(departmentId!),
    {
      enabled: !!departmentId,
      onError: (error: any) => {
        // Silently fail - not critical
      }
    }
  )

  // Fetch all increase requests (for history)
  const { data: allRequests } = useQuery(
    ['allIncreaseRequests', departmentId],
    () => {
      if (!pendingRequests) return Promise.resolve([])
      // Get unique team IDs from pending requests
      const teamIds = [...new Set(pendingRequests.map(r => r.teamId))]
      // Fetch requests for each team
      return Promise.all(teamIds.map(teamId => teamsService.getIncreaseRequests(teamId)))
        .then(results => results.flat())
    },
    {
      enabled: !!departmentId && !!pendingRequests,
      onError: () => {
        // Silently fail
      }
    }
  )

  // Fetch team details for teams in increase requests (for Private Setting tab)
  const uniqueTeamIds = useMemo(() => {
    if (!allRequests) return []
    return [...new Set(allRequests.map(r => r.teamId))]
  }, [allRequests])

  const { data: teamsData } = useQuery(
    ['teamsForDepartment', uniqueTeamIds],
    () => {
      return Promise.all(uniqueTeamIds.map(id => teamsService.getById(id)))
    },
    {
      enabled: uniqueTeamIds.length > 0,
      onError: () => {
        // Silently fail
      }
    }
  )

  const teams = teamsData || []

  const updateMutation = useMutation(
    (data: { defaultMaxMembers: number,departmentId: string }) =>
      departmentsService.updateTeamSettings(departmentId!, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['departmentTeamSettings', departmentId])
        queryClient.invalidateQueries('departments')
        toast.success(t('teamSettingsPage.messages.updateSuccess') || 'تم تحديث إعدادات الفرق بنجاح')
      },
      onError: (error: any) => {
        if (error?.response?.status === 403) {
          toast.error(t('teamSettingsPage.messages.notAuthorized') || 'غير مصرح لك بتحديث إعدادات الفرق')
          return
        }
        toast.error(error?.response?.data?.error?.message || error?.response?.data?.error?.message || error?.response?.data?.message || t('teamSettingsPage.messages.updateError') || 'حدث خطأ أثناء تحديث الإعدادات')
      },
    }
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (defaultMaxMembers < 1) {
      toast.error(t('teamSettingsPage.messages.validation.minMembers') || 'يجب أن يكون الحد الأدنى للأعضاء 1 على الأقل')
      return
    }

    await updateMutation.mutateAsync({ defaultMaxMembers, departmentId: departmentId! })
  }

  const isLoading = staffLoading || settingsLoading || departmentLoading

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-12 h-12 border-4 rounded-full animate-spin mx-auto mb-4" style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }}></div>
          <p style={{ color: 'var(--color-muted)' }}>{t('common.loading') || 'جاري التحميل...'}</p>
        </div>
      </div>
    )
  }

  if (!staff || !departmentId) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p style={{ color: 'var(--color-danger)' }}>{t('teamSettingsPage.messages.noDepartment') || 'لا يمكن العثور على معلومات القسم'}</p>
        </div>
      </div>
    )
  }

  const handleApprove = (request: TeamIncreaseRequestDto) => {
    // Find team to get current max members and member count
    const team = teams.find(t => t.id === request.teamId)
    if (!team) {
      toast.error(t('teamSettingsPage.requests.messages.teamNotFound') || 'لم يتم العثور على الفريق')
      return
    }
    setSelectedRequest(request)
    setApproveModalOpen(true)
  }

  const handleReject = (request: TeamIncreaseRequestDto) => {
    setSelectedRequest(request)
    setRejectModalOpen(true)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>
            {t('teamSettingsPage.title') || 'إعدادات سعة الفرق'}
          </h2>
          <p style={{ color: 'var(--color-muted)' }}>
            {t('teamSettingsPage.description') || 'تحديد الحد الأقصى الافتراضي لعدد أعضاء الفرق الجديدة في هذا القسم'}
          </p>
        </div>
        <div className="p-3 rounded-xl" style={{ backgroundColor: 'var(--color-primary-soft)' }}>
          <Settings className="w-8 h-8" style={{ color: 'var(--color-primary)' }} />
        </div>
      </div>

      {/* Department Info Card */}
     

      {/* Tabs */}
      <div className="card rounded-xl shadow-lg">
        <div className="border-b" style={{ borderColor: 'var(--color-border)' }}>
          <nav className="-mb-px">
            <button
              onClick={() => setActiveTab('public')}
              className="px-6 py-4 text-sm font-medium border-b-2 transition-colors"
              style={{
                borderColor: activeTab === 'public' ? 'var(--color-primary)' : 'transparent',
                color: activeTab === 'public' ? 'var(--color-primary-dark)' : 'var(--color-muted)'
              }}
              onMouseEnter={(e) => {
                if (activeTab !== 'public') {
                  e.currentTarget.style.color = 'var(--color-text)'
                  e.currentTarget.style.borderColor = 'var(--color-border)'
                }
              }}
              onMouseLeave={(e) => {
                if (activeTab !== 'public') {
                  e.currentTarget.style.color = 'var(--color-muted)'
                  e.currentTarget.style.borderColor = 'transparent'
                }
              }}
            >
              <div className="flex items-center gap-2">
                <Settings className="w-4 h-4" />
                {t('teamSettingsPage.tabs.public') || 'الإعدادات العامة'}
              </div>
            </button>
            <button
              onClick={() => setActiveTab('private')}
              className="px-6 py-4 text-sm font-medium border-b-2 transition-colors"
              style={{
                borderColor: activeTab === 'private' ? 'var(--color-primary)' : 'transparent',
                color: activeTab === 'private' ? 'var(--color-primary-dark)' : 'var(--color-muted)'
              }}
              onMouseEnter={(e) => {
                if (activeTab !== 'private') {
                  e.currentTarget.style.color = 'var(--color-text)'
                  e.currentTarget.style.borderColor = 'var(--color-border)'
                }
              }}
              onMouseLeave={(e) => {
                if (activeTab !== 'private') {
                  e.currentTarget.style.color = 'var(--color-muted)'
                  e.currentTarget.style.borderColor = 'transparent'
                }
              }}
            >
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                {t('teamSettingsPage.tabs.private') || 'إعدادات الفرق'}
                {teams.length > 0 && (
                  <span className="text-xs rounded-full px-2 py-0.5" style={{ backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-primary-dark)' }}>
                    {teams.length}
                  </span>
                )}
              </div>
            </button>
            <button
              onClick={() => setActiveTab('requests')}
              className="px-6 py-4 text-sm font-medium border-b-2 transition-colors relative"
              style={{
                borderColor: activeTab === 'requests' ? 'var(--color-primary)' : 'transparent',
                color: activeTab === 'requests' ? 'var(--color-primary-dark)' : 'var(--color-muted)'
              }}
              onMouseEnter={(e) => {
                if (activeTab !== 'requests') {
                  e.currentTarget.style.color = 'var(--color-text)'
                  e.currentTarget.style.borderColor = 'var(--color-border)'
                }
              }}
              onMouseLeave={(e) => {
                if (activeTab !== 'requests') {
                  e.currentTarget.style.color = 'var(--color-muted)'
                  e.currentTarget.style.borderColor = 'transparent'
                }
              }}
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                {t('teamSettingsPage.tabs.requests') || 'طلبات زيادة السعة'}
                {pendingRequests && pendingRequests.length > 0 && (
                  <span className="text-white text-xs rounded-full px-2 py-0.5" style={{ backgroundColor: 'var(--color-danger)' }}>
                    {pendingRequests.length}
                  </span>
                )}
              </div>
            </button>
          </nav>
        </div>

        <div className="p-6">
          {/* Public Setting Tab */}
          {activeTab === 'public' && (
            <div className="space-y-6">
              {/* Current Settings Display */}
              <div className="p-4 rounded-lg border" style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }}>
                <div className="flex items-center gap-3 mb-2">
                  <Users className="w-5 h-5" style={{ color: 'var(--color-muted)' }} />
                  <span className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>
                    {t('teamSettingsPage.currentDefaultLabel') || 'الحد الأقصى الافتراضي الحالي:'}
                  </span>
                </div>
                <p className="text-2xl font-bold" style={{ color: 'var(--color-primary)' }}>
                  {settings?.defaultMaxMembers || defaultMaxMembers} {t('teamSettingsPage.members') || 'عضو'}
                </p>
              </div>

              {/* Information Section */}
              <div className="p-4 rounded-lg flex items-start gap-3" style={{ backgroundColor: 'var(--color-info-soft)', border: '1px solid var(--color-info)' }}>
                <Info className="w-5 h-5 mt-0.5 flex-shrink-0" style={{ color: 'var(--color-info)' }} />
                <p className="text-sm" style={{ color: 'var(--color-text)' }}>
                  {t('teamSettingsPage.infoText') || 'سيتم تطبيق هذا الحد الأقصى الافتراضي على جميع الفرق الجديدة التي يتم إنشاؤها في هذا القسم. يمكن للفرق لاحقاً طلب زيادة السعة من خلال طلبات زيادة السعة.'}
                </p>
              </div>

              {/* Settings Form */}
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
                    {t('teamSettingsPage.defaultMaxMembers') || 'الحد الأقصى الافتراضي للأعضاء:'}
                  </label>
                  <input
                    type="number"
                    value={defaultMaxMembers}
                    onChange={(e) => setDefaultMaxMembers(Math.max(1, parseInt(e.target.value) || 1))}
                    min={1}
                    className="input-field focus:ring-indigo-500 focus:border-indigo-500 w-full max-w-md"
                    placeholder={t('teamSettingsPage.defaultMaxMembersPlaceholder') || 'أدخل الحد الأقصى للأعضاء'}
                    required
                    disabled={updateMutation.isLoading}
                  />
                  <p className="text-xs mt-1" style={{ color: 'var(--color-muted)' }}>
                    {t('teamSettingsPage.defaultMaxMembersHint') || 'يجب أن يكون الحد الأدنى 1 عضو على الأقل'}
                  </p>
                </div>

                <div className="flex justify-end space-x-2 space-x-reverse pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
                  <button
                    type="submit"
                    className="btn-primary px-8 shadow-lg hover:shadow-xl transition-shadow flex items-center gap-2"
                    disabled={updateMutation.isLoading}
                  >
                    <Settings className="w-4 h-4" />
                    {updateMutation.isLoading
                      ? (t('common.saving') || 'جاري الحفظ...')
                      : (t('teamSettingsPage.updateButton') || 'تحديث الإعدادات')}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Private Setting Tab */}
          {activeTab === 'private' && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold mb-4" style={{ color: 'var(--color-text)' }}>
                {t('teamSettingsPage.private.title') || 'إعدادات الفرق'}
              </h3>
              {teams.length === 0 ? (
                <div className="text-center py-12" style={{ color: 'var(--color-muted)' }}>
                  <Users className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--color-border)' }} />
                  <p>{t('teamSettingsPage.private.noTeams') || 'لا توجد فرق في هذا القسم'}</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {teams.map((team) => {
                    const capacityPercentage = team.maxMembers > 0 ? (team.currentMemberCount / team.maxMembers) * 100 : 0
                    const isCustomCapacity = settings && team.maxMembers !== settings.defaultMaxMembers
                    return (
                      <div
                        key={team.id}
                        className="rounded-lg p-4 border transition-colors"
                        style={{
                          backgroundColor: 'var(--color-surface)',
                          borderColor: 'var(--color-border)'
                        }}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <h4 className="font-semibold text-lg" style={{ color: 'var(--color-text)' }}>
                            {team.name || team.projectTitle || t('teamSettingsPage.private.teamName') || 'فريق'}
                          </h4>
                          {isCustomCapacity && (
                            <span className="text-xs px-2 py-1 rounded-full" style={{ backgroundColor: 'var(--color-accent-soft)', color: 'var(--color-accent)' }}>
                              {t('teamSettingsPage.private.custom') || 'مخصص'}
                            </span>
                          )}
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span style={{ color: 'var(--color-muted)' }}>
                              {t('teamSettingsPage.private.currentMembers') || 'الأعضاء الحاليون'}
                            </span>
                            <span className="font-semibold" style={{ color: 'var(--color-text)' }}>
                              {team.currentMemberCount} / {team.maxMembers}
                            </span>
                          </div>
                          <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--color-surface-2)' }}>
                            <div
                              className="h-full rounded-full transition-all"
                              style={{
                                width: `${Math.min(capacityPercentage, 100)}%`,
                                backgroundColor: capacityPercentage >= 100
                                  ? 'var(--color-danger)'
                                  : capacityPercentage >= 80
                                  ? 'var(--color-warning)'
                                  : 'var(--color-success)'
                              }}
                            />
                          </div>
                          {settings && (
                            <div className="text-xs" style={{ color: 'var(--color-muted)' }}>
                              {t('teamSettingsPage.private.departmentDefault') || 'الافتراضي للقسم'}: {settings.defaultMaxMembers}
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* Increase Request Tab */}
          {activeTab === 'requests' && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold mb-4" style={{ color: 'var(--color-text)' }}>
                {t('teamSettingsPage.requests.title') || 'طلبات زيادة السعة'}
              </h3>

              {/* Pending Requests */}
              <div>
                <h4 className="text-md font-semibold mb-3" style={{ color: 'var(--color-text)' }}>
                  {t('teamSettingsPage.requests.pending') || 'الطلبات المعلقة'}
                </h4>
                {!pendingRequests || pendingRequests.length === 0 ? (
                  <div className="text-center py-8 rounded-lg border" style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }}>
                    <AlertCircle className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--color-muted)' }} />
                    <p style={{ color: 'var(--color-muted)' }}>
                      {t('teamSettingsPage.requests.noPending') || 'لا توجد طلبات معلقة'}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {pendingRequests.map((request) => {
                      const team = teams.find(t => t.id === request.teamId)
                      return (
                        <div
                          key={request.id}
                          className="rounded-lg p-4 border"
                          style={{
                            backgroundColor: 'var(--color-warning-soft)',
                            borderColor: 'var(--color-warning)'
                          }}
                        >
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <h5 className="font-semibold" style={{ color: 'var(--color-text)' }}>
                                  {request.teamName || team?.name || request.teamId}
                                </h5>
                                <span className="text-xs px-2 py-1 rounded-full" style={{ backgroundColor: 'var(--color-warning)', color: 'white' }}>
                                  {t('teamsPage.status.pending') || 'معلق'}
                                </span>
                              </div>
                              <div className="space-y-1 text-sm">
                                <div>
                                  <span style={{ color: 'var(--color-muted)' }}>
                                    {t('teamSettingsPage.requests.requestedBy') || 'طلب من'}:{' '}
                                  </span>
                                  <span style={{ color: 'var(--color-text)' }}>
                                    {request.requestedByName || request.requestedBy}
                                  </span>
                                </div>
                                <div>
                                  <span style={{ color: 'var(--color-muted)' }}>
                                    {t('teamSettingsPage.requests.currentMax') || 'الحد الأقصى الحالي'}:{' '}
                                  </span>
                                  <span style={{ color: 'var(--color-text)' }}>
                                    {team?.maxMembers || 'N/A'}
                                  </span>
                                </div>
                                <div>
                                  <span style={{ color: 'var(--color-muted)' }}>
                                    {t('teamSettingsPage.requests.requestedCapacity') || 'السعة المطلوبة'}:{' '}
                                  </span>
                                  <span className="font-semibold" style={{ color: 'var(--color-primary)' }}>
                                    {request.requestedCapacity}
                                  </span>
                                </div>
                                <div>
                                  <span style={{ color: 'var(--color-muted)' }}>
                                    {t('teamSettingsPage.requests.reason') || 'السبب'}:{' '}
                                  </span>
                                  <span style={{ color: 'var(--color-text)' }}>
                                    {request.reason}
                                  </span>
                                </div>
                                <div className="text-xs" style={{ color: 'var(--color-muted)' }}>
                                  {new Date(request.createdAt).toLocaleDateString('ar-SA', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="flex justify-end gap-2 pt-3 border-t" style={{ borderColor: 'var(--color-border)' }}>
                            <button
                              onClick={() => handleReject(request)}
                              className="btn-secondary px-4 py-2 text-sm"
                              style={{ backgroundColor: 'var(--color-danger-soft)', color: 'var(--color-danger)' }}
                            >
                              {t('teamSettingsPage.requests.reject') || 'رفض'}
                            </button>
                            <button
                              onClick={() => handleApprove(request)}
                              className="btn-primary px-4 py-2 text-sm"
                            >
                              {t('teamSettingsPage.requests.approve') || 'موافقة'}
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>

              {/* History Section */}
              {allRequests && allRequests.length > 0 && (
                <div className="mt-6">
                  <h4 className="text-md font-semibold mb-3" style={{ color: 'var(--color-text)' }}>
                    {t('teamSettingsPage.requests.history') || 'السجل'}
                  </h4>
                  <div className="space-y-2">
                    {allRequests
                      .filter(r => r.status !== 'Pending')
                      .slice(0, 10)
                      .map((request) => {
                        const team = teams.find(t => t.id === request.teamId)
                        return (
                          <div
                            key={request.id}
                            className="rounded-lg p-3 border text-sm"
                            style={{
                              backgroundColor: request.status === 'Approved' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                              borderColor: request.status === 'Approved' ? 'var(--color-success)' : 'var(--color-danger)'
                            }}
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <span className="font-semibold" style={{ color: 'var(--color-text)' }}>
                                  {request.teamName || team?.name || request.teamId}
                                </span>
                                <span className="mr-2 text-xs px-2 py-1 rounded-full" style={{
                                  backgroundColor: request.status === 'Approved' ? 'var(--color-success)' : 'var(--color-danger)',
                                  color: 'white'
                                }}>
                                  {request.status === 'Approved' ? (t('teamsPage.status.approved') || 'مقبول') : (t('teamsPage.status.rejected') || 'مرفوض')}
                                </span>
                              </div>
                              <span className="text-xs" style={{ color: 'var(--color-muted)' }}>
                                {new Date(request.createdAt).toLocaleDateString('ar-SA')}
                              </span>
                            </div>
                          </div>
                        )
                      })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {approveModalOpen && selectedRequest && (
        <ApproveIncreaseRequestModal
          request={selectedRequest}
          currentMaxMembers={teams.find(t => t.id === selectedRequest.teamId)?.maxMembers || 0}
          currentMemberCount={teams.find(t => t.id === selectedRequest.teamId)?.currentMemberCount || 0}
          onClose={() => {
            setApproveModalOpen(false)
            setSelectedRequest(null)
          }}
          onSuccess={() => {
            queryClient.invalidateQueries(['pendingIncreaseRequests'])
            queryClient.invalidateQueries(['allIncreaseRequests'])
            queryClient.invalidateQueries(['teamsForDepartment'])
          }}
        />
      )}

      {rejectModalOpen && selectedRequest && (
        <RejectIncreaseRequestModal
          request={selectedRequest}
          onClose={() => {
            setRejectModalOpen(false)
            setSelectedRequest(null)
          }}
          onSuccess={() => {
            queryClient.invalidateQueries(['pendingIncreaseRequests'])
            queryClient.invalidateQueries(['allIncreaseRequests'])
          }}
        />
      )}
    </div>
  )
}

