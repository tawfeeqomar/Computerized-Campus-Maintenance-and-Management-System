/**
 * User Profile Update Validation Schema
 */

export interface UpdateProfileData {
  name: string
  avatar?: string | null
}

export interface ValidationResult {
  isValid: boolean
  errors: {
    name?: string
    avatar?: string
  }
}

/**
 * Validate profile update data
 */
export function validateProfileUpdate(data: Partial<UpdateProfileData>): ValidationResult {
  const errors: { name?: string; avatar?: string } = {}

  // Validate name
  if (data.name !== undefined) {
    const trimmedName = data.name.trim()
    
    if (!trimmedName) {
      errors.name = 'Name is required'
    } else if (trimmedName.length < 2) {
      errors.name = 'Name must be at least 2 characters long'
    } else if (trimmedName.length > 100) {
      errors.name = 'Name must be less than 100 characters'
    }
  }

  // Validate avatar URL
  if (data.avatar !== undefined && data.avatar !== null) {
    if (typeof data.avatar !== 'string') {
      errors.avatar = 'Avatar must be a valid URL string'
    } else if (data.avatar.trim()) {
      const trimmed = data.avatar.trim()
      
      // Accept relative URLs (starting with /) or absolute URLs
      const isRelativePath = trimmed.startsWith('/')
      const isAbsoluteUrl = trimmed.startsWith('http://') || trimmed.startsWith('https://')
      
      if (!isRelativePath && !isAbsoluteUrl) {
        errors.avatar = 'Avatar must be a valid URL or path starting with /'
      } else if (isRelativePath) {
        // Basic security: prevent path traversal attacks
        if (trimmed.includes('../') || trimmed.includes('..\\')) {
          errors.avatar = 'Invalid avatar path'
        }
      } else {
        // For absolute URLs, validate with URL constructor
        try {
          new URL(trimmed)
        } catch {
          errors.avatar = 'Avatar must be a valid URL'
        }
      }
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  }
}

/**
 * Sanitize profile update data
 */
export function sanitizeProfileUpdate(data: Partial<UpdateProfileData>): UpdateProfileData {
  const sanitized: UpdateProfileData = {
    name: data.name?.trim() || ''
  }

  if (data.avatar !== undefined) {
    sanitized.avatar = data.avatar === null || data.avatar.trim() === '' ? null : data.avatar.trim()
  }

  return sanitized
}
