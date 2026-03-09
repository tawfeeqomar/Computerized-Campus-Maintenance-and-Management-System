/**
 * Storage Factory
 * Returns the appropriate storage adapter based on configuration
 */

import { StorageAdapter } from './types'
import { LocalStorageAdapter } from './local-storage-adapter'
import { ApiStorageAdapter } from './api-storage-adapter'
import { config, isLocalStorage } from '@/lib/config'

let adapterInstance: StorageAdapter | null = null

/**
 * Get the storage adapter instance (singleton pattern)
 */
export function getStorageAdapter(): StorageAdapter {
  if (adapterInstance) {
    return adapterInstance
  }

  // Create adapter based on configuration
  if (isLocalStorage()) {
    adapterInstance = new LocalStorageAdapter({
      maxSize: config.storage.maxSize,
      maxFiles: config.storage.maxFiles,
      uploadDir: config.storage.uploadDir
    })
  } else {
    adapterInstance = new ApiStorageAdapter()
  }

  return adapterInstance
}

/**
 * Reset adapter instance (useful for testing)
 */
export function resetStorageAdapter() {
  adapterInstance = null
}