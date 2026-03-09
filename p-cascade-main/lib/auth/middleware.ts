import { verifyToken, getTokenFromHeader } from './jwt'

/**
 * Middleware to require authentication
 * Throws error if not authenticated
 */
export async function requireAuth(request: { headers: Headers }): Promise<{
  userId: string
  email: string
  role: string
}> {
  const authHeader = request.headers.get('Authorization')
  const token = getTokenFromHeader(authHeader)

  if (!token) {
    throw new Error('Unauthorized: No token provided')
  }

  try {
    const payload = verifyToken(token)
    return payload
  } catch (error) {
    throw new Error('Unauthorized: Invalid token')
  }
}
