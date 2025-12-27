import { useState, useRef } from 'react'
import { useTranslation } from '../../i18n/useTranslation'
import { Download, Upload, FileJson, Check, X, AlertTriangle, Loader2 } from 'lucide-react'
import { adminService } from '../../services/adminService'
import toast from 'react-hot-toast'

interface ImportPreview {
  roles: {
    name: string
    description: string
    permissionCount: number
  }[]
  permissions: {
    name: string
    category: string
  }[]
  rolePermissions: {
    roleName: string
    permissionNames: string[]
  }[]
  isValid: boolean
  errors: string[]
}

export default function ImportExport() {
  const { t } = useTranslation()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isExporting, setIsExporting] = useState(false)
  const [importFile, setImportFile] = useState<File | null>(null)
  const [importPreview, setImportPreview] = useState<ImportPreview | null>(null)
  const [isValidating, setIsValidating] = useState(false)

  // تصدير الحالة الحالية
  const handleExport = async () => {
    setIsExporting(true)
    try {
      const data = await adminService.exportCurrentState()
      
      // تحويل إلى JSON وتحميل
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `sila-roles-permissions-${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      
      toast.success(t('admin.importExport.exportSuccess'))
    } catch (error) {
      toast.error(t('admin.importExport.exportError'))
    } finally {
      setIsExporting(false)
    }
  }

  // اختيار ملف للاستيراد
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setImportFile(file)
    setIsValidating(true)

    try {
      const content = await file.text()
      const data = JSON.parse(content)
      
      // التحقق من صحة البنية
      const errors: string[] = []
      
      if (!data.rolePermissions || !Array.isArray(data.rolePermissions)) {
        errors.push(t('admin.importExport.errors.missingRolePermissions'))
      }

      // بناء المعاينة
      const preview: ImportPreview = {
        roles: data.roles?.map((r: any) => ({
          name: r.name,
          description: r.description,
          permissionCount: data.rolePermissions?.find((rp: any) => rp.roleName === r.name)?.permissionNames?.length || 0
        })) || [],
        permissions: data.permissions?.map((p: any) => ({
          name: p.name,
          category: p.category
        })) || [],
        rolePermissions: data.rolePermissions || [],
        isValid: errors.length === 0,
        errors
      }

      setImportPreview(preview)
    } catch (error) {
      setImportPreview({
        roles: [],
        permissions: [],
        rolePermissions: [],
        isValid: false,
        errors: [t('admin.importExport.errors.invalidJson')]
      })
    } finally {
      setIsValidating(false)
    }
  }

  // إلغاء الاستيراد
  const cancelImport = () => {
    setImportFile(null)
    setImportPreview(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-semibold" style={{ color: 'var(--color-text)' }}>
          {t('admin.importExport.title')}
        </h2>
        <p className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>
          {t('admin.importExport.description')}
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Export Section */}
        <div 
          className="p-6 rounded-xl border"
          style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-surface)' }}
        >
          <div className="flex items-center gap-3 mb-4">
            <div 
              className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: 'var(--color-primary-soft)' }}
            >
              <Download className="w-6 h-6" style={{ color: 'var(--color-primary)' }} />
            </div>
            <div>
              <h3 className="font-semibold" style={{ color: 'var(--color-text)' }}>
                {t('admin.importExport.export')}
              </h3>
              <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
                {t('admin.importExport.exportDescription')}
              </p>
            </div>
          </div>

          <button
            onClick={handleExport}
            disabled={isExporting}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            {isExporting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                {t('admin.importExport.exporting')}
              </>
            ) : (
              <>
                <FileJson className="w-4 h-4" />
                {t('admin.importExport.exportCurrent')}
              </>
            )}
          </button>
        </div>

        {/* Import Section */}
        <div 
          className="p-6 rounded-xl border"
          style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-surface)' }}
        >
          <div className="flex items-center gap-3 mb-4">
            <div 
              className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: 'var(--color-accent)', opacity: 0.2 }}
            >
              <Upload className="w-6 h-6" style={{ color: 'var(--color-accent)' }} />
            </div>
            <div>
              <h3 className="font-semibold" style={{ color: 'var(--color-text)' }}>
                {t('admin.importExport.import')}
              </h3>
              <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
                {t('admin.importExport.importDescription')}
              </p>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleFileSelect}
            className="hidden"
          />

          {!importFile ? (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="btn-secondary w-full flex items-center justify-center gap-2 border-dashed border-2 py-6"
              style={{ borderColor: 'var(--color-border)' }}
            >
              <Upload className="w-5 h-5" />
              {t('admin.importExport.selectFile')}
            </button>
          ) : (
            <div 
              className="p-4 rounded-lg border"
              style={{ 
                backgroundColor: 'var(--color-surface-2)',
                borderColor: 'var(--color-border)'
              }}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <FileJson className="w-5 h-5" style={{ color: 'var(--color-primary)' }} />
                  <span className="font-medium" style={{ color: 'var(--color-text)' }}>
                    {importFile.name}
                  </span>
                </div>
                <button
                  onClick={cancelImport}
                  className="p-1 rounded hover:bg-opacity-80"
                  style={{ color: 'var(--color-muted)' }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {isValidating && (
                <div className="flex items-center gap-2 py-2" style={{ color: 'var(--color-muted)' }}>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {t('admin.importExport.validating')}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Import Preview */}
      {importPreview && (
        <div 
          className="p-6 rounded-xl border"
          style={{ 
            borderColor: importPreview.isValid ? 'var(--color-success)' : 'var(--color-danger)',
            backgroundColor: 'var(--color-surface)'
          }}
        >
          <div className="flex items-center gap-3 mb-4">
            {importPreview.isValid ? (
              <Check className="w-6 h-6" style={{ color: 'var(--color-success)' }} />
            ) : (
              <AlertTriangle className="w-6 h-6" style={{ color: 'var(--color-danger)' }} />
            )}
            <h3 className="font-semibold" style={{ color: 'var(--color-text)' }}>
              {importPreview.isValid 
                ? t('admin.importExport.validFile') 
                : t('admin.importExport.invalidFile')}
            </h3>
          </div>

          {/* Errors */}
          {importPreview.errors.length > 0 && (
            <div 
              className="p-4 rounded-lg mb-4"
              style={{ backgroundColor: 'rgba(244, 63, 94, 0.1)' }}
            >
              <h4 className="font-medium mb-2" style={{ color: 'var(--color-danger)' }}>
                {t('admin.importExport.errors.title')}
              </h4>
              <ul className="list-disc list-inside space-y-1 text-sm" style={{ color: 'var(--color-text)' }}>
                {importPreview.errors.map((error, index) => (
                  <li key={index}>{error}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Preview Stats */}
          {importPreview.isValid && (
            <>
              <div className="grid sm:grid-cols-3 gap-4 mb-4">
                <div 
                  className="p-4 rounded-lg text-center"
                  style={{ backgroundColor: 'var(--color-surface-2)' }}
                >
                  <div className="text-2xl font-bold" style={{ color: 'var(--color-primary)' }}>
                    {importPreview.roles.length}
                  </div>
                  <div className="text-sm" style={{ color: 'var(--color-muted)' }}>
                    {t('admin.importExport.rolesCount')}
                  </div>
                </div>
                <div 
                  className="p-4 rounded-lg text-center"
                  style={{ backgroundColor: 'var(--color-surface-2)' }}
                >
                  <div className="text-2xl font-bold" style={{ color: 'var(--color-accent)' }}>
                    {importPreview.permissions.length}
                  </div>
                  <div className="text-sm" style={{ color: 'var(--color-muted)' }}>
                    {t('admin.importExport.permissionsCount')}
                  </div>
                </div>
                <div 
                  className="p-4 rounded-lg text-center"
                  style={{ backgroundColor: 'var(--color-surface-2)' }}
                >
                  <div className="text-2xl font-bold" style={{ color: 'var(--color-success)' }}>
                    {importPreview.rolePermissions.reduce((acc, rp) => acc + rp.permissionNames.length, 0)}
                  </div>
                  <div className="text-sm" style={{ color: 'var(--color-muted)' }}>
                    {t('admin.importExport.assignmentsCount')}
                  </div>
                </div>
              </div>

              {/* Warning */}
              <div 
                className="p-4 rounded-lg mb-4 flex items-start gap-3"
                style={{ backgroundColor: 'rgba(249, 115, 22, 0.1)' }}
              >
                <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: 'var(--color-warning)' }} />
                <p className="text-sm" style={{ color: 'var(--color-text)' }}>
                  {t('admin.importExport.importWarning')}
                </p>
              </div>

              {/* Note: Import functionality would need backend support */}
              <p className="text-sm text-center" style={{ color: 'var(--color-muted)' }}>
                {t('admin.importExport.importNote')}
              </p>
            </>
          )}
        </div>
      )}
    </div>
  )
}

