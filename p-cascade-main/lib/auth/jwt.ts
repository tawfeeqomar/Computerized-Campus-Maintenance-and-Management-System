import jwt from 'jsonwebtoken'
import { config } from '@/lib/config'

export interface TokenPayload {
  userId: string
  email: string
  role: string
}

/**
 * Generate a JWT token for a user
 */
export function generateToken(payload: TokenPayload): string {
  return jwt.sign(payload, config.auth.jwtSecret, {
    expiresIn: '7d' // Keep as string literal for jwt
  })
}

/**
 * Verify and decode a JWT token
 */
export function verifyToken(token: string): TokenPayload {
  try {
    return jwt.verify(token, config.auth.jwtSecret) as TokenPayload
  } catch (error) {
    throw new Error('Invalid or expired token')
  }
}

/**
 * Get token from Authorization header
 */
export function getTokenFromHeader(authHeader: string | null): string | null {
  if (!authHeader) return null
  if (!authHeader.startsWith('Bearer ')) return null
  return authHeader.replace('Bearer ', '')
}
