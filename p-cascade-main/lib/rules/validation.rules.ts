import { ValidationResult, FormErrors, CreatePostData } from '@/lib/types'

/**
 * Validate email format
 */
export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

/**
 * Validate post data
 * Note: For complete validation with max length checks, use validatePostData from services
 */
export function validatePost(data: CreatePostData): ValidationResult {
  const errors: FormErrors = {}
  
  // Check if title exists
  if (!data.title) {
    errors.title = 'Title is required'
  } else if (typeof data.title !== 'string') {
    errors.title = 'Title must be a string'
  } else if (data.title.trim().length < 5) {
    errors.title = 'Title must be at least 5 characters'
  } else if (data.title.length > 200) {
    errors.title = 'Title must be less than 200 characters'
  }
  
  // Check if description exists
  if (!data.description) {
    errors.description = 'Description is required'
  } else if (typeof data.description !== 'string') {
    errors.description = 'Description must be a string'
  } else if (data.description.trim().length < 10) {
    errors.description = 'Description must be at least 10 characters'
  } else if (data.description.length > 2000) {
    errors.description = 'Description must be less than 2000 characters'
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  }
}

/**
 * Validate password strength
 * Returns first error found (not all errors at once for better UX)
 */
export function validatePassword(password: string): ValidationResult {
  // Check length first
  if (password.length < 8) {
    return {
      isValid: false,
      errors: { password: 'Password must be at least 8 characters' }
    }
  }
  
  // Check uppercase
  if (!/[A-Z]/.test(password)) {
    return {
      isValid: false,
      errors: { password: 'Password must contain at least one uppercase letter' }
    }
  }
  
  // Check lowercase
  if (!/[a-z]/.test(password)) {
    return {
      isValid: false,
      errors: { password: 'Password must contain at least one lowercase letter' }
    }
  }
  
  // Check number
  if (!/[0-9]/.test(password)) {
    return {
      isValid: false,
      errors: { password: 'Password must contain at least one number' }
    }
  }
  
  // All checks passed
  return {
    isValid: true,
    errors: {}
  }
}

/**
 * Validate room number
 */
export function validateRoomNumber(room: string): ValidationResult {
  const errors: FormErrors = {}
  
  const roomRegex = /^[A-Z]?\d{3}[A-Z]?$/
  if (!roomRegex.test(room)) {
    errors.roomNumber = 'Invalid room number format (e.g., 301A)'
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  }
}



