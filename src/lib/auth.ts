import { NextRequest } from 'next/server'
import { compare } from 'bcryptjs'
import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'

/**
 * Simple authentication system for admin dashboard
 * 
 * This provides basic email/password authentication for the admin dashboard.
 * In production, consider using NextAuth.js or a more robust auth solution.
 */

const JWT_SECRET = new TextEncoder().encode(
  process.env.NEXTAUTH_SECRET || 'fallback-secret-key-change-in-production'
)

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@example.com'
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123'

export interface AdminUser {
  email: string
  name: string
  role: string
}

/**
 * Verify admin credentials
 * @param email - Email address
 * @param password - Password
 * @returns Admin user object or null
 */
export async function verifyAdminCredentials(
  email: string, 
  password: string
): Promise<AdminUser | null> {
  try {
    // Simple check for now - in production, hash passwords properly
    if (email.toLowerCase() === ADMIN_EMAIL.toLowerCase() && password === ADMIN_PASSWORD) {
      return {
        email: ADMIN_EMAIL,
        name: 'Admin User',
        role: 'admin'
      }
    }
    
    return null
  } catch (error) {
    console.error('Credential verification error:', error)
    return null
  }
}

/**
 * Create JWT token for authenticated user
 * @param user - Admin user object
 * @returns JWT token string
 */
export async function createToken(user: AdminUser): Promise<string> {
  return await new SignJWT({
    email: user.email,
    name: user.name,
    role: user.role
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('24h')
    .sign(JWT_SECRET)
}

/**
 * Verify JWT token
 * @param token - JWT token string
 * @returns Admin user object or null
 */
export async function verifyToken(token: string): Promise<AdminUser | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET)
    
    return {
      email: payload.email as string,
      name: payload.name as string,
      role: payload.role as string
    }
  } catch (error) {
    console.error('Token verification error:', error)
    return null
  }
}

/**
 * Get admin user from request cookies
 * @param request - Next.js request object or cookies
 * @returns Admin user object or null
 */
export async function getAdminFromRequest(
  request: NextRequest | ReturnType<typeof cookies>
): Promise<AdminUser | null> {
  try {
    let token: string | undefined
    
    if ('get' in request) {
      // It's a cookies object
      token = request.get('admin_token')?.value
    } else {
      // It's a NextRequest
      token = request.cookies.get('admin_token')?.value
    }
    
    if (!token) {
      return null
    }
    
    return await verifyToken(token)
  } catch (error) {
    console.error('Error getting admin from request:', error)
    return null
  }
}

/**
 * Middleware function to protect admin routes
 * @param request - Next.js request object
 * @returns Admin user or throws error
 */
export async function requireAdmin(request: NextRequest): Promise<AdminUser> {
  const admin = await getAdminFromRequest(request)
  
  if (!admin) {
    throw new Error('Unauthorized - Admin login required')
  }
  
  return admin
}

/**
 * Set admin authentication cookie
 * @param user - Admin user object
 * @returns Cookie header value
 */
export async function setAdminCookie(user: AdminUser): Promise<string> {
  const token = await createToken(user)
  
  return `admin_token=${token}; HttpOnly; Secure; SameSite=Strict; Max-Age=${24 * 60 * 60}; Path=/`
}

/**
 * Clear admin authentication cookie
 * @returns Cookie header value to clear cookie
 */
export function clearAdminCookie(): string {
  return 'admin_token=; HttpOnly; Secure; SameSite=Strict; Max-Age=0; Path=/'
}

/**
 * Check if user is authenticated (client-side helper)
 * @returns Promise with authentication status
 */
export async function checkAuthStatus(): Promise<{
  isAuthenticated: boolean
  user?: AdminUser
}> {
  try {
    const response = await fetch('/api/admin/auth/status', {
      credentials: 'include'
    })
    
    if (response.ok) {
      const data = await response.json()
      return {
        isAuthenticated: true,
        user: data.user
      }
    }
    
    return { isAuthenticated: false }
  } catch (error) {
    console.error('Auth status check error:', error)
    return { isAuthenticated: false }
  }
}