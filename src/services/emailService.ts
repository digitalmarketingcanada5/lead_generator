import { Resend } from 'resend'
import { Lead, ClientConfig } from '@/types'
import { formatDate, formatPhoneNumber } from '@/lib/utils'

/**
 * Email notification service using Resend
 * 
 * This service handles sending email notifications when new leads are submitted.
 * It creates beautiful HTML emails with lead information formatted in a
 * professional table layout.
 */

// Initialize Resend client
const resend = new Resend(process.env.RESEND_API_KEY)

interface EmailNotificationData {
  lead: Lead
  client: ClientConfig
}

/**
 * Send lead notification email to client
 * @param data - Lead and client information
 * @returns Promise with send result
 */
export async function sendLeadNotificationEmail({ 
  lead, 
  client 
}: EmailNotificationData): Promise<{ success: boolean; error?: string }> {
  try {
    if (!process.env.RESEND_API_KEY) {
      console.warn('RESEND_API_KEY not configured, skipping email notification')
      return { success: false, error: 'Email service not configured' }
    }

    // Generate the HTML email content
    const htmlContent = generateLeadNotificationHTML({ lead, client })
    
    const result = await resend.emails.send({
      from: 'Lead Generator <noreply@yourdomain.com>', // Replace with your domain
      to: [client.email],
      subject: `🎯 New Lead: ${lead.full_name} - ${client.name}`,
      html: htmlContent,
      // Add text version for better email client compatibility
      text: generateLeadNotificationText({ lead, client })
    })
    
    console.log('Email sent successfully:', result)
    return { success: true }
    
  } catch (error) {
    console.error('Failed to send email notification:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown email error' 
    }
  }
}

/**
 * Generate HTML content for lead notification email
 * @param data - Lead and client information
 * @returns HTML string
 */
function generateLeadNotificationHTML({ lead, client }: EmailNotificationData): string {
  const submittedAt = formatDate(lead.submitted_at)
  const formattedPhone = formatPhoneNumber(lead.phone)
  
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>New Lead Notification</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
          line-height: 1.6;
          color: #333333;
          background-color: #f8fafc;
          margin: 0;
          padding: 20px;
        }
        .container {
          max-width: 600px;
          margin: 0 auto;
          background-color: #ffffff;
          border-radius: 12px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
          overflow: hidden;
        }
        .header {
          background: linear-gradient(135deg, ${client.primaryColor} 0%, ${client.secondaryColor || client.primaryColor} 100%);
          color: white;
          padding: 30px;
          text-align: center;
        }
        .header h1 {
          margin: 0;
          font-size: 24px;
          font-weight: 600;
        }
        .header p {
          margin: 8px 0 0 0;
          opacity: 0.9;
          font-size: 16px;
        }
        .content {
          padding: 30px;
        }
        .lead-info {
          background-color: #f8fafc;
          border-radius: 8px;
          padding: 24px;
          margin-bottom: 24px;
          border-left: 4px solid ${client.primaryColor};
        }
        .info-grid {
          display: grid;
          gap: 16px;
        }
        .info-item {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .info-label {
          font-weight: 600;
          color: #4a5568;
          min-width: 120px;
        }
        .info-value {
          color: #2d3748;
          font-weight: 500;
        }
        .utm-info {
          margin-top: 24px;
          padding: 20px;
          background-color: #edf2f7;
          border-radius: 8px;
        }
        .utm-info h3 {
          margin: 0 0 16px 0;
          color: #2d3748;
          font-size: 18px;
        }
        .utm-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 12px;
        }
        .utm-item {
          background-color: white;
          padding: 12px;
          border-radius: 6px;
          border: 1px solid #e2e8f0;
        }
        .utm-label {
          font-size: 12px;
          color: #718096;
          text-transform: uppercase;
          font-weight: 600;
          margin-bottom: 4px;
        }
        .utm-value {
          color: #2d3748;
          font-weight: 500;
        }
        .action-buttons {
          display: flex;
          gap: 12px;
          margin-top: 24px;
        }
        .btn {
          display: inline-block;
          padding: 12px 24px;
          border-radius: 8px;
          text-decoration: none;
          font-weight: 600;
          text-align: center;
          transition: all 0.2s;
        }
        .btn-primary {
          background-color: ${client.primaryColor};
          color: white;
        }
        .btn-secondary {
          background-color: #e2e8f0;
          color: #4a5568;
        }
        .footer {
          background-color: #f7fafc;
          padding: 20px 30px;
          text-align: center;
          border-top: 1px solid #e2e8f0;
          color: #718096;
          font-size: 14px;
        }
        .stats {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
          gap: 16px;
          margin: 24px 0;
        }
        .stat {
          text-align: center;
          padding: 16px;
          background-color: #f7fafc;
          border-radius: 8px;
        }
        .stat-number {
          font-size: 20px;
          font-weight: 700;
          color: ${client.primaryColor};
          margin-bottom: 4px;
        }
        .stat-label {
          font-size: 12px;
          color: #718096;
          text-transform: uppercase;
        }
        @media (max-width: 600px) {
          .action-buttons {
            flex-direction: column;
          }
          .info-item {
            flex-direction: column;
            align-items: flex-start;
            gap: 4px;
          }
          .info-label {
            min-width: unset;
            font-size: 14px;
          }
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎯 New Lead Received!</h1>
          <p>Someone is interested in your services</p>
        </div>
        
        <div class="content">
          <div class="lead-info">
            <div class="info-grid">
              <div class="info-item">
                <span class="info-label">👤 Full Name:</span>
                <span class="info-value">${lead.full_name}</span>
              </div>
              <div class="info-item">
                <span class="info-label">📞 Phone:</span>
                <span class="info-value">${formattedPhone}</span>
              </div>
              <div class="info-item">
                <span class="info-label">📧 Email:</span>
                <span class="info-value">${lead.email}</span>
              </div>
              <div class="info-item">
                <span class="info-label">🏢 Client:</span>
                <span class="info-value">${client.name}</span>
              </div>
              <div class="info-item">
                <span class="info-label">⏰ Submitted:</span>
                <span class="info-value">${submittedAt}</span>
              </div>
              <div class="info-item">
                <span class="info-label">🌐 Source:</span>
                <span class="info-value">${lead.source_url || 'Direct'}</span>
              </div>
            </div>
          </div>
          
          ${(lead.utm_source || lead.utm_medium || lead.utm_campaign) ? `
          <div class="utm-info">
            <h3>📊 Campaign Tracking</h3>
            <div class="utm-grid">
              ${lead.utm_source ? `
              <div class="utm-item">
                <div class="utm-label">Source</div>
                <div class="utm-value">${lead.utm_source}</div>
              </div>
              ` : ''}
              ${lead.utm_medium ? `
              <div class="utm-item">
                <div class="utm-label">Medium</div>
                <div class="utm-value">${lead.utm_medium}</div>
              </div>
              ` : ''}
              ${lead.utm_campaign ? `
              <div class="utm-item">
                <div class="utm-label">Campaign</div>
                <div class="utm-value">${lead.utm_campaign}</div>
              </div>
              ` : ''}
            </div>
          </div>
          ` : ''}
          
          <div class="action-buttons">
            <a href="tel:${lead.phone}" class="btn btn-primary">📞 Call Now</a>
            <a href="mailto:${lead.email}" class="btn btn-secondary">📧 Send Email</a>
            <a href="${client.whatsapp.startsWith('http') ? client.whatsapp : `https://wa.me/${client.whatsapp.replace(/[^0-9]/g, '')}`}" class="btn btn-secondary">💬 WhatsApp</a>
          </div>
        </div>
        
        <div class="footer">
          <p>This notification was automatically generated by your Lead Generator system.</p>
          <p>Please respond to this lead within 5 minutes for the best conversion rates.</p>
        </div>
      </div>
    </body>
    </html>
  `
}

/**
 * Generate plain text content for lead notification email
 * @param data - Lead and client information
 * @returns Plain text string
 */
function generateLeadNotificationText({ lead, client }: EmailNotificationData): string {
  const submittedAt = formatDate(lead.submitted_at)
  const formattedPhone = formatPhoneNumber(lead.phone)
  
  return `
🎯 NEW LEAD RECEIVED - ${client.name}

CONTACT INFORMATION:
👤 Name: ${lead.full_name}
📞 Phone: ${formattedPhone}
📧 Email: ${lead.email}

SUBMISSION DETAILS:
🏢 Client: ${client.name}
⏰ Submitted: ${submittedAt}
🌐 Source: ${lead.source_url || 'Direct'}

${(lead.utm_source || lead.utm_medium || lead.utm_campaign) ? `
CAMPAIGN TRACKING:
${lead.utm_source ? `📊 Source: ${lead.utm_source}` : ''}
${lead.utm_medium ? `📊 Medium: ${lead.utm_medium}` : ''}
${lead.utm_campaign ? `📊 Campaign: ${lead.utm_campaign}` : ''}
` : ''}

QUICK ACTIONS:
📞 Call: ${lead.phone}
📧 Email: ${lead.email}
💬 WhatsApp: ${client.whatsapp}

---
This notification was automatically generated by your Lead Generator system.
Please respond to this lead within 5 minutes for the best conversion rates.
  `.trim()
}

/**
 * Send test email to verify email service configuration
 * @param testEmail - Email address to send test to
 * @returns Promise with send result
 */
export async function sendTestEmail(testEmail: string): Promise<{ success: boolean; error?: string }> {
  try {
    if (!process.env.RESEND_API_KEY) {
      return { success: false, error: 'RESEND_API_KEY not configured' }
    }

    const result = await resend.emails.send({
      from: 'Lead Generator <noreply@yourdomain.com>',
      to: [testEmail],
      subject: '✅ Lead Generator Email Test',
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f5f5f5;">
          <div style="background-color: white; padding: 30px; border-radius: 8px; max-width: 600px; margin: 0 auto;">
            <h1 style="color: #333; text-align: center;">✅ Email Service Test</h1>
            <p style="color: #666; text-align: center;">Your Lead Generator email service is working correctly!</p>
            <p style="color: #666; text-align: center;">Test sent at: ${new Date().toLocaleString()}</p>
          </div>
        </div>
      `,
      text: 'Email Service Test - Your Lead Generator email service is working correctly!'
    })
    
    return { success: true }
    
  } catch (error) {
    console.error('Test email failed:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown email error' 
    }
  }
}