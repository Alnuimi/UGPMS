import { useQuery } from 'react-query'
import { adminService } from '../services/adminService'
import toast from 'react-hot-toast'
import { useTranslation } from '../i18n/useTranslation'
import { useState } from 'react'

interface AuditLogFilters {
  fromDate?: string
  toDate?: string
  userId?: string
  action?: string
}

export function useAuditLog() {
  const { t } = useTranslation()
  const [filters, setFilters] = useState<AuditLogFilters>({})

  const auditLogQuery = useQuery(
    ['auditLog', filters],
    () => adminService.getAuditLog(filters),
    {
      staleTime: 10000,
      onError: (error: any) => {
        if (error?.response?.status === 403) {
          toast.error(t('api.errors.403'))
        } else if (error?.response?.status === 404) {
          // Audit log endpoint might not exist yet - silently handle
          console.warn('Audit log endpoint not available')
        }
      },
      retry: false
    }
  )

  const updateFilters = (newFilters: Partial<AuditLogFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }))
  }

  const clearFilters = () => {
    setFilters({})
  }

  return {
    auditLog: auditLogQuery.data || [],
    isLoading: auditLogQuery.isLoading,
    isError: auditLogQuery.isError,
    refetch: auditLogQuery.refetch,
    filters,
    updateFilters,
    clearFilters
  }
}

