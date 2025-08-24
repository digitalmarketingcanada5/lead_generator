import { ClientConfig } from '@/types'

/**
 * Client configuration system
 * 
 * This file contains all client-specific configurations including:
 * - Branding (colors, logos, headlines)
 * - Contact information (email, WhatsApp)
 * - Form customization
 * - Features and trust badges
 * 
 * To add a new client:
 * 1. Add a new entry to the clients object below
 * 2. Add the client's logo to the public/logos/ directory
 * 3. Test the configuration using the /test page
 */

export const clients: Record<string, ClientConfig> = {
  'client1': {
    name: 'ABC Marketing',
    email: 'leads@abcmarketing.com',
    whatsapp: '+1234567890',
    logo: '/logos/client1.png',
    primaryColor: '#667eea',
    secondaryColor: '#764ba2',
    headline: 'Get Your Free Marketing Consultation',
    subheadline: 'Our experts will help grow your business with proven strategies',
    features: [
      'Free 30-minute consultation',
      'Custom marketing strategy',
      '100% satisfaction guarantee',
      '24/7 support'
    ],
    trustBadges: [
      '500+ Happy Clients',
      'Google Certified',
      '10+ Years Experience'
    ],
    formPlaceholders: {
      fullName: 'Enter your full name',
      phone: '+1 (555) 123-4567',
      email: 'your@email.com'
    }
  },
  'client2': {
    name: 'XYZ Solutions',
    email: 'info@xyzsolutions.com',
    whatsapp: '+0987654321',
    logo: '/logos/client2.png',
    primaryColor: '#f56565',
    secondaryColor: '#ed8936',
    headline: 'Transform Your Business Today',
    subheadline: 'Schedule a free strategy session with our experts',
    features: [
      'Free business audit',
      'Custom solution design',
      'Expert consultation',
      'Results guaranteed'
    ],
    trustBadges: [
      '1000+ Projects',
      'Industry Leader',
      '99% Success Rate'
    ],
    formPlaceholders: {
      fullName: 'Your name',
      phone: 'Your phone number',
      email: 'Your email address'
    }
  },
  'client3': {
    name: 'Digital Growth Co.',
    email: 'hello@digitalgrowth.co',
    whatsapp: '+1122334455',
    logo: '/logos/client3.png',
    primaryColor: '#48bb78',
    secondaryColor: '#38b2ac',
    headline: 'Scale Your Digital Presence',
    subheadline: 'Get a free digital marketing audit worth $500',
    features: [
      'Free website audit',
      'SEO strategy session',
      'Social media review',
      'Growth roadmap'
    ],
    trustBadges: [
      'Award Winning',
      '300% ROI Average',
      'Certified Experts'
    ]
  },
  'client4': {
    name: 'Elite Consulting',
    email: 'contact@eliteconsulting.com',
    whatsapp: '+5566778899',
    logo: '/logos/client4.png',
    primaryColor: '#805ad5',
    secondaryColor: '#d53f8c',
    headline: 'Unlock Your Business Potential',
    subheadline: 'Free consultation with industry-leading experts',
    features: [
      'Strategic planning',
      'Process optimization',
      'Revenue growth',
      'Risk mitigation'
    ],
    trustBadges: [
      'Fortune 500 Clients',
      '25+ Years Experience',
      'Global Reach'
    ]
  },
  'client5': {
    name: 'TechBoost Solutions',
    email: 'team@techboost.io',
    whatsapp: '+1357924680',
    logo: '/logos/client5.png',
    primaryColor: '#3182ce',
    secondaryColor: '#2c5aa0',
    headline: 'Accelerate Your Tech Journey',
    subheadline: 'Free technology assessment and roadmap consultation',
    features: [
      'Technology audit',
      'Digital transformation',
      'Cloud migration',
      'Security review'
    ],
    trustBadges: [
      'Cloud Certified',
      '200+ Migrations',
      '24/7 Support'
    ]
  },
  'client6': {
    name: 'Growth Partners',
    email: 'partners@growthco.com',
    whatsapp: '+2468135790',
    logo: '/logos/client6.png',
    primaryColor: '#ed8936',
    secondaryColor: '#dd6b20',
    headline: 'Partner with Growth Experts',
    subheadline: 'Free growth strategy session for ambitious businesses',
    features: [
      'Revenue optimization',
      'Market expansion',
      'Team scaling',
      'Investor readiness'
    ],
    trustBadges: [
      '$100M+ Revenue Generated',
      'Venture Backed',
      'YC Alumni'
    ]
  },
  'client7': {
    name: 'Creative Studio X',
    email: 'hello@creativestudiox.com',
    whatsapp: '+9876543210',
    logo: '/logos/client7.png',
    primaryColor: '#e53e3e',
    secondaryColor: '#c53030',
    headline: 'Bring Your Vision to Life',
    subheadline: 'Free creative consultation and concept development',
    features: [
      'Brand strategy',
      'Creative direction',
      'Design systems',
      'Campaign development'
    ],
    trustBadges: [
      'Award Winning',
      'Global Brands',
      'Creative Excellence'
    ]
  },
  'client8': {
    name: 'Performance Labs',
    email: 'labs@performancemax.com',
    whatsapp: '+1122446688',
    logo: '/logos/client8.png',
    primaryColor: '#38a169',
    secondaryColor: '#2f855a',
    headline: 'Maximize Your Performance',
    subheadline: 'Free performance audit and optimization strategy',
    features: [
      'Performance analysis',
      'Conversion optimization',
      'Analytics setup',
      'ROI tracking'
    ],
    trustBadges: [
      '400% Conversion Increase',
      'Data Driven',
      'Certified Analysts'
    ]
  },
  'client9': {
    name: 'Innovation Hub',
    email: 'innovation@hubco.com',
    whatsapp: '+5544332211',
    logo: '/logos/client9.png',
    primaryColor: '#805ad5',
    secondaryColor: '#553c9a',
    headline: 'Innovate for the Future',
    subheadline: 'Free innovation workshop and strategic planning session',
    features: [
      'Innovation audit',
      'Future planning',
      'Technology scouting',
      'Strategic partnerships'
    ],
    trustBadges: [
      'Innovation Leaders',
      'Patent Portfolio',
      'R&D Excellence'
    ]
  },
  'client10': {
    name: 'Success Architects',
    email: 'build@successarchitects.com',
    whatsapp: '+9988776655',
    logo: '/logos/client10.png',
    primaryColor: '#2b6cb0',
    secondaryColor: '#2c5aa0',
    headline: 'Architect Your Success',
    subheadline: 'Free success blueprint and strategic consultation',
    features: [
      'Success planning',
      'Goal architecture',
      'Implementation roadmap',
      'Progress tracking'
    ],
    trustBadges: [
      '95% Success Rate',
      'Strategic Excellence',
      'Proven Methods'
    ]
  }
}

/**
 * Get client configuration by ID
 * @param clientId - The client identifier
 * @returns Client configuration or null if not found
 */
export function getClientConfig(clientId: string): ClientConfig | null {
  return clients[clientId] || null
}

/**
 * Get all available client IDs
 * @returns Array of client IDs
 */
export function getClientIds(): string[] {
  return Object.keys(clients)
}

/**
 * Validate if a client ID exists
 * @param clientId - The client identifier to validate
 * @returns True if client exists, false otherwise
 */
export function isValidClientId(clientId: string): boolean {
  return clientId in clients
}

/**
 * Get client configuration with fallback
 * @param clientId - The client identifier
 * @param fallback - Fallback configuration if client not found
 * @returns Client configuration or fallback
 */
export function getClientConfigWithFallback(
  clientId: string,
  fallback: ClientConfig
): ClientConfig {
  return clients[clientId] || fallback
}