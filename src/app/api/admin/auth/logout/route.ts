import { NextRequest, NextResponse } from 'next/server'
import { clearAdminCookie } from '@/lib/auth'
import { ApiResponse } from '@/types'

/**
 * Admin logout API route
 * 
 * POST /api/admin/auth/logout
 * Clears admin session cookies
 */

export async function POST(request: NextRequest) {
  try {
    const cookieHeader = clearAdminCookie()
    
    return new NextResponse(
      JSON.stringify({
        success: true,
        message: 'Logged out successfully'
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
    console.error('Logout error:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'An unexpected error occurred'
      } as ApiResponse,
      { status: 500 }
    )
  }
}