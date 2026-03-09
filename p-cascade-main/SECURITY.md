# 🔒 Security Policy

## Supported Versions

We release security updates for the following versions:

| Version | Supported          |
| ------- | ------------------ |
| 1.x.x   | :white_check_mark: |
| < 1.0   | :x:                |

---

## Reporting a Vulnerability

**Please do NOT report security vulnerabilities through public GitHub issues.**

Instead, report them responsibly:

### 1. Email Us

Send details to: **security@cascade-app.com**

Include:
- Type of vulnerability
- Steps to reproduce
- Potential impact
- Suggested fix (if any)

### 2. What to Expect

- **Initial Response:** Within 48 hours
- **Status Update:** Within 7 days
- **Fix Timeline:** Depends on severity
  - **Critical:** 1-3 days
  - **High:** 1-2 weeks
  - **Medium:** 2-4 weeks
  - **Low:** Next release

### 3. Our Process

1. **Acknowledge** receipt of your report
2. **Confirm** the vulnerability
3. **Develop** a fix
4. **Test** thoroughly
5. **Release** security patch
6. **Disclose** publicly (with credit to reporter)

### 4. Security Advisories

We'll publish advisories at:
- GitHub Security Advisories
- SECURITY.md updates
- Release notes

---

## Security Best Practices

### For Developers

#### 1. Authentication

```typescript
// ✅ GOOD: Use JWT with expiry
const token = jwt.sign(
  { userId: user.id },
  process.env.JWT_SECRET!,
  { expiresIn: '7d' }
)

// ❌ BAD: No expiry
const token = jwt.sign({ userId: user.id }, 'secret')
```

#### 2. Password Storage

```typescript
// ✅ GOOD: Hash passwords
const hash = await bcrypt.hash(password, 10)

// ❌ BAD: Plain text
const password = user.password
```

#### 3. Input Validation

```typescript
// ✅ GOOD: Validate with Zod
const result = schema.safeParse(input)
if (!result.success) {
  throw new Error('Invalid input')
}

// ❌ BAD: No validation
const data = JSON.parse(request.body)
```

#### 4. SQL Injection Prevention

```typescript
// ✅ GOOD: Use Prisma (parameterized)
await db.user.findUnique({ where: { email } })

// ❌ BAD: Raw SQL strings
await db.$queryRaw`SELECT * FROM users WHERE email = ${email}`
```

#### 5. XSS Prevention

```typescript
// ✅ GOOD: Sanitize HTML
import DOMPurify from 'isomorphic-dompurify'
const clean = DOMPurify.sanitize(dirty)

// ❌ BAD: Render unsanitized
<div dangerouslySetInnerHTML={{ __html: userInput }} />
```

#### 6. CSRF Protection

```typescript
// ✅ GOOD: Verify token/origin
const origin = request.headers.get('origin')
if (origin !== process.env.NEXT_PUBLIC_APP_URL) {
  throw new Error('Invalid origin')
}

// ❌ BAD: Accept all requests
```

#### 7. Rate Limiting

```typescript
// ✅ GOOD: Implement rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
})

// ❌ BAD: No rate limiting
```

---

## Security Checklist

### Before Deployment

**Authentication:**
- [ ] JWT secret is strong and random
- [ ] Passwords are hashed with bcrypt
- [ ] Token expiry is set
- [ ] Session management is secure
- [ ] HTTPS is enforced

**Authorization:**
- [ ] All routes check permissions
- [ ] Role-based access control works
- [ ] No privilege escalation possible
- [ ] API keys are validated

**Input Validation:**
- [ ] All inputs are validated
- [ ] File uploads are validated
- [ ] File size limits enforced
- [ ] Allowed file types checked

**Data Protection:**
- [ ] Sensitive data is encrypted
- [ ] Database uses SSL
- [ ] Environment variables are secured
- [ ] Secrets are not committed

**API Security:**
- [ ] CORS is configured correctly
- [ ] Rate limiting is enabled
- [ ] Request size limits set
- [ ] Authentication required

**Dependencies:**
- [ ] No known vulnerabilities (`npm audit`)
- [ ] Dependencies are up to date
- [ ] Unused packages removed

**Monitoring:**
- [ ] Error logging configured (Sentry)
- [ ] Security events logged
- [ ] Alerts configured
- [ ] Health checks active

---

## Known Security Features

### 1. Authentication
- **JWT tokens** with 7-day expiry
- **Bcrypt** password hashing (10 rounds)
- **Session management** with cleanup
- **Token refresh** mechanism

### 2. Authorization
- **RBAC** (Role-Based Access Control)
- **Permission rules engine**
- **Resource-based permissions**
- **API key authentication** for integrations

### 3. Data Protection
- **Database encryption** at rest
- **SSL/TLS** for all connections
- **Environment variable** security
- **No sensitive data** in logs

### 4. Input Security
- **Zod validation** for all inputs
- **XSS protection** (DOMPurify)
- **SQL injection prevention** (Prisma)
- **File upload validation**

### 5. API Security
- **CORS configuration**
- **Rate limiting** (100 req/15min)
- **Request size limits** (10MB)
- **Authentication required** for all endpoints

### 6. Monitoring
- **Sentry** error tracking
- **Security event logging**
- **Failed login attempts** tracked
- **Suspicious activity** alerts

---

## Security Headers

We implement the following security headers:

```typescript
// next.config.mjs
async headers() {
  return [
    {
      source: '/:path*',
      headers: [
        {
          key: 'X-DNS-Prefetch-Control',
          value: 'on'
        },
        {
          key: 'Strict-Transport-Security',
          value: 'max-age=31536000; includeSubDomains'
        },
        {
          key: 'X-Frame-Options',
          value: 'SAMEORIGIN'
        },
        {
          key: 'X-Content-Type-Options',
          value: 'nosniff'
        },
        {
          key: 'X-XSS-Protection',
          value: '1; mode=block'
        },
        {
          key: 'Referrer-Policy',
          value: 'strict-origin-when-cross-origin'
        },
        {
          key: 'Permissions-Policy',
          value: 'camera=(), microphone=(), geolocation=()'
        }
      ]
    }
  ]
}
```

---

## Common Vulnerabilities & Mitigations

### 1. SQL Injection
**Mitigation:** Use Prisma ORM (parameterized queries)

### 2. XSS (Cross-Site Scripting)
**Mitigation:** DOMPurify for user input, React escapes by default

### 3. CSRF (Cross-Site Request Forgery)
**Mitigation:** Origin validation, SameSite cookies

### 4. Injection Attacks
**Mitigation:** Input validation with Zod, sanitization

### 5. Broken Authentication
**Mitigation:** JWT with expiry, secure password hashing

### 6. Sensitive Data Exposure
**Mitigation:** HTTPS, encrypted storage, no secrets in code

### 7. XML External Entities (XXE)
**Mitigation:** JSON only, no XML parsing

### 8. Broken Access Control
**Mitigation:** RBAC, permission checks on all routes

### 9. Security Misconfiguration
**Mitigation:** Security headers, production config checklist

### 10. Using Components with Known Vulnerabilities
**Mitigation:** Regular `npm audit`, dependency updates

---

## Secure Configuration

### Environment Variables

**Required Security Variables:**
```env
# MUST be strong and random
JWT_SECRET="generate-with-openssl-rand-base64-32"

# MUST use HTTPS in production
NEXT_PUBLIC_APP_URL="https://yourdomain.com"

# MUST use strong database password
DATABASE_URL="postgresql://user:STRONG_PASSWORD@host/db"

# MUST be kept secret
AWS_SECRET_ACCESS_KEY="your-secret-key"
API_SECRET_KEY="your-api-key"
```

### Production Checklist

- [ ] All secrets are strong and random
- [ ] HTTPS is enforced
- [ ] Database uses SSL
- [ ] CORS is configured for production domain only
- [ ] Rate limiting is enabled
- [ ] Error messages don't reveal sensitive info
- [ ] Debug mode is disabled
- [ ] Source maps are not exposed
- [ ] Admin routes are protected
- [ ] File permissions are correct

---

## Incident Response

### If You Discover a Vulnerability

**Immediate Actions:**
1. Document the vulnerability
2. Assess the impact
3. Report to security@cascade-app.com
4. DO NOT exploit or disclose publicly

### If Breach Occurs

**Our Response:**
1. **Contain** the breach
2. **Assess** the damage
3. **Notify** affected users
4. **Fix** the vulnerability
5. **Prevent** future occurrences
6. **Report** to authorities (if required)

---

## Security Updates

### How to Stay Updated

1. **Watch** this repository
2. **Subscribe** to security advisories
3. **Enable** Dependabot alerts
4. **Check** CHANGELOG.md regularly

### Applying Security Patches

```bash
# Update to latest version
git pull origin main
npm install
npm run build

# Check for vulnerabilities
npm audit

# Fix vulnerabilities
npm audit fix

# If breaking changes:
npm audit fix --force
```

---

## Security Tools

### Automated Scanning

**We use:**
- GitHub Dependabot (dependency scanning)
- npm audit (vulnerability checking)
- Snyk (optional, for deeper analysis)
- OWASP ZAP (penetration testing)

**You should run:**
```bash
# Check for vulnerabilities
npm audit

# Fix automatically
npm audit fix

# Check for outdated packages
npm outdated

# Update packages
npm update
```

---

## Responsible Disclosure

We believe in responsible disclosure and will:

1. **Acknowledge** your report within 48 hours
2. **Work** with you to understand the issue
3. **Keep you updated** on our progress
4. **Credit** you in our security advisory (if desired)
5. **Consider** a bug bounty (for critical issues)

### Hall of Fame

We recognize security researchers who help us:
- [Your Name Here] - Description of vulnerability

---

## Contact

- **Security Issues:** security@cascade-app.com
- **General Questions:** GitHub Discussions
- **Bug Reports:** GitHub Issues (non-security)

---

## License

This security policy is part of the Cascade project and is subject to the same MIT License.

---

**Last Updated:** January 15, 2025

**Next Review:** Every 3 months or after major changes

