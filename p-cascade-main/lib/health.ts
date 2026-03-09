import { withDbRetry } from './db-wrapper'
import type { DbHealthStatus } from './types/db'

let healthStatus: DbHealthStatus = {
  isHealthy: true,
  lastCheck: new Date(),
  uptime: 0
}

/**
 * Check database health with retry logic
 */
export async function checkDatabaseHealth(): Promise<DbHealthStatus> {
  const startTime = Date.now()
  
  try {
    // Use retry wrapper for health check
    await withDbRetry(async () => {
      await import('./db').then(m => m.default.$queryRaw`SELECT 1`)
    })
    
    healthStatus = {
      isHealthy: true,
      lastCheck: new Date(),
      uptime: Date.now() - startTime
    }
    
    return healthStatus
  } catch (error) {
    console.error('❌ Database health check failed:', error)
    
    healthStatus = {
      isHealthy: false,
      lastCheck: new Date(),
      uptime: Date.now() - startTime
    }
    
    return healthStatus
  }
}

/**
 * Get current health status (no database query)
 */
export function getDatabaseHealth(): DbHealthStatus {
  return healthStatus
}

/**
 * Health check handler for API endpoint
 */
export async function handleHealthCheck() {
  const health = await checkDatabaseHealth()
  
  return {
    status: health.isHealthy ? 'healthy' : 'unhealthy',
    database: health.isHealthy ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
    uptime: health.uptime
  }
}

