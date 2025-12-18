export interface DepartmentDto {
  id: string
  name: string
  code: string
  collegeId: string
  collegeName?: string
  headId?: string
  headName?: string
  createdAt: string
  updatedAt?: string
  studentCount: number
}

export interface CreateDepartmentRequest {
  name: string
  code: string
  collegeId: string
  headId?: string
}

export interface UpdateDepartmentRequest {
  name: string
  code: string
  headId?: string
}

