import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { requireAdmin } from '@/lib/auth'
import { leadFilterSchema, safeValidate } from '@/lib/validations'
import { ApiResponse, Lead } from '@/types'

/**
 * Admin leads management API route
 * 
 * GET /api/admin/leads - Get all leads with filtering
 * Requires admin authentication
 */

export async function GET(request: NextRequest) {
  try {
    // Verify admin authentication
    const admin = await requireAdmin(request)
    console.log(`Admin ${admin.email} accessing leads`)
    
    // Parse query parameters
    const { searchParams } = new URL(request.url)
    const filters = Object.fromEntries(searchParams.entries())
    
    // Validate filters
    const validationResult = safeValidate(leadFilterSchema, filters)
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid filter parameters'
        } as ApiResponse,
        { status: 400 }
      )
    }
    
    const { clientId, startDate, endDate, searchTerm } = validationResult.data
    
    // Build query
    let query = supabaseAdmin
      .from('leads')
      .select('*')
      .order('submitted_at', { ascending: false })
    
    // Apply filters
    if (clientId) {
      query = query.eq('client_id', clientId)
    }
    
    if (startDate) {
      query = query.gte('submitted_at', `${startDate}T00:00:00.000Z`)
    }
    
    if (endDate) {
      query = query.lte('submitted_at', `${endDate}T23:59:59.999Z`)
    }
    
    if (searchTerm) {
      // Search across multiple fields
      query = query.or(`full_name.ilike.%${searchTerm}%,email.ilike.%${searchTerm}%,phone.ilike.%${searchTerm}%`)
    }
    
    // Execute query
    const { data: leads, error, count } = await query
    
    if (error) {
      console.error('Database query error:', error)
      return NextResponse.json(
        {
          success: false,
          error: 'Failed to fetch leads'
        } as ApiResponse,
        { status: 500 }
      )
    }
    
    // Generate analytics
    const analytics = generateAnalytics(leads || [])
    
    return NextResponse.json({
      success: true,
      data: {
        leads: leads || [],
        count: count || 0,
        analytics
      }
    } as ApiResponse)
    
  } catch (error) {
    if (error instanceof Error && error.message.includes('Unauthorized')) {
      return NextResponse.json(
        {
          success: false,
          error: 'Unauthorized - Please login as admin'
        } as ApiResponse,
        { status: 401 }
      )
    }
    
    console.error('Admin leads API error:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'An unexpected error occurred'
      } as ApiResponse,
      { status: 500 }
    )
  }
}

/**
 * Generate analytics from leads data
 * @param leads - Array of leads
 * @returns Analytics object
 */
function generateAnalytics(leads: Lead[]) {
  const now = new Date()
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  
  const analytics = {
    totalLeads: leads.length,
    leadsToday: 0,
    leadsByClient: {} as Record<string, number>,
    leadsBySource: {} as Record<string, number>,
    leadsByDay: {} as Record<string, number>,
    conversionsByHour: Array(24).fill(0)
  }
  
  leads.forEach(lead => {
    const submittedAt = new Date(lead.submitted_at)
    
    // Leads today
    if (submittedAt >= todayStart) {
      analytics.leadsToday++
    }
    
    // Leads by client
    const clientKey = lead.client_name || lead.client_id
    analytics.leadsByClient[clientKey] = (analytics.leadsByClient[clientKey] || 0) + 1
    
    // Leads by source
    const sourceKey = lead.utm_source || 'Direct'
    analytics.leadsBySource[sourceKey] = (analytics.leadsBySource[sourceKey] || 0) + 1
    
    // Leads by day (last 30 days)
    const dayKey = submittedAt.toISOString().split('T')[0]
    analytics.leadsByDay[dayKey] = (analytics.leadsByDay[dayKey] || 0) + 1
    
    // Conversions by hour
    const hour = submittedAt.getHours()
    analytics.conversionsByHour[hour]++
  })
  
  return analytics
}