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

export interface EvaluateDeliverableRequest {
  deliverableId: string
  evaluatedByStaffId: string
  score?: number
  comments: string
}

export const DELIVERABLE_TYPES = [
  { value: 'Report', label: 'تقرير' },
  { value: 'Presentation', label: 'عرض تقديمي' },
  { value: 'Code', label: 'كود' },
  { value: 'Documentation', label: 'وثائق' },
  { value: 'Other', label: 'أخرى' },
]

