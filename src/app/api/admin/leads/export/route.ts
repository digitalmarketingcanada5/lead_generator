import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { requireAdmin } from '@/lib/auth'
import { leadFilterSchema, safeValidate } from '@/lib/validations'
import { formatDate, formatPhoneNumber, objectToCsvRow } from '@/lib/utils'
import { Lead } from '@/types'

/**
 * Admin leads export API route
 * 
 * GET /api/admin/leads/export - Export leads as CSV
 * Requires admin authentication
 */

export async function GET(request: NextRequest) {
  try {
    // Verify admin authentication
    const admin = await requireAdmin(request)
    console.log(`Admin ${admin.email} exporting leads`)
    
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
        },
        { status: 400 }
      )
    }
    
    const { clientId, startDate, endDate, searchTerm } = validationResult.data
    
    // Build query (same logic as leads route)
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
      query = query.or(`full_name.ilike.%${searchTerm}%,email.ilike.%${searchTerm}%,phone.ilike.%${searchTerm}%`)
    }
    
    // Execute query
    const { data: leads, error } = await query
    
    if (error) {
      console.error('Database query error:', error)
      return NextResponse.json(
        {
          success: false,
          error: 'Failed to fetch leads'
        },
        { status: 500 }
      )
    }
    
    // Generate CSV content
    const csvContent = generateCSV(leads || [])
    
    // Generate filename with timestamp
    const timestamp = new Date().toISOString().split('T')[0]
    const filename = `leads-export-${timestamp}.csv`
    
    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-cache'
      }
    })
    
  } catch (error) {
    if (error instanceof Error && error.message.includes('Unauthorized')) {
      return NextResponse.json(
        {
          success: false,
          error: 'Unauthorized - Please login as admin'
        },
        { status: 401 }
      )
    }
    
    console.error('Export error:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to export leads'
      },
      { status: 500 }
    )
  }
}

/**
 * Generate CSV content from leads data
 * @param leads - Array of leads
 * @returns CSV string
 */
function generateCSV(leads: Lead[]): string {
  // Define CSV headers
  const headers = [
    'ID',
    'Full Name',
    'Email',
    'Phone',
    'Client ID',
    'Client Name',
    'Submitted At',
    'Source URL',
    'UTM Source',
    'UTM Medium',
    'UTM Campaign'
  ]
  
  // Generate CSV header row
  const headerRow = headers.join(',')
  
  // Generate data rows
  const dataRows = leads.map(lead => {
    const row = {
      'ID': lead.id,
      'Full Name': lead.full_name,
      'Email': lead.email,
      'Phone': formatPhoneNumber(lead.phone),
      'Client ID': lead.client_id,
      'Client Name': lead.client_name || '',
      'Submitted At': formatDate(lead.submitted_at, {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      }),
      'Source URL': lead.source_url || '',
      'UTM Source': lead.utm_source || '',
      'UTM Medium': lead.utm_medium || '',
      'UTM Campaign': lead.utm_campaign || ''
    }
    
    return objectToCsvRow(row, headers)
  })
  
  // Combine header and data rows
  const csvContent = [headerRow, ...dataRows].join('\n')
  
  // Add BOM for proper Excel UTF-8 support
  return '\uFEFF' + csvContent
}