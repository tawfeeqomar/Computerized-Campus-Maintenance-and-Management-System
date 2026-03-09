import { PrismaClient } from '@prisma/client'

declare global {
  var prismaGlobalInstance: PrismaClient | undefined
  var dbConnectionRetries: number | undefined
}

// Prevent multiple connections in development (hot reload)
const MAX_CONNECTION_RETRIES = 3
const RETRY_DELAY = 2000

/**
 * Validate DATABASE_URL environment variable
 * Throws clear error if missing
 */
function validateDatabaseUrl(): string {
  const url = process.env.DATABASE_URL
  if (!url || url.trim() === '') {
    throw new Error(
      'DATABASE_URL environment variable is required but not set.\n' +
      'Please set DATABASE_URL in your .env file.\n' +
      'Example: DATABASE_URL="postgresql://user:password@localhost:5432/dbname"\n' +
      'For free PostgreSQL, try Supabase (supabase.com) or Neon (neon.tech)'
    )
  }
  return url
}

// Connection retry logic
async function connectWithRetry(client: PrismaClient): Promise<boolean> {
  try {
    await client.$connect()
    if (global.dbConnectionRetries) {
      console.log('✅ Database reconnected after retry')
      global.dbConnectionRetries = 0
    }
    return true
  } catch (error) {
    if (!global.dbConnectionRetries) {
      global.dbConnectionRetries = 0
    }
    global.dbConnectionRetries++
    
    if (global.dbConnectionRetries < MAX_CONNECTION_RETRIES) {
      console.log(`⚠️ Connection attempt ${global.dbConnectionRetries}/${MAX_CONNECTION_RETRIES}`)
      await new Promise(resolve => setTimeout(resolve, RETRY_DELAY))
      return connectWithRetry(client)
    }
    
    console.error('❌ Failed to connect after retries')
    global.dbConnectionRetries = 0
    return false
  }
}

// Create Prisma client with safe configuration
function createPrismaClient(): PrismaClient {
  const databaseUrl = validateDatabaseUrl() // Validates and returns URL or throws
  return new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
    errorFormat: 'minimal',
    datasources: {
      db: {
        url: databaseUrl
      }
    }
  })
}

// Get or create Prisma instance (singleton pattern)
function getPrismaInstance(): PrismaClient {
  if (process.env.NODE_ENV === 'development') {
    if (!global.prismaGlobalInstance) {
      global.prismaGlobalInstance = createPrismaClient()
      // Initial connection (non-blocking)
      connectWithRetry(global.prismaGlobalInstance).catch(() => {})
    }
    return global.prismaGlobalInstance
  }
  
  // Production: create new instance each time
  return createPrismaClient()
}

const prisma = getPrismaInstance()

// Cleanup on process termination (Next.js API routes)
if (process.env.NODE_ENV !== 'production') {
  // Only add listener once
  if (!global.prismaGlobalInstance) {
    const cleanup = async () => {
      try {
        await prisma.$disconnect()
        console.log('✅ Database connection closed')
      } catch (error) {
        console.error('Error closing connection:', error)
      }
    }
    
    // Multiple exit handlers
    process.on('beforeExit', cleanup)
    process.on('SIGINT', cleanup)
    process.on('SIGTERM', cleanup)
    process.on('exit', cleanup)
  }
}

export default prisma
