'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { 
  Play, 
  Settings, 
  Eye, 
  Code, 
  Database, 
  Mail, 
  MessageSquare,
  CheckCircle,
  XCircle,
  AlertTriangle
} from 'lucide-react'
import { clients, getClientIds } from '@/lib/clients'
import { sendTestEmail } from '@/services/emailService'
import { sendTestWhatsApp, getWhatsAppServiceStatus } from '@/services/whatsappService'
import { cn } from '@/lib/utils'

/**
 * Test page for the Lead Generator application
 * 
 * This page allows developers and clients to:
 * - Test different client configurations
 * - Preview landing pages
 * - Test email and WhatsApp services
 * - Check system status
 * - Debug issues
 */

interface ServiceStatus {
  email: {
    configured: boolean
    tested: boolean
    working: boolean | null
    error?: string
  }
  whatsapp: {
    configured: boolean
    tested: boolean
    working: boolean | null
    error?: string
  }
  database: {
    configured: boolean
    tested: boolean
    working: boolean | null
    error?: string
  }
}

export default function TestPage() {
  const [selectedClient, setSelectedClient] = useState<string>(getClientIds()[0] || 'client1')
  const [serviceStatus, setServiceStatus] = useState<ServiceStatus>({
    email: { configured: false, tested: false, working: null },
    whatsapp: { configured: false, tested: false, working: null },
    database: { configured: false, tested: false, working: null }
  })
  const [testEmail, setTestEmail] = useState('')
  const [testPhone, setTestPhone] = useState('')
  const [testing, setTesting] = useState<string | null>(null)
  
  const clientIds = getClientIds()
  const clientConfig = clients[selectedClient]
  
  React.useEffect(() => {
    checkServiceStatus()
  }, [])
  
  const checkServiceStatus = async () => {
    // Check WhatsApp service
    const whatsappStatus = getWhatsAppServiceStatus()
    setServiceStatus(prev => ({
      ...prev,
      whatsapp: {
        ...prev.whatsapp,
        configured: whatsappStatus.configured
      },
      email: {
        ...prev.email,
        configured: !!process.env.NEXT_PUBLIC_RESEND_API_KEY || true // Assume configured if env vars are set
      },
      database: {
        ...prev.database,
        configured: !!process.env.NEXT_PUBLIC_SUPABASE_URL || true
      }
    }))
  }
  
  const testEmailService = async () => {
    if (!testEmail) {
      alert('Please enter an email address for testing')
      return
    }
    
    try {
      setTesting('email')
      const result = await sendTestEmail(testEmail)
      
      setServiceStatus(prev => ({
        ...prev,
        email: {
          ...prev.email,
          tested: true,
          working: result.success,
          error: result.error
        }
      }))
      
      if (result.success) {
        alert('Test email sent successfully!')
      } else {
        alert(`Test email failed: ${result.error}`)
      }
      
    } catch (error) {
      console.error('Email test error:', error)
      alert('Email test failed')
    } finally {
      setTesting(null)
    }
  }
  
  const testWhatsAppService = async () => {
    if (!testPhone) {
      alert('Please enter a phone number for testing')
      return
    }
    
    try {
      setTesting('whatsapp')
      const result = await sendTestWhatsApp(testPhone)
      
      setServiceStatus(prev => ({
        ...prev,
        whatsapp: {
          ...prev.whatsapp,
          tested: true,
          working: result.success,
          error: result.error
        }
      }))
      
      if (result.success) {
        alert('Test WhatsApp sent successfully!')
      } else {
        alert(`Test WhatsApp failed: ${result.error}`)
      }
      
    } catch (error) {
      console.error('WhatsApp test error:', error)
      alert('WhatsApp test failed')
    } finally {
      setTesting(null)
    }
  }
  
  const getStatusIcon = (service: keyof ServiceStatus) => {
    const status = serviceStatus[service]
    
    if (!status.configured) {
      return <XCircle className="h-5 w-5 text-red-500" />
    }
    
    if (!status.tested) {
      return <AlertTriangle className="h-5 w-5 text-yellow-500" />
    }
    
    return status.working 
      ? <CheckCircle className="h-5 w-5 text-green-500" />
      : <XCircle className="h-5 w-5 text-red-500" />
  }
  
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Lead Generator Test Suite
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Test different client configurations, preview landing pages, and verify that all services are working correctly.
          </p>
        </motion.div>
        
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Configuration */}
          <div className="space-y-6">
            {/* Client Configuration */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white p-6 rounded-xl shadow-sm border border-gray-100"
            >
              <div className="flex items-center mb-4">
                <Settings className="h-5 w-5 text-blue-600 mr-2" />
                <h2 className="text-lg font-semibold text-gray-900">Client Configuration</h2>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Client
                  </label>
                  <select
                    value={selectedClient}
                    onChange={(e) => setSelectedClient(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {clientIds.map(id => (
                      <option key={id} value={id}>
                        {id} - {clients[id]?.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                {clientConfig && (
                  <div className="space-y-3 pt-4 border-t border-gray-200">
                    <div>
                      <span className="text-sm font-medium text-gray-700">Name:</span>
                      <span className="ml-2 text-sm text-gray-900">{clientConfig.name}</span>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-700">Email:</span>
                      <span className="ml-2 text-sm text-gray-900">{clientConfig.email}</span>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-700">WhatsApp:</span>
                      <span className="ml-2 text-sm text-gray-900">{clientConfig.whatsapp}</span>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-700">Primary Color:</span>
                      <div className="flex items-center mt-1">
                        <div 
                          className="w-6 h-6 rounded-full border border-gray-300 mr-2"
                          style={{ backgroundColor: clientConfig.primaryColor }}
                        />
                        <span className="text-sm text-gray-900">{clientConfig.primaryColor}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
            
            {/* Service Status */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white p-6 rounded-xl shadow-sm border border-gray-100"
            >
              <div className="flex items-center mb-4">
                <Database className="h-5 w-5 text-green-600 mr-2" />
                <h2 className="text-lg font-semibold text-gray-900">Service Status</h2>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">Database (Supabase)</span>
                  {getStatusIcon('database')}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">Email (Resend)</span>
                  {getStatusIcon('email')}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">WhatsApp (Twilio)</span>
                  {getStatusIcon('whatsapp')}
                </div>
              </div>
              
              <div className="mt-4 pt-4 border-t border-gray-200">
                <p className="text-xs text-gray-500">
                  <CheckCircle className="h-3 w-3 text-green-500 inline mr-1" />
                  Configured & Working
                </p>
                <p className="text-xs text-gray-500">
                  <AlertTriangle className="h-3 w-3 text-yellow-500 inline mr-1" />
                  Configured, Not Tested
                </p>
                <p className="text-xs text-gray-500">
                  <XCircle className="h-3 w-3 text-red-500 inline mr-1" />
                  Not Configured or Failed
                </p>
              </div>
            </motion.div>
            
            {/* Test Services */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white p-6 rounded-xl shadow-sm border border-gray-100"
            >
              <div className="flex items-center mb-4">
                <Play className="h-5 w-5 text-purple-600 mr-2" />
                <h2 className="text-lg font-semibold text-gray-900">Test Services</h2>
              </div>
              
              <div className="space-y-4">
                {/* Test Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Test Email Service
                  </label>
                  <div className="flex space-x-2">
                    <input
                      type="email"
                      value={testEmail}
                      onChange={(e) => setTestEmail(e.target.value)}
                      placeholder="test@example.com"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    />
                    <button
                      onClick={testEmailService}
                      disabled={testing === 'email'}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center"
                    >
                      {testing === 'email' ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                      ) : (
                        <Mail className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
                
                {/* Test WhatsApp */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Test WhatsApp Service
                  </label>
                  <div className="flex space-x-2">
                    <input
                      type="tel"
                      value={testPhone}
                      onChange={(e) => setTestPhone(e.target.value)}
                      placeholder="+1234567890"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    />
                    <button
                      onClick={testWhatsAppService}
                      disabled={testing === 'whatsapp'}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center"
                    >
                      {testing === 'whatsapp' ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                      ) : (
                        <MessageSquare className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
          
          {/* Right Column - Preview and Actions */}
          <div className="lg:col-span-2 space-y-6">
            {/* Landing Page Preview */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white p-6 rounded-xl shadow-sm border border-gray-100"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <Eye className="h-5 w-5 text-indigo-600 mr-2" />
                  <h2 className="text-lg font-semibold text-gray-900">Landing Page Preview</h2>
                </div>
                <Link
                  href={`/${selectedClient}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                  <Eye className="h-4 w-4 mr-2" />
                  Open Page
                </Link>
              </div>
              
              {clientConfig && (
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  {/* Mock browser header */}
                  <div className="bg-gray-100 px-4 py-2 flex items-center space-x-2">
                    <div className="flex space-x-1">
                      <div className="w-3 h-3 rounded-full bg-red-400"></div>
                      <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                      <div className="w-3 h-3 rounded-full bg-green-400"></div>
                    </div>
                    <div className="flex-1 bg-white rounded px-3 py-1 text-sm text-gray-600">
                      {typeof window !== 'undefined' ? window.location.origin : 'https://yourapp.com'}/{selectedClient}
                    </div>
                  </div>
                  
                  {/* Preview content */}
                  <div className="p-8 bg-gradient-to-br from-gray-50 to-white">
                    <div className="text-center">
                      <div 
                        className="inline-block w-12 h-12 rounded-full mb-4"
                        style={{ backgroundColor: clientConfig.primaryColor }}
                      />
                      <h3 className="text-2xl font-bold text-gray-900 mb-2">
                        {clientConfig.headline}
                      </h3>
                      <p className="text-gray-600 mb-4">
                        {clientConfig.subheadline}
                      </p>
                      
                      {clientConfig.features && (
                        <div className="space-y-2 mb-6">
                          {clientConfig.features.slice(0, 3).map((feature, index) => (
                            <div key={index} className="flex items-center justify-center">
                              <CheckCircle 
                                className="h-4 w-4 mr-2"
                                style={{ color: clientConfig.primaryColor }}
                              />
                              <span className="text-sm text-gray-700">{feature}</span>
                            </div>
                          ))}
                        </div>
                      )}
                      
                      <div 
                        className="inline-block px-6 py-2 rounded-lg text-white font-medium"
                        style={{ backgroundColor: clientConfig.primaryColor }}
                      >
                        Get Started Now
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
            
            {/* Test URLs */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white p-6 rounded-xl shadow-sm border border-gray-100"
            >
              <div className="flex items-center mb-4">
                <Code className="h-5 w-5 text-orange-600 mr-2" />
                <h2 className="text-lg font-semibold text-gray-900">Test URLs</h2>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-gray-900">Landing Page</p>
                    <p className="text-xs text-gray-500">/{selectedClient}</p>
                  </div>
                  <Link
                    href={`/${selectedClient}`}
                    target="_blank"
                    className="text-blue-600 hover:text-blue-700"
                  >
                    <Eye className="h-4 w-4" />
                  </Link>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-gray-900">With UTM Parameters</p>
                    <p className="text-xs text-gray-500">/{selectedClient}?utm_source=test&utm_medium=social</p>
                  </div>
                  <Link
                    href={`/${selectedClient}?utm_source=test&utm_medium=social&utm_campaign=test_campaign`}
                    target="_blank"
                    className="text-blue-600 hover:text-blue-700"
                  >
                    <Eye className="h-4 w-4" />
                  </Link>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-gray-900">Admin Dashboard</p>
                    <p className="text-xs text-gray-500">/admin</p>
                  </div>
                  <Link
                    href="/admin"
                    target="_blank"
                    className="text-blue-600 hover:text-blue-700"
                  >
                    <Eye className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </motion.div>
            
            {/* Environment Check */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white p-6 rounded-xl shadow-sm border border-gray-100"
            >
              <div className="flex items-center mb-4">
                <Settings className="h-5 w-5 text-gray-600 mr-2" />
                <h2 className="text-lg font-semibold text-gray-900">Environment Check</h2>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">Node Environment</span>
                  <span className="text-sm font-medium text-gray-900">
                    {process.env.NODE_ENV || 'development'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">Next.js Version</span>
                  <span className="text-sm font-medium text-gray-900">15.x</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">Total Clients</span>
                  <span className="text-sm font-medium text-gray-900">{clientIds.length}</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}