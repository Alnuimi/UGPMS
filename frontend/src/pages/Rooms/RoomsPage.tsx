import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { roomsService } from '../../services/roomsService'
import { RoomDto } from '../../types/room'
import RoomModal from './RoomModal'
import DeleteConfirmModal from '../../components/Common/DeleteConfirmModal'
import { Plus, Edit, Trash2, Building2, Search, Printer, Clock, Users, MapPin } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'
import PrintLayout from '../../components/PrintLayout'

export default function RoomsPage() {
  const { t } = useTranslation()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedRoom, setSelectedRoom] = useState<RoomDto | null>(null)
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; room: RoomDto | null }>({
    isOpen: false,
    room: null,
  })
  const [searchTerm, setSearchTerm] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [activeOnly, setActiveOnly] = useState(false)

  const queryClient = useQueryClient()

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm)
    }, 500)
    return () => clearTimeout(timer)
  }, [searchTerm])

  const { data: rooms, isLoading } = useQuery(
    ['rooms', activeOnly],
    () => roomsService.getAll(activeOnly),
    {
      onError: (error: any) => {
        if (error?.response?.status === 403) {
          toast.error(t('rooms.messages.notAuthorized') || 'غير مصرح لك بالوصول')
          return
        }
        toast.error(error?.response?.data?.error?.message || error?.response?.data?.message || t('rooms.messages.error') || 'حدث خطأ أثناء تحميل القاعات')
      },
    }
  )

  const filteredRooms = rooms?.filter(room => {
    if (!debouncedSearch) return true
    const search = debouncedSearch.toLowerCase()
    return (
      room.name.toLowerCase().includes(search) ||
      (room.location && room.location.toLowerCase().includes(search))
    )
  }) || []

  const deleteMutation = useMutation(roomsService.delete, {
    onSuccess: () => {
      queryClient.invalidateQueries('rooms')
      toast.success(t('rooms.messages.delete.success') || 'تم حذف القاعة بنجاح')
    },
    onError: (error: any) => {
      if (error?.response?.status === 403) {
        toast.error(t('rooms.messages.delete.notAuthorized') || 'غير مصرح لك بحذف القاعة')
        return
      }
      toast.error(error?.response?.data?.error?.message ||  error?.response?.data?.message || t('rooms.messages.delete.error') || 'حدث خطأ أثناء حذف القاعة')
    },
  })

  const handleCreate = () => {
    setSelectedRoom(null)
    setIsModalOpen(true)
  }

  const handleEdit = (room: RoomDto) => {
    setSelectedRoom(room)
    setIsModalOpen(true)
  }

  const handleDeleteClick = (room: RoomDto) => {
    setDeleteModal({ isOpen: true, room })
  }

  const handleDeleteConfirm = async () => {
    if (deleteModal.room) {
      try {
        await deleteMutation.mutateAsync(deleteModal.room.id)
        setDeleteModal({ isOpen: false, room: null })
      } catch (error) {
        // Error handled by onError callback
      }
    }
  }

  const handleDeleteCancel = () => {
    setDeleteModal({ isOpen: false, room: null })
  }

  const handlePrint = () => {
    window.print()
  }

  const formatTime = (time?: string) => {
    if (!time) return '-'
    const [hours, minutes] = time.split(':')
    return `${hours}:${minutes}`
  }

  if (isLoading) {
    return (
      <div className="text-center py-8" style={{ color: 'var(--color-muted)' }}>
        {t('common.loading') || 'جاري التحميل...'}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center"  style={{ flexWrap: 'wrap'}}>
        <div>
          <h2 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>
            {t('rooms.title') || 'إدارة القاعات'}
          </h2>
          <p className='mb-2' style={{ color: 'var(--color-muted)' }}>
            {t('rooms.description') || 'إدارة قاعات المناقشات والمحاضرات'}
          </p>
        </div>
        <div className="flex items-center space-x-3 space-x-reverse">
          <button
            onClick={handlePrint}
            className="flex items-center space-x-2 space-x-reverse px-4 py-2 rounded-xl transition-all border hover:bg-opacity-10 no-print"
            style={{ borderColor: 'var(--color-border)', color: 'var(--color-text)' }}
          >
            <Printer className="w-5 h-5" />
            <span>{t('common.printReport') || 'طباعة التقرير'}</span>
          </button>
          <button
            onClick={handleCreate}
            className="btn-primary flex items-center space-x-2 space-x-reverse shadow-lg hover:shadow-xl transition-shadow no-print"
          >
            <Plus className="w-5 h-5" />
            <span>{t('rooms.create') || 'إضافة قاعة'}</span>
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row gap-4 no-print">
        <div className="flex-1 relative">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: 'var(--color-muted)' }} />
          <input
            type="text"
            placeholder={t('rooms.searchPlaceholder') || 'البحث عن قاعة...'}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field pr-12"
          />
        </div>
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="activeOnly"
            checked={activeOnly}
            onChange={(e) => setActiveOnly(e.target.checked)}
            className="checkbox"
          />
          <label htmlFor="activeOnly" className="text-sm" style={{ color: 'var(--color-text)' }}>
            {t('rooms.activeOnly') || 'القاعات النشطة فقط'}
          </label>
        </div>
      </div>

      <PrintLayout
        title={t('rooms.reportTitle') || 'تقرير القاعات'}
        subtitle={t('rooms.reportSubtitle') || 'قائمة جميع القاعات'}
        metaLeft={t('rooms.totalRooms', { count: filteredRooms.length }) || `إجمالي القاعات: ${filteredRooms.length}`}
        metaRight={`${t('rooms.printDate') || 'تاريخ الطباعة'}: ${new Date().toLocaleDateString('ar-SA')}`}
      >
        {filteredRooms.length === 0 ? (
          <div className="card text-center py-12">
            <div className="mb-4" style={{ color: 'var(--color-border)' }}>
              <Building2 className="w-16 h-16 mx-auto" />
            </div>
            <h3 className="text-xl font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              {t('rooms.noRooms') || 'لا توجد قاعات'}
            </h3>
            <p className="mb-6" style={{ color: 'var(--color-muted)' }}>
              {t('rooms.startCreating') || 'ابدأ بإنشاء قاعة جديدة'}
            </p>
            <button onClick={handleCreate} className="btn-primary no-print">
              {t('rooms.create') || 'إضافة قاعة'}
            </button>
          </div>
        ) : (
          <div className="card overflow-hidden p-0">
            <div className="table-container">
              <table className="table">
                <thead className="table-header" style={{ background: 'var(--color-surface-2)' }}>
                  <tr>
                    <th className="table-header-cell">{t('rooms.name') || 'اسم القاعة'}</th>
                    <th className="table-header-cell">{t('rooms.location') || 'الموقع'}</th>
                    <th className="table-header-cell">{t('rooms.capacity') || 'السعة'}</th>
                    <th className="table-header-cell">{t('rooms.availableFrom') || 'متاحة من'}</th>
                    <th className="table-header-cell">{t('rooms.availableTo') || 'متاحة إلى'}</th>
                    <th className="table-header-cell">{t('rooms.status') || 'الحالة'}</th>
                    <th className="table-header-cell text-center no-print">{t('rooms.actions') || 'الإجراءات'}</th>
                  </tr>
                </thead>
                <tbody className="table-body">
                  {filteredRooms.map((room) => (
                    <tr
                      key={room.id}
                      className="transition-colors border-b last:border-0"
                      style={{ borderBottomColor: 'var(--color-border)' }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'var(--color-surface-2)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent'
                      }}
                    >
                      <td className="table-cell">
                        <div className="flex items-center gap-2">
                          <Building2 className="w-4 h-4" style={{ color: 'var(--color-primary)' }} />
                          <span className="font-semibold" style={{ color: 'var(--color-text)' }}>{room.name}</span>
                        </div>
                      </td>
                      <td className="table-cell">
                        {room.location ? (
                          <div className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" style={{ color: 'var(--color-muted)' }} />
                            <span style={{ color: 'var(--color-text)' }}>{room.location}</span>
                          </div>
                        ) : (
                          <span style={{ color: 'var(--color-muted)' }}>-</span>
                        )}
                      </td>
                      <td className="table-cell">
                        <div className="flex items-center gap-1">
                          <Users className="w-4 h-4" style={{ color: 'var(--color-primary)' }} />
                          <span style={{ color: 'var(--color-text)' }}>{room.capacity}</span>
                        </div>
                      </td>
                      <td className="table-cell">
                        {room.availableFrom ? (
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" style={{ color: 'var(--color-muted)' }} />
                            <span style={{ color: 'var(--color-text)' }}>{formatTime(room.availableFrom)}</span>
                          </div>
                        ) : (
                          <span style={{ color: 'var(--color-muted)' }}>-</span>
                        )}
                      </td>
                      <td className="table-cell">
                        {room.availableTo ? (
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" style={{ color: 'var(--color-muted)' }} />
                            <span style={{ color: 'var(--color-text)' }}>{formatTime(room.availableTo)}</span>
                          </div>
                        ) : (
                          <span style={{ color: 'var(--color-muted)' }}>-</span>
                        )}
                      </td>
                      <td className="table-cell">
                        <span
                          className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border"
                          style={{
                            backgroundColor: room.isActive ? 'var(--color-success-soft)' : 'var(--color-danger-soft)',
                            color: room.isActive ? 'var(--color-success-dark)' : 'var(--color-danger-dark)',
                            borderColor: room.isActive ? 'var(--color-success)' : 'var(--color-danger)',
                          }}
                        >
                          {room.isActive
                            ? (t('rooms.active') || 'نشطة')
                            : (t('rooms.inactive') || 'غير نشطة')}
                        </span>
                      </td>
                      <td className="table-cell no-print">
                        <div className="flex items-center justify-center space-x-2 space-x-reverse">
                          <button
                            onClick={() => handleEdit(room)}
                            className="p-2.5 rounded-xl transition-all duration-200 hover:scale-110 hover:shadow-md border border-transparent"
                            style={{ color: 'var(--color-primary)', backgroundColor: 'transparent' }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = 'var(--color-primary-soft)'
                              e.currentTarget.style.borderColor = 'var(--color-primary)'
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = 'transparent'
                              e.currentTarget.style.borderColor = 'transparent'
                            }}
                            title={t('rooms.edit') || 'تعديل'}
                          >
                            <Edit className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleDeleteClick(room)}
                            disabled={deleteMutation.isLoading}
                            className="p-2.5 rounded-xl transition-all duration-200 hover:scale-110 hover:shadow-md border border-transparent disabled:opacity-50"
                            style={{ color: 'var(--color-danger)', backgroundColor: 'transparent' }}
                            onMouseEnter={(e) => {
                              if (!deleteMutation.isLoading) {
                                e.currentTarget.style.backgroundColor = 'rgba(244, 63, 94, 0.1)'
                                e.currentTarget.style.borderColor = 'var(--color-danger)'
                              }
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = 'transparent'
                              e.currentTarget.style.borderColor = 'transparent'
                            }}
                            title={t('rooms.delete') || 'حذف'}
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </PrintLayout>

      {isModalOpen && (
        <RoomModal
          room={selectedRoom}
          onClose={() => {
            setIsModalOpen(false)
            setSelectedRoom(null)
          }}
        />
      )}

      <DeleteConfirmModal
        isOpen={deleteModal.isOpen}
        title={t('rooms.deleteConfirm') || 'تأكيد الحذف'}
        message={t('rooms.deleteConfirmMessage') || 'هل أنت متأكد من حذف هذه القاعة؟'}
        itemName={deleteModal.room ? `${t('rooms.room') || 'القاعة'}: ${deleteModal.room.name}` : undefined}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        isLoading={deleteMutation.isLoading}
      />
    </div>
  )
}

