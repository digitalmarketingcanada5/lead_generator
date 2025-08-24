type ClassValue = string | number | boolean | undefined | null | { [key: string]: any } | ClassValue[]

/**
 * Utility functions for the lead generation application
 * 
 * This file contains helper functions for common operations
 * including styling, formatting, and data manipulation.
 */

/**
 * Combine CSS classes with conditional logic
 * @param inputs - Class names to combine
 * @returns Combined class string
 */
export function cn(...inputs: ClassValue[]): string {
  const classes: string[] = []
  
  inputs.forEach(input => {
    if (!input) return
    
    if (typeof input === 'string' || typeof input === 'number') {
      classes.push(String(input))
    } else if (typeof input === 'object' && !Array.isArray(input)) {
      Object.entries(input).forEach(([key, value]) => {
        if (value) classes.push(key)
      })
    } else if (Array.isArray(input)) {
      classes.push(cn(...input))
    }
  })
  
  return classes.filter(Boolean).join(' ')
}

/**
 * Format phone number for display
 * @param phone - Raw phone number
 * @returns Formatted phone number
 */
export function formatPhoneNumber(phone: string): string {
  // Remove all non-digit characters
  const cleaned = phone.replace(/\D/g, '')
  
  // Format based on length
  if (cleaned.length === 10) {
    // US format: (123) 456-7890
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`
  } else if (cleaned.length === 11 && cleaned[0] === '1') {
    // US format with country code: +1 (123) 456-7890
    return `+1 (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7)}`
  } else {
    // International format with spaces every 3-4 digits
    return cleaned.replace(/(\d{1,4})/g, '$1 ').trim()
  }
}

/**
 * Format date for display
 * @param date - Date string or Date object
 * @param options - Intl.DateTimeFormat options
 * @returns Formatted date string
 */
export function formatDate(
  date: string | Date,
  options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }
): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date
  return new Intl.DateTimeFormat('en-US', options).format(dateObj)
}

/**
 * Extract UTM parameters from URL
 * @param url - URL string to parse
 * @returns Object with UTM parameters
 */
export function extractUtmParams(url: string): {
  utmSource?: string
  utmMedium?: string
  utmCampaign?: string
} {
  try {
    const urlObj = new URL(url)
    const params = new URLSearchParams(urlObj.search)
    
    return {
      utmSource: params.get('utm_source') || undefined,
      utmMedium: params.get('utm_medium') || undefined,
      utmCampaign: params.get('utm_campaign') || undefined
    }
  } catch {
    return {}
  }
}

/**
 * Generate a random string for IDs
 * @param length - Length of the string to generate
 * @returns Random string
 */
export function generateId(length: number = 8): string {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let result = ''
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

/**
 * Sleep function for delays
 * @param ms - Milliseconds to sleep
 * @returns Promise that resolves after the delay
 */
export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

/**
 * Debounce function to limit function calls
 * @param func - Function to debounce
 * @param delay - Delay in milliseconds
 * @returns Debounced function
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => func(...args), delay)
  }
}

/**
 * Truncate text to specified length
 * @param text - Text to truncate
 * @param maxLength - Maximum length
 * @returns Truncated text with ellipsis
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength).trim() + '...'
}

/**
 * Check if email is potentially a duplicate within time window
 * @param email - Email to check
 * @param leads - Array of existing leads
 * @param hoursWindow - Time window in hours (default 24)
 * @returns True if potential duplicate
 */
export function isDuplicateEmail(
  email: string,
  leads: Array<{ email: string; submitted_at: string }>,
  hoursWindow: number = 24
): boolean {
  const now = new Date()
  const windowStart = new Date(now.getTime() - hoursWindow * 60 * 60 * 1000)
  
  return leads.some(lead => 
    lead.email.toLowerCase() === email.toLowerCase() &&
    new Date(lead.submitted_at) >= windowStart
  )
}

/**
 * Get client IP address from request headers
 * @param headers - Request headers
 * @returns IP address or 'unknown'
 */
export function getClientIP(headers: Headers): string {
  // Check various headers for IP address
  const xForwardedFor = headers.get('x-forwarded-for')
  const xRealIP = headers.get('x-real-ip')
  const cfConnectingIP = headers.get('cf-connecting-ip')
  
  if (xForwardedFor) {
    // x-forwarded-for can contain multiple IPs, get the first one
    return xForwardedFor.split(',')[0].trim()
  }
  
  if (xRealIP) return xRealIP
  if (cfConnectingIP) return cfConnectingIP
  
  return 'unknown'
}

/**
 * Sanitize string for safe display
 * @param input - Input string to sanitize
 * @returns Sanitized string
 */
export function sanitizeString(input: string): string {
  return input
    .replace(/[<>]/g, '') // Remove potential HTML tags
    .replace(/javascript:/gi, '') // Remove javascript: URLs
    .trim()
}

/**
 * Convert object to CSV row
 * @param obj - Object to convert
 * @param headers - Array of header keys
 * @returns CSV row string
 */
export function objectToCsvRow(obj: Record<string, any>, headers: string[]): string {
  return headers
    .map(header => {
      const value = obj[header] || ''
      // Escape quotes and wrap in quotes if contains comma or quote
      const stringValue = String(value).replace(/"/g, '""')
      return stringValue.includes(',') || stringValue.includes('"') 
        ? `"${stringValue}"` 
        : stringValue
    })
    .join(',')
}

/**
 * Generate CSS custom properties from color
 * @param color - Hex color string
 * @returns Object with CSS custom properties
 */
export function generateColorVariables(color: string): Record<string, string> {
  // Convert hex to RGB for CSS custom properties
  const hex = color.replace('#', '')
  const r = parseInt(hex.substring(0, 2), 16)
  const g = parseInt(hex.substring(2, 4), 16)
  const b = parseInt(hex.substring(4, 6), 16)
  
  return {
    '--primary': `${r}, ${g}, ${b}`,
    '--primary-rgb': `rgb(${r}, ${g}, ${b})`,
    '--primary-50': `rgba(${r}, ${g}, ${b}, 0.05)`,
    '--primary-100': `rgba(${r}, ${g}, ${b}, 0.1)`,
    '--primary-200': `rgba(${r}, ${g}, ${b}, 0.2)`,
    '--primary-500': `rgba(${r}, ${g}, ${b}, 0.5)`,
    '--primary-900': `rgba(${r}, ${g}, ${b}, 0.9)`
  }
}