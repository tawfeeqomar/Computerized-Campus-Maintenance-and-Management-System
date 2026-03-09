# 📊 Monitoring & Observability Guide

Complete guide to monitoring Cascade in production.

---

## 🎯 What to Monitor

### 1. Application Health
- Uptime and availability
- Response times
- Error rates
- Request rates

### 2. Infrastructure
- CPU usage
- Memory usage
- Disk space
- Network bandwidth

### 3. Database
- Connection pool
- Query performance
- Slow queries
- Lock waits

### 4. User Experience
- Page load times
- Core Web Vitals
- User flows
- Conversion rates

### 5. Business Metrics
- Active users
- New posts created
- Resolution times
- User engagement

---

## 🛠️ Monitoring Stack

### Recommended Tools

| Category | Tool | Cost | Why |
|----------|------|------|-----|
| **Error Tracking** | Sentry | Free tier | Best error tracking |
| **Uptime** | UptimeRobot | Free tier | Simple, reliable |
| **Analytics** | Vercel Analytics | Free | Web Vitals tracking |
| **Logs** | Better Stack | $10/mo | Log aggregation |
| **APM** | New Relic | $99/mo | Full observability |

### Minimal Stack (Free)

- **Sentry** - Error tracking
- **UptimeRobot** - Uptime monitoring  
- **Vercel Analytics** - Performance

Total cost: **$0/month**

---

## 🔴 Error Tracking with Sentry

### Setup

```bash
# Install Sentry
npm install @sentry/nextjs

# Initialize
npx @sentry/wizard -i nextjs
```

### Configure

```typescript
// sentry.client.config.ts
import * as Sentry from '@sentry/nextjs'

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 1.0,
  
  // Filter sensitive data
  beforeSend(event, hint) {
    // Don't send passwords
    if (event.request?.data?.password) {
      delete event.request.data.password
    }
    return event
  },
  
  // Ignore common errors
  ignoreErrors: [
    'ResizeObserver loop limit exceeded',
    'Non-Error promise rejection captured'
  ]
})
```

### Usage

```typescript
// Automatic error capture
try {
  await riskyOperation()
} catch (error) {
  // Automatically sent to Sentry
  throw error
}

// Manual error capture
Sentry.captureException(new Error('Something went wrong'))

// Add context
Sentry.setUser({
  id: user.id,
  email: user.email
})

Sentry.setContext('post', {
  id: post.id,
  title: post.title
})

// Breadcrumbs
Sentry.addBreadcrumb({
  category: 'auth',
  message: 'User logged in',
  level: 'info'
})
```

---

## 📈 Uptime Monitoring

### UptimeRobot Setup

1. Go to [uptimerobot.com](https://uptimerobot.com)
2. Create account
3. Add monitor:
   - **Type:** HTTP(s)
   - **URL:** `https://yourdomain.com/api/health`
   - **Interval:** 5 minutes
   - **Alert:** Email when down

### Health Endpoint

```typescript
// app/api/health/route.ts
export async function GET() {
  const checks = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    checks: {
      database: await checkDatabase(),
      redis: await checkRedis(),
      storage: await checkStorage()
    }
  }
  
  const allHealthy = Object.values(checks.checks).every(c => c === 'ok')
  const status = allHealthy ? 200 : 503
  
  return Response.json(checks, { status })
}

async function checkDatabase() {
  try {
    await prisma.$queryRaw`SELECT 1`
    return 'ok'
  } catch (error) {
    return 'error'
  }
}

async function checkRedis() {
  try {
    await redis.ping()
    return 'ok'
  } catch (error) {
    return 'error'
  }
}

async function checkStorage() {
  try {
    // Try to access S3
    return 'ok'
  } catch (error) {
    return 'error'
  }
}
```

---

## 📊 Application Performance Monitoring

### Vercel Analytics

```typescript
// app/layout.tsx
import { Analytics } from '@vercel/analytics/react'

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
```

### Custom Performance Tracking

```typescript
// lib/monitoring/performance.ts
export class PerformanceMonitor {
  private metrics: Map<string, number[]> = new Map()
  
  startTimer(name: string): () => void {
    const start = performance.now()
    
    return () => {
      const duration = performance.now() - start
      this.recordMetric(name, duration)
      
      // Log slow operations
      if (duration > 1000) {
        console.warn(`Slow operation: ${name} (${duration.toFixed(2)}ms)`)
        
        // Send to monitoring service
        this.sendToMonitoring(name, duration)
      }
    }
  }
  
  recordMetric(name: string, value: number) {
    const metrics = this.metrics.get(name) || []
    metrics.push(value)
    
    // Keep last 100 measurements
    if (metrics.length > 100) {
      metrics.shift()
    }
    
    this.metrics.set(name, metrics)
  }
  
  getStats(name: string) {
    const metrics = this.metrics.get(name) || []
    if (metrics.length === 0) return null
    
    const sorted = [...metrics].sort((a, b) => a - b)
    return {
      min: sorted[0],
      max: sorted[sorted.length - 1],
      avg: metrics.reduce((a, b) => a + b, 0) / metrics.length,
      p50: sorted[Math.floor(sorted.length * 0.5)],
      p95: sorted[Math.floor(sorted.length * 0.95)],
      p99: sorted[Math.floor(sorted.length * 0.99)]
    }
  }
  
  private sendToMonitoring(name: string, duration: number) {
    // Send to your monitoring service
    fetch('/api/metrics', {
      method: 'POST',
      body: JSON.stringify({ name, duration, timestamp: Date.now() })
    }).catch(() => {}) // Don't block on failure
  }
}

export const perfMonitor = new PerformanceMonitor()

// Usage
const endTimer = perfMonitor.startTimer('calculateStatistics')
const stats = calculateStatistics(posts)
endTimer()
```

---

## 📝 Logging

### Structured Logging

```typescript
// lib/logging/logger.ts
import winston from 'winston'

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    // Console in development
    new winston.transports.Console({
      format: winston.format.simple()
    }),
    
    // File in production
    new winston.transports.File({
      filename: 'logs/error.log',
      level: 'error'
    }),
    new winston.transports.File({
      filename: 'logs/combined.log'
    })
  ]
})

export default logger

// Usage
import logger from '@/lib/logging/logger'

logger.info('User logged in', { userId: user.id })
logger.error('Failed to create post', { error, postData })
logger.warn('High memory usage', { usage: process.memoryUsage() })
```

### Log Levels

```
error   - Critical errors
warn    - Warning conditions
info    - Informational messages
debug   - Debug information
```

### What to Log

**DO log:**
- User actions (login, create, update, delete)
- System errors
- API requests/responses
- Performance metrics
- Security events

**DON'T log:**
- Passwords
- API keys
- Credit card numbers
- Personal information (unless required)

---

## 🗄️ Database Monitoring

### Query Performance

```typescript
// lib/monitoring/database.ts
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient({
  log: [
    {
      emit: 'event',
      level: 'query'
    }
  ]
})

// Monitor slow queries
prisma.$on('query', (e) => {
  if (e.duration > 1000) {
    logger.warn('Slow query detected', {
      query: e.query,
      duration: e.duration,
      params: e.params
    })
    
    // Send alert
    sendSlackAlert(`⚠️ Slow query: ${e.duration}ms`)
  }
})

// Track query counts
let queryCount = 0
prisma.$on('query', () => {
  queryCount++
})

setInterval(() => {
  logger.info('Query metrics', {
    queries_per_minute: queryCount,
    timestamp: new Date()
  })
  queryCount = 0
}, 60000)
```

### Connection Pool Monitoring

```typescript
// Monitor connection pool
setInterval(async () => {
  const metrics = await prisma.$metrics.json()
  
  logger.info('Database metrics', {
    active_connections: metrics.counters.find(c => c.key === 'pool.active')?.value,
    idle_connections: metrics.counters.find(c => c.key === 'pool.idle')?.value,
    wait_count: metrics.counters.find(c => c.key === 'pool.wait')?.value
  })
  
  // Alert if pool is exhausted
  const waitCount = metrics.counters.find(c => c.key === 'pool.wait')?.value
  if (waitCount > 10) {
    sendAlert('Database connection pool exhausted!')
  }
}, 60000)
```

---

## 📊 Dashboards

### Health Dashboard

```typescript
// app/admin/health/page.tsx
export default async function HealthDashboard() {
  const metrics = await getMetrics()
  
  return (
    <div>
      <h1>System Health</h1>
      
      <StatusCard
        title="API"
        status={metrics.api.status}
        responseTime={metrics.api.responseTime}
      />
      
      <StatusCard
        title="Database"
        status={metrics.database.status}
        connections={metrics.database.connections}
      />
      
      <StatusCard
        title="Redis"
        status={metrics.redis.status}
        memory={metrics.redis.memory}
      />
      
      <Chart
        title="Response Times (24h)"
        data={metrics.responseTime24h}
      />
      
      <Chart
        title="Error Rate (24h)"
        data={metrics.errorRate24h}
      />
    </div>
  )
}
```

---

## 🚨 Alerting

### Alert Rules

```typescript
// lib/monitoring/alerts.ts
interface AlertRule {
  name: string
  condition: () => Promise<boolean>
  severity: 'critical' | 'warning' | 'info'
  cooldown: number // minutes
}

const rules: AlertRule[] = [
  {
    name: 'High error rate',
    condition: async () => {
      const errorRate = await getErrorRate()
      return errorRate > 0.05 // 5%
    },
    severity: 'critical',
    cooldown: 15
  },
  {
    name: 'Slow response time',
    condition: async () => {
      const avgResponseTime = await getAvgResponseTime()
      return avgResponseTime > 1000 // 1s
    },
    severity: 'warning',
    cooldown: 30
  },
  {
    name: 'High memory usage',
    condition: async () => {
      const memUsage = process.memoryUsage().heapUsed / process.memoryUsage().heapTotal
      return memUsage > 0.9 // 90%
    },
    severity: 'warning',
    cooldown: 15
  },
  {
    name: 'Database connection issues',
    condition: async () => {
      try {
        await prisma.$queryRaw`SELECT 1`
        return false
      } catch {
        return true
      }
    },
    severity: 'critical',
    cooldown: 5
  }
]

// Check rules every minute
setInterval(async () => {
  for (const rule of rules) {
    if (await rule.condition()) {
      await sendAlert(rule)
    }
  }
}, 60000)
```

### Alert Channels

```typescript
// Send to Slack
async function sendSlackAlert(message: string) {
  await fetch(process.env.SLACK_WEBHOOK_URL, {
    method: 'POST',
    body: JSON.stringify({ text: message })
  })
}

// Send email
async function sendEmailAlert(subject: string, body: string) {
  // Use your email service
  await emailService.send({
    to: process.env.ALERT_EMAIL,
    subject,
    body
  })
}

// Send SMS (for critical)
async function sendSMSAlert(message: string) {
  // Use Twilio or similar
  await twilioClient.messages.create({
    to: process.env.ALERT_PHONE,
    from: process.env.TWILIO_PHONE,
    body: message
  })
}
```

---

## 📱 Status Page

Create a public status page:

```typescript
// app/status/page.tsx
export default async function StatusPage() {
  const status = await getSystemStatus()
  
  return (
    <div>
      <h1>Cascade Status</h1>
      
      <ServiceStatus
        name="API"
        status={status.api}
        uptime="99.9%"
      />
      
      <ServiceStatus
        name="Database"
        status={status.database}
        uptime="99.95%"
      />
      
      <IncidentHistory incidents={status.incidents} />
      
      <UptimeChart data={status.uptime30d} />
    </div>
  )
}
```

---

## ✅ Monitoring Checklist

### Setup
- [ ] Sentry configured
- [ ] UptimeRobot monitoring active
- [ ] Health endpoint created
- [ ] Logging configured
- [ ] Dashboards created

### Alerts
- [ ] Error rate alerts
- [ ] Response time alerts
- [ ] Database alerts
- [ ] Memory alerts
- [ ] Disk space alerts

### Metrics
- [ ] Application metrics tracked
- [ ] Database metrics tracked
- [ ] Infrastructure metrics tracked
- [ ] User metrics tracked
- [ ] Business metrics tracked

### Dashboards
- [ ] Health dashboard
- [ ] Performance dashboard
- [ ] Error dashboard
- [ ] User dashboard
- [ ] Business dashboard

---

**Monitor everything. Know everything. 📊**

