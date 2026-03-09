import { NextResponse } from 'next/server'
import { handleHealthCheck } from '@/lib/health'

export async function GET() {
  try {
    const health = await handleHealthCheck()
    const status = health.status === 'healthy' ? 200 : 503
    
    return NextResponse.json(health, { status })
  } catch (error) {
    return NextResponse.json(
      { 
        status: 'error',
        database: 'unknown',
        error: 'Health check failed' 
      },
      { status: 503 }
    )
  }
}

// No caching for health check
export const dynamic = 'force-dynamic'

