import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { leadFormSchema, LeadFormData } from '@/lib/validations'
import { LeadSubmissionData, ApiResponse } from '@/types'
import { extractUtmParams } from '@/lib/utils'

/**
 * Custom hook for handling lead form submission
 * 
 * This hook manages:
 * - Form validation with react-hook-form and Zod
 * - Submission state (loading, success, error)
 * - UTM parameter extraction from current URL
 * - API communication for lead submission
 */

interface UseLeadFormProps {
  clientId: string
  onSuccess?: (data: LeadSubmissionData) => void
  onError?: (error: string) => void
}

interface UseLeadFormReturn {
  // Form methods from react-hook-form
  register: ReturnType<typeof useForm>['register']
  handleSubmit: ReturnType<typeof useForm>['handleSubmit']
  formState: ReturnType<typeof useForm>['formState']
  reset: ReturnType<typeof useForm>['reset']
  
  // Submission state
  isSubmitting: boolean
  isSuccess: boolean
  error: string | null
  
  // Actions
  onSubmit: (data: LeadFormData) => Promise<void>
  clearError: () => void
  resetForm: () => void
}

export function useLeadForm({ 
  clientId, 
  onSuccess, 
  onError 
}: UseLeadFormProps): UseLeadFormReturn {
  // Form state management
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  // React Hook Form setup with Zod validation
  const {
    register,
    handleSubmit,
    formState,
    reset,
    setError: setFormError
  } = useForm<LeadFormData>({
    resolver: zodResolver(leadFormSchema),
    mode: 'onBlur' // Validate on blur for better UX
  })
  
  /**
   * Handle form submission
   * @param data - Validated form data
   */
  const onSubmit = async (data: LeadFormData) => {
    if (isSubmitting) return // Prevent double submission
    
    try {
      setIsSubmitting(true)
      setError(null)
      setIsSuccess(false)
      
      // Extract UTM parameters from current URL
      const utmParams = extractUtmParams(window.location.href)
      
      // Prepare submission data
      const submissionData: LeadSubmissionData = {
        ...data,
        clientId,
        sourceUrl: window.location.href,
        ...utmParams
      }
      
      // Submit to API
      const response = await fetch('/api/leads/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(submissionData)
      })
      
      const result: ApiResponse = await response.json()
      
      if (!response.ok) {
        throw new Error(result.error || 'Failed to submit lead')
      }
      
      if (!result.success) {
        throw new Error(result.error || 'Submission failed')
      }
      
      // Handle success
      setIsSuccess(true)
      onSuccess?.(submissionData)
      
      // Reset form after successful submission
      setTimeout(() => {
        reset()
        setIsSuccess(false)
      }, 3000) // Show success state for 3 seconds
      
    } catch (err) {
      console.error('Lead submission error:', err)
      
      const errorMessage = err instanceof Error 
        ? err.message 
        : 'An unexpected error occurred. Please try again.'
      
      setError(errorMessage)
      onError?.(errorMessage)
      
      // Handle specific validation errors from server
      if (err instanceof Error && err.message.includes('validation')) {
        try {
          const errorData = JSON.parse(err.message)
          if (errorData.fieldErrors) {
            Object.entries(errorData.fieldErrors).forEach(([field, message]) => {
              setFormError(field as keyof LeadFormData, { 
                type: 'server', 
                message: String(message) 
              })
            })
          }
        } catch {
          // If parsing fails, just show general error
        }
      }
    } finally {
      setIsSubmitting(false)
    }
  }
  
  /**
   * Clear error state
   */
  const clearError = () => {
    setError(null)
  }
  
  /**
   * Reset form and all states
   */
  const resetForm = () => {
    reset()
    setError(null)
    setIsSuccess(false)
    setIsSubmitting(false)
  }
  
  return {
    // Form methods
    register,
    handleSubmit,
    formState,
    reset,
    
    // Submission state
    isSubmitting,
    isSuccess,
    error,
    
    // Actions
    onSubmit,
    clearError,
    resetForm
  }
}

/**
 * Custom hook for managing form field focus and animation states
 * 
 * Useful for creating floating label animations and focus states
 */
export function useFormFieldState() {
  const [focusedField, setFocusedField] = useState<string | null>(null)
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({})
  
  const handleFocus = (fieldName: string) => {
    setFocusedField(fieldName)
  }
  
  const handleBlur = (fieldName: string, value: string) => {
    setFocusedField(null)
    setFieldValues(prev => ({ ...prev, [fieldName]: value }))
  }
  
  const isFieldActive = (fieldName: string) => {
    return focusedField === fieldName || (fieldValues[fieldName]?.length > 0)
  }
  
  return {
    focusedField,
    fieldValues,
    handleFocus,
    handleBlur,
    isFieldActive
  }
}