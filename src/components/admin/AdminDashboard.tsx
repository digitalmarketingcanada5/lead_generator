'use client'

import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  Users, 
  TrendingUp, 
  Clock, 
  Download, 
  LogOut, 
  Search,
  Filter,
  Calendar,
  Mail,
  Phone,
  ExternalLink,
  RefreshCw
} from 'lucide-react'
import { AdminUser } from '@/lib/auth'
import { Lead, Analytics, ApiResponse } from '@/types'
import { formatDate, formatPhoneNumber, cn } from '@/lib/utils'
import { getClientIds } from '@/lib/clients'

/**
 * Admin dashboard component
 * 
 * Features:
 * - Real-time lead management
 * - Analytics and statistics
 * - Filtering and search
 * - CSV export functionality
 * - Responsive design
 */

interface AdminDashboardProps {
  user: AdminUser | null
  onLogout: () => void
}

interface DashboardState {
  leads: Lead[]
  analytics: Analytics | null
  loading: boolean
  error: string | null
  filters: {
    clientId: string
    startDate: string
    endDate: string
    searchTerm: string
  }
}

export function AdminDashboard({ user, onLogout }: AdminDashboardProps) {
  const [state, setState] = useState<DashboardState>({
    leads: [],
    analytics: null,
    loading: true,
    error: null,
    filters: {
      clientId: '',
      startDate: '',
      endDate: '',
      searchTerm: ''
    }
  })
  
  const [exportLoading, setExportLoading] = useState(false)
  const clientIds = getClientIds()
  
  // Load leads on component mount and when filters change
  useEffect(() => {
    loadLeads()
  }, [state.filters])
  
  const loadLeads = async () => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }))
      
      const queryParams = new URLSearchParams()
      Object.entries(state.filters).forEach(([key, value]) => {
        if (value) queryParams.set(key, value)
      })
      
      const response = await fetch(`/api/admin/leads?${queryParams}`, {
        credentials: 'include'
      })
      
      const result: ApiResponse = await response.json()
      
      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to load leads')
      }
      
      setState(prev => ({
        ...prev,
        leads: result.data.leads || [],
        analytics: result.data.analytics || null,
        loading: false
      }))
      
    } catch (error) {
      console.error('Load leads error:', error)
      setState(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'Failed to load leads'
      }))
    }
  }
  
  const updateFilter = (key: keyof DashboardState['filters'], value: string) => {
    setState(prev => ({
      ...prev,
      filters: {
        ...prev.filters,
        [key]: value
      }
    }))
  }
  
  const clearFilters = () => {
    setState(prev => ({
      ...prev,
      filters: {
        clientId: '',
        startDate: '',
        endDate: '',
        searchTerm: ''
      }
    }))
  }
  
  const exportLeads = async () => {
    try {
      setExportLoading(true)
      
      const queryParams = new URLSearchParams()
      Object.entries(state.filters).forEach(([key, value]) => {
        if (value) queryParams.set(key, value)
      })
      
      const response = await fetch(`/api/admin/leads/export?${queryParams}`, {
        credentials: 'include'
      })
      
      if (!response.ok) {
        throw new Error('Export failed')
      }
      
      // Download the CSV file
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `leads-export-${new Date().toISOString().split('T')[0]}.csv`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
      
    } catch (error) {
      console.error('Export error:', error)
      alert('Export failed. Please try again.')
    } finally {
      setExportLoading(false)
    }
  }
  
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Lead Generator Admin</h1>
              <p className="text-gray-600">Welcome back, {user?.name}</p>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={loadLeads}
                disabled={state.loading}
                className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                <RefreshCw className={cn('h-4 w-4 mr-2', state.loading && 'animate-spin')} />
                Refresh
              </button>
              <button
                onClick={onLogout}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg text-sm font-medium text-white bg-red-600 hover:bg-red-700"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Analytics Cards */}
        {state.analytics && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
          >
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Users className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Leads</p>
                  <p className="text-3xl font-bold text-gray-900">{state.analytics.totalLeads}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 rounded-lg">
                  <TrendingUp className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Today</p>
                  <p className="text-3xl font-bold text-gray-900">{state.analytics.leadsToday}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="flex items-center">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Clock className="h-6 w-6 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Avg Response Time</p>
                  <p className="text-3xl font-bold text-gray-900">< 1hr</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
        
        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-6"
        >
          <div className="flex flex-wrap gap-4 items-center justify-between">
            <div className="flex flex-wrap gap-4 items-center">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search leads..."
                  value={state.filters.searchTerm}
                  onChange={(e) => updateFilter('searchTerm', e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              {/* Client Filter */}
              <select
                value={state.filters.clientId}
                onChange={(e) => updateFilter('clientId', e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Clients</option>
                {clientIds.map(id => (
                  <option key={id} value={id}>{id}</option>
                ))}
              </select>
              
              {/* Date Filters */}
              <input
                type="date"
                value={state.filters.startDate}
                onChange={(e) => updateFilter('startDate', e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <input
                type="date"
                value={state.filters.endDate}
                onChange={(e) => updateFilter('endDate', e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              
              <button
                onClick={clearFilters}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                Clear Filters
              </button>
            </div>
            
            {/* Export Button */}
            <button
              onClick={exportLeads}
              disabled={exportLoading}
              className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
            >
              <Download className="h-4 w-4 mr-2" />
              {exportLoading ? 'Exporting...' : 'Export CSV'}
            </button>
          </div>
        </motion.div>
        
        {/* Leads Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden"
        >
          {state.loading ? (
            <div className="p-8 text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
              <p className="text-gray-600">Loading leads...</p>
            </div>
          ) : state.error ? (
            <div className="p-8 text-center">
              <p className="text-red-600 mb-4">{state.error}</p>
              <button
                onClick={loadLeads}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Try Again
              </button>
            </div>
          ) : state.leads.length === 0 ? (
            <div className="p-8 text-center">
              <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No leads found matching your criteria</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Contact
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Client
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Source
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Submitted
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {state.leads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {lead.full_name}
                          </div>
                          <div className="text-sm text-gray-500">
                            {lead.email}
                          </div>
                          <div className="text-sm text-gray-500">
                            {formatPhoneNumber(lead.phone)}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{lead.client_name || lead.client_id}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {lead.utm_source || 'Direct'}
                        </div>
                        {lead.utm_medium && (
                          <div className="text-xs text-gray-500">{lead.utm_medium}</div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(lead.submitted_at)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <a
                            href={`tel:${lead.phone}`}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            <Phone className="h-4 w-4" />
                          </a>
                          <a
                            href={`mailto:${lead.email}`}
                            className="text-green-600 hover:text-green-900"
                          >
                            <Mail className="h-4 w-4" />
                          </a>
                          {lead.source_url && (
                            <a
                              href={lead.source_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-gray-600 hover:text-gray-900"
                            >
                              <ExternalLink className="h-4 w-4" />
                            </a>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}