import { Lead } from './supabase'

// Form validation types
export interface LeadFormData {
  fullName: string
  phone: string
  email: string
}

// Client configuration types
export interface ClientConfig {
  name: string
  email: string
  whatsapp: string
  logo: string
  primaryColor: string
  secondaryColor?: string
  headline: string
  subheadline: string
  features?: string[]
  trustBadges?: string[]
  formPlaceholders?: {
    fullName?: string
    phone?: string
    email?: string
  }
}

// API response types
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

// Lead submission types
export interface LeadSubmissionData extends LeadFormData {
  clientId: string
  sourceUrl?: string
  utmSource?: string
  utmMedium?: string
  utmCampaign?: string
}

// Admin dashboard types
export interface LeadWithClient extends Lead {
  client_config?: ClientConfig
}

export interface LeadFilters {
  clientId?: string
  startDate?: string
  endDate?: string
  searchTerm?: string
}

export interface Analytics {
  totalLeads: number
  leadsToday: number
  leadsByClient: Record<string, number>
  leadsBySource: Record<string, number>
  conversionRate?: number
}

// Notification types
export interface NotificationData {
  lead: Lead
  client: ClientConfig
}

// Error types
export interface FormErrors {
  fullName?: string
  phone?: string
  email?: string
  general?: string
}

// Loading states
export interface LoadingStates {
  submitting: boolean
  loading: boolean
  error: string | null
}