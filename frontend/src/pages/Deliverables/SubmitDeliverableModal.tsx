import { useState, useEffect, useRef } from 'react'
import { useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { deliverablesService } from '../../services/deliverablesService'
import { DELIVERABLE_TYPES, SubmitDeliverableRequest } from '../../types/deliverable'
import {
  X, Upload, FileText, Link as LinkIcon, Check, AlertCircle,
  ChevronRight, ChevronLeft, FileCheck, Eye, Trash2,
  File, Presentation, Code, BookOpen, MoreHorizontal
} from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'

interface SubmitDeliverableModalProps {
  projectId: string
  onClose: () => void
  onSuccess?: () => void
  // Initial values for resubmission
  initialTitle?: string
  initialDescription?: string
  initialType?: string
  isResubmission?: boolean
}

type WizardStep = 1 | 2 | 3

// Deliverable type icons mapping
const DELIVERABLE_TYPE_ICONS: Record<string, any> = {
  Report: FileText,
  Presentation: Presentation,
  Code: Code,
  Documentation: BookOpen,
  Other: MoreHorizontal
}

// Deliverable type descriptions
const DELIVERABLE_TYPE_DESCRIPTIONS: Record<string, string> = {
  Report: 'تقرير مكتوب عن المشروع',
  Presentation: 'عرض تقديمي للمشروع',
  Code: 'كود برمجي للمشروع',
  Documentation: 'وثائق تقنية للمشروع',
  Other: 'نوع آخر من التسليمات'
}

export default function SubmitDeliverableModal({
  projectId,
  onClose,
  onSuccess,
  initialTitle = '',
  initialDescription = '',
  initialType,
  isResubmission = false
}: SubmitDeliverableModalProps) {
  const { t, dir } = useTranslation()
  const [currentStep, setCurrentStep] = useState<WizardStep>(1)
  const [title, setTitle] = useState(initialTitle)
  const [description, setDescription] = useState(initialDescription)
  const [type, setType] = useState(initialType || DELIVERABLE_TYPES[0].value)
  const [fileLink, setFileLink] = useState('')
  const [fileMethod, setFileMethod] = useState<'link' | 'upload'>('upload')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [errors, setErrors] = useState<{ [key: string]: string }>({})
  const [isDragging, setIsDragging] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [isUploading, setIsUploading] = useState(false)
  const modalRef = useRef<HTMLDivElement>(null)
  const firstFocusableRef = useRef<HTMLButtonElement>(null)
  const queryClient = useQueryClient()

  const submitMutation = useMutation(
    (data: SubmitDeliverableRequest) => deliverablesService.submit(data),
    {
      onSuccess: () => {
        toast.success('تم تقديم التسليم بنجاح')
        queryClient.invalidateQueries(['deliverables', projectId])
        queryClient.invalidateQueries('deliverables')
        onSuccess?.()
        onClose()
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.message || 'حدث خطأ أثناء تقديم التسليم')
      }
    }
  )

  const isValidUrl = (url: string) => {
    try {
      new URL(url)
      return true
    } catch {
      return false
    }
  }

  // Step 1 Validation
  const validateStep1 = (): boolean => {
    const newErrors: { [key: string]: string } = {}

    if (!title.trim()) {
      newErrors.title = t('deliverables.modal.errors.titleRequired') || 'يرجى إدخال عنوان التسليم'
    }
    if (!description.trim()) {
      newErrors.description = t('deliverables.modal.errors.descriptionRequired') || 'يرجى إدخال وصف التسليم'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // Step 2 Validation
  const validateStep2 = (): boolean => {
    const newErrors: { [key: string]: string } = {}

    if (fileMethod === 'link') {
      if (!fileLink.trim()) {
        newErrors.fileLink = t('deliverables.modal.errors.fileLinkRequired') || 'يرجى إدخال رابط الملف'
      } else if (!isValidUrl(fileLink.trim())) {
        newErrors.fileLink = t('deliverables.modal.errors.invalidUrl') || 'يرجى إدخال رابط صحيح'
      }
    } else {
      if (!selectedFile) {
        newErrors.file = t('deliverables.modal.errors.fileRequired') || 'يرجى اختيار ملف للرفع'
      } else if (selectedFile.size > 524288000) { // 500 MB
        newErrors.file = 'حجم الملف يجب أن يكون أقل من 500 MB'
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // Check if step is valid
  const isStep1Valid = title.trim() && description.trim()
  const isStep2Valid = (fileMethod === 'link' && fileLink.trim() && isValidUrl(fileLink.trim())) ||
    (fileMethod === 'upload' && selectedFile && selectedFile.size <= 524288000)

  // Focus trap and ESC key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }

    const handleTab = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return

      const focusableElements = modalRef.current?.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      ) as NodeListOf<HTMLElement>

      if (!focusableElements || focusableElements.length === 0) return

      const firstElement = focusableElements[0]
      const lastElement = focusableElements[focusableElements.length - 1]

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          e.preventDefault()
          lastElement.focus()
        }
      } else {
        if (document.activeElement === lastElement) {
          e.preventDefault()
          firstElement.focus()
        }
      }
    }

    document.addEventListener('keydown', handleEscape)
    document.addEventListener('keydown', handleTab)

    // Focus first element
    firstFocusableRef.current?.focus()

    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.removeEventListener('keydown', handleTab)
    }
  }, [onClose, currentStep])

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0]
      if (file.size > 524288000) {
        setErrors(prev => ({ ...prev, file: 'حجم الملف يجب أن يكون أقل من 500 MB' }))
        return
      }
      setSelectedFile(file)
      setErrors(prev => ({ ...prev, file: '' }))
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null
    if (file) {
      if (file.size > 524288000) {
        setErrors(prev => ({ ...prev, file: 'حجم الملف يجب أن يكون أقل من 500 MB' }))
        return
      }
      setSelectedFile(file)
      setErrors(prev => ({ ...prev, file: '' }))
    }
  }

  const handleFileUpload = async (file: File): Promise<string> => {
    setIsUploading(true)
    setUploadProgress(0)

    try {
      const formData = new FormData()
      formData.append('projectId', projectId)
      formData.append('file', file)
      formData.append('title', title.trim())
      formData.append('description', description.trim())
      formData.append('type', type)

      const axios = (await import('axios')).default
      const { tokenStorage } = await import('../../auth/tokenStorage')

      const token = tokenStorage.getAccessToken()
      const response = await axios.post('/api/Deliverables/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total)
            setUploadProgress(percentCompleted)
          }
        }
      })

      setIsUploading(false)
      setUploadProgress(0)

      const deliverableId = response.data
      console.log('Deliverable uploaded successfully, ID:', deliverableId)
      return deliverableId
    } catch (error: any) {
      setIsUploading(false)
      setUploadProgress(0)
      throw error
    }
  }

  const handleNext = () => {
    if (currentStep === 1) {
      if (validateStep1()) {
        setCurrentStep(2)
      }
    } else if (currentStep === 2) {
      if (validateStep2()) {
        setCurrentStep(3)
      }
    }
  }

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep((currentStep - 1) as WizardStep)
    }
  }

  const handleFinalSubmit = async () => {
    if (fileMethod === 'upload' && selectedFile) {
      try {
        const loadingToast = toast.loading('جاري رفع الملف...')
        const deliverableId = await handleFileUpload(selectedFile)
        toast.dismiss(loadingToast)

        if (deliverableId) {
          toast.success('تم رفع الملف بنجاح')
          queryClient.invalidateQueries(['deliverables', projectId])
          queryClient.invalidateQueries('deliverables')
          onSuccess?.()
          onClose()
        } else {
          toast.error('حدث خطأ أثناء رفع الملف')
        }
      } catch (error: any) {
        console.error('Error uploading file:', error)
        const errorMessage = error?.response?.data?.error?.message ||
          error?.response?.data?.message ||
          error?.message ||
          'حدث خطأ أثناء رفع الملف'
        toast.error(errorMessage)
      }
    } else {
      await submitMutation.mutateAsync({
        projectId,
        title: title.trim(),
        description: description.trim(),
        type,
        fileLink: fileLink.trim()
      })
    }
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
  }

  const getTypeLabel = (typeValue: string): string => {
    return DELIVERABLE_TYPES.find(t => t.value === typeValue)?.label || typeValue
  }

  const getTypeIcon = (typeValue: string) => {
    const IconComponent = DELIVERABLE_TYPE_ICONS[typeValue] || FileText
    return IconComponent
  }

  // Step 1: معلومات التسليم
  const renderStep1 = () => (
    <div className="space-y-8 py-4 px-2 overflow-x-hidden">
      <div className="text-center mb-6">
        <h3 className="text-xl font-black mb-1" style={{ color: 'var(--color-text)', letterSpacing: '-0.025em' }}>
          {t('deliverables.wizard.step1.title') || 'معلومات التسليم الأساسية'}
        </h3>
        <p className="text-sm font-medium max-w-sm mx-auto" style={{ color: 'var(--color-muted)' }}>
          {t('deliverables.wizard.step1.description') || 'أدخل العنوان والوصف ونوع العمل المطلوب تسليمه'}
        </p>
      </div>

      <div className="grid gap-6">
        {/* Title */}
        <div className="group">
          <label htmlFor="deliverable-title" className="flex items-center gap-2 text-sm font-bold mb-2.5 transition-colors group-focus-within:text-[var(--color-primary)]" style={{ color: 'var(--color-text)' }}>
            <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-primary)]"></div>
            {t('deliverables.modal.titleLabel') || 'عنوان التسليم'} <span style={{ color: 'var(--color-danger)' }}>*</span>
          </label>
          <div className="relative">
            <input
              id="deliverable-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value)
                if (errors.title) setErrors(prev => ({ ...prev, title: '' }))
              }}
              placeholder={t('deliverables.modal.titlePlaceholder') || 'مثال: التقرير الأولي للمشروع'}
              className="input-field py-4 px-5 text-lg font-medium shadow-sm"
              style={{
                borderColor: errors.title ? 'var(--color-danger)' : 'var(--color-border)',
                '--tw-ring-color': errors.title ? 'var(--color-danger)' : 'var(--color-primary)',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
              } as React.CSSProperties}
              aria-invalid={!!errors.title}
            />
          </div>
          {errors.title && (
            <p className="mt-2 text-sm font-semibold flex items-center gap-2 animate-in fade-in slide-in-from-top-1" style={{ color: 'var(--color-danger)' }} role="alert">
              <AlertCircle className="w-4 h-4" />
              {errors.title}
            </p>
          )}
        </div>

        {/* Description */}
        <div className="group">
          <label htmlFor="deliverable-description" className="flex items-center gap-2 text-sm font-bold mb-2.5 transition-colors group-focus-within:text-[var(--color-primary)]" style={{ color: 'var(--color-text)' }}>
            <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-primary)]"></div>
            {t('deliverables.modal.descriptionLabel') || 'وصف التسليم'} <span style={{ color: 'var(--color-danger)' }}>*</span>
          </label>
          <textarea
            id="deliverable-description"
            value={description}
            onChange={(e) => {
              setDescription(e.target.value)
              if (errors.description) setErrors(prev => ({ ...prev, description: '' }))
            }}
            placeholder={t('deliverables.modal.descriptionPlaceholder') || 'وصف مفصل للتسليم ومحتوياته...'}
            rows={4}
            className="input-field py-4 px-5 text-base font-medium shadow-sm resize-none"
            style={{
              borderColor: errors.description ? 'var(--color-danger)' : 'var(--color-border)',
              '--tw-ring-color': errors.description ? 'var(--color-danger)' : 'var(--color-primary)',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
            } as React.CSSProperties}
            aria-invalid={!!errors.description}
          />
          {errors.description && (
            <p className="mt-2 text-sm font-semibold flex items-center gap-2 animate-in fade-in slide-in-from-top-1" style={{ color: 'var(--color-danger)' }} role="alert">
              <AlertCircle className="w-4 h-4" />
              {errors.description}
            </p>
          )}
        </div>

        {/* Type Selection */}
        <div>
          <label className="flex items-center gap-2 text-sm font-bold mb-4" style={{ color: 'var(--color-text)' }}>
            <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-primary)]"></div>
            {t('deliverables.modal.typeLabel') || 'نوع التسليم'} <span style={{ color: 'var(--color-danger)' }}>*</span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" role="radiogroup">
            {DELIVERABLE_TYPES.map((deliverableType) => {
              const IconComponent = getTypeIcon(deliverableType.value)
              const isSelected = type === deliverableType.value
              return (
                <button
                  key={deliverableType.value}
                  type="button"
                  onClick={() => setType(deliverableType.value)}
                  role="radio"
                  aria-checked={isSelected}
                  className={`relative p-5 rounded-2xl border-2 transition-all duration-300 text-right group/type ${isSelected ? 'ring-2 ring-offset-2 ring-[var(--color-primary)] shadow-xl scale-[1.02]' : 'hover:border-[var(--color-muted)] hover:bg-[var(--color-surface-2)] shadow-sm'
                    }`}
                  style={{
                    borderColor: isSelected ? 'var(--color-primary)' : 'var(--color-border)',
                    backgroundColor: isSelected ? 'var(--color-surface)' : 'var(--color-surface)',
                  }}
                >
                  {isSelected && (
                    <div className="absolute top-3 left-3 w-6 h-6 rounded-full bg-[var(--color-primary)] flex items-center justify-center animate-in zoom-in">
                      <Check className="w-4 h-4 text-white font-bold" />
                    </div>
                  )}
                  <div className="flex items-start gap-4">
                    <div
                      className={`p-3 rounded-xl transition-all duration-500 ${isSelected ? 'scale-110' : 'group-hover/type:scale-110 group-hover/type:rotate-3'}`}
                      style={{
                        backgroundColor: isSelected ? 'var(--color-primary-soft)' : 'var(--color-surface-2)',
                        color: isSelected ? 'var(--color-primary)' : 'var(--color-muted)'
                      }}
                    >
                      <IconComponent className="w-7 h-7" />
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <div className="font-bold text-lg mb-0.5 truncate" style={{ color: 'var(--color-text)' }}>
                        {t('deliverables.modal.types.' + deliverableType.value + '.label')}
                      </div>
                      <div className="text-xs font-medium leading-relaxed line-clamp-2" style={{ color: 'var(--color-muted)' }}>
                        {t('deliverables.modal.types.' + deliverableType.value + '.description')}
                      </div>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )

  // Step 2: إضافة الملف
  const renderStep2 = () => (
    <div className="space-y-8 py-4 px-2 overflow-x-hidden">
      <div className="text-center mb-6">
        <h3 className="text-xl font-black mb-1" style={{ color: 'var(--color-text)', letterSpacing: '-0.025em' }}>
          {t('deliverables.wizard.step2.title') || 'إرفاق ملفات المشروع'}
        </h3>
        <p className="text-sm font-medium max-w-sm mx-auto" style={{ color: 'var(--color-muted)' }}>
          {t('deliverables.wizard.step2.description') || 'اختر الوسيلة الأنسب لمشاركة ملفات التسليم معنا'}
        </p>
      </div>

      {/* File Method Selection */}
      <div className="bg-[var(--color-surface-2)] p-2 rounded-2xl flex gap-2 mb-8 border border-[var(--color-border)]">
        <button
          type="button"
          onClick={() => {
            setFileMethod('upload')
            setFileLink('')
            setErrors(prev => ({ ...prev, fileLink: '' }))
          }}
          className={`flex-1 py-4 px-6 rounded-xl font-bold flex items-center justify-center gap-3 transition-all duration-300 ${fileMethod === 'upload'
            ? 'bg-white text-[var(--color-primary)] shadow-md translate-y-0 opacity-100'
            : 'text-[var(--color-muted)] hover:bg-white/50 opacity-70'
            }`}
        >
          <Upload className={`w-5 h-5`} />
          <span>{t('deliverables.modal.uploadMethod') || 'رفع ملف مباشر'}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setFileMethod('link')
            setSelectedFile(null)
            setErrors(prev => ({ ...prev, file: '' }))
          }}
          className={`flex-1 py-4 px-6 rounded-xl font-bold flex items-center justify-center gap-3 transition-all duration-300 ${fileMethod === 'link'
            ? 'bg-white text-[var(--color-primary)] shadow-md translate-y-0 opacity-100'
            : 'text-[var(--color-muted)] hover:bg-white/50 opacity-70'
            }`}
        >
          <LinkIcon className={`w-5 h-5`} />
          <span>{t('deliverables.modal.linkMethod') || 'رابط خارجي'}</span>
        </button>
      </div>

      <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
        {fileMethod === 'upload' && (
          <div className="group">
            <label htmlFor="file-upload" className="flex items-center gap-2 text-sm font-bold mb-4" style={{ color: 'var(--color-text)' }}>
              <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-primary)]"></div>
              {t('deliverables.modal.fileLabel') || 'اختيار الملف'} <span style={{ color: 'var(--color-danger)' }}>*</span>
            </label>
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`relative border-3 border-dashed rounded-3xl p-12 text-center transition-all duration-500 overflow-hidden ${isDragging ? 'scale-[1.02] shadow-2xl' : ''
                }`}
              style={{
                borderColor: isDragging
                  ? 'var(--color-primary)'
                  : errors.file
                    ? 'var(--color-danger)'
                    : 'var(--color-border)',
                backgroundColor: isDragging
                  ? 'var(--color-primary-soft)'
                  : errors.file
                    ? 'rgba(244, 63, 94, 0.05)'
                    : 'var(--color-surface-2)'
              }}
            >
              <input
                type="file"
                id="file-upload"
                onChange={handleFileSelect}
                className="hidden"
              />
              <label htmlFor="file-upload" className="cursor-pointer block relative z-10">
                {selectedFile ? (
                  <div className="space-y-6 animate-in zoom-in-95 duration-300">
                    <div className="w-24 h-24 mx-auto relative group-hover:scale-110 transition-transform duration-500">
                      <div className="relative z-10 w-full h-full rounded-3xl flex items-center justify-center shadow-lg" style={{ backgroundColor: 'var(--color-success)' }}>
                        <Check className="w-12 h-12 text-white stroke-[3px]" />
                      </div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl shadow-xl border border-[var(--color-border)] max-w-sm mx-auto group/file">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-[var(--color-surface-2)] flex items-center justify-center text-[var(--color-muted)] transition-colors group-hover/file:bg-[var(--color-primary-soft)] group-hover/file:text-[var(--color-primary)]">
                          <File className="w-6 h-6" />
                        </div>
                        <div className="flex-1 text-right overflow-hidden">
                          <p className="font-bold text-base truncate" style={{ color: 'var(--color-text)' }}>{selectedFile.name}</p>
                          <p className="text-sm font-medium" style={{ color: 'var(--color-muted)' }}>{formatFileSize(selectedFile.size)}</p>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setSelectedFile(null)
                            setErrors(prev => ({ ...prev, file: '' }))
                          }}
                          className="w-10 h-10 rounded-full flex items-center justify-center bg-red-50 text-red-500 hover:bg-red-500 hover:text-white transition-all shadow-sm"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-5 py-4">
                    <div className="w-20 h-20 mx-auto rounded-3xl bg-white shadow-xl flex items-center justify-center mb-6 transition-all duration-500">
                      <Upload className="w-10 h-10 text-[var(--color-primary)]" />
                    </div>
                    <div>
                      <h4 className="text-xl font-black mb-2" style={{ color: 'var(--color-text)' }}>
                        {t('deliverables.modal.dragDropText') || 'اسحب الملف هنا أو تصفح جهازك'}
                      </h4>
                      <p className="text-base font-medium max-w-xs mx-auto mb-4" style={{ color: 'var(--color-muted)' }}>
                        ندعم كافة أنواع الملفات • الحد الأقصى 500 MB
                      </p>
                      <span className="inline-flex py-2 px-6 rounded-full bg-[var(--color-primary)] text-white text-sm font-bold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all">
                        تصفح الملفات
                      </span>
                    </div>
                  </div>
                )}
              </label>
            </div>
            {errors.file && (
              <p className="mt-4 text-sm font-bold flex items-center gap-2 animate-bounce" style={{ color: 'var(--color-danger)' }} role="alert">
                <AlertCircle className="w-4 h-4" />
                {errors.file}
              </p>
            )}
            {isUploading && (
              <div className="mt-8 bg-white p-6 rounded-2xl shadow-xl border border-[var(--color-border)] animate-in slide-in-from-bottom-2">
                <div className="flex justify-between items-center mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-[var(--color-primary)] animate-pulse"></div>
                    <span className="text-sm font-bold" style={{ color: 'var(--color-text)' }}>جاري رفع الملف...</span>
                  </div>
                  <span className="text-lg font-black text-[var(--color-primary)]">{uploadProgress}%</span>
                </div>
                <div className="w-full h-3 bg-[var(--color-surface-2)] rounded-full overflow-hidden shadow-inner p-0.5">
                  <div
                    className="h-full rounded-full transition-all duration-500 ease-out"
                    style={{
                      width: `${uploadProgress}%`,
                      backgroundColor: 'var(--color-primary)'
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {fileMethod === 'link' && (
          <div className="space-y-6">
            <div className="group">
              <label htmlFor="file-link" className="flex items-center gap-2 text-sm font-bold mb-4" style={{ color: 'var(--color-text)' }}>
                <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-primary)]"></div>
                {t('deliverables.modal.fileLinkLabel') || 'رابط المجلد أو الملف'} <span style={{ color: 'var(--color-danger)' }}>*</span>
              </label>
              <div className={`relative flex items-center transition-all ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                <div className={`absolute ${dir === 'rtl' ? 'right-5' : 'left-5'} z-10`}>
                  <LinkIcon className="w-6 h-6 text-[var(--color-muted)] group-focus-within:text-[var(--color-primary)]" />
                </div>
                <input
                  id="file-link"
                  type="url"
                  value={fileLink}
                  onChange={(e) => {
                    setFileLink(e.target.value)
                    if (errors.fileLink) setErrors(prev => ({ ...prev, fileLink: '' }))
                  }}
                  placeholder={t('deliverables.modal.fileLinkPlaceholder') || 'https://google.drive/folder/...'}
                  className={`flex-1 input-field py-5 ${dir === 'rtl' ? 'pr-14' : 'pl-14'} text-lg font-medium shadow-sm transition-all duration-300`}
                  style={{
                    borderColor: errors.fileLink ? 'var(--color-danger)' : 'var(--color-border)',
                    '--tw-ring-color': errors.fileLink ? 'var(--color-danger)' : 'var(--color-primary)'
                  } as React.CSSProperties}
                  aria-invalid={!!errors.fileLink}
                />
              </div>
              {errors.fileLink ? (
                <p className="mt-4 text-sm font-bold flex items-center gap-2 animate-shake" style={{ color: 'var(--color-danger)' }} role="alert">
                  <AlertCircle className="w-4 h-4" />
                  {errors.fileLink}
                </p>
              ) : (
                <div className="mt-5 p-5 bg-[var(--color-primary-soft)] rounded-2xl flex items-start gap-4 border border-[var(--color-primary)]/20 animate-in fade-in zoom-in-95">
                  <div className="p-2 bg-white rounded-xl shadow-sm">
                    <AlertCircle className="w-5 h-5 text-[var(--color-primary)]" />
                  </div>
                  <p className="text-sm font-bold leading-relaxed" style={{ color: 'var(--color-primary-dark)' }}>
                    {t('deliverables.modal.fileLinkHelp') || 'تأكد من أن الرابط متاح للوصول (عن طريق الإيميل أو متاح للجميع) ليتمكن المشرف من مراجعته.'}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )

  const renderStep3 = () => (
    <div className="space-y-8 py-4 px-2">
      <div className="text-center mb-6">
        <h3 className="text-xl font-black mb-1" style={{ color: 'var(--color-text)', letterSpacing: '-0.025em' }}>
          {t('deliverables.wizard.step3.title') || 'مراجعة بيانات التسليم النهائية'}
        </h3>
        <p className="text-sm font-medium max-w-sm mx-auto" style={{ color: 'var(--color-muted)' }}>
          {t('deliverables.wizard.step3.description') || 'يرجى مراجعة كافة المعلومات قبل التقديم النهائي'}
        </p>
      </div>

      {/* Review Summary Card */}
      <div className="rounded-3xl p-8 space-y-6 shadow-2xl border relative overflow-hidden group/review" style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }}>
        <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--color-accent)] opacity-[0.03] rounded-full -mr-16 -mt-16 blur-xl"></div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="transition-all duration-300 hover:translate-x-1">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-4 h-4 text-[var(--color-muted)]" />
                <span className="text-sm font-bold uppercase tracking-wider text-[var(--color-muted)]">عنوان التسليم</span>
              </div>
              <div className="text-xl font-black" style={{ color: 'var(--color-text)' }}>{title || '-'}</div>
            </div>

            <div className="transition-all duration-300 hover:translate-x-1">
              <div className="flex items-center gap-2 mb-2">
                <Check className="w-4 h-4 text-[var(--color-muted)]" />
                <span className="text-sm font-bold uppercase tracking-wider text-[var(--color-muted)]">نوع العمل</span>
              </div>
              <div className="inline-flex items-center gap-2 py-1.5 px-4 rounded-full bg-[var(--color-primary-soft)] text-[var(--color-primary-dark)] font-bold text-sm">
                {(() => {
                  const Icon = getTypeIcon(type)
                  return <Icon className="w-4 h-4" />
                })()}
                {getTypeLabel(type)}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="transition-all duration-300 hover:translate-x-1">
              <div className="flex items-center gap-2 mb-2">
                <Upload className="w-4 h-4 text-[var(--color-muted)]" />
                <span className="text-sm font-bold uppercase tracking-wider text-[var(--color-muted)]">الملفات المرفقة</span>
              </div>
              {fileMethod === 'upload' ? (
                <div className="bg-[var(--color-surface-2)] p-4 rounded-2xl border border-[var(--color-border)] flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-[var(--color-primary)]">
                    <File className="w-5 h-5" />
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <div className="font-bold text-sm truncate" style={{ color: 'var(--color-text)' }}>{selectedFile?.name || '-'}</div>
                    <div className="text-xs font-medium text-[var(--color-muted)]">{selectedFile ? formatFileSize(selectedFile.size) : 'غير متوفر'}</div>
                  </div>
                </div>
              ) : (
                <div className="bg-[var(--color-surface-2)] p-4 rounded-2xl border border-[var(--color-border)] flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-[var(--color-primary)]">
                    <LinkIcon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <div className="font-bold text-xs truncate" style={{ color: 'var(--color-text)' }}>{fileLink || '-'}</div>
                    <div className="text-[10px] font-bold text-[var(--color-primary)] uppercase">رابط خارجي نشط</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-[var(--color-border)]">
          <div className="flex items-center gap-2 mb-3">
            <AlertCircle className="w-4 h-4 text-[var(--color-muted)]" />
            <span className="text-sm font-bold uppercase tracking-wider text-[var(--color-muted)]">الوصف والتفاصيل</span>
          </div>
          <div className="bg-[var(--color-surface-2)] p-5 rounded-2xl text-base font-medium leading-relaxed" style={{ color: 'var(--color-text)' }}>
            {description || '-'}
          </div>
        </div>
      </div>

      <div className="p-6 rounded-3xl border-2 border-dashed border-[var(--color-primary)]/30 bg-[var(--color-primary-soft)]/30 group/note transition-all duration-300 hover:bg-[var(--color-primary-soft)]/50">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-white shadow-lg flex items-center justify-center flex-shrink-0 group-hover:rotate-12 transition-transform">
            <Check className="w-6 h-6 text-[var(--color-primary)]" />
          </div>
          <div className="space-y-1">
            <h4 className="text-lg font-black" style={{ color: 'var(--color-primary-dark)' }}>{t('deliverables.modal.note') || 'تنويه التقديم'}</h4>
            <p className="text-sm font-bold leading-relaxed opacity-80" style={{ color: 'var(--color-primary-dark)' }}>
              {t('deliverables.modal.noteText') || 'عند الضغط على "تقديم التسليم"، سيتم تثبيت البيانات وإخطار المشرف فوراً للبدء بعملية التقييم والتعليق.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <div
      className="fixed inset-0 bg-slate-900/10 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      aria-describedby="modal-description"
      style={{ borderColor:'var(--color-border)'}}
    >
      <div
        ref={modalRef}
        className="rounded-2xl shadow-2xl w-full max-w-3xl transform transition-all border max-h-[85vh] flex flex-col"
        style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)',borderRadius:'30px' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-8 py-5 relative z-20" style={{ 
          backgroundColor: 'var(--color-surface)',
           borderColor: 'var(--color-border)',
           borderRadius:'10px 10px 0px 0px'  }}>
          <div className={`flex justify-between items-center `}>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm">
                <FileText className="w-6 h-6" style={{ color: 'var(--color-primary-dark)' }} aria-hidden="true" />
              </div>
              <div>
                <h3 id="modal-title" className="text-xl tracking-tight" style={{ color: 'var(--color-text)' }}>
                  {isResubmission
                    ? (t('deliverables.modal.resubmitTitle') || 'إعادة تقديم التسليم')
                    : (t('deliverables.modal.title') || 'تقديم تسليم جديد للمشروع')}
                </h3>
                <p className="text-xs font-bold uppercase tracking-widest mt-0.5" style={{ color: 'var(--color-primary)' }}>
                  {dir === 'rtl' ? 'نظام صلة لإدارة المشاريع' : 'Sila Project Management'}
                </p>
              </div>
            </div>
            <button
              ref={firstFocusableRef}
              onClick={onClose}
              className="p-2.5 rounded-xl transition-all duration-200 hover:bg-[var(--color-danger)] group"
              style={{ backgroundColor: 'var(--color-warning)' }}
              aria-label={t('common.close') || 'إغلاق'}
            >
              <X className="w-6 h-6" style={{ color: 'white', backgroundColor: 'var(--color-warning)' }} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Improved Stepper Sub-header */}
        <div className="px-8 pt-6 m-2 pb-12 border-b flex justify-center" style={{ 
          backgroundColor: 'var(--color-surface)',
           borderColor: 'var(--color-border)',
           borderRadius: '30px'
           }}>
          <nav className="flex items-center w-full max-w-2xl" aria-label="Progress">
            <ol className="flex items-center w-full list-none p-0 m-0">
              {[1, 2, 3].map((step, idx) => (
                <li key={step} className={`relative flex items-center ${step < 3 ? 'flex-1' : ''}`}>
                  <div className="flex flex-col items-center relative z-10">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-500 font-bold text-sm ${currentStep === step ? 'ring-4 ring-[var(--color-primary-soft)]' : ''
                        }`}
                      style={{
                        backgroundColor: currentStep >= step ? 'var(--color-primary-dark)' : 'var(--color-surface)',
                        color: currentStep >= step ? 'white' : 'var(--color-muted)',
                        border: currentStep >= step ? 'none' : '2px solid var(--color-border)',
                        transform: currentStep === step ? 'scale(1.1)' : 'scale(1)'
                      }}
                    >
                      {currentStep > step ? (
                        <Check className="w-4 h-4 stroke-[3px]" />
                      ) : (
                        <span className="text-sm">{step}</span>
                      )}
                    </div>
                    <span
                      className="absolute -bottom-8 text-[11px] font-black uppercase whitespace-nowrap tracking-wider"
                      style={{ color: currentStep >= step ? 'var(--color-text)' : 'var(--color-muted)' }}
                    >
                      {step === 1 && (t('deliverables.wizard.step1.label') || 'المعلومات')}
                      {step === 2 && (t('deliverables.wizard.step2.label') || 'الملفات')}
                      {step === 3 && (t('deliverables.wizard.step3.label') || 'المراجعة')}
                    </span>
                  </div>
                  {step < 3 && (
                    <div className="flex-1 h-1 mx-4 rounded-full overflow-hidden bg-[var(--color-border)]">
                      <div
                        className="h-full transition-all duration-700 bg-[var(--color-primary)] shadow-[0_0_10px_rgba(59,130,246,0.5)]"
                        style={{ width: currentStep > step ? '100%' : '0%' }}
                      />
                    </div>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <p id="modal-description" className="sr-only">
            {t('deliverables.modal.description') || 'نموذج لتقديم تسليم جديد للمشروع'}
          </p>

          {currentStep === 1 && renderStep1()}
          {currentStep === 2 && renderStep2()}
          {currentStep === 3 && renderStep3()}
        </div>

        {/* Footer */}
        <div className={`border-t px-8 py-6 rounded-b-2xl ${dir === 'rtl' ? 'flex-row-reverse' : ''}`} style={{ borderTopColor: 'var(--color-border)', backgroundColor: 'var(--color-surface-2)' }}>
          <div className="flex justify-between items-center w-full">
            <div className="flex gap-3">
              {currentStep > 1 ? (
                <button
                  type="button"
                  onClick={handlePrevious}
                  className="btn-secondary flex items-center gap-2 group px-6"
                >
                  <ChevronRight className={`w-4 h-4 transition-transform ${dir === 'rtl' ? 'group-hover:translate-x-1' : 'rotate-180 group-hover:-translate-x-1'}`} />
                  {t('common.previous') || 'السابق'}
                </button>
              ) : ( 
              <button
                type="button"
                onClick={onClose}
                className="btn-secondary px-6 opacity-100 hover:opacity-100"
                style={{ backgroundColor: 'var(--color-warning)',color:'white',borderColor:'var(--color-border)' }}
              >
                {t('common.cancel') || 'إلغاء'}
              </button>
              )}
              
            </div>

            <div className="flex gap-3">
              {currentStep < 3 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={!isStep1Valid || (currentStep === 2 && !isStep2Valid)}
                  className="btn-primary flex items-center gap-2 group px-8"
                  style={{backgroundColor: 'var(--color-primary-dark)'}}
                >
                  {t('common.next') || 'التالي'}
                  <ChevronLeft className={`w-4 h-4 transition-transform ${dir === 'rtl' ? 'group-hover:-translate-x-1' : 'rotate-180 group-hover:translate-x-1'}`} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleFinalSubmit}
                  disabled={submitMutation.isLoading || isUploading}
                  className="btn-primary flex items-center gap-6 group px-8"
                >
                  <div className="flex items-center gap-2 relative z-10">
                    {isUploading || submitMutation.isLoading ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <FileCheck className="w-5 h-5" />
                    )}
                    <span>
                      {isUploading
                        ? (t('deliverables.modal.uploading') || 'جاري الرفع...')
                        : submitMutation.isLoading
                          ? (t('deliverables.modal.submitting') || 'جاري التقديم...')
                          : (t('deliverables.modal.submit') || 'تقديم التسليم')}
                    </span>
                  </div>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
