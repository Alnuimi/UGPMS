import { useState, useEffect } from 'react'
import { useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { roomsService } from '../../services/roomsService'
import { RoomDto } from '../../types/room'
import { X, Building2, MapPin, Users, Clock } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'

interface RoomModalProps {
  room: RoomDto | null
  onClose: () => void
}

export default function RoomModal({ room, onClose }: RoomModalProps) {
  const { t } = useTranslation()
  const [name, setName] = useState('')
  const [location, setLocation] = useState('')
  const [capacity, setCapacity] = useState(10)
  const [availableFrom, setAvailableFrom] = useState('')
  const [availableTo, setAvailableTo] = useState('')
  const [isActive, setIsActive] = useState(true)
  const queryClient = useQueryClient()

  useEffect(() => {
    if (room) {
      setName(room.name)
      setLocation(room.location || '')
      setCapacity(room.capacity)
      setAvailableFrom(room.availableFrom ? room.availableFrom.substring(0, 5) : '')
      setAvailableTo(room.availableTo ? room.availableTo.substring(0, 5) : '')
      setIsActive(room.isActive)
    } else {
      setName('')
      setLocation('')
      setCapacity(10)
      setAvailableFrom('')
      setAvailableTo('')
      setIsActive(true)
    }
  }, [room])

  const createMutation = useMutation(roomsService.create, {
    onSuccess: () => {
      queryClient.invalidateQueries('rooms')
      toast.success(t('rooms.messages.create.success') || 'تم إنشاء القاعة بنجاح')
      onClose()
    },
    onError: (error: any) => {
      if (error?.response?.status === 403) {
        toast.error(t('rooms.messages.create.notAuthorized') || 'غير مصرح لك بإنشاء قاعة')
        return
      }
      toast.error(error?.response?.data?.message || t('rooms.messages.create.error') || 'حدث خطأ أثناء إنشاء القاعة')
    },
  })

  const updateMutation = useMutation(
    (data: { id: string; name: string; location?: string; capacity: number; availableFrom?: string; availableTo?: string; isActive: boolean }) =>
      roomsService.update(data.id, {
        name: data.name,
        location: data.location,
        capacity: data.capacity,
        availableFrom: data.availableFrom,
        availableTo: data.availableTo,
        isActive: data.isActive,
      }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('rooms')
        toast.success(t('rooms.messages.update.success') || 'تم تحديث القاعة بنجاح')
        onClose()
      },
      onError: (error: any) => {
        if (error?.response?.status === 403) {
          toast.error(t('rooms.messages.update.notAuthorized') || 'غير مصرح لك بتحديث القاعة')
          return
        }
        toast.error(error?.response?.data?.error?.message || error?.response?.data?.message || t('rooms.messages.update.error') || 'حدث خطأ أثناء تحديث القاعة')
      },
    }
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Convert time to HH:mm:ss format
    const fromTime = availableFrom ? `${availableFrom}:00` : undefined
    const toTime = availableTo ? `${availableTo}:00` : undefined

    if (room) {
      await updateMutation.mutateAsync({
        id: room.id,
        name,
        location: location || undefined,
        capacity,
        availableFrom: fromTime,
        availableTo: toTime,
        isActive,
      })
    } else {
      await createMutation.mutateAsync({
        name,
        location: location || undefined,
        capacity,
        availableFrom: fromTime,
        availableTo: toTime,
        isActive,
      })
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
              {room ? (t('rooms.edit') || 'تعديل قاعة') : (t('rooms.create') || 'إضافة قاعة')}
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
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              <Building2 className="w-4 h-4 inline ml-1" />
              {t('rooms.name') || 'اسم القاعة'} <span style={{ color: 'var(--color-danger)' }}>*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field focus:ring-indigo-500 focus:border-indigo-500"
              placeholder={t('rooms.namePlaceholder') || 'مثال: قاعة 101'}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              <MapPin className="w-4 h-4 inline ml-1" />
              {t('rooms.location') || 'الموقع'} (اختياري)
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="input-field focus:ring-indigo-500 focus:border-indigo-500"
              placeholder={t('rooms.locationPlaceholder') || 'مثال: المبنى الرئيسي - الطابق الأول'}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              <Users className="w-4 h-4 inline ml-1" />
              {t('rooms.capacity') || 'السعة'} <span style={{ color: 'var(--color-danger)' }}>*</span>
            </label>
            <input
              type="number"
              value={capacity}
              onChange={(e) => setCapacity(parseInt(e.target.value) || 0)}
              className="input-field focus:ring-indigo-500 focus:border-indigo-500"
              min="1"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
                <Clock className="w-4 h-4 inline ml-1" />
                {t('rooms.availableFrom') || 'متاحة من'} (اختياري)
              </label>
              <input
                type="time"
                value={availableFrom}
                onChange={(e) => setAvailableFrom(e.target.value)}
                className="input-field focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
                <Clock className="w-4 h-4 inline ml-1" />
                {t('rooms.availableTo') || 'متاحة إلى'} (اختياري)
              </label>
              <input
                type="time"
                value={availableTo}
                onChange={(e) => setAvailableTo(e.target.value)}
                className="input-field focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isActive"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="checkbox"
            />
            <label htmlFor="isActive" className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>
              {t('rooms.isActive') || 'قاعة نشطة'}
            </label>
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
              className="btn-primary px-6 shadow-lg hover:shadow-xl transition-shadow"
              disabled={createMutation.isLoading || updateMutation.isLoading}
            >
              {createMutation.isLoading || updateMutation.isLoading
                ? (t('common.saving') || 'جاري الحفظ...')
                : room
                ? (t('rooms.update') || 'تحديث')
                : (t('rooms.create') || 'إنشاء')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

