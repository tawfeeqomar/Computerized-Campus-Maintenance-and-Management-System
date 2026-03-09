import { NextRequest } from 'next/server'
import { requireAuth } from '@/lib/auth/middleware'
import { getStorageAdapter } from '@/lib/storage'
import { config } from '@/lib/config'
import { successResponse, handleApiError } from '@/lib/api/error-handler'
import { validateFile } from '@/lib/utils/file-validator'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * POST /api/upload - Upload images
 */
export async function POST(request: NextRequest) {
  try {
    // Require authentication
    await requireAuth(request)

    // Get storage adapter
    const storageAdapter = getStorageAdapter()

    // Get files from native FormData
    const formData = await request.formData()
    const files = formData.getAll('files') as File[]

    // Validate file count
    if (files.length === 0) {
      throw new Error('No files provided')
    }

    if (files.length > config.storage.maxFiles) {
      throw new Error(`Maximum ${config.storage.maxFiles} files allowed`)
    }

    // Convert File objects to adapter-compatible format
    const filesToUpload = []
    for (const file of files) {
      const arrayBuffer = await file.arrayBuffer()
      const buffer = Buffer.from(arrayBuffer)
      
      // Create adapter-compatible object
      const fileObj = {
        originalFilename: file.name,
        size: file.size,
        mimetype: file.type,
        buffer: buffer  // Use buffer instead of filepath
      }

      // Validate file
      const validation = await validateFile(fileObj, config.storage.maxSize)
      if (!validation.valid) {
        throw new Error(validation.error || 'File validation failed')
      }

      filesToUpload.push(fileObj)
    }

    // Upload files using storage adapter
    const result = await storageAdapter.upload(filesToUpload)

    return successResponse(
      { 
        urls: result.urls, 
        count: result.count 
      },
      201
    )
  } catch (error) {
    return handleApiError(error)
  }
}
