import { z } from 'zod'

/**
 * Form validation schemas using Zod
 * 
 * These schemas validate user input on both client and server sides
 * to ensure data integrity and security.
 */

// Phone number validation regex (supports international formats)
const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/

// Lead form validation schema
export const leadFormSchema = z.object({
  fullName: z
    .string()
    .min(2, 'Full name must be at least 2 characters')
    .max(100, 'Full name must be less than 100 characters')
    .regex(/^[a-zA-Z\s\-'\.]+$/, 'Full name contains invalid characters'),
  
  phone: z
    .string()
    .min(10, 'Phone number must be at least 10 digits')
    .max(20, 'Phone number must be less than 20 digits')
    .regex(phoneRegex, 'Please enter a valid phone number'),
  
  email: z
    .string()
    .email('Please enter a valid email address')
    .min(5, 'Email must be at least 5 characters')
    .max(255, 'Email must be less than 255 characters')
    .toLowerCase()
})

// Lead submission schema (includes additional server-side fields)
export const leadSubmissionSchema = leadFormSchema.extend({
  clientId: z
    .string()
    .min(1, 'Client ID is required')
    .max(50, 'Client ID must be less than 50 characters')
    .regex(/^[a-zA-Z0-9\-_]+$/, 'Client ID contains invalid characters'),
  
  sourceUrl: z
    .string()
    .url('Invalid source URL')
    .optional(),
  
  utmSource: z
    .string()
    .max(255, 'UTM source must be less than 255 characters')
    .optional(),
  
  utmMedium: z
    .string()
    .max(255, 'UTM medium must be less than 255 characters')
    .optional(),
  
  utmCampaign: z
    .string()
    .max(255, 'UTM campaign must be less than 255 characters')
    .optional()
})

// Admin login schema
export const adminLoginSchema = z.object({
  email: z
    .string()
    .email('Please enter a valid email address'),
  
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
})

// Lead filter schema for admin dashboard
export const leadFilterSchema = z.object({
  clientId: z
    .string()
    .optional(),
  
  startDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (YYYY-MM-DD)')
    .optional(),
  
  endDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (YYYY-MM-DD)')
    .optional(),
  
  searchTerm: z
    .string()
    .max(255, 'Search term must be less than 255 characters')
    .optional()
})

// Type exports for use in components
export type LeadFormData = z.infer<typeof leadFormSchema>
export type LeadSubmissionData = z.infer<typeof leadSubmissionSchema>
export type AdminLoginData = z.infer<typeof adminLoginSchema>
export type LeadFilterData = z.infer<typeof leadFilterSchema>

/**
 * Utility function to safely parse and validate data
 * @param schema - Zod schema to use for validation
 * @param data - Data to validate
 * @returns Parsing result with success flag and data/errors
 */
export function safeValidate<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): { success: true; data: T } | { success: false; errors: z.ZodError } {
  const result = schema.safeParse(data)
  
  if (result.success) {
    return { success: true, data: result.data }
  } else {
    return { success: false, errors: result.error }
  }
}

/**
 * Format validation errors for display in UI
 * @param error - Zod validation error
 * @returns Formatted error messages by field
 */
export function formatValidationErrors(error: z.ZodError): Record<string, string> {
  const formattedErrors: Record<string, string> = {}
  
  error.errors.forEach((err) => {
    if (err.path.length > 0) {
      const field = err.path[0] as string
      formattedErrors[field] = err.message
    }
  })
  
  return formattedErrors
}