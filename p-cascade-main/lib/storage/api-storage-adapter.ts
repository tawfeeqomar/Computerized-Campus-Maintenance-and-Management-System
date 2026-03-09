/**
 * API-based Storage Adapter
 * Sends files to external API for storage (future implementation)
 */

import { StorageAdapter, UploadResult } from './types'

export class ApiStorageAdapter implements StorageAdapter {
  constructor() {
    // TODO: Initialize API client with credentials
  }

  async upload(_files: any[]): Promise<UploadResult> {
    // TODO: Send files to external API
    // TODO: Return URLs from API response
    throw new Error('API storage adapter not yet implemented')
  }

  async delete(_url: string): Promise<void> {
    // TODO: Send delete request to external API
    throw new Error('API storage adapter not yet implemented')
  }

  getUrl(_path: string): string {
    // TODO: Return full URL from API
    return _path
  }
}