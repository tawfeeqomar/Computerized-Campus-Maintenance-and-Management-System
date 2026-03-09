import { ApiResponse } from '@/lib/types'

/**
 * Handle API errors and return consistent response
 */
export function handleApiError(error: unknown): Response {
  let status = 500
  let message = 'Internal server error'

  if (error instanceof Error) {
    message = error.message

    // Set appropriate status codes
    if (message.includes('Unauthorized')) {
      status = 401
    } else if (message.includes('not found')) {
      status = 404
    } else if (message.includes('already exists')) {
      status = 409
    } else if (message.includes('validation')) {
      status = 400
    }
  }

  const response: ApiResponse<never> = {
    success: false,
    error: message
  }

  return Response.json(response, { status })
}

/**
 * Return success response
 */
export function successResponse<T>(data: T, status = 200): Response {
  const response: ApiResponse<T> = {
    success: true,
    data
  }
  return Response.json(response, { status })
}
