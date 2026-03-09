/**
 * Type definitions for database operations
 */

export type DbOperation<T> = () => Promise<T>

export interface DbHealthStatus {
  isHealthy: boolean
  lastCheck: Date
  uptime: number
  connectionCount?: number
}

export interface DbError extends Error {
  code?: string
  meta?: any
}

