/**
 * Keep Neon database warm (optional)
 * Only runs in development or if enabled in production
 */

let keepAliveInterval: NodeJS.Timeout | null = null

export function startKeepAlive(intervalMinutes = 5): void {
  // Check if should run
  if (process.env.NODE_ENV === 'production' && 
      process.env.ENABLE_KEEP_ALIVE !== 'true') {
    return
  }
  
  // Import db-health dynamically to avoid circular dependencies
  import('@/lib/health').then(({ checkDatabaseHealth }) => {
    keepAliveInterval = setInterval(async () => {
      console.log('💓 Keeping database connection warm...')
      await checkDatabaseHealth()
    }, intervalMinutes * 60 * 1000)
  })
}

export function stopKeepAlive(): void {
  if (keepAliveInterval) {
    clearInterval(keepAliveInterval)
    keepAliveInterval = null
    console.log('🛑 Keep-alive stopped')
  }
}

// Auto-start in development
if (process.env.NODE_ENV === 'development') {
  startKeepAlive()
}

