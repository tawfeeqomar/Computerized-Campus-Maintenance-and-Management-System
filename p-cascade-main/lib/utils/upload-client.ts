/**
 * Client-side upload utilities
 */

export interface UploadResult {
  urls: string[]
  error?: string
}

/**
 * Upload images to server
 */
export async function uploadImages(files: FileList): Promise<UploadResult> {
  const token = localStorage.getItem('token')
  if (!token) {
    return { urls: [], error: 'Not authenticated' }
  }

  try {
    const formData = new FormData()
    
    // Add files to form data
    for (let i = 0; i < files.length && i < 3; i++) {
      const file = files[i];
      if (file) {
        formData.append('files', file);
      }
    }

    const response = await fetch('/api/upload', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    })

    const data = await response.json()

    if (!response.ok) {
      return { urls: [], error: data.error || 'Upload failed' }
    }

    return { urls: data.data.urls }
  } catch (error) {
    return {
      urls: [],
      error: error instanceof Error ? error.message : 'Upload failed'
    }
  }
}

/**
 * Validate image file client-side
 */
export function validateImageFile(file: File): string | null {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
  const maxSize = 5 * 1024 * 1024 // 5MB

  if (!allowedTypes.includes(file.type)) {
    return 'Invalid file type. Only JPG, PNG, and WebP are allowed.'
  }

  if (file.size > maxSize) {
    return 'File too large. Maximum size is 5MB.'
  }

  return null
}