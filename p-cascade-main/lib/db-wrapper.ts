import prisma from './db'

// Detect connection errors only
function isConnectionError(error: any): boolean {
  const errorMessage = error?.message || ''
  const errorCode = error?.code || ''
  
  const connectionErrorIndicators = [
    'connection',
    'Closed',
    'Connection',
    'ECONNREFUSED',
    'ETIMEDOUT',
    'timeout',
    'P1001', // Prisma connection error
    'P1017', // Prisma server closed connection
    'ENOTFOUND'
  ]
  
  return connectionErrorIndicators.some(indicator => 
    errorMessage.includes(indicator) || errorCode.includes(indicator)
  )
}

// Safe database operation wrapper
export async function withDbRetry<T>(
  operation: () => Promise<T>,
  maxRetries = 2
): Promise<T> {
  let lastError: Error | null = null
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await operation()
    } catch (error: any) {
      lastError = error
      
      // Only retry connection errors
      if (isConnectionError(error) && attempt < maxRetries) {
        console.log(`⚠️ Connection error (attempt ${attempt + 1}/${maxRetries + 1}), retrying...`)
        
        // Wait before retry
        await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)))
        
        // Attempt to reconnect
        try {
          await prisma.$disconnect()
          await prisma.$connect()
          console.log('✅ Reconnected, retrying operation')
          continue
        } catch (reconnectError) {
          console.error('❌ Reconnection failed:', reconnectError)
          if (attempt === maxRetries) {
            throw error
          }
        }
      } else {
        // Not a connection error OR retries exhausted
        throw error
      }
    }
  }
  
  // Should never reach here, but TypeScript needs it
  throw lastError || new Error('Operation failed')
}

// Exported for direct use
export { prisma }

