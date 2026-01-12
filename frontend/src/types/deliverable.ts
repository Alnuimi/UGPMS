export interface DeliverableDto {
  id: string
  projectId: string
  title: string
  description: string
  type: string
  fileLink: string
  submittedDate: string
  evaluations: DeliverableEvaluationDto[]
}

export interface DeliverableEvaluationDto {
  id: string
  deliverableId: string
  evaluatedBy: string
  evaluatedByName?: string
  status: 'Approved' | 'Rejected' | 'RevisionRequested' 
  score?: number
  comments: string
  evaluationDate: string
}

export interface SubmitDeliverableRequest {
  projectId: string
  title: string
  description: string
  type: string
  fileLink: string
}

export interface UpdateDeliverableRequest {
  title: string
  description: string
  fileLink: string
}

// Approve deliverable with score
export interface ApproveDeliverableRequest {
  deliverableId: string
  evaluatedByStaffId: string
  score: number
  comments?: string
}

// Reject deliverable
export interface RejectDeliverableRequest {
  deliverableId: string
  evaluatedByStaffId: string
  comments: string
}

// Request revision for deliverable
export interface RequestRevisionRequest {
  deliverableId: string
  evaluatedByStaffId: string
  comments: string
}

export const DELIVERABLE_TYPES = [
  { value: 'Report', label: 'تقرير' },
  { value: 'Presentation', label: 'عرض تقديمي' },
  { value: 'Code', label: 'كود' },
  { value: 'Documentation', label: 'وثائق' },
  { value: 'Other', label: 'أخرى' },
]
