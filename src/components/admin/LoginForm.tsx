'use client'

import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { motion, AnimatePresence } from 'framer-motion'
import { Eye, EyeOff, Loader2, AlertCircle, Lock, Mail } from 'lucide-react'
import { adminLoginSchema, AdminLoginData } from '@/lib/validations'
import { cn } from '@/lib/utils'

/**
 * Admin login form component
 * 
 * Features:
 * - Form validation with react-hook-form and Zod
 * - Password visibility toggle
 * - Loading states and error handling
 * - Animated feedback messages
 * - Responsive design
 */

interface LoginFormProps {
  onLogin: (credentials: AdminLoginData) => Promise<void>
  isLoading?: boolean
  error?: string | null
}

export function LoginForm({ onLogin, isLoading = false, error }: LoginFormProps) {
  const [showPassword, setShowPassword] = useState(false)
  
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    setError,
    clearErrors
  } = useForm<AdminLoginData>({
    resolver: zodResolver(adminLoginSchema),
    mode: 'onBlur'
  })
  
  const onSubmit = async (data: AdminLoginData) => {
    try {
      clearErrors()
      await onLogin(data)
    } catch (error) {
      console.error('Login error:', error)
      setError('root', {
        type: 'server',
        message: error instanceof Error ? error.message : 'Login failed'
      })
    }
  }
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-md mx-auto"
    >
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="text-center mb-8"
      >
        <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
          <Lock className="h-8 w-8 text-blue-600" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Admin Login
        </h1>
        <p className="text-gray-600">
          Sign in to access the lead management dashboard
        </p>
      </motion.div>
      
      {/* Error Message */}
      <AnimatePresence>
        {(error || errors.root) && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl"
          >
            <div className="flex items-center space-x-3">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
              <p className="text-red-800 text-sm">
                {error || errors.root?.message || 'Login failed'}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Login Form */}
      <motion.form
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-6 bg-white p-8 rounded-2xl shadow-lg border border-gray-100"
      >
        {/* Email Field */}
        <div className="space-y-2">
          <label htmlFor="email" className="block text-sm font-medium text-gray-700">
            Email Address
          </label>
          <div className="relative">
            <input
              id="email"
              type="email"
              {...register('email')}
              className={cn(
                "w-full px-4 py-3 pl-12 border rounded-xl transition-all duration-200",
                "focus:outline-none focus:ring-2 focus:border-transparent",
                "placeholder-gray-400 text-gray-900",
                errors.email
                  ? "border-red-300 focus:ring-red-500/20"
                  : "border-gray-200 hover:border-gray-300 focus:ring-blue-500/20 focus:border-blue-400"
              )}
              placeholder="admin@example.com"
              disabled={isLoading}
              autoComplete="email"
            />
            <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          </div>
          
          <AnimatePresence>
            {errors.email && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="text-xs text-red-600"
              >
                {errors.email.message}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
        
        {/* Password Field */}
        <div className="space-y-2">
          <label htmlFor="password" className="block text-sm font-medium text-gray-700">
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              {...register('password')}
              className={cn(
                "w-full px-4 py-3 pl-12 pr-12 border rounded-xl transition-all duration-200",
                "focus:outline-none focus:ring-2 focus:border-transparent",
                "placeholder-gray-400 text-gray-900",
                errors.password
                  ? "border-red-300 focus:ring-red-500/20"
                  : "border-gray-200 hover:border-gray-300 focus:ring-blue-500/20 focus:border-blue-400"
              )}
              placeholder="Enter your password"
              disabled={isLoading}
              autoComplete="current-password"
            />
            <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              disabled={isLoading}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          
          <AnimatePresence>
            {errors.password && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="text-xs text-red-600"
              >
                {errors.password.message}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
        
        {/* Submit Button */}
        <motion.button
          type="submit"
          disabled={isLoading || !isValid}
          whileHover={{ scale: isLoading ? 1 : 1.02 }}
          whileTap={{ scale: isLoading ? 1 : 0.98 }}
          className={cn(
            "w-full py-3 px-6 rounded-xl font-semibold text-white transition-all duration-200",
            "focus:outline-none focus:ring-4 focus:ring-blue-500/50",
            "disabled:opacity-70 disabled:cursor-not-allowed",
            "shadow-lg hover:shadow-xl",
            "bg-blue-600 hover:bg-blue-700"
          )}
        >
          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center justify-center space-x-2"
              >
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Signing in...</span>
              </motion.div>
            ) : (
              <motion.span
                key="submit"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                Sign In
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
        
        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="text-center pt-4 border-t border-gray-100"
        >
          <p className="text-xs text-gray-500">
            Secure admin access to Lead Generator dashboard
          </p>
        </motion.div>
      </motion.form>
    </motion.div>
  )
}