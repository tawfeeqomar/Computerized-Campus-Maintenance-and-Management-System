import { NextRequest } from 'next/server'
import prisma from '@/lib/db'
import { withDbRetry } from '@/lib/db-wrapper'
import { hashPassword } from '@/lib/auth/password'
import { generateToken } from '@/lib/auth/jwt'
import { successResponse, handleApiError } from '@/lib/api/error-handler'
import { toAuthUser } from '@/lib/api/utils'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, email, password, department } = body

    // Validate input
    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      throw new Error('Name must be at least 2 characters')
    }
    
    if (!email || typeof email !== 'string' || !email.includes('@')) {
      throw new Error('Valid email is required')
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      throw new Error('Invalid email format')
    }
    
    if (!password || typeof password !== 'string' || password.length < 6) {
      throw new Error('Password must be at least 6 characters')
    }

    if (!department || typeof department !== 'string' || department.trim().length === 0) {
      throw new Error('Department is required')
    }

    // Check if user already exists
    const existingUser = await withDbRetry(async () => {
      return await prisma.user.findUnique({
        where: { email: email.toLowerCase().trim() }
      })
    })

    if (existingUser) {
      throw new Error('User with this email already exists')
    }

    // Hash password
    const passwordHash = await hashPassword(password)

    // Create user (default role is 'department' - assignable third-party staff)
    const user = await withDbRetry(async () => {
      return await prisma.user.create({
        data: {
          name: name.trim(),
          email: email.toLowerCase().trim(),
          passwordHash,
          role: 'department',  // Default role - assignable third-party staff
          department: department.trim()
        }
      })
    })

    // Generate token for auto-login
    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role
    })

    return successResponse({
      user: toAuthUser(user),
      token
    }, 201)
  } catch (error) {
    return handleApiError(error)
  }
}



