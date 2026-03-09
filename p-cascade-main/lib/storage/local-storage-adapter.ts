/**
 * Local File Storage Adapter
 * Stores files on the local filesystem in public/uploads/
 */

import { StorageAdapter, UploadResult, UploadConfig } from './types'
import { validateFile, sanitizeFilename, generateUniqueFilename } from '@/lib/utils/file-validator'
import fs from 'fs/promises'
import path from 'path'

export class LocalStorageAdapter implements StorageAdapter {
  private config: UploadConfig

  constructor(config: UploadConfig) {
    this.config = config
  }

  /**
   * Upload files to local filesystem
   */
  async upload(files: any[]): Promise<UploadResult> {
    // Ensure upload directory exists
    await this.ensureDirectory()

    // Validate file count
    if (files.length === 0) {
      throw new Error('No files provided')
    }

    if (files.length > this.config.maxFiles) {
      throw new Error(`Maximum ${this.config.maxFiles} files allowed`)
    }

    const savedFiles: string[] = []

    // Process each file
    for (const file of files) {
      // Validate file
      const validation = await validateFile(file, this.config.maxSize)
      if (!validation.valid) {
        // Clean up uploaded file if it exists
        if (file.filepath) {
          try {
            await fs.rm(file.filepath, { force: true })
          } catch (error) {
            console.error('Failed to clean up invalid file:', error)
          }
        }
        throw new Error(validation.error || 'File validation failed')
      }

      // Generate unique filename
      const sanitized = sanitizeFilename(file.originalFilename || 'image')
      const uniqueName = generateUniqueFilename(sanitized)
      const finalPath = path.join(this.config.uploadDir, uniqueName)

      // Handle both buffer-based and filepath-based files
      if (file.buffer) {
        // Write buffer directly (from FormData approach)
        try {
          await fs.writeFile(finalPath, file.buffer)
        } catch (error) {
          throw new Error('Failed to save file to storage')
        }
      } else if (file.filepath) {
        // Move from temp location (from formidable approach)
        try {
          await fs.rename(file.filepath, finalPath)
        } catch (error) {
          throw new Error('Failed to save file to storage')
        }
      } else {
        throw new Error('File has neither buffer nor filepath')
      }

      // Generate URL
      const url = this.getUrl(uniqueName)
      savedFiles.push(url)
    }

    return {
      urls: savedFiles,
      count: savedFiles.length
    }
  }

  /**
   * Delete a file from storage
   */
  async delete(url: string): Promise<void> {
    try {
      // Extract filename from URL
      const filename = url.split('/').pop()
      if (!filename) return

      const filePath = path.join(this.config.uploadDir, filename)
      await fs.rm(filePath, { force: true })
    } catch (error) {
      console.error('Failed to delete file:', error)
      // Don't throw - deletion failure shouldn't break the app
    }
  }

  /**
   * Get full URL for a stored file
   */
  getUrl(path: string): string {
    return `/uploads/${path}`
  }

  /**
   * Ensure upload directory exists
   */
  private async ensureDirectory(): Promise<void> {
    try {
      await fs.access(this.config.uploadDir)
    } catch {
      await fs.mkdir(this.config.uploadDir, { recursive: true })
    }
  }
}