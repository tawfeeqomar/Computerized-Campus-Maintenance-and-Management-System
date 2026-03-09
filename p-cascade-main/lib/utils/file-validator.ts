/**
 * File Validation Utilities
 * Provides secure file validation for uploads
 */

export interface FileValidationResult {
  valid: boolean
  error?: string
}

const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp']
const EXECUTABLE_EXTENSIONS = ['.exe', '.js', '.php', '.sh', '.bat', '.cmd', '.ps1', '.scr']

// Magic bytes for image validation (first bytes of file to verify actual type)
const MAGIC_BYTES: Record<string, string[]> = {
  'image/jpeg': ['FFD8FF'],
  'image/png': ['89504E47'],
  'image/webp': ['52494646']
}

/**
 * Validate a file for upload
 */
export async function validateFile(file: any, maxSize: number): Promise<FileValidationResult> {
  if (!file) {
    return { valid: false, error: 'No file provided' }
  }

  const originalName = file.originalFilename || file.name || ''
  const ext = originalName.toLowerCase().match(/\.[^.]+$/)?.at(0) || ''

  // Check extension
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return {
      valid: false,
      error: 'Invalid file type. Only JPG, PNG, and WebP are allowed.'
    }
  }

  // Reject executable extensions
  if (EXECUTABLE_EXTENSIONS.some(exeExt => originalName.toLowerCase().includes(exeExt))) {
    return { valid: false, error: 'Executable files are not allowed' }
  }

  // Check file size
  const fileSize = file.size || 0
  if (fileSize > maxSize) {
    const maxMB = (maxSize / (1024 * 1024)).toFixed(1)
    return { valid: false, error: `File too large. Maximum size is ${maxMB}MB.` }
  }

  // If file has a buffer (from FormData), validate content
  if (file.buffer) {
    try {
      const hex = (Array.from(file.buffer.slice(0, 12)) as number[])
        .map((b) => b.toString(16).toUpperCase().padStart(2, '0'))
        .join('')

      let validMagicByte = false
      for (const [mimeType, patterns] of Object.entries(MAGIC_BYTES)) {
        for (const pattern of patterns) {
          if (hex.startsWith(pattern)) {
            validMagicByte = true
            break
          }
        }
        if (validMagicByte) break
      }

      if (!validMagicByte && fileSize > 0) {
        return { valid: false, error: 'Invalid file content. File does not match declared type.' }
      }
    } catch (error) {
      return { valid: false, error: 'Unable to read file content' }
    }
  }

  // If file has a path, try to read and validate content
  if (file.filepath) {
    try {
      const fs = await import('fs/promises')
      const buffer = await fs.readFile(file.filepath)
      const hex = (Array.from(buffer.slice(0, 12)) as number[])
        .map((b) => b.toString(16).toUpperCase().padStart(2, '0'))
        .join('')

      let validMagicByte = false
      for (const [mimeType, patterns] of Object.entries(MAGIC_BYTES)) {
        for (const pattern of patterns) {
          if (hex.startsWith(pattern)) {
            validMagicByte = true
            break
          }
        }
        if (validMagicByte) break
      }

      if (!validMagicByte && fileSize > 0) {
        return { valid: false, error: 'Invalid file content. File does not match declared type.' }
      }
    } catch (error) {
      // If we can't read the file, fail open for now (file might be in client)
      console.warn('Could not validate file content:', error)
    }
  }

  return { valid: true }
}

/**
 * Sanitize filename to prevent path traversal and injection
 */
export function sanitizeFilename(filename: string): string {
  let sanitized = filename.split('/').pop()?.split('\\').pop() || filename
  
  // Remove special characters except dots, dashes, and underscores
  sanitized = sanitized.replace(/[^a-zA-Z0-9._-]/g, '')
  
  // Limit length
  if (sanitized.length > 100) {
    const ext = sanitized.match(/\.[^.]+$/)?.at(0) || ''
    const nameWithoutExt = sanitized.replace(ext, '')
    sanitized = nameWithoutExt.slice(0, 100 - ext.length) + ext
  }
  
  return sanitized
}

/**
 * Generate unique filename to prevent collisions
 */
export function generateUniqueFilename(originalName: string): string {
  const ext = originalName.match(/\.[^.]+$/)?.at(0) || '.jpg'
  const timestamp = Date.now()
  const random = Math.random().toString(36).substring(2, 15)
  const hash = `${timestamp}-${random}`
  
  return `${hash}${ext}`
}
