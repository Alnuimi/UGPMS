export interface CollegeDto {
  id: string
  name: string
  code: string
  createdAt: string
  updatedAt?: string
  departmentCount: number
}

export interface PagedCollegesResponse{
  items: CollegeDto[],
  totalCount: number
  pageNumber: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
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

