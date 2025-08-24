import { NextRequest, NextResponse } from 'next/server'
import { getAdminFromRequest } from '@/lib/auth'
import { ApiResponse } from '@/types'

/**
 * Admin authentication status API route
 * 
 * GET /api/admin/auth/status
 * Returns current admin authentication status
 */

export async function GET(request: NextRequest) {
  try {
    const admin = await getAdminFromRequest(request)
    
    if (admin) {
      return NextResponse.json({
        success: true,
        data: {
          isAuthenticated: true,
          user: admin
        }
      } as ApiResponse)
    }
    
    return NextResponse.json({
      success: true,
      data: {
        isAuthenticated: false
      }
    } as ApiResponse)
    
  } catch (error) {
    console.error('Auth status error:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to check authentication status'
      } as ApiResponse,
      { status: 500 }
    )
  }
}