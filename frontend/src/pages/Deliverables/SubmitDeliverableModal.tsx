import { useState } from 'react'
import { useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { deliverablesService } from '../../services/deliverablesService'
import { DELIVERABLE_TYPES, SubmitDeliverableRequest } from '../../types/deliverable'
import { X, Upload, FileText, Link as LinkIcon, Check } from 'lucide-react'

interface SubmitDeliverableModalProps {
  projectId: string
  onClose: () => void
  onSuccess?: () => void
}

export default function SubmitDeliverableModal({ projectId, onClose, onSuccess }: SubmitDeliverableModalProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [type, setType] = useState(DELIVERABLE_TYPES[0].value)
  const [fileLink, setFileLink] = useState('')
  const [fileMethod, setFileMethod] = useState<'link' | 'upload'>('link')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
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

  const handleFileUpload = async (file: File): Promise<string> => {
    // TODO: Implement actual file upload to storage (e.g., Azure Blob, AWS S3, etc.)
    // For now, we'll use a placeholder URL
    // In production, you should:
    // 1. Upload file to storage service
    // 2. Get the public URL
    // 3. Return the URL
    
    return new Promise((resolve) => {
      // Simulate file upload
      setTimeout(() => {
        const url = URL.createObjectURL(file)
        resolve(url)
      }, 1000)
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!title.trim()) {
      toast.error('يرجى إدخال عنوان التسليم')
      return
    }
    if (!description.trim()) {
      toast.error('يرجى إدخال وصف التسليم')
      return
    }
    if (fileMethod === 'link' && !fileLink.trim()) {
      toast.error('يرجى إدخال رابط الملف')
      return
    }
    if (fileMethod === 'upload' && !selectedFile) {
      toast.error('يرجى اختيار ملف للرفع')
      return
    }

    let finalFileLink = fileLink

    if (fileMethod === 'upload' && selectedFile) {
      try {
        toast.loading('جاري رفع الملف...')
        finalFileLink = await handleFileUpload(selectedFile)
        toast.dismiss()
      } catch (error) {
        toast.error('حدث خطأ أثناء رفع الملف')
        return
      }
    }

    await submitMutation.mutateAsync({
      projectId,
      title: title.trim(),
      description: description.trim(),
      type,
      fileLink: finalFileLink
    })
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl transform transition-all border border-gray-100 max-h-[90vh] overflow-y-auto">
        <div className="bg-gradient-to-r from-green-600 via-emerald-600 to-green-600 px-6 py-4 rounded-t-2xl relative overflow-hidden sticky top-0 z-10">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          <div className="flex justify-between items-center relative z-10">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-white" />
              <h3 className="text-xl font-bold text-white drop-shadow-lg">تقديم تسليم جديد</h3>
            </div>
            <button 
              onClick={onClose} 
              className="text-white hover:bg-white/20 rounded-xl p-2 transition-all duration-200 hover:scale-110 backdrop-blur-sm border border-white/30"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Title */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              عنوان التسليم <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثال: التقرير الأولي للمشروع"
              className="input-field"
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              وصف التسليم <span className="text-red-500">*</span>
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="وصف مفصل للتسليم..."
              rows={4}
              className="input-field resize-none"
              required
            />
          </div>

          {/* Type */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              نوع التسليم <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {DELIVERABLE_TYPES.map((deliverableType) => (
                <button
                  key={deliverableType.value}
                  type="button"
                  onClick={() => setType(deliverableType.value)}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    type === deliverableType.value
                      ? 'border-green-500 bg-green-50 text-green-700'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  <span className="text-sm font-medium">{deliverableType.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* File Method Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              طريقة إضافة الملف <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-2 mb-4">
              <button
                type="button"
                onClick={() => setFileMethod('link')}
                className={`p-3 rounded-lg border-2 transition-all ${
                  fileMethod === 'link'
                    ? 'border-green-500 bg-green-50 text-green-700'
                    : 'border-gray-200 text-gray-600 hover:border-gray-300'
                }`}
              >
                <LinkIcon className="w-5 h-5 mx-auto mb-1" />
                <span className="text-xs font-medium">رابط</span>
              </button>
              <button
                type="button"
                onClick={() => setFileMethod('upload')}
                className={`p-3 rounded-lg border-2 transition-all ${
                  fileMethod === 'upload'
                    ? 'border-green-500 bg-green-50 text-green-700'
                    : 'border-gray-200 text-gray-600 hover:border-gray-300'
                }`}
              >
                <Upload className="w-5 h-5 mx-auto mb-1" />
                <span className="text-xs font-medium">رفع ملف</span>
              </button>
            </div>

            {fileMethod === 'link' ? (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  رابط الملف <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-2">
                  <LinkIcon className="w-5 h-5 text-gray-400" />
                  <input
                    type="url"
                    value={fileLink}
                    onChange={(e) => setFileLink(e.target.value)}
                    placeholder="https://example.com/file.pdf"
                    className="input-field flex-1"
                    required
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  يمكنك استخدام رابط Google Drive، Dropbox، أو أي خدمة تخزين سحابي أخرى
                </p>
              </div>
            ) : (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  اختيار ملف <span className="text-red-500">*</span>
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-green-400 transition-colors">
                  <input
                    type="file"
                    id="file-upload"
                    onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                    className="hidden"
                    accept=".pdf,.doc,.docx,.ppt,.pptx,.zip,.rar"
                  />
                  <label htmlFor="file-upload" className="cursor-pointer">
                    {selectedFile ? (
                      <div className="space-y-2">
                        <Check className="w-12 h-12 text-green-500 mx-auto" />
                        <p className="text-sm font-medium text-gray-900">{selectedFile.name}</p>
                        <p className="text-xs text-gray-500">
                          {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                        <button
                          type="button"
                          onClick={() => setSelectedFile(null)}
                          className="text-xs text-red-600 hover:text-red-800"
                        >
                          إزالة الملف
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <Upload className="w-12 h-12 text-gray-400 mx-auto" />
                        <p className="text-sm font-medium text-gray-700">
                          اضغط لاختيار ملف أو اسحب الملف هنا
                        </p>
                        <p className="text-xs text-gray-500">
                          PDF, DOC, DOCX, PPT, PPTX, ZIP, RAR
                        </p>
                      </div>
                    )}
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              <strong>ملاحظة:</strong> بعد تقديم التسليم، سيتم إرسال إشعار للمشرف للمراجعة والتقييم.
            </p>
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-2 space-x-reverse pt-4 border-t border-gray-200 sticky bottom-0 bg-white pb-2">
            <button 
              type="button" 
              onClick={onClose} 
              className="btn-secondary px-6"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="btn-primary px-6 shadow-lg hover:shadow-xl transition-shadow flex items-center gap-2"
              disabled={submitMutation.isLoading}
            >
              <FileText className="w-4 h-4" />
              {submitMutation.isLoading ? 'جاري التقديم...' : 'تقديم التسليم'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

