import { NextRequest, NextResponse } from 'next/server'
import { adminLoginSchema, safeValidate, formatValidationErrors } from '@/lib/validations'
import { verifyAdminCredentials, setAdminCookie } from '@/lib/auth'
import { getClientIP } from '@/lib/utils'
import { ApiResponse } from '@/types'

/**
 * Admin login API route
 * 
 * POST /api/admin/auth/login
 * Authenticates admin users and sets secure cookies
 */

// Rate limiting for login attempts (in production, use Redis)
const loginAttempts = new Map<string, { count: number; lastAttempt: number }>()

// Clean up old entries
setInterval(() => {
  const fifteenMinutesAgo = Date.now() - 15 * 60 * 1000
  for (const [ip, data] of loginAttempts.entries()) {
    if (data.lastAttempt < fifteenMinutesAgo) {
      loginAttempts.delete(ip)
    }
  }
}, 5 * 60 * 1000)

export async function POST(request: NextRequest) {
  const clientIP = getClientIP(request.headers)
  
  try {
    // Check rate limiting
    const rateLimitResult = checkLoginRateLimit(clientIP)
    if (!rateLimitResult.allowed) {
      console.warn(`Login rate limit exceeded for IP: ${clientIP}`)
      return NextResponse.json(
        {
          success: false,
          error: 'Too many login attempts. Please wait before trying again.',
          retryAfter: rateLimitResult.retryAfter
        } as ApiResponse,
        { status: 429 }
      )
    }
    
    // Parse and validate request body
    const body = await request.json()
    const validationResult = safeValidate(adminLoginSchema, body)
    
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid email or password format.',
          fieldErrors: formatValidationErrors(validationResult.errors)
        } as ApiResponse,
        { status: 400 }
      )
    }
    
    const { email, password } = validationResult.data
    
    // Verify credentials
    const admin = await verifyAdminCredentials(email, password)
    
    if (!admin) {
      // Record failed attempt
      recordLoginAttempt(clientIP)
      
      console.warn(`Failed login attempt for ${email} from IP: ${clientIP}`)
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid email or password.'
        } as ApiResponse,
        { status: 401 }
      )
    }
    
    // Reset rate limit on successful login
    loginAttempts.delete(clientIP)
    
    // Create session and set cookie
    const cookieHeader = await setAdminCookie(admin)
    
    console.log(`Admin login successful: ${admin.email}`)
    
    return new NextResponse(
      JSON.stringify({
        success: true,
        message: 'Login successful',
        data: {
          user: admin
        }
      } as ApiResponse),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Set-Cookie': cookieHeader
        }
      }
    )
    
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'An unexpected error occurred. Please try again.'
      } as ApiResponse,
      { status: 500 }
    )
  }
}

/**
 * Check rate limiting for login attempts
 * @param clientIP - Client IP address
 * @returns Rate limit result
 */
function checkLoginRateLimit(clientIP: string): { allowed: boolean; retryAfter?: number } {
  const now = Date.now()
  const windowMs = 15 * 60 * 1000 // 15 minutes
  const maxAttempts = 5 // Max 5 attempts per 15 minutes
  
  const currentAttempts = loginAttempts.get(clientIP)
  
  if (!currentAttempts) {
    return { allowed: true }
  }
  
  // Check if window has expired
  if (now - currentAttempts.lastAttempt > windowMs) {
    loginAttempts.delete(clientIP)
    return { allowed: true }
  }
  
  // Check if limit exceeded
  if (currentAttempts.count >= maxAttempts) {
    const retryAfter = Math.ceil((windowMs - (now - currentAttempts.lastAttempt)) / 1000)
    return { allowed: false, retryAfter }
  }
  
  return { allowed: true }
}

/**
 * Record a login attempt
 * @param clientIP - Client IP address
 */
function recordLoginAttempt(clientIP: string) {
  const now = Date.now()
  const currentAttempts = loginAttempts.get(clientIP)
  
  if (!currentAttempts) {
    loginAttempts.set(clientIP, { count: 1, lastAttempt: now })
  } else {
    loginAttempts.set(clientIP, {
      count: currentAttempts.count + 1,
      lastAttempt: now
    })
  }
}