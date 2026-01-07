export interface StudentDto {
  id: string
  studentNumber: string
  name: string
  email: string
  departmentId: string
  departmentName?: string
  enrollmentDate: string
  createdAt: string
  updatedAt?: string
}

export interface PagedStudentsResponse{
  items: StudentDto[],
  totalCount: number
  pageNumber: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

export interface CreateStudentRequest {
  studentNumber: string
  name: string
  email: string
  departmentId: string
}

export interface UpdateStudentRequest {
  name: string
  email: string
  departmentId: string
}

