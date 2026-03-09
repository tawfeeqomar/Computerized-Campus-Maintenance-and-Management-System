/**
 * Storage Adapter Types and Interfaces
 */

export interface UploadResult {
  urls: string[]
  count: number
}

export interface StorageAdapter {
  upload(files: any[]): Promise<UploadResult>
  delete(url: string): Promise<void>
  getUrl(path: string): string
}

export interface UploadConfig {
  maxSize: number
  maxFiles: number
  uploadDir: string
}

