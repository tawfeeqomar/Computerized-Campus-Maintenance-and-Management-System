# ❓ Frequently Asked Questions

Common questions about Cascade and their answers.

---

## 📋 General Questions

### What is Cascade?

Cascade is a production-ready campus issue tracking system built with a 7-layer refactored architecture. It's designed for maximum maintainability, testability, and scalability.

### Why "Cascade"?

The name represents how data and actions flow through our 7-layer architecture - like a waterfall cascading through layers, each with a specific purpose.

### Who is this for?

- **Universities/Colleges** - Track campus issues and maintenance
- **Developers** - Learn enterprise architecture patterns
- **Teams** - Reference implementation for scalable apps
- **Students** - Study modern web development

### Is it free?

Yes! Cascade is open source under the MIT License. You can use it freely for commercial or personal projects.

---

## 🏗️ Architecture Questions

### Why 7 layers? Isn't that over-engineered?

For small projects (5-10 features), yes. But Cascade demonstrates enterprise patterns that scale to 100+ features without becoming unmaintainable. Each layer has a single responsibility, making changes isolated and predictable.

### Can I simplify the architecture?

Yes! If you have < 10 features:
- Keep services and storage layers
- Skip presenters (use hooks directly)
- Skip registries (hardcode navigation)
- Combine some layers

But you'll lose isolation benefits.

### What if I need to skip a layer?

**Don't.** Skipping layers breaks the architecture and causes ripple effects. If you need UI to access services directly, you're working around a design problem - fix the design instead.

### How does this compare to MVC?

```
MVC Pattern:
- Model (data + logic)
- View (UI)
- Controller (coordination)

Cascade (7 layers):
- More granular separation
- Business logic separate from data
- Rules separate from services
- UI logic separate from UI
```

### Is this Redux/MVC/Clean Architecture?

**It's inspired by all of them:**
- Like Redux: Unidirectional data flow
- Like MVC: Separation of concerns
- Like Clean Architecture: Dependency inversion, layers

---

## 💻 Development Questions

### What do I need to start?

Minimum:
- Node.js 18+
- npm or yarn
- Code editor

Optional but recommended:
- PostgreSQL (or free tier: Supabase)
- VS Code with extensions
- Docker (for containerized development)

### How long to learn this architecture?

- **Understand basics:** 1-2 days
- **Start contributing:** 1 week
- **Master patterns:** 2-4 weeks
- **Teach others:** 2-3 months

### Can I use this in production?

**Yes!** Cascade is production-ready with:
- ✅ Comprehensive tests (80%+ coverage)
- ✅ Security hardening
- ✅ Performance optimization
- ✅ Self-healing features
- ✅ Monitoring and alerts
- ✅ Deployment guides

### Do I need to know TypeScript?

**Recommended, not required.** TypeScript adds safety and better DX, but you can start with basic knowledge and learn as you go.

### Can I use JavaScript instead?

Yes, but you'll lose:
- Type safety
- Better autocomplete
- Compile-time error catching
- Self-documenting code

Not recommended for production.

---

## 🚀 Deployment Questions

### Where can I deploy?

- **Easiest:** Vercel, Railway (zero config)
- **Cheapest:** Free tiers on Vercel/Railway
- **Most Control:** Docker on AWS/GCP/Azure
- **For Teams:** DigitalOcean App Platform

See [DEPLOYMENT.md](./DEPLOYMENT.md) for guides.

### What's the cost?

**Free tier options:**
- Vercel: Free for hobby projects
- Railway: $5/month credit
- Supabase: Free PostgreSQL
- Cloudflare R2: 10GB free storage

**Paid (for production):**
- ~$20-50/month for small apps
- ~$100-200/month for medium traffic

### Do I need a database?

**For development:** No, use localStorage

**For production:** Yes, use PostgreSQL or MongoDB

### Can I use MongoDB instead of PostgreSQL?

Yes! Change Prisma schema to MongoDB and update connection string. All code remains the same.

### How do I handle images in production?

Use S3 or Cloudflare R2, not localStorage. See [PRODUCTION-READY.md](./PRODUCTION-READY.md#file-storage).

---

## 🧪 Testing Questions

### Do I have to write tests?

**For learning:** No

**For production:** Yes, highly recommended

**For contributions:** Yes, required (80% coverage)

### What testing framework is used?

- **Unit/Integration:** Jest + React Testing Library
- **E2E:** Playwright
- **API:** Supertest
- **Performance:** Lighthouse CI

### How much coverage is enough?

**Minimum:**
- Overall: 80%
- Critical files (services, rules): 100%

### Can I skip tests for prototypes?

Yes, but add them before production. Tests catch bugs early and make refactoring safe.

---

## 🔐 Security Questions

### Is Cascade secure?

Yes, with proper configuration:
- ✅ JWT authentication
- ✅ Bcrypt password hashing
- ✅ Input validation
- ✅ XSS/SQL injection protection
- ✅ Rate limiting
- ✅ HTTPS enforcement

See [SECURITY.md](./SECURITY.md) for details.

### How do I handle passwords?

**Never store plain text!** Use bcrypt:

```typescript
// Hash on signup
const hash = await bcrypt.hash(password, 10)

// Verify on login
const valid = await bcrypt.compare(password, hash)
```

### Do I need HTTPS?

**In production:** Absolutely required

**In development:** Not necessary (localhost is safe)

### How do I secure API keys?

- Store in `.env.local` (never commit)
- Use different keys for dev/prod
- Rotate keys regularly
- Limit key permissions

---

## ⚡ Performance Questions

### How fast is Cascade?

**Lighthouse scores (production):**
- Performance: 90+
- Accessibility: 95+
- Best Practices: 100
- SEO: 95+

### How do I improve performance?

1. **Enable caching** (Redis)
2. **Add database indexes**
3. **Optimize images** (next/image)
4. **Code splitting** (dynamic imports)
5. **Use CDN** for static assets

See [PERFORMANCE.md](./PERFORMANCE.md) for detailed guide.

### Can it handle high traffic?

**With proper setup:**
- 1,000+ concurrent users
- 10,000+ requests/minute
- Auto-scaling on cloud platforms

### Does it have real-time features?

**Currently:** No (polling/refresh)

**Planned:** WebSockets for real-time updates

---

## 🐛 Troubleshooting Questions

### App won't start

**Common causes:**
1. Port 3000 in use: `lsof -i :3000` then `kill -9 PID`
2. Missing dependencies: `rm -rf node_modules && npm install`
3. Database not running: Check DATABASE_URL
4. Environment variables missing: Check `.env.local`

See [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) for full guide.

### Build fails

```bash
# Clear everything
rm -rf .next node_modules package-lock.json

# Reinstall
npm install

# Try build
npm run build
```

### TypeScript errors

```bash
# Restart TS server in VS Code
# Cmd+Shift+P → "TypeScript: Restart TS Server"

# Check tsconfig.json
# Make sure paths are correct
```

### Tests fail

```bash
# Update snapshots
npm test -- -u

# Clear cache
npm test -- --clearCache

# Run specific test
npm test -- filename.test.ts
```

---

## 📚 Learning Questions

### Where should I start?

1. **Complete newbie:** [GETTING-STARTED.md](./GETTING-STARTED.md)
2. **Want to understand:** [ARCHITECTURE.md](./ARCHITECTURE.md)
3. **Want to code:** [IMPLEMENTATION-PLAN.md](./IMPLEMENTATION-PLAN.md)
4. **Want to contribute:** [CONTRIBUTING.md](./CONTRIBUTING.md)

### What should I learn first?

**Basics:**
1. React fundamentals
2. TypeScript basics
3. Next.js basics

**Cascade-specific:**
1. 7-layer architecture
2. Presenter pattern
3. Rules engine
4. Registry system

### Are there video tutorials?

**Coming soon!** Currently documentation-only.

**Meanwhile:**
- Read the docs
- Study the code
- Ask in Discussions

### Can I get mentorship?

Yes! Ask in GitHub Discussions:
- Tag your question `help wanted`
- Describe what you're trying to do
- Show what you've tried
- Maintainers will help

---

## 🤝 Contributing Questions

### How can I contribute?

1. **Code:** Fix bugs, add features
2. **Documentation:** Improve docs
3. **Testing:** Write more tests
4. **Design:** Improve UI/UX
5. **Ideas:** Suggest features

See [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines.

### What makes a good first contribution?

- Fix typos in documentation
- Add missing tests
- Improve error messages
- Small UI improvements
- Update dependencies

### Do I need approval to start?

For small changes: No, just submit PR

For large features: Yes, open discussion first

### How long for PR review?

- **Small fixes:** 1-2 days
- **Features:** 3-7 days
- **Large changes:** 1-2 weeks

### Can I add a plugin system?

**Short answer:** Not yet

**Long answer:** We're planning it, but not in v1. Focus on core features first.

---

## 🔄 Migration Questions

### Can I migrate from old Cascade?

Yes! See [MIGRATION.md](./MIGRATION.md) for step-by-step guide.

### Will my data be preserved?

Yes, migration preserves:
- User accounts
- Posts/issues
- Images
- Settings

### How long does migration take?

- **Small apps (< 1000 posts):** 1-2 hours
- **Medium apps (1000-10000 posts):** 4-8 hours
- **Large apps (10000+ posts):** 1-2 days

### Do I need downtime?

**Recommended:** Yes, 1-2 hours

**Optional:** No downtime with dual-write strategy (advanced)

---

## 💰 Pricing Questions

### Is there a commercial version?

No, only open source (MIT License).

### Can I use it for commercial projects?

**Yes!** MIT License allows:
- Commercial use
- Modification
- Distribution
- Private use

### Do you offer support?

**Free support:**
- GitHub Issues (bugs)
- GitHub Discussions (questions)
- Documentation

**Paid support:**
- Coming soon for enterprise customers
- Custom features
- Priority bug fixes
- Training sessions

---

## 🗺️ Roadmap Questions

### What's planned for v2?

- Real-time features (WebSockets)
- Mobile app (React Native)
- Plugin system
- GraphQL API
- Advanced analytics
- Multi-tenancy

### When is v2 releasing?

**Target:** Q3 2025

**But:** We prioritize stability over speed

### Can I suggest features?

**Yes!** Open a discussion with:
- **Title:** `Feature Request: <name>`
- **Describe:** What problem it solves
- **Explain:** Why it's valuable
- **Examples:** How it would work

### Will old versions be supported?

- **v1.x:** Supported for 2 years (until 2027)
- **v0.x:** No longer supported

---

## 🛠️ Technical Questions

### Why Next.js?

- **Full-stack framework** (backend + frontend)
- **Great DX** (hot reload, fast refresh)
- **SEO-friendly** (SSR/SSG)
- **Easy deployment** (Vercel)
- **Large ecosystem**

### Why Zustand over Redux?

- **Simpler** (less boilerplate)
- **Smaller** (1KB vs 8KB)
- **Faster** (no providers)
- **TypeScript-friendly**

But Redux works too if you prefer.

### Why Prisma?

- **Type-safe** database access
- **Migrations** built-in
- **Multiple databases** (PostgreSQL, MongoDB, MySQL)
- **Great DX** (Prisma Studio)

### Why Tailwind CSS?

- **Utility-first** (no naming classes)
- **Small bundle** (unused styles removed)
- **Consistent** design system
- **Fast** development

### Can I use different tech?

**Yes, but requires refactoring:**
- **Different framework?** Keep architecture, port code
- **Different state?** Replace Zustand with Redux/MobX
- **Different styling?** Replace Tailwind with CSS Modules
- **Different database?** Update Prisma schema

---

## 📞 Getting More Help

**Still have questions?**

1. **Search documentation** - Might already be answered
2. **Check closed issues** - Someone may have asked
3. **GitHub Discussions** - Ask the community
4. **Create issue** - If it's a bug
5. **Email us** - For private/sensitive questions

---

**Didn't find your answer?** [Open a discussion](https://github.com/your-org/cascade/discussions) and ask!

