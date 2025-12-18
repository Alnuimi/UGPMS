export interface CollegeDto {
  id: string
  name: string
  code: string
  createdAt: string
  updatedAt?: string
  departmentCount: number
}

export interface CreateCollegeRequest {
  name: string
  code: string
}

export interface UpdateCollegeRequest {
  id: string
  name: string
  code: string
}

