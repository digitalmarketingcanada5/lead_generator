import React from 'react'
import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { motion } from 'framer-motion'
import { getClientConfig } from '@/lib/clients'
import { LandingPageClient } from './LandingPageClient'

/**
 * Dynamic landing page for each client
 * 
 * This page is server-side rendered and generates different content
 * based on the clientId parameter. Each client gets their own
 * branded landing page with custom colors, content, and form.
 * 
 * Features:
 * - Dynamic metadata generation for SEO
 * - Client-specific branding and content
 * - Responsive design with animations
 * - Form with validation and submission
 * - UTM parameter tracking
 */

interface PageProps {
  params: {
    clientId: string
  }
  searchParams: {
    utm_source?: string
    utm_medium?: string
    utm_campaign?: string
    [key: string]: string | string[] | undefined
  }
}

// Generate metadata for SEO optimization
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const clientConfig = getClientConfig(params.clientId)
  
  if (!clientConfig) {
    return {
      title: 'Page Not Found',
      description: 'The requested page could not be found.'
    }
  }
  
  return {
    title: `${clientConfig.headline} - ${clientConfig.name}`,
    description: clientConfig.subheadline,
    openGraph: {
      title: clientConfig.headline,
      description: clientConfig.subheadline,
      type: 'website',
      siteName: clientConfig.name,
      images: [
        {
          url: clientConfig.logo,
          width: 1200,
          height: 630,
          alt: `${clientConfig.name} - ${clientConfig.headline}`
        }
      ]
    },
    twitter: {
      card: 'summary_large_image',
      title: clientConfig.headline,
      description: clientConfig.subheadline,
      images: [clientConfig.logo]
    },
    robots: {
      index: true,
      follow: true
    }
  }
}

// Main page component (server-side)
export default function ClientLandingPage({ params, searchParams }: PageProps) {
  const clientConfig = getClientConfig(params.clientId)
  
  // Return 404 if client configuration not found
  if (!clientConfig) {
    notFound()
  }
  
  return (
    <LandingPageClient 
      clientConfig={clientConfig} 
      clientId={params.clientId}
      utmParams={searchParams}
    />
  )
}

// Generate static params for known clients (optional optimization)
export async function generateStaticParams() {
  // This would generate static pages for all known clients
  // Comment out in development, enable for production
  
  /* 
  const { getClientIds } = await import('@/lib/clients')
  const clientIds = getClientIds()
  
  return clientIds.map((clientId) => ({
    clientId
  }))
  */
  
  return [] // Return empty array to generate pages on-demand
}