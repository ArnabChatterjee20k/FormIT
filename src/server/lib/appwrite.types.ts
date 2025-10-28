import { type Models } from 'node-appwrite'

export type Forms = Models.Row & {
  createdBy: string
  title: string
  description: string | null
  requireAuth: boolean
  createdAt: number | null
  updatedAt: number | null
  webhookUrl: string | null
  webhookEnabled: boolean
  thankYouMessage: string | null
  thankYouRedirectUrl: string | null
  recaptchaEnabled: boolean
  recaptchaVersion: string
  passkeyEnabled: boolean
  passkey: string | null
  totalViews: number
  totalSubmissions: number
  passkeyAttempts: number
  passkeySuccesses: number
  completionRate: number
  isMultiStep: boolean
  stepTitles: string | null
  stepDescriptions: string | null
}

export type FormFields = Models.Row & {
  required: boolean
  order: number
  createdBy: string
  formId: string
  fieldType: string
  label: string
  placeholder: string | null
  options: string | null
  step: number
}

export type FormSubmissions = Models.Row & {
  createdBy: string
  formId: string
  submissionData: string
  submittedAt: number | null
  participantEmail: string | null
  utmSource: string | null
  utmMedium: string | null
  utmCampaign: string | null
  utmContent: string | null
  utmTerm: string | null
  passkeyUsed: boolean
  completionTime: number | null
}

export type Templates = Models.Row & {
  name: string
  description: string
  category: string
  icon: string | null
  fields: string
  usageCount: number
  isPublic: boolean
  createdBy: string
}

export type Polls = Models.Row & {
  createdBy: string
  formId: string
  fieldId: string
  question: string
  pollType: string
  options: string
  votes: string | null
  totalVotes: number
  createdAt: number | null
  updatedAt: number | null
}
