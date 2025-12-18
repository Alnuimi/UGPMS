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

