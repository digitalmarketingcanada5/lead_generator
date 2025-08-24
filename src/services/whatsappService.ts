import { Twilio } from 'twilio'
import { Lead, ClientConfig } from '@/types'
import { formatDate, formatPhoneNumber } from '@/lib/utils'

/**
 * WhatsApp notification service using Twilio
 * 
 * This service handles sending WhatsApp notifications when new leads are submitted.
 * It creates formatted messages with lead information and sends them to the
 * client's WhatsApp number.
 */

// Initialize Twilio client
let twilioClient: Twilio | null = null

function getTwilioClient(): Twilio | null {
  if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN) {
    console.warn('Twilio credentials not configured, skipping WhatsApp notifications')
    return null
  }
  
  if (!twilioClient) {
    twilioClient = new Twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    )
  }
  
  return twilioClient
}

interface WhatsAppNotificationData {
  lead: Lead
  client: ClientConfig
}

/**
 * Send lead notification via WhatsApp to client
 * @param data - Lead and client information
 * @returns Promise with send result
 */
export async function sendWhatsAppNotification({ 
  lead, 
  client 
}: WhatsAppNotificationData): Promise<{ success: boolean; error?: string }> {
  try {
    const twilio = getTwilioClient()
    if (!twilio) {
      return { success: false, error: 'WhatsApp service not configured' }
    }
    
    if (!process.env.TWILIO_WHATSAPP_NUMBER) {
      return { success: false, error: 'TWILIO_WHATSAPP_NUMBER not configured' }
    }
    
    // Format the client's WhatsApp number (ensure it starts with whatsapp: prefix)
    let toNumber = client.whatsapp
    if (!toNumber.startsWith('whatsapp:')) {
      // Remove any non-digit characters and add country code if needed
      const cleanNumber = toNumber.replace(/[^0-9]/g, '')
      
      // Add US country code if number doesn't start with country code
      const formattedNumber = cleanNumber.startsWith('1') && cleanNumber.length === 11
        ? cleanNumber
        : cleanNumber.startsWith('1') 
          ? cleanNumber
          : `1${cleanNumber}`
          
      toNumber = `whatsapp:+${formattedNumber}`
    }
    
    // Generate the WhatsApp message content
    const messageContent = generateWhatsAppMessage({ lead, client })
    
    // Send the WhatsApp message
    const result = await twilio.messages.create({
      from: process.env.TWILIO_WHATSAPP_NUMBER,
      to: toNumber,
      body: messageContent
    })
    
    console.log('WhatsApp sent successfully:', result.sid)
    return { success: true }
    
  } catch (error) {
    console.error('Failed to send WhatsApp notification:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown WhatsApp error' 
    }
  }
}

/**
 * Generate WhatsApp message content for lead notification
 * @param data - Lead and client information
 * @returns Formatted message string
 */
function generateWhatsAppMessage({ lead, client }: WhatsAppNotificationData): string {
  const submittedAt = formatDate(lead.submitted_at, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
  const formattedPhone = formatPhoneNumber(lead.phone)
  
  // Create UTM information string if available
  let utmInfo = ''
  const utmParts = []
  
  if (lead.utm_source) utmParts.push(`Source: ${lead.utm_source}`)
  if (lead.utm_medium) utmParts.push(`Medium: ${lead.utm_medium}`)
  if (lead.utm_campaign) utmParts.push(`Campaign: ${lead.utm_campaign}`)
  
  if (utmParts.length > 0) {
    utmInfo = `\n\n📊 *Campaign Info:*\n${utmParts.join(' • ')}`
  }
  
  // Generate source info
  const sourceInfo = lead.source_url ? `\n🌐 *Source:* ${lead.source_url}` : ''
  
  return `
🎯 *NEW LEAD ALERT!*

👤 *${lead.full_name}* is interested in your services!

📞 *Phone:* ${formattedPhone}
📧 *Email:* ${lead.email}
⏰ *Submitted:* ${submittedAt}
🏢 *Client:* ${client.name}${sourceInfo}${utmInfo}

🚀 *Quick Actions:*
• Call now: ${lead.phone}
• Email: ${lead.email}
• Respond ASAP for best conversion!

⚡ *Tip:* Leads that get a response within 5 minutes are 9x more likely to convert!

---
Lead Generator System
  `.trim()
}

/**
 * Send test WhatsApp message to verify service configuration
 * @param testNumber - Phone number to send test to (with country code)
 * @returns Promise with send result
 */
export async function sendTestWhatsApp(testNumber: string): Promise<{ success: boolean; error?: string }> {
  try {
    const twilio = getTwilioClient()
    if (!twilio) {
      return { success: false, error: 'Twilio credentials not configured' }
    }
    
    if (!process.env.TWILIO_WHATSAPP_NUMBER) {
      return { success: false, error: 'TWILIO_WHATSAPP_NUMBER not configured' }
    }
    
    // Format the test number
    let toNumber = testNumber
    if (!toNumber.startsWith('whatsapp:')) {
      const cleanNumber = toNumber.replace(/[^0-9]/g, '')
      const formattedNumber = cleanNumber.startsWith('1') && cleanNumber.length === 11
        ? cleanNumber
        : `1${cleanNumber}`
      toNumber = `whatsapp:+${formattedNumber}`
    }
    
    const testMessage = `
✅ *WhatsApp Service Test*

Your Lead Generator WhatsApp service is working correctly!

🕒 Test sent at: ${new Date().toLocaleString()}

This is an automated test message from your Lead Generator system.
    `.trim()
    
    const result = await twilio.messages.create({
      from: process.env.TWILIO_WHATSAPP_NUMBER,
      to: toNumber,
      body: testMessage
    })
    
    console.log('Test WhatsApp sent successfully:', result.sid)
    return { success: true }
    
  } catch (error) {
    console.error('Test WhatsApp failed:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown WhatsApp error' 
    }
  }
}

/**
 * Validate WhatsApp number format
 * @param phoneNumber - Phone number to validate
 * @returns Object with validation result and formatted number
 */
export function validateWhatsAppNumber(phoneNumber: string): {
  isValid: boolean
  formattedNumber?: string
  error?: string
} {
  try {
    // Remove all non-digit characters
    const cleanNumber = phoneNumber.replace(/[^0-9]/g, '')
    
    // Check minimum length
    if (cleanNumber.length < 10) {
      return {
        isValid: false,
        error: 'Phone number must be at least 10 digits'
      }
    }
    
    // Check maximum length
    if (cleanNumber.length > 15) {
      return {
        isValid: false,
        error: 'Phone number must be less than 15 digits'
      }
    }
    
    // Format for WhatsApp (add country code if needed)
    let formattedNumber = cleanNumber
    
    // If it's a US number without country code, add +1
    if (cleanNumber.length === 10) {
      formattedNumber = `1${cleanNumber}`
    }
    
    // If it already has country code 1 and is 11 digits, use as is
    if (cleanNumber.length === 11 && cleanNumber.startsWith('1')) {
      formattedNumber = cleanNumber
    }
    
    return {
      isValid: true,
      formattedNumber: `whatsapp:+${formattedNumber}`
    }
    
  } catch (error) {
    return {
      isValid: false,
      error: 'Invalid phone number format'
    }
  }
}

/**
 * Get WhatsApp service status
 * @returns Service status information
 */
export function getWhatsAppServiceStatus(): {
  configured: boolean
  accountSid?: string
  fromNumber?: string
  errors: string[]
} {
  const errors: string[] = []
  
  if (!process.env.TWILIO_ACCOUNT_SID) {
    errors.push('TWILIO_ACCOUNT_SID not configured')
  }
  
  if (!process.env.TWILIO_AUTH_TOKEN) {
    errors.push('TWILIO_AUTH_TOKEN not configured')
  }
  
  if (!process.env.TWILIO_WHATSAPP_NUMBER) {
    errors.push('TWILIO_WHATSAPP_NUMBER not configured')
  }
  
  return {
    configured: errors.length === 0,
    accountSid: process.env.TWILIO_ACCOUNT_SID?.substring(0, 8) + '...', // Show partial for debugging
    fromNumber: process.env.TWILIO_WHATSAPP_NUMBER,
    errors
  }
}