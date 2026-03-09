import { NextRequest } from 'next/server'
import prisma from '@/lib/db'
import { requireAuth } from '@/lib/auth/middleware'
import { toAuthUser } from '@/lib/api/utils'
import { successResponse, handleApiError } from '@/lib/api/error-handler'
import { validateProfileUpdate, sanitizeProfileUpdate } from '@/lib/schemas/user.schema'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * PUT /api/users/me - Update current user profile
 */
export async function PUT(request: NextRequest) {
  try {
    // Require authentication
    const { userId } = await requireAuth(request)

    // Parse request body
    const body = await request.json().catch(() => ({}))
    const { name, avatar } = body

    // Validate input
    const validation = validateProfileUpdate({ name, avatar })
    if (!validation.isValid) {
      return handleApiError(new Error(Object.values(validation.errors).join(', ')))
    }

    // Sanitize data
    const sanitized = sanitizeProfileUpdate({ name, avatar })

    // Build update data (only include fields that are provided)
    const updateData: { name?: string; avatar?: string | null } = {}
    
    if (sanitized.name) {
      updateData.name = sanitized.name
    }
    
    if ('avatar' in sanitized) {
      updateData.avatar = sanitized.avatar
    }

    // Ensure user can only update their own profile
    // Update user in database
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData
    })

    if (!updatedUser) {
      throw new Error('Failed to update profile')
    }

    // Return updated user data without password
    return successResponse({
      user: toAuthUser(updatedUser)
    })
  } catch (error) {
    return handleApiError(error)
  }
}

