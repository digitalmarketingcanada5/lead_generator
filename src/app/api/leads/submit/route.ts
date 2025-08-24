import { NextRequest, NextResponse } from 'next/server'
import { v4 as uuidv4 } from 'uuid'
import { supabaseAdmin } from '@/lib/supabase'
import { getClientConfig } from '@/lib/clients'
import { leadSubmissionSchema, safeValidate, formatValidationErrors } from '@/lib/validations'
import { sendLeadNotificationEmail } from '@/services/emailService'
import { sendWhatsAppNotification } from '@/services/whatsappService'
import { getClientIP, isDuplicateEmail, sanitizeString } from '@/lib/utils'
import { ApiResponse, NewLead } from '@/types'

/**
 * Lead submission API route
 * 
 * This route handles:
 * - Form data validation
 * - Duplicate detection
 * - Database insertion
 * - Email notifications
 * - WhatsApp notifications
 * - Rate limiting
 * - Error handling
 * 
 * POST /api/leads/submit
 */

// Rate limiting storage (in production, use Redis or database)
const submissionAttempts = new Map<string, { count: number; lastAttempt: number }>()

// Clean up old entries every 5 minutes
setInterval(() => {
  const fiveMinutesAgo = Date.now() - 5 * 60 * 1000
  for (const [ip, data] of submissionAttempts.entries()) {
    if (data.lastAttempt < fiveMinutesAgo) {
      submissionAttempts.delete(ip)
    }
  }
}, 5 * 60 * 1000)

export async function POST(request: NextRequest) {
  const startTime = Date.now()
  const clientIP = getClientIP(request.headers)
  
  console.log(`[${new Date().toISOString()}] Lead submission from IP: ${clientIP}`)
  
  try {
    // Parse request body
    const body = await request.json()
    console.log('Received submission data:', { 
      ...body, 
      // Don't log sensitive data in production
      fullName: body.fullName?.substring(0, 3) + '...',
      email: body.email?.substring(0, 3) + '...',
      phone: body.phone?.substring(0, 3) + '...'
    })
    
    // Rate limiting check
    const rateLimitResult = checkRateLimit(clientIP)
    if (!rateLimitResult.allowed) {
      console.warn(`Rate limit exceeded for IP: ${clientIP}`)
      return NextResponse.json(
        {
          success: false,
          error: 'Too many requests. Please wait before submitting again.',
          retryAfter: rateLimitResult.retryAfter
        } as ApiResponse,
        { status: 429 }
      )
    }
    
    // Validate request data
    const validationResult = safeValidate(leadSubmissionSchema, body)
    if (!validationResult.success) {
      console.warn('Validation failed:', validationResult.errors)
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid form data. Please check your inputs.',
          fieldErrors: formatValidationErrors(validationResult.errors)
        } as ApiResponse,
        { status: 400 }
      )
    }
    
    const validatedData = validationResult.data
    
    // Get client configuration
    const clientConfig = getClientConfig(validatedData.clientId)
    if (!clientConfig) {
      console.error('Invalid client ID:', validatedData.clientId)
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid client configuration.'
        } as ApiResponse,
        { status: 400 }
      )
    }
    
    // Sanitize input data
    const sanitizedData = {
      fullName: sanitizeString(validatedData.fullName),
      email: sanitizeString(validatedData.email.toLowerCase()),
      phone: sanitizeString(validatedData.phone),
      clientId: sanitizeString(validatedData.clientId),
      sourceUrl: validatedData.sourceUrl ? sanitizeString(validatedData.sourceUrl) : null,
      utmSource: validatedData.utmSource ? sanitizeString(validatedData.utmSource) : null,
      utmMedium: validatedData.utmMedium ? sanitizeString(validatedData.utmMedium) : null,
      utmCampaign: validatedData.utmCampaign ? sanitizeString(validatedData.utmCampaign) : null
    }
    
    // Check for duplicate submissions (same email within 24 hours)
    const { data: existingLeads, error: duplicateCheckError } = await supabaseAdmin
      .from('leads')
      .select('email, submitted_at')
      .eq('email', sanitizedData.email)
      .gte('submitted_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
    
    if (duplicateCheckError) {
      console.error('Duplicate check error:', duplicateCheckError)
      // Continue with submission - don't fail on duplicate check error
    } else if (existingLeads && existingLeads.length > 0) {
      console.warn('Duplicate submission detected:', sanitizedData.email)
      return NextResponse.json(
        {
          success: false,
          error: 'A submission with this email was already received within the last 24 hours.'
        } as ApiResponse,
        { status: 409 }
      )
    }
    
    // Prepare lead data for database insertion
    const leadData: NewLead = {
      id: uuidv4(),
      full_name: sanitizedData.fullName,
      email: sanitizedData.email,
      phone: sanitizedData.phone,
      client_id: sanitizedData.clientId,
      client_name: clientConfig.name,
      source_url: sanitizedData.sourceUrl,
      utm_source: sanitizedData.utmSource,
      utm_medium: sanitizedData.utmMedium,
      utm_campaign: sanitizedData.utmCampaign,
      submitted_at: new Date().toISOString()
    }
    
    // Insert lead into database
    const { data: insertedLead, error: insertError } = await supabaseAdmin
      .from('leads')
      .insert(leadData)
      .select()
      .single()
    
    if (insertError) {
      console.error('Database insertion error:', insertError)
      return NextResponse.json(
        {
          success: false,
          error: 'Failed to save lead. Please try again.'
        } as ApiResponse,
        { status: 500 }
      )
    }
    
    console.log('Lead saved successfully:', insertedLead.id)
    
    // Send notifications (don't fail the API if notifications fail)
    const notificationPromises = []
    
    // Send email notification
    notificationPromises.push(
      sendLeadNotificationEmail({
        lead: insertedLead,
        client: clientConfig
      }).catch(error => {
        console.error('Email notification failed:', error)
        return { success: false, error: error.message }
      })
    )
    
    // Send WhatsApp notification
    notificationPromises.push(
      sendWhatsAppNotification({
        lead: insertedLead,
        client: clientConfig
      }).catch(error => {
        console.error('WhatsApp notification failed:', error)
        return { success: false, error: error.message }
      })
    )
    
    // Wait for notifications (but don't block response)
    const notificationResults = await Promise.allSettled(notificationPromises)
    
    // Log notification results
    const [emailResult, whatsappResult] = notificationResults
    if (emailResult.status === 'fulfilled') {
      console.log('Email notification result:', emailResult.value)
    }
    if (whatsappResult.status === 'fulfilled') {
      console.log('WhatsApp notification result:', whatsappResult.value)
    }
    
    const processingTime = Date.now() - startTime
    console.log(`Lead submission completed in ${processingTime}ms for lead ${insertedLead.id}`)
    
    // Return success response
    return NextResponse.json(
      {
        success: true,
        message: 'Lead submitted successfully! We will contact you soon.',
        data: {
          leadId: insertedLead.id,
          submittedAt: insertedLead.submitted_at,
          processingTime
        }
      } as ApiResponse,
      { status: 201 }
    )
    
  } catch (error) {
    console.error('Lead submission error:', error)
    
    const processingTime = Date.now() - startTime
    
    // Generic error response (don't expose internal errors)
    return NextResponse.json(
      {
        success: false,
        error: 'An unexpected error occurred. Please try again.',
        processingTime
      } as ApiResponse,
      { status: 500 }
    )
  }
}

/**
 * Rate limiting logic
 * @param clientIP - Client IP address
 * @returns Rate limit result
 */
function checkRateLimit(clientIP: string): { allowed: boolean; retryAfter?: number } {
  const now = Date.now()
  const windowMs = 5 * 60 * 1000 // 5 minutes
  const maxAttempts = 5 // Max 5 submissions per 5 minutes per IP
  
  const currentAttempts = submissionAttempts.get(clientIP)
  
  if (!currentAttempts) {
    // First attempt from this IP
    submissionAttempts.set(clientIP, { count: 1, lastAttempt: now })
    return { allowed: true }
  }
  
  // Check if window has expired
  if (now - currentAttempts.lastAttempt > windowMs) {
    // Reset counter for new window
    submissionAttempts.set(clientIP, { count: 1, lastAttempt: now })
    return { allowed: true }
  }
  
  // Check if limit exceeded
  if (currentAttempts.count >= maxAttempts) {
    const retryAfter = Math.ceil((windowMs - (now - currentAttempts.lastAttempt)) / 1000)
    return { allowed: false, retryAfter }
  }
  
  // Increment counter
  submissionAttempts.set(clientIP, { 
    count: currentAttempts.count + 1, 
    lastAttempt: now 
  })
  
  return { allowed: true }
}

/**
 * Handle OPTIONS requests for CORS
 */
export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    }
  })
}