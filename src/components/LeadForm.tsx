'use client'

import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Loader2, CheckCircle, AlertCircle, Phone, Mail, User } from 'lucide-react'
import { ClientConfig } from '@/types'
import { useLeadForm, useFormFieldState } from '@/hooks/useLeadForm'
import { cn, generateColorVariables } from '@/lib/utils'

/**
 * Lead capture form component with animations and validation
 * 
 * Features:
 * - Real-time validation with error messages
 * - Loading states and success animations
 * - Responsive design with mobile-first approach
 * - Animated floating labels
 * - Client-specific branding and colors
 */

interface LeadFormProps {
  client: ClientConfig
  clientId: string
  className?: string
}

export function LeadForm({ client, clientId, className }: LeadFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    isSubmitting,
    isSuccess,
    error,
    onSubmit,
    clearError
  } = useLeadForm({
    clientId,
    onSuccess: (data) => {
      console.log('Lead submitted successfully:', data)
      // Track conversion if analytics are available
      if (typeof window !== 'undefined' && (window as any).gtag) {
        (window as any).gtag('event', 'conversion', {
          send_to: 'CONVERSION_ID', // Replace with actual conversion ID
          value: 1,
          currency: 'USD'
        })
      }
    },
    onError: (error) => {
      console.error('Lead submission failed:', error)
    }
  })
  
  const { 
    focusedField, 
    handleFocus, 
    handleBlur, 
    isFieldActive 
  } = useFormFieldState()
  
  // Generate CSS custom properties for client branding
  const colorVariables = generateColorVariables(client.primaryColor)
  const secondaryVariables = client.secondaryColor 
    ? generateColorVariables(client.secondaryColor) 
    : {}
  
  return (
    <div 
      className={cn(
        "w-full max-w-md mx-auto p-6 bg-white rounded-2xl shadow-2xl border border-gray-100",
        "backdrop-blur-sm bg-white/90",
        className
      )}
      style={{
        ...colorVariables,
        ...Object.fromEntries(
          Object.entries(secondaryVariables).map(([key, value]) => 
            [key.replace('--primary', '--secondary'), value]
          )
        )
      }}
    >
      {/* Form Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-6"
      >
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="inline-block p-3 rounded-full mb-4"
          style={{ backgroundColor: `var(--primary-100)` }}
        >
          <div 
            className="w-6 h-6 rounded-full"
            style={{ backgroundColor: client.primaryColor }}
          />
        </motion.div>
        
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          {client.headline}
        </h2>
        <p className="text-gray-600 text-sm leading-relaxed">
          {client.subheadline}
        </p>
      </motion.div>
      
      {/* Success State */}
      <AnimatePresence>
        {isSuccess && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl"
          >
            <div className="flex items-center space-x-3">
              <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0" />
              <div>
                <p className="text-green-800 font-medium text-sm">
                  Thank you for your interest!
                </p>
                <p className="text-green-600 text-xs mt-1">
                  We'll contact you within 24 hours.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Error State */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl"
          >
            <div className="flex items-center space-x-3">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-red-800 font-medium text-sm">
                  {error}
                </p>
              </div>
              <button
                onClick={clearError}
                className="text-red-400 hover:text-red-600 transition-colors"
                type="button"
              >
                ×
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Full Name Field */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="relative"
        >
          <div className="relative">
            <input
              type="text"
              {...register('fullName')}
              onFocus={() => handleFocus('fullName')}
              onBlur={(e) => handleBlur('fullName', e.target.value)}
              className={cn(
                "w-full px-4 py-3 pl-12 border rounded-xl transition-all duration-200",
                "focus:outline-none focus:ring-2 focus:border-transparent",
                "placeholder-gray-400 text-gray-900",
                errors.fullName
                  ? "border-red-300 focus:ring-red-500/20"
                  : "border-gray-200 hover:border-gray-300 focus:ring-blue-500/20",
                isFieldActive('fullName') && "border-blue-400"
              )}
              style={{
                ...(isFieldActive('fullName') && {
                  borderColor: client.primaryColor,
                  boxShadow: `0 0 0 3px ${client.primaryColor}20`
                })
              }}
              placeholder={client.formPlaceholders?.fullName || "Enter your full name"}
              disabled={isSubmitting}
            />
            <User 
              className={cn(
                "absolute left-4 top-1/2 transform -translate-y-1/2 h-4 w-4 transition-colors",
                isFieldActive('fullName') ? "text-blue-600" : "text-gray-400"
              )}
              style={{
                ...(isFieldActive('fullName') && { color: client.primaryColor })
              }}
            />
            
            {/* Animated label */}
            <motion.label
              className={cn(
                "absolute left-12 transition-all duration-200 pointer-events-none",
                isFieldActive('fullName')
                  ? "top-2 text-xs font-medium"
                  : "top-1/2 transform -translate-y-1/2 text-sm text-gray-500"
              )}
              style={{
                ...(isFieldActive('fullName') && { color: client.primaryColor })
              }}
            >
              Full Name
            </motion.label>
          </div>
          
          <AnimatePresence>
            {errors.fullName && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-2 text-xs text-red-600"
              >
                {errors.fullName.message}
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>
        
        {/* Phone Field */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="relative"
        >
          <div className="relative">
            <input
              type="tel"
              {...register('phone')}
              onFocus={() => handleFocus('phone')}
              onBlur={(e) => handleBlur('phone', e.target.value)}
              className={cn(
                "w-full px-4 py-3 pl-12 border rounded-xl transition-all duration-200",
                "focus:outline-none focus:ring-2 focus:border-transparent",
                "placeholder-gray-400 text-gray-900",
                errors.phone
                  ? "border-red-300 focus:ring-red-500/20"
                  : "border-gray-200 hover:border-gray-300 focus:ring-blue-500/20",
                isFieldActive('phone') && "border-blue-400"
              )}
              style={{
                ...(isFieldActive('phone') && {
                  borderColor: client.primaryColor,
                  boxShadow: `0 0 0 3px ${client.primaryColor}20`
                })
              }}
              placeholder={client.formPlaceholders?.phone || "+1 (555) 123-4567"}
              disabled={isSubmitting}
            />
            <Phone 
              className={cn(
                "absolute left-4 top-1/2 transform -translate-y-1/2 h-4 w-4 transition-colors",
                isFieldActive('phone') ? "text-blue-600" : "text-gray-400"
              )}
              style={{
                ...(isFieldActive('phone') && { color: client.primaryColor })
              }}
            />
            
            <motion.label
              className={cn(
                "absolute left-12 transition-all duration-200 pointer-events-none",
                isFieldActive('phone')
                  ? "top-2 text-xs font-medium"
                  : "top-1/2 transform -translate-y-1/2 text-sm text-gray-500"
              )}
              style={{
                ...(isFieldActive('phone') && { color: client.primaryColor })
              }}
            >
              Phone Number
            </motion.label>
          </div>
          
          <AnimatePresence>
            {errors.phone && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-2 text-xs text-red-600"
              >
                {errors.phone.message}
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>
        
        {/* Email Field */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="relative"
        >
          <div className="relative">
            <input
              type="email"
              {...register('email')}
              onFocus={() => handleFocus('email')}
              onBlur={(e) => handleBlur('email', e.target.value)}
              className={cn(
                "w-full px-4 py-3 pl-12 border rounded-xl transition-all duration-200",
                "focus:outline-none focus:ring-2 focus:border-transparent",
                "placeholder-gray-400 text-gray-900",
                errors.email
                  ? "border-red-300 focus:ring-red-500/20"
                  : "border-gray-200 hover:border-gray-300 focus:ring-blue-500/20",
                isFieldActive('email') && "border-blue-400"
              )}
              style={{
                ...(isFieldActive('email') && {
                  borderColor: client.primaryColor,
                  boxShadow: `0 0 0 3px ${client.primaryColor}20`
                })
              }}
              placeholder={client.formPlaceholders?.email || "your@email.com"}
              disabled={isSubmitting}
            />
            <Mail 
              className={cn(
                "absolute left-4 top-1/2 transform -translate-y-1/2 h-4 w-4 transition-colors",
                isFieldActive('email') ? "text-blue-600" : "text-gray-400"
              )}
              style={{
                ...(isFieldActive('email') && { color: client.primaryColor })
              }}
            />
            
            <motion.label
              className={cn(
                "absolute left-12 transition-all duration-200 pointer-events-none",
                isFieldActive('email')
                  ? "top-2 text-xs font-medium"
                  : "top-1/2 transform -translate-y-1/2 text-sm text-gray-500"
              )}
              style={{
                ...(isFieldActive('email') && { color: client.primaryColor })
              }}
            >
              Email Address
            </motion.label>
          </div>
          
          <AnimatePresence>
            {errors.email && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-2 text-xs text-red-600"
              >
                {errors.email.message}
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>
        
        {/* Submit Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <motion.button
            type="submit"
            disabled={isSubmitting || isSuccess}
            whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
            whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
            className={cn(
              "w-full py-3 px-6 rounded-xl font-semibold text-white transition-all duration-200",
              "focus:outline-none focus:ring-4 focus:ring-opacity-50",
              "disabled:opacity-70 disabled:cursor-not-allowed",
              "shadow-lg hover:shadow-xl"
            )}
            style={{
              backgroundColor: client.primaryColor,
              focusRingColor: `${client.primaryColor}50`
            }}
          >
            <AnimatePresence mode="wait">
              {isSubmitting ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center justify-center space-x-2"
                >
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Submitting...</span>
                </motion.div>
              ) : isSuccess ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center justify-center space-x-2"
                >
                  <CheckCircle className="h-4 w-4" />
                  <span>Success!</span>
                </motion.div>
              ) : (
                <motion.span
                  key="submit"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  Get Started Now
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </motion.div>
      </form>
      
      {/* Privacy Notice */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.5 }}
        className="mt-4 text-center"
      >
        <p className="text-xs text-gray-500 leading-relaxed">
          By submitting this form, you agree to receive communications from {client.name}. 
          We respect your privacy and will never share your information.
        </p>
      </motion.div>
    </div>
  )
}