export interface UniversityStaffDto {
  id: string
  staffNumber: string
  name: string
  email: string
  academicRank: string
  departmentId: string
  departmentName?: string
  createdAt: string
  updatedAt?: string,
  isHead: boolean
}

export interface PagedUniversityStaffsResponse{
  items: UniversityStaffDto[],
  totalCount: number
  pageNumber: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

export interface CreateUniversityStaffRequest {
  staffNumber: string
  name: string
  email: string
  academicRank: string
  departmentId: string
}

export interface UpdateUniversityStaffRequest {
  name: string
  email: string
  academicRank: string
  departmentId: string
}

export const ACADEMIC_RANKS = [
  { value: 'Professor', label: 'أستاذ' },
  { value: 'AssociateProfessor', label: 'أستاذ مشارك' },
  { value: 'AssistantProfessor', label: 'أستاذ مساعد' },
  { value: 'Lecturer', label: 'محاضر' },
  { value: 'TeachingAssistant', label: 'مساعد تدريس' },
]

