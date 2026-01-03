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
    <div className="space-y-6">
      <div className="text-center mb-6">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4" style={{ backgroundColor: 'var(--color-primary-soft)' }}>
          <FileText className="w-8 h-8" style={{ color: 'var(--color-primary)' }} />
        </div>
        <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>
          {t('deliverables.wizard.step1.title') || 'معلومات التسليم'}
        </h3>
        <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
          {t('deliverables.wizard.step1.description') || 'أدخل المعلومات الأساسية للتسليم'}
        </p>
      </div>

      {/* Title */}
      <div>
        <label htmlFor="deliverable-title" className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
          {t('deliverables.modal.titleLabel') || 'عنوان التسليم'} <span style={{ color: 'var(--color-danger)' }}>*</span>
        </label>
        <input
          id="deliverable-title"
          type="text"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value)
            if (errors.title) setErrors(prev => ({ ...prev, title: '' }))
          }}
          placeholder={t('deliverables.modal.titlePlaceholder') || 'مثال: التقرير الأولي للمشروع'}
          className="input-field"
          style={{
            borderColor: errors.title ? 'var(--color-danger)' : 'var(--color-border)',
            '--tw-ring-color': errors.title ? 'var(--color-danger)' : 'var(--color-primary)'
          } as React.CSSProperties}
          aria-invalid={!!errors.title}
          aria-describedby={errors.title ? 'title-error' : undefined}
        />
        {errors.title && (
          <p id="title-error" className="mt-1 text-xs text-red-600 flex items-center gap-1" role="alert">
            <AlertCircle className="w-3 h-3" aria-hidden="true" />
            {errors.title}
          </p>
        )}
      </div>

      {/* Description */}
      <div>
        <label htmlFor="deliverable-description" className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
          {t('deliverables.modal.descriptionLabel') || 'وصف التسليم'} <span style={{ color: 'var(--color-danger)' }}>*</span>
        </label>
        <textarea
          id="deliverable-description"
          value={description}
          onChange={(e) => {
            setDescription(e.target.value)
            if (errors.description) setErrors(prev => ({ ...prev, description: '' }))
          }}
          placeholder={t('deliverables.modal.descriptionPlaceholder') || 'وصف مفصل للتسليم...'}
          rows={5}
          className="input-field resize-none"
          style={{
            borderColor: errors.description ? 'var(--color-danger)' : 'var(--color-border)',
            '--tw-ring-color': errors.description ? 'var(--color-danger)' : 'var(--color-primary)'
          } as React.CSSProperties}
          aria-invalid={!!errors.description}
          aria-describedby={errors.description ? 'description-error' : undefined}
        />
        {errors.description && (
          <p id="description-error" className="mt-1 text-xs text-red-600 flex items-center gap-1" role="alert">
            <AlertCircle className="w-3 h-3" aria-hidden="true" />
            {errors.description}
          </p>
        )}
      </div>

      {/* Type Selection */}
      <div>
        <label className="block text-sm font-semibold mb-3" style={{ color: 'var(--color-text)' }}>
          {t('deliverables.modal.typeLabel') || 'نوع التسليم'} <span style={{ color: 'var(--color-danger)' }}>*</span>
        </label>
        <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label={t('deliverables.modal.typeLabel') || 'نوع التسليم'}>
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
                className={`p-4 rounded-xl border-2 transition-all text-right ${dir === 'rtl' ? 'text-right' : 'text-left'} focus:outline-none focus:ring-2 shadow-sm ${
                  isSelected ? 'shadow-md' : ''
                }`}
                style={{
                  borderColor: isSelected ? 'var(--color-primary)' : 'var(--color-border)',
                  backgroundColor: isSelected ? 'var(--color-primary-soft)' : 'var(--color-surface)',
                  '--tw-ring-color': 'var(--color-primary)'
                } as React.CSSProperties}
                onMouseEnter={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.borderColor = 'var(--color-muted)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.borderColor = 'var(--color-border)'
                  }
                }}
              >
                <div className="flex items-start gap-3">
                  <div 
                    className="p-2 rounded-lg"
                    style={{
                      backgroundColor: isSelected ? 'var(--color-primary-soft)' : 'var(--color-surface-2)',
                      color: isSelected ? 'var(--color-primary)' : 'var(--color-muted)'
                    }}
                  >
                    <IconComponent className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold mb-1" style={{ color: 'var(--color-text)' }}>{t('deliverables.modal.types.' + deliverableType.value + '.label')}</div>
                    <div className="text-xs" style={{ color: 'var(--color-muted)' }}>
                      {/* {DELIVERABLE_TYPE_DESCRIPTIONS[deliverableType.value] || 'نوع تسليم'} */}
                      {t('deliverables.modal.types.' + deliverableType.value + '.description')}
                    </div>
                  </div>
                  {isSelected && (
                    <Check className="w-5 h-5 flex-shrink-0" style={{ color: 'var(--color-primary)' }} />
                  )}
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )

  // Step 2: إضافة الملف
  const renderStep2 = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4" style={{ backgroundColor: 'rgba(59, 130, 246, 0.15)' }}>
          <Upload className="w-8 h-8" style={{ color: 'var(--color-primary)' }} />
        </div>
        <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>
          {t('deliverables.wizard.step2.title') || 'إضافة الملف'}
        </h3>
        <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
          {t('deliverables.wizard.step2.description') || 'اختر طريقة إضافة الملف'}
        </p>
      </div>

      {/* File Method Selection */}
      <div>
        <label className="block text-sm font-semibold mb-3" style={{ color: 'var(--color-text)' }}>
          {t('deliverables.modal.fileMethodLabel') || 'طريقة إضافة الملف'} <span style={{ color: 'var(--color-danger)' }}>*</span>
        </label>
        <div className="grid grid-cols-2 gap-4 mb-6" role="radiogroup">
          <button
            type="button"
            onClick={() => {
              setFileMethod('upload')
              setFileLink('')
              setErrors(prev => ({ ...prev, fileLink: '' }))
            }}
            role="radio"
            aria-checked={fileMethod === 'upload'}
            className={`p-4 rounded-xl border-2 transition-all text-center focus:outline-none focus:ring-2 shadow-sm ${
              fileMethod === 'upload' ? 'shadow-md' : ''
            }`}
            style={{
              borderColor: fileMethod === 'upload' ? 'var(--color-primary)' : 'var(--color-border)',
              backgroundColor: fileMethod === 'upload' ? 'var(--color-primary-soft)' : 'var(--color-surface)',
              '--tw-ring-color': 'var(--color-primary)'
            } as React.CSSProperties}
            onMouseEnter={(e) => {
              if (fileMethod !== 'upload') {
                e.currentTarget.style.borderColor = 'var(--color-muted)'
              }
            }}
            onMouseLeave={(e) => {
              if (fileMethod !== 'upload') {
                e.currentTarget.style.borderColor = 'var(--color-border)'
              }
            }}
          >
            <Upload className="w-8 h-8 mx-auto mb-2" style={{ color: fileMethod === 'upload' ? 'var(--color-primary)' : 'var(--color-muted)' }} />
            <div className="font-semibold mb-1" style={{ color: 'var(--color-text)' }}>{t('deliverables.modal.uploadMethod') || 'رفع ملف'}</div>
            <div className="text-xs" style={{ color: 'var(--color-muted)' }}>حتى 500 MB</div>
          </button>
          <button
            type="button"
            onClick={() => {
              setFileMethod('link')
              setSelectedFile(null)
              setErrors(prev => ({ ...prev, file: '' }))
            }}
            role="radio"
            aria-checked={fileMethod === 'link'}
            className={`p-4 rounded-xl border-2 transition-all text-center focus:outline-none focus:ring-2 shadow-sm ${
              fileMethod === 'link' ? 'shadow-md' : ''
            }`}
            style={{
              borderColor: fileMethod === 'link' ? 'var(--color-primary)' : 'var(--color-border)',
              backgroundColor: fileMethod === 'link' ? 'var(--color-primary-soft)' : 'var(--color-surface)',
              '--tw-ring-color': 'var(--color-primary)'
            } as React.CSSProperties}
            onMouseEnter={(e) => {
              if (fileMethod !== 'link') {
                e.currentTarget.style.borderColor = 'var(--color-muted)'
              }
            }}
            onMouseLeave={(e) => {
              if (fileMethod !== 'link') {
                e.currentTarget.style.borderColor = 'var(--color-border)'
              }
            }}
          >
            <LinkIcon className="w-8 h-8 mx-auto mb-2" style={{ color: fileMethod === 'link' ? 'var(--color-primary)' : 'var(--color-muted)' }} />
            <div className="font-semibold mb-1" style={{ color: 'var(--color-text)' }}>{t('deliverables.modal.linkMethod') || 'رابط'}</div>
            <div className="text-xs" style={{ color: 'var(--color-muted)' }}>رابط خارجي</div>
          </button>
        </div>

        {/* Upload File Section */}
        {fileMethod === 'upload' && (
          <div>
            <label htmlFor="file-upload" className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              {t('deliverables.modal.fileLabel') || 'اختيار ملف'} <span style={{ color: 'var(--color-danger)' }}>*</span>
            </label>
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className="border-2 border-dashed rounded-xl p-8 text-center transition-all"
              style={{
                borderColor: isDragging 
                  ? 'var(--color-primary)' 
                  : errors.file 
                    ? 'var(--color-danger)' 
                    : 'var(--color-border)',
                backgroundColor: isDragging 
                  ? 'var(--color-primary-soft)' 
                  : errors.file 
                    ? 'rgba(244, 63, 94, 0.1)' 
                    : 'var(--color-surface-2)'
              }}
              onMouseEnter={(e) => {
                if (!isDragging && !errors.file) {
                  e.currentTarget.style.borderColor = 'var(--color-primary)'
                }
              }}
              onMouseLeave={(e) => {
                if (!isDragging && !errors.file) {
                  e.currentTarget.style.borderColor = 'var(--color-border)'
                }
              }}
            >
              <input
                type="file"
                id="file-upload"
                onChange={handleFileSelect}
                className="hidden"
                aria-invalid={!!errors.file}
                aria-describedby={errors.file ? 'file-error' : undefined}
              />
              <label htmlFor="file-upload" className="cursor-pointer block">
                {selectedFile ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-center w-16 h-16 mx-auto rounded-full" style={{ backgroundColor: 'rgba(16, 185, 129, 0.15)' }}>
                      <Check className="w-8 h-8" style={{ color: 'var(--color-success)' }} />
                    </div>
                    <div className="rounded-lg p-4 border" style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }}>
                      <div className="flex items-center gap-3 mb-2">
                        <File className="w-5 h-5" style={{ color: 'var(--color-muted)' }} />
                        <div className="flex-1 text-right">
                          <p className="font-medium text-sm" style={{ color: 'var(--color-text)' }}>{selectedFile.name}</p>
                          <p className="text-xs" style={{ color: 'var(--color-muted)' }}>{formatFileSize(selectedFile.size)}</p>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setSelectedFile(null)
                            setErrors(prev => ({ ...prev, file: '' }))
                          }}
                          className="p-1 rounded transition-colors"
                          style={{ color: 'var(--color-danger)' }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = 'rgba(244, 63, 94, 0.1)'
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'transparent'
                          }}
                          aria-label="إزالة الملف"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <Upload className="w-12 h-12 mx-auto" style={{ color: isDragging ? 'var(--color-primary)' : 'var(--color-muted)' }} />
                    <div>
                      <p className="text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>
                        {t('deliverables.modal.dragDropText') || 'اضغط لاختيار ملف أو اسحب الملف هنا'}
                      </p>
                      <p className="text-xs" style={{ color: 'var(--color-muted)' }}>
                        جميع أنواع الملفات • الحد الأقصى: 500 MB
                      </p>
                    </div>
                  </div>
                )}
              </label>
            </div>
            {errors.file && (
              <p id="file-error" className="mt-2 text-xs flex items-center gap-1" role="alert" style={{ color: 'var(--color-danger)' }}>
                <AlertCircle className="w-3 h-3" aria-hidden="true" />
                {errors.file}
              </p>
            )}
            {isUploading && (
              <div className="mt-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-medium" style={{ color: 'var(--color-text)' }}>جاري الرفع...</span>
                  <span className="text-xs font-medium" style={{ color: 'var(--color-text)' }}>{uploadProgress}%</span>
                </div>
                <div className="w-full rounded-full h-2 overflow-hidden" style={{ backgroundColor: 'var(--color-border)' }}>
                  <div
                    className="h-2 rounded-full transition-all duration-300 ease-out"
                    style={{ 
                      width: `${uploadProgress}%`,
                      backgroundColor: 'var(--color-primary)'
                    }}
                    role="progressbar"
                    aria-valuenow={uploadProgress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Link Section */}
        {fileMethod === 'link' && (
          <div>
            <label htmlFor="file-link" className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              {t('deliverables.modal.fileLinkLabel') || 'رابط الملف'} <span style={{ color: 'var(--color-danger)' }}>*</span>
            </label>
            <div className={`flex items-center gap-2 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
              <LinkIcon className="w-5 h-5 flex-shrink-0" style={{ color: 'var(--color-muted)' }} />
              <input
                id="file-link"
                type="url"
                value={fileLink}
                onChange={(e) => {
                  setFileLink(e.target.value)
                  if (errors.fileLink) setErrors(prev => ({ ...prev, fileLink: '' }))
                }}
                placeholder={t('deliverables.modal.fileLinkPlaceholder') || 'https://example.com/file.pdf'}
                className="flex-1 input-field"
                style={{
                  borderColor: errors.fileLink ? 'var(--color-danger)' : 'var(--color-border)',
                  '--tw-ring-color': errors.fileLink ? 'var(--color-danger)' : 'var(--color-primary)'
                } as React.CSSProperties}
                aria-invalid={!!errors.fileLink}
                aria-describedby={errors.fileLink ? 'file-link-error' : 'file-link-help'}
              />
            </div>
            {errors.fileLink ? (
              <p id="file-link-error" className="mt-1 text-xs flex items-center gap-1" role="alert" style={{ color: 'var(--color-danger)' }}>
                <AlertCircle className="w-3 h-3" aria-hidden="true" />
                {errors.fileLink}
              </p>
            ) : (
              <p id="file-link-help" className="text-xs mt-1" style={{ color: 'var(--color-muted)' }}>
                {t('deliverables.modal.fileLinkHelp') || 'يمكنك استخدام رابط Google Drive، Dropbox، أو أي خدمة تخزين سحابي أخرى'}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  )

  // Step 3: مراجعة وإرسال
  const renderStep3 = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4" style={{ backgroundColor: 'rgba(167, 139, 250, 0.15)' }}>
          <Eye className="w-8 h-8" style={{ color: 'var(--color-accent)' }} />
        </div>
        <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>
          {t('deliverables.wizard.step3.title') || 'مراجعة وإرسال'}
        </h3>
        <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
          {t('deliverables.wizard.step3.description') || 'راجع المعلومات قبل الإرسال'}
        </p>
      </div>

      {/* Review Summary */}
      <div className="rounded-xl p-6 space-y-4" style={{ backgroundColor: 'var(--color-surface-2)' }}>
        <div className="flex items-start gap-3 pb-4 border-b" style={{ borderBottomColor: 'var(--color-border)' }}>
          <FileText className="w-5 h-5 mt-0.5 flex-shrink-0" style={{ color: 'var(--color-muted)' }} />
          <div className="flex-1">
            <div className="text-xs mb-1" style={{ color: 'var(--color-muted)' }}>العنوان</div>
            <div className="font-semibold" style={{ color: 'var(--color-text)' }}>{title || '-'}</div>
          </div>
        </div>

        <div className="flex items-start gap-3 pb-4 border-b" style={{ borderBottomColor: 'var(--color-border)' }}>
          <FileCheck className="w-5 h-5 mt-0.5 flex-shrink-0" style={{ color: 'var(--color-muted)' }} />
          <div className="flex-1">
            <div className="text-xs mb-1" style={{ color: 'var(--color-muted)' }}>النوع</div>
            <div className="font-semibold" style={{ color: 'var(--color-text)' }}>{getTypeLabel(type)}</div>
          </div>
        </div>

        <div className="flex items-start gap-3 pb-4 border-b" style={{ borderBottomColor: 'var(--color-border)' }}>
          <FileText className="w-5 h-5 mt-0.5 flex-shrink-0" style={{ color: 'var(--color-muted)' }} />
          <div className="flex-1">
            <div className="text-xs mb-1" style={{ color: 'var(--color-muted)' }}>الوصف</div>
            <div className="text-sm line-clamp-3" style={{ color: 'var(--color-text)' }}>{description || '-'}</div>
          </div>
        </div>

        <div className="flex items-start gap-3">
          {fileMethod === 'upload' ? (
            <>
              <Upload className="w-5 h-5 mt-0.5 flex-shrink-0" style={{ color: 'var(--color-muted)' }} />
              <div className="flex-1">
                <div className="text-xs mb-1" style={{ color: 'var(--color-muted)' }}>الملف</div>
                {selectedFile ? (
                  <div className="flex items-center gap-2">
                    <File className="w-4 h-4" style={{ color: 'var(--color-muted)' }} />
                    <span className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>{selectedFile.name}</span>
                    <span className="text-xs" style={{ color: 'var(--color-muted)' }}>({formatFileSize(selectedFile.size)})</span>
                  </div>
                ) : (
                  <span className="text-sm" style={{ color: 'var(--color-muted)' }}>-</span>
                )}
              </div>
            </>
          ) : (
            <>
              <LinkIcon className="w-5 h-5 mt-0.5 flex-shrink-0" style={{ color: 'var(--color-muted)' }} />
              <div className="flex-1">
                <div className="text-xs mb-1" style={{ color: 'var(--color-muted)' }}>الرابط</div>
                <div className="text-sm font-medium break-all" style={{ color: 'var(--color-text)' }}>{fileLink || '-'}</div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Info Note */}
      <div className="rounded-lg p-4 border" style={{ 
        backgroundColor: 'var(--color-primary-soft)',
        borderColor: 'var(--color-primary)'
      }}>
        <p className="text-sm" style={{ color: 'var(--color-primary-dark)' }}>
          <strong>{t('deliverables.modal.note') || 'ملاحظة:'}</strong>{' '}
          {t('deliverables.modal.noteText') || 'بعد تقديم التسليم، سيتم إرسال إشعار للمشرف للمراجعة والتقييم.'}
        </p>
      </div>
    </div>
  )

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      aria-describedby="modal-description"
    >
      <div 
        ref={modalRef}
        className="rounded-2xl shadow-2xl w-full max-w-3xl transform transition-all border max-h-[85vh] flex flex-col"
        style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 rounded-t-2xl relative overflow-hidden" style={{ backgroundColor: 'var(--color-primary)' }}>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          <div className={`flex justify-between items-center relative z-10 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
            <div className="flex items-center gap-3">
              <FileText className="w-6 h-6 text-white" aria-hidden="true" />
              <div>
                <h3 id="modal-title" className="text-xl font-bold text-white drop-shadow-lg">
                  {isResubmission 
                    ? (t('deliverables.modal.resubmitTitle') || 'إعادة تسليم')
                    : (t('deliverables.modal.title') || 'تقديم تسليم جديد')}
                </h3>
                <p className="text-xs mt-0.5" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>
                  {dir === 'rtl' 
                    ? `الخطوة ${currentStep} من 3`
                    : `Step ${currentStep} of 3`}
                </p>
              </div>
            </div>
            <button 
              ref={firstFocusableRef}
              onClick={onClose}
              className="text-white rounded-xl p-2 transition-all duration-200 hover:scale-110 backdrop-blur-sm border"
              style={{ 
                borderColor: 'rgba(255, 255, 255, 0.3)',
                backgroundColor: 'rgba(255, 255, 255, 0.1)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.2)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
              }}
              aria-label={t('common.close') || 'إغلاق'}
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {/* Progress Steps Indicator */}
          <div className="mt-4 relative z-10">
            <div className="flex items-center justify-between">
              {[1, 2, 3].map((step) => (
                <div key={step} className="flex items-center flex-1">
                  <div className="flex flex-col items-center flex-1">
                    <div 
                      className="w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm transition-all"
                      style={{
                        backgroundColor: currentStep === step 
                          ? 'white' 
                          : currentStep > step 
                            ? 'rgba(255, 255, 255, 0.9)' 
                            : 'rgba(255, 255, 255, 0.5)',
                        color: currentStep === step 
                          ? 'var(--color-primary)' 
                          : currentStep > step 
                            ? 'var(--color-success)' 
                            : 'white',
                        transform: currentStep === step ? 'scale(1.1)' : 'scale(1)',
                        boxShadow: currentStep === step ? '0 10px 15px -3px rgba(0, 0, 0, 0.1)' : 'none'
                      }}
                    >
                      {currentStep > step ? <Check className="w-5 h-5" style={{ color: 'var(--color-success)' }} /> : step}
                    </div>
                    <div 
                      className="mt-2 text-xs font-medium"
                      style={{
                        color: currentStep >= step ? 'white' : 'rgba(255, 255, 255, 0.7)'
                      }}
                    >
                      {step === 1 && (t('deliverables.wizard.step1.label') || 'المعلومات')}
                      {step === 2 && (t('deliverables.wizard.step2.label') || 'الملف')}
                      {step === 3 && (t('deliverables.wizard.step3.label') || 'المراجعة')}
                    </div>
                  </div>
                  {step < 3 && (
                    <div 
                      className="flex-1 h-0.5 mx-2"
                      style={{
                        backgroundColor: currentStep > step ? 'white' : 'rgba(255, 255, 255, 0.3)'
                      }}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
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
        <div className={`border-t px-6 py-4 rounded-b-2xl ${dir === 'rtl' ? 'flex-row-reverse' : ''}`} style={{ borderTopColor: 'var(--color-border)', backgroundColor: 'var(--color-surface-2)' }}>
          <div className={`flex justify-between items-center gap-3 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
            <div className="flex gap-2">
              {currentStep > 1 && (
              <button
                type="button"
                onClick={handlePrevious}
                className="btn-secondary px-6 py-2.5 rounded-lg font-medium transition-colors flex items-center gap-2"
              >
                {dir === 'rtl' ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                {t('common.previous') || 'السابق'}
              </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="btn-secondary px-6 py-2.5 rounded-lg font-medium transition-colors"
                aria-label={t('common.cancel') || 'إلغاء'}
              >
                {t('common.cancel') || 'إلغاء'}
              </button>
            </div>

            {currentStep < 3 ? (
              <button
                type="button"
                onClick={handleNext}
                disabled={!isStep1Valid || (currentStep === 2 && !isStep2Valid)}
                className="btn-primary px-6 py-2.5 rounded-lg font-medium transition-all flex items-center gap-2"
                style={{
                  opacity: (currentStep === 1 && !isStep1Valid) || (currentStep === 2 && !isStep2Valid) ? 0.5 : 1,
                  cursor: (currentStep === 1 && !isStep1Valid) || (currentStep === 2 && !isStep2Valid) ? 'not-allowed' : 'pointer'
                }}
              >
                {t('common.next') || 'التالي'}
                {dir === 'rtl' ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinalSubmit}
                disabled={submitMutation.isLoading || isUploading}
                className="btn-primary px-6 py-2.5 rounded-lg font-medium transition-all flex items-center gap-2"
                style={{
                  opacity: submitMutation.isLoading || isUploading ? 0.5 : 1,
                  cursor: submitMutation.isLoading || isUploading ? 'not-allowed' : 'pointer'
                }}
              >
                <FileCheck className="w-4 h-4" />
                {isUploading
                  ? (t('deliverables.modal.uploading') || 'جاري الرفع...')
                  : submitMutation.isLoading
                  ? (t('deliverables.modal.submitting') || 'جاري التقديم...')
                  : (t('deliverables.modal.submit') || 'تقديم التسليم')}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
