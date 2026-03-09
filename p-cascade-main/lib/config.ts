/**
 * Application Configuration
 * Centralized config from environment variables
 */

// Helper to get required env (throws if missing)
function getRequiredEnv(key: string, envName: string): string {
  const value = process.env[key]
  if (!value || value.trim() === '') {
    throw new Error(
      `${envName} environment variable is required but not set.\n` +
      `Please set ${key} in your .env file.\n` +
      `You can generate a secure secret with: openssl rand -base64 32`
    )
  }
  return value
}

// Helper to get optional env with fallback
function getEnv(key: string, fallback: string): string {
  return process.env[key] || fallback
}

/**
 * App Configuration Object
 */
export const config = {
  // App Info
  app: {
    name: getEnv('NEXT_PUBLIC_APP_NAME', 'CampusHub'),
    url: getEnv('NEXT_PUBLIC_APP_URL', 'http://localhost:3000'),
    env: getEnv('NODE_ENV', 'development')
  },

  // API Configuration
  api: {
    baseUrl: getEnv('NEXT_PUBLIC_API_URL', '/api'),
    timeout: 30000 // 30 seconds
  },

  // Authentication
  auth: {
    jwtSecret: (() => {
      const isProd = process.env.NODE_ENV === 'production'
      if (isProd) {
        // Production: JWT_SECRET is required
        return getRequiredEnv('JWT_SECRET', 'JWT_SECRET')
      }
      // Development: Allow default but warn
      const secret = getEnv('JWT_SECRET', 'dev-secret-key-change-in-production')
      if (secret === 'dev-secret-key-change-in-production') {
        if (typeof console !== 'undefined' && console.warn) {
          console.warn(
            '⚠️  WARNING: Using default JWT_SECRET. This is insecure for production!\n' +
            '   Please set JWT_SECRET in your .env file.\n' +
            '   Generate one with: openssl rand -base64 32'
          )
        }
      }
      return secret
    })(),
    tokenExpiry: '7d',
    sessionTimeout: 7 * 24 * 60 * 60 * 1000 // 7 days in ms
  },

  // Storage
  storage: {
    mode: getEnv('NEXT_PUBLIC_STORAGE_MODE', 'local') as 'local' | 'api',
    maxSize: parseInt(getEnv('UPLOAD_MAX_SIZE', '5242880'), 10), // 5MB default
    maxFiles: 3,
    uploadDir: getEnv('UPLOAD_DIR', './public/uploads')
  },

  // Feature Flags
  features: {
    // Direct access for NEXT_PUBLIC_ vars ensures Next.js replaces at build time
    enableNotifications: (process.env.NEXT_PUBLIC_ENABLE_NOTIFICATIONS || 'false') === 'true',
    enableAnalytics: (process.env.NEXT_PUBLIC_ENABLE_ANALYTICS || 'false') === 'true'
  }
}

/**
 * Helper functions
 */
export const isDevelopment = () => config.app.env === 'development'
export const isProduction = () => config.app.env === 'production'
export const isLocalStorage = () => config.storage.mode === 'local'



