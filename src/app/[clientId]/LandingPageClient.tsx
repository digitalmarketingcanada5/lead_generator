'use client'

import React, { useEffect } from 'react'
import { motion } from 'framer-motion'
import { CheckCircle, Star, Shield, Clock, Users, Award } from 'lucide-react'
import { ClientConfig } from '@/types'
import { LeadForm } from '@/components/LeadForm'
import { cn, generateColorVariables } from '@/lib/utils'
import Image from 'next/image'

/**
 * Client-side landing page component with animations and interactivity
 * 
 * This component renders the complete landing page experience including:
 * - Hero section with client branding
 * - Features showcase
 * - Trust badges and testimonials
 * - Lead capture form
 * - Footer with contact information
 */

interface LandingPageClientProps {
  clientConfig: ClientConfig
  clientId: string
  utmParams: Record<string, any>
}

// Animation variants for staggered animations
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2
    }
  }
}

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.25, 0.25, 0, 1]
    }
  }
}

const floatingVariants = {
  initial: { y: 0, rotate: 0 },
  animate: {
    y: [-5, 5, -5],
    rotate: [-1, 1, -1],
    transition: {
      duration: 6,
      repeat: Infinity,
      ease: "easeInOut"
    }
  }
}

export function LandingPageClient({ clientConfig, clientId, utmParams }: LandingPageClientProps) {
  // Generate CSS custom properties for client branding
  const primaryColors = generateColorVariables(clientConfig.primaryColor)
  const secondaryColors = clientConfig.secondaryColor 
    ? generateColorVariables(clientConfig.secondaryColor) 
    : {}
  
  // Track page view for analytics
  useEffect(() => {
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'page_view', {
        page_title: `${clientConfig.headline} - ${clientConfig.name}`,
        page_location: window.location.href,
        custom_parameters: {
          client_id: clientId,
          utm_source: utmParams.utm_source,
          utm_medium: utmParams.utm_medium,
          utm_campaign: utmParams.utm_campaign
        }
      })
    }
  }, [clientConfig, clientId, utmParams])
  
  return (
    <div 
      className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100"
      style={{
        ...primaryColors,
        ...Object.fromEntries(
          Object.entries(secondaryColors).map(([key, value]) => 
            [key.replace('--primary', '--secondary'), value]
          )
        )
      }}
    >
      {/* Background Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <motion.div
          variants={floatingVariants}
          initial="initial"
          animate="animate"
          className="absolute top-20 left-10 w-32 h-32 rounded-full opacity-10"
          style={{ backgroundColor: clientConfig.primaryColor }}
        />
        <motion.div
          variants={floatingVariants}
          initial="initial"
          animate="animate"
          style={{ animationDelay: '2s' }}
          className="absolute bottom-32 right-16 w-24 h-24 rounded-full opacity-10"
          style={{ backgroundColor: clientConfig.secondaryColor || clientConfig.primaryColor }}
        />
        <motion.div
          variants={floatingVariants}
          initial="initial"
          animate="animate"
          style={{ animationDelay: '4s' }}
          className="absolute top-1/2 right-1/4 w-16 h-16 rounded-full opacity-10"
          style={{ backgroundColor: clientConfig.primaryColor }}
        />
      </div>
      
      {/* Main Content Container */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative z-10"
      >
        {/* Header */}
        <motion.header
          variants={itemVariants}
          className="container mx-auto px-4 py-6"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div 
                className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: clientConfig.primaryColor }}
              >
                <div className="w-6 h-6 bg-white rounded-sm" />
              </div>
              <span className="text-xl font-bold text-gray-900">
                {clientConfig.name}
              </span>
            </div>
            
            {/* Trust Indicators */}
            <div className="hidden md:flex items-center space-x-4 text-sm text-gray-600">
              <div className="flex items-center space-x-1">
                <Shield className="h-4 w-4" />
                <span>Secure</span>
              </div>
              <div className="flex items-center space-x-1">
                <Clock className="h-4 w-4" />
                <span>24/7 Support</span>
              </div>
            </div>
          </div>
        </motion.header>
        
        {/* Hero Section */}
        <motion.section
          variants={itemVariants}
          className="container mx-auto px-4 py-12 lg:py-20"
        >
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Content Side */}
            <div className="space-y-8">
              <motion.div
                variants={itemVariants}
                className="space-y-6"
              >
                <motion.h1
                  className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight"
                  variants={itemVariants}
                >
                  <span className="block">
                    {clientConfig.headline}
                  </span>
                </motion.h1>
                
                <motion.p
                  variants={itemVariants}
                  className="text-xl text-gray-600 leading-relaxed max-w-lg"
                >
                  {clientConfig.subheadline}
                </motion.p>
              </motion.div>
              
              {/* Features List */}
              {clientConfig.features && (
                <motion.div
                  variants={itemVariants}
                  className="space-y-4"
                >
                  {clientConfig.features.map((feature, index) => (
                    <motion.div
                      key={index}
                      variants={itemVariants}
                      className="flex items-center space-x-3"
                    >
                      <CheckCircle 
                        className="h-5 w-5 flex-shrink-0"
                        style={{ color: clientConfig.primaryColor }}
                      />
                      <span className="text-gray-700">{feature}</span>
                    </motion.div>
                  ))}
                </motion.div>
              )}
              
              {/* Trust Badges */}
              {clientConfig.trustBadges && (
                <motion.div
                  variants={itemVariants}
                  className="flex flex-wrap gap-6 pt-6"
                >
                  {clientConfig.trustBadges.map((badge, index) => (
                    <motion.div
                      key={index}
                      whileHover={{ scale: 1.05 }}
                      className="flex items-center space-x-2 text-sm text-gray-600"
                    >
                      <div 
                        className="w-8 h-8 rounded-full flex items-center justify-center"
                        style={{ backgroundColor: `${clientConfig.primaryColor}15` }}
                      >
                        {index === 0 && <Users className="h-4 w-4" style={{ color: clientConfig.primaryColor }} />}
                        {index === 1 && <Award className="h-4 w-4" style={{ color: clientConfig.primaryColor }} />}
                        {index === 2 && <Star className="h-4 w-4" style={{ color: clientConfig.primaryColor }} />}
                        {index > 2 && <CheckCircle className="h-4 w-4" style={{ color: clientConfig.primaryColor }} />}
                      </div>
                      <span className="font-medium">{badge}</span>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </div>
            
            {/* Form Side */}
            <motion.div
              variants={itemVariants}
              className="flex justify-center lg:justify-end"
            >
              <LeadForm 
                client={clientConfig} 
                clientId={clientId}
                className="w-full max-w-md"
              />
            </motion.div>
          </div>
        </motion.section>
        
        {/* Social Proof Section */}
        <motion.section
          variants={itemVariants}
          className="bg-white/50 backdrop-blur-sm border-y border-gray-200"
        >
          <div className="container mx-auto px-4 py-12">
            <motion.div
              variants={itemVariants}
              className="text-center mb-8"
            >
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Trusted by Industry Leaders
              </h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Join thousands of satisfied clients who have transformed their business 
                with our proven strategies and expert guidance.
              </p>
            </motion.div>
            
            {/* Stats Grid */}
            <motion.div
              variants={containerVariants}
              className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center"
            >
              <motion.div
                variants={itemVariants}
                className="space-y-2"
              >
                <div 
                  className="text-3xl font-bold"
                  style={{ color: clientConfig.primaryColor }}
                >
                  500+
                </div>
                <div className="text-gray-600">Happy Clients</div>
              </motion.div>
              
              <motion.div
                variants={itemVariants}
                className="space-y-2"
              >
                <div 
                  className="text-3xl font-bold"
                  style={{ color: clientConfig.primaryColor }}
                >
                  98%
                </div>
                <div className="text-gray-600">Success Rate</div>
              </motion.div>
              
              <motion.div
                variants={itemVariants}
                className="space-y-2"
              >
                <div 
                  className="text-3xl font-bold"
                  style={{ color: clientConfig.primaryColor }}
                >
                  24/7
                </div>
                <div className="text-gray-600">Support</div>
              </motion.div>
              
              <motion.div
                variants={itemVariants}
                className="space-y-2"
              >
                <div 
                  className="text-3xl font-bold"
                  style={{ color: clientConfig.primaryColor }}
                >
                  10+
                </div>
                <div className="text-gray-600">Years Experience</div>
              </motion.div>
            </motion.div>
          </div>
        </motion.section>
        
        {/* CTA Section */}
        <motion.section
          variants={itemVariants}
          className="container mx-auto px-4 py-16 text-center"
        >
          <motion.div
            variants={itemVariants}
            className="max-w-3xl mx-auto space-y-6"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
              Ready to Get Started?
            </h2>
            <p className="text-xl text-gray-600">
              Fill out the form above and we'll contact you within 24 hours to discuss 
              how we can help transform your business.
            </p>
            
            <motion.div
              className="inline-flex items-center space-x-2 text-sm text-gray-500 bg-white/60 px-4 py-2 rounded-full backdrop-blur-sm"
              whileHover={{ scale: 1.05 }}
            >
              <Shield className="h-4 w-4" />
              <span>100% secure and confidential</span>
            </motion.div>
          </motion.div>
        </motion.section>
        
        {/* Footer */}
        <motion.footer
          variants={itemVariants}
          className="border-t border-gray-200 bg-white/30 backdrop-blur-sm"
        >
          <div className="container mx-auto px-4 py-8">
            <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
              <div className="flex items-center space-x-3">
                <div 
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: clientConfig.primaryColor }}
                >
                  <div className="w-4 h-4 bg-white rounded-sm" />
                </div>
                <span className="font-semibold text-gray-900">
                  {clientConfig.name}
                </span>
              </div>
              
              <div className="flex items-center space-x-6 text-sm text-gray-600">
                <div className="flex items-center space-x-2">
                  <span>Email:</span>
                  <span className="font-medium">{clientConfig.email}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span>WhatsApp:</span>
                  <span className="font-medium">{clientConfig.whatsapp}</span>
                </div>
              </div>
            </div>
            
            <div className="mt-6 pt-6 border-t border-gray-200 text-center">
              <p className="text-sm text-gray-500">
                © {new Date().getFullYear()} {clientConfig.name}. All rights reserved. 
                This page is secure and your information is protected.
              </p>
            </div>
          </div>
        </motion.footer>
      </motion.div>
    </div>
  )
}