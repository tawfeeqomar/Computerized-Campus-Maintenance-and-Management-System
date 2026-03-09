import { NextRequest } from 'next/server'
import prisma from '@/lib/db'
import { requireAuth } from '@/lib/auth/middleware'
import { toAuthUser } from '@/lib/api/utils'
import { successResponse, handleApiError } from '@/lib/api/error-handler'

export async function GET(request: NextRequest) {
  try {
    // Require authentication
    const { userId } = await requireAuth(request)

    // Fetch user from database
    const user = await prisma.user.findUnique({
      where: { id: userId }
    })

    if (!user) {
      throw new Error('User not found')
    }

    // Return user data without password
    return successResponse({
      user: toAuthUser(user)
    })
  } catch (error) {
    return handleApiError(error)
  }
}
