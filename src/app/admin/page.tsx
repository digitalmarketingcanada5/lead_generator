'use client'

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { LoginForm } from '@/components/admin/LoginForm'
import { AdminDashboard } from '@/components/admin/AdminDashboard'
import { checkAuthStatus, AdminUser } from '@/lib/auth'
import { AdminLoginData } from '@/lib/validations'
import { ApiResponse } from '@/types'

/**
 * Admin page component
 * 
 * This component handles:
 * - Authentication check on load
 * - Login form display for unauthenticated users
 * - Dashboard display for authenticated users
 * - Loading states and error handling
 */

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null)
  const [user, setUser] = useState<AdminUser | null>(null)
  const [loginLoading, setLoginLoading] = useState(false)
  const [loginError, setLoginError] = useState<string | null>(null)
  
  // Check authentication status on component mount
  useEffect(() => {
    checkInitialAuthStatus()
  }, [])
  
  const checkInitialAuthStatus = async () => {
    try {
      const authStatus = await checkAuthStatus()
      setIsAuthenticated(authStatus.isAuthenticated)
      setUser(authStatus.user || null)
    } catch (error) {
      console.error('Auth status check failed:', error)
      setIsAuthenticated(false)
    }
  }
  
  const handleLogin = async (credentials: AdminLoginData) => {
    try {
      setLoginLoading(true)
      setLoginError(null)
      
      const response = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(credentials),
        credentials: 'include'
      })
      
      const result: ApiResponse = await response.json()
      
      if (!response.ok) {
        throw new Error(result.error || 'Login failed')
      }
      
      if (!result.success) {
        throw new Error(result.error || 'Login failed')
      }
      
      // Update auth state
      setIsAuthenticated(true)
      setUser(result.data?.user || null)
      setLoginError(null)
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Login failed'
      setLoginError(errorMessage)
      console.error('Login error:', error)
    } finally {
      setLoginLoading(false)
    }
  }
  
  const handleLogout = async () => {
    try {
      await fetch('/api/admin/auth/logout', {
        method: 'POST',
        credentials: 'include'
      })
      
      // Update auth state
      setIsAuthenticated(false)
      setUser(null)
      setLoginError(null)
      
    } catch (error) {
      console.error('Logout error:', error)
    }
  }
  
  // Loading state while checking authentication
  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-gray-600">Checking authentication...</p>
        </motion.div>
      </div>
    )
  }
  
  return (
    <div className="min-h-screen bg-gray-50">
      <AnimatePresence mode="wait">
        {!isAuthenticated ? (
          <motion.div
            key="login"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.3 }}
            className="min-h-screen flex items-center justify-center p-4"
          >
            <LoginForm
              onLogin={handleLogin}
              isLoading={loginLoading}
              error={loginError}
            />
          </motion.div>
        ) : (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.3 }}
          >
            <AdminDashboard user={user} onLogout={handleLogout} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}