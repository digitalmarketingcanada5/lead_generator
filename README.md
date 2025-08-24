# Lead Generator - Professional Lead Capture System

A comprehensive Next.js 14 lead generation application with multi-client support, automated notifications, and advanced admin dashboard.

## 🚀 Features

### Core Functionality
- **Multi-Client Support**: Manage multiple clients with custom branding and configurations
- **Dynamic Landing Pages**: Client-specific landing pages with custom colors, content, and forms
- **Real-time Form Validation**: Advanced client & server-side validation with user-friendly error messages
- **Automated Notifications**: Email via Resend and WhatsApp via Twilio
- **Admin Dashboard**: Comprehensive lead management with filtering, search, and CSV export
- **Analytics**: Real-time analytics and lead tracking
- **Security**: Rate limiting, input validation, and duplicate detection

### Technical Features
- **Next.js 14**: Modern React framework with App Router
- **TypeScript**: Full type safety throughout the application
- **Tailwind CSS**: Responsive design with custom theming
- **Framer Motion**: Smooth animations and transitions
- **Supabase**: PostgreSQL database with real-time capabilities
- **Zod Validation**: Runtime type checking and validation
- **Rate Limiting**: Prevents spam and abuse
- **CORS Support**: Proper cross-origin resource sharing
- **Error Handling**: Comprehensive error handling and logging

## 📋 Prerequisites

- Node.js 18.0 or later
- npm or yarn package manager
- Supabase account and project
- Resend account for email notifications
- Twilio account for WhatsApp notifications

## ⚡ Quick Start

### 1. Clone and Install

```bash
git clone <your-repo-url>
cd lead_generator
npm install
```

### 2. Environment Configuration

Copy the environment file and configure your variables:

```bash
cp .env.local.example .env.local
```

Edit `.env.local` with your configuration:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key_here

# Email Configuration (Resend)
RESEND_API_KEY=your_resend_api_key_here

# WhatsApp Configuration (Twilio)
TWILIO_ACCOUNT_SID=your_twilio_account_sid_here
TWILIO_AUTH_TOKEN=your_twilio_auth_token_here
TWILIO_WHATSAPP_NUMBER=whatsapp:+your_twilio_whatsapp_number

# Application Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000

# NextAuth Configuration
NEXTAUTH_SECRET=your_nextauth_secret_here
NEXTAUTH_URL=http://localhost:3000

# Admin Configuration
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=admin123
```

### 3. Database Setup

Create the following table in your Supabase database:

```sql
CREATE TABLE leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL,
    client_id TEXT NOT NULL,
    client_name TEXT,
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    source_url TEXT,
    utm_source TEXT,
    utm_medium TEXT,
    utm_campaign TEXT
);

-- Add indexes for better performance
CREATE INDEX idx_leads_client_id ON leads(client_id);
CREATE INDEX idx_leads_submitted_at ON leads(submitted_at);
CREATE INDEX idx_leads_email ON leads(email);

-- Add RLS policies (adjust based on your security requirements)
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

-- Allow service role to do everything
CREATE POLICY "Service role can do everything" ON leads
    FOR ALL USING (auth.role() = 'service_role');
```

### 4. Run the Application

```bash
npm run dev
```

Visit `http://localhost:3000` to see the application.

## 🛠️ Configuration

### Client Configuration

Edit `src/lib/clients.ts` to add or modify client configurations:

```typescript
export const clients: Record<string, ClientConfig> = {
  'your-client': {
    name: 'Your Client Name',
    email: 'client@example.com',
    whatsapp: '+1234567890',
    logo: '/logos/your-client.png',
    primaryColor: '#667eea',
    secondaryColor: '#764ba2',
    headline: 'Your Custom Headline',
    subheadline: 'Your custom subheadline',
    features: [
      'Feature 1',
      'Feature 2',
      'Feature 3'
    ],
    trustBadges: [
      'Trust Badge 1',
      'Trust Badge 2'
    ]
  }
}
```

### Adding Client Logos

1. Add logo images to `public/logos/`
2. Update the client configuration to reference the logo
3. Recommended size: 200x200px PNG with transparent background

## 📱 Usage

### Landing Pages

Each client gets a unique landing page:
- **URL Format**: `/{clientId}`
- **Example**: `http://localhost:3000/client1`
- **UTM Tracking**: `http://localhost:3000/client1?utm_source=facebook&utm_medium=social&utm_campaign=spring2024`

### Admin Dashboard

Access the admin dashboard at `/admin`:
- **Default Login**: admin@example.com / admin123
- **Features**: Lead management, filtering, search, CSV export, analytics

### Test Suite

Use the test page at `/test` to:
- Preview client configurations
- Test email and WhatsApp services
- Check service status
- Debug issues

## 🚀 Deployment

### Vercel Deployment

1. **Prepare for deployment:**
   ```bash
   npm run build
   ```

2. **Deploy to Vercel:**
   ```bash
   npx vercel
   ```

3. **Set environment variables in Vercel dashboard**

4. **Configure domain (optional)**

### Environment Variables for Production

Make sure to set all environment variables in your deployment platform:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `RESEND_API_KEY`
- `TWILIO_ACCOUNT_SID`
- `TWILIO_AUTH_TOKEN`
- `TWILIO_WHATSAPP_NUMBER`
- `NEXT_PUBLIC_APP_URL`
- `NEXTAUTH_SECRET`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`

## 🧪 Testing

### Manual Testing

1. **Visit Test Page**: Go to `/test`
2. **Select Client**: Choose a client configuration
3. **Test Services**: Test email and WhatsApp notifications
4. **Preview Landing Pages**: Click "Open Page" to preview

### Lead Submission Testing

1. Go to `/{clientId}` (e.g., `/client1`)
2. Fill out and submit the form
3. Check admin dashboard for the lead
4. Verify email and WhatsApp notifications

### Admin Testing

1. Go to `/admin`
2. Login with configured credentials
3. Test lead filtering, search, and export
4. Verify analytics display correctly

## 🔧 API Reference

### Lead Submission API

**POST** `/api/leads/submit`

```json
{
  "fullName": "John Doe",
  "email": "john@example.com", 
  "phone": "+1234567890",
  "clientId": "client1",
  "sourceUrl": "https://example.com/client1?utm_source=facebook",
  "utmSource": "facebook",
  "utmMedium": "social",
  "utmCampaign": "spring2024"
}
```

### Admin APIs

- **POST** `/api/admin/auth/login` - Admin login
- **POST** `/api/admin/auth/logout` - Admin logout
- **GET** `/api/admin/auth/status` - Check auth status
- **GET** `/api/admin/leads` - Get leads with filtering
- **GET** `/api/admin/leads/export` - Export leads as CSV

## 📊 Database Schema

```sql
-- Leads table
CREATE TABLE leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL,
    client_id TEXT NOT NULL,
    client_name TEXT,
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    source_url TEXT,
    utm_source TEXT,
    utm_medium TEXT,
    utm_campaign TEXT
);
```

## 🔒 Security Features

- **Rate Limiting**: 5 submissions per 5 minutes per IP
- **Input Validation**: Server-side validation with Zod schemas
- **Duplicate Detection**: Prevents duplicate emails within 24 hours
- **CORS Protection**: Proper CORS headers and preflight handling
- **SQL Injection Protection**: Supabase ORM prevents SQL injection
- **XSS Protection**: Input sanitization and CSP headers
- **Admin Authentication**: JWT-based authentication for admin routes

## 🎨 Customization

### Styling

The application uses Tailwind CSS. Key customization points:

- **Colors**: Modify client configurations in `clients.ts`
- **Fonts**: Update in `layout.tsx`
- **Animations**: Framer Motion components in `components/`

### Email Templates

Email templates are in `services/emailService.ts`. Customize:
- HTML structure
- Styling
- Content layout
- Branding elements

### WhatsApp Messages

WhatsApp message templates are in `services/whatsappService.ts`. Customize:
- Message format
- Emoji usage
- Information included
- Call-to-action text

## 🐛 Troubleshooting

### Common Issues

1. **Environment Variables**: Ensure all required env vars are set
2. **Supabase Connection**: Verify Supabase URL and keys
3. **Email Not Sending**: Check Resend API key and domain
4. **WhatsApp Not Sending**: Verify Twilio credentials and WhatsApp number
5. **Build Errors**: Check TypeScript errors and dependencies

### Debug Mode

Enable debug mode by setting `NODE_ENV=development` in your environment.

### Logs

Check the browser console and server logs for detailed error information.

## 📄 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📞 Support

For support, please:
1. Check this README
2. Review the `/test` page for debugging
3. Check the admin dashboard for lead management
4. Create an issue in the repository

## 🚀 Features Roadmap

- [ ] Multiple admin users
- [ ] Advanced analytics dashboard
- [ ] Email template builder
- [ ] A/B testing for landing pages
- [ ] Integration with CRM systems
- [ ] Advanced lead scoring
- [ ] Automated follow-up sequences
- [ ] Custom form fields
- [ ] Multi-language support
- [ ] Advanced reporting

---

**Built with ❤️ using Next.js 14, TypeScript, and modern web technologies.**