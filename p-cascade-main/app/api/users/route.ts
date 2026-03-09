import { NextRequest } from 'next/server'
import { Prisma } from '@prisma/client'
import prisma from '@/lib/db'
import { withDbRetry } from '@/lib/db-wrapper'
import { requireAuth } from '@/lib/auth/middleware'
import { successResponse, handleApiError } from '@/lib/api/error-handler'
import { toAuthUser } from '@/lib/api/utils'

/**
 * GET /api/users - Get all users (HOD only, for assignment)
 * Returns only department users (assignable third-party staff)
 */
export async function GET(request: NextRequest) {
  try {
    const { role } = await requireAuth(request)

    if (role !== 'hod') {
      throw new Error('Only HOD can view all users')
    }

    // Get query params for filtering
    const { searchParams } = new URL(request.url)
    const roleFilter = searchParams.get('role') // Optional: filter by role
    const departmentFilter = searchParams.get('department') // Optional: filter by department

    const where: Prisma.UserWhereInput = {}
    
    // Default: only show department users (assignable staff)
    // HOD can also see other HODs if needed
    if (roleFilter && (roleFilter === 'student' || roleFilter === 'hod' || roleFilter === 'department')) {
      where.role = roleFilter as 'student' | 'hod' | 'department'
    } else {
      // Default: show department users only (assignable third-party staff)
      where.role = 'department'
    }
    
    if (departmentFilter) {
      where.department = departmentFilter
    }

    const users = await withDbRetry(async () => {
      return await prisma.user.findMany({
        where,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          department: true,
          avatar: true,
          createdAt: true
        },
        orderBy: {
          name: 'asc'
        }
      })
    })

    const transformedUsers = users.map(user => toAuthUser(user))

    return successResponse({ users: transformedUsers })
  } catch (error) {
    return handleApiError(error)
  }
}

