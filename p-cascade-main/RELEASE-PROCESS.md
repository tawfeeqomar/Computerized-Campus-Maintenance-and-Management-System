# 🚀 Release Process

**Complete guide for releasing new versions of Cascade**

---

## Table of Contents

1. [Release Schedule](#release-schedule)
2. [Version Numbering](#version-numbering)
3. [Pre-Release Checklist](#pre-release-checklist)
4. [Release Steps](#release-steps)
5. [Hotfix Process](#hotfix-process)
6. [Rollback Procedure](#rollback-procedure)
7. [Post-Release Tasks](#post-release-tasks)
8. [Release Automation](#release-automation)

---

## Release Schedule

### Regular Releases

- **Major releases**: Every 6-12 months
- **Minor releases**: Monthly (first Monday of each month)
- **Patch releases**: As needed (typically within 48 hours of bug report)

### Release Cycle

```
Week 1-2: Development
Week 3: Feature freeze, testing
Week 4: Bug fixes, release preparation
Week 5: Release day (Monday)
```

---

## Version Numbering

### Semantic Versioning (SemVer)

Format: `MAJOR.MINOR.PATCH` (e.g., `1.4.2`)

#### MAJOR (1.x.x)

Breaking changes, major architecture changes

**Examples:**
- Refactored architecture
- Removed deprecated features
- Database schema breaking changes
- API v2 (incompatible with v1)

#### MINOR (x.1.x)

New features, backward-compatible changes

**Examples:**
- New page/view added
- New API endpoints
- New features (comments, attachments)
- Performance improvements

#### PATCH (x.x.1)

Bug fixes, security patches

**Examples:**
- Bug fixes
- Security vulnerabilities
- Documentation updates
- UI tweaks

### Pre-Release Versions

```
1.0.0-alpha.1    # Internal testing
1.0.0-beta.1     # External beta testing
1.0.0-rc.1       # Release candidate
1.0.0            # Stable release
```

---

## Pre-Release Checklist

### Code Quality

- [ ] All tests passing (`npm test`)
- [ ] No linter errors (`npm run lint`)
- [ ] Type checking passes (`npm run type-check`)
- [ ] Build succeeds (`npm run build`)
- [ ] No console.logs in production code
- [ ] Code coverage >= 80%

### Documentation

- [ ] [CHANGELOG.md](./CHANGELOG.md) updated
- [ ] [API-DOCS.md](./API-DOCS.md) updated (if API changes)
- [ ] [MIGRATION.md](./MIGRATION.md) updated (if breaking changes)
- [ ] README.md updated (version number, new features)
- [ ] All documentation reviewed for accuracy

### Testing

- [ ] Unit tests pass
- [ ] Integration tests pass
- [ ] E2E tests pass (`npm run test:e2e`)
- [ ] Manual testing completed
- [ ] Tested on all supported browsers
- [ ] Tested on mobile devices
- [ ] Performance testing done
- [ ] Accessibility audit passed
- [ ] Security scan completed

### Database & Migrations

- [ ] Database migrations tested
- [ ] Migration rollback tested
- [ ] Seed data updated (if needed)
- [ ] Backup strategy verified

### Dependencies

- [ ] Dependencies updated to latest stable
- [ ] Security vulnerabilities fixed (`npm audit`)
- [ ] Bundle size checked (`npm run analyze`)
- [ ] Breaking changes in dependencies reviewed

### Environment

- [ ] Environment variables documented in `.env.example`
- [ ] Staging environment tested
- [ ] Production environment prepared
- [ ] CDN caches cleared (if needed)
- [ ] DNS records verified

### Communication

- [ ] Release notes drafted
- [ ] Stakeholders notified
- [ ] Social media posts scheduled (if applicable)
- [ ] Email to users drafted (if major release)

---

## Release Steps

### 1. Create Release Branch

```bash
# From main branch
git checkout main
git pull origin main

# Create release branch
git checkout -b release/v1.4.0
```

### 2. Update Version Number

```bash
# Update package.json version
npm version minor  # or major/patch

# This creates a git tag automatically
```

### 3. Update CHANGELOG.md

```markdown
## [1.4.0] - 2025-10-30

### Added
- Comment functionality for issues
- Real-time notifications via WebSocket
- Dark mode support

### Changed
- Improved performance for large datasets
- Updated UI with new design system

### Fixed
- Fixed race condition in user creation
- Resolved memory leak in WebSocket connection

### Security
- Patched XSS vulnerability in comment section
```

### 4. Run Full Test Suite

```bash
# Unit & integration tests
npm test

# E2E tests
npm run test:e2e

# Linting
npm run lint

# Type checking
npm run type-check

# Build
npm run build
```

### 5. Update Documentation

```bash
# Update version in README
# Update API docs if API changed
# Update migration guide if breaking changes
```

### 6. Create Pull Request

```bash
# Push release branch
git push origin release/v1.4.0

# Create PR: release/v1.4.0 → main
# Title: "Release v1.4.0"
# Include release notes in PR description
```

### 7. Code Review

- At least 2 maintainers must review
- All CI/CD checks must pass
- Address all feedback

### 8. Merge to Main

```bash
# Squash merge or merge commit (team preference)
# Ensure commit message is clear: "Release v1.4.0"
```

### 9. Tag Release

```bash
# If not done by npm version earlier
git checkout main
git pull origin main
git tag -a v1.4.0 -m "Release v1.4.0"
git push origin v1.4.0
```

### 10. Deploy to Production

#### Vercel (Automatic)

```bash
# Vercel deploys main branch automatically
# Verify deployment at https://cascade.vercel.app
```

#### Manual Deployment

```bash
# Build for production
npm run build

# Deploy to server
ssh user@server
cd /var/www/cascade
git pull origin main
npm install --production
npm run build
pm2 restart cascade
```

#### Docker Deployment

```bash
# Build Docker image
docker build -t cascade:1.4.0 .

# Tag as latest
docker tag cascade:1.4.0 cascade:latest

# Push to registry
docker push yourregistry/cascade:1.4.0
docker push yourregistry/cascade:latest

# Deploy
kubectl set image deployment/cascade cascade=yourregistry/cascade:1.4.0
```

### 11. Create GitHub Release

1. Go to [GitHub Releases](https://github.com/yourrepo/cascade/releases)
2. Click "Draft a new release"
3. Select tag: `v1.4.0`
4. Release title: `v1.4.0 - Feature Name`
5. Copy-paste from CHANGELOG.md
6. Attach binaries (if applicable)
7. Check "Set as latest release"
8. Publish release

### 12. Verify Production

```bash
# Smoke tests
curl https://cascade.com/api/health
curl https://cascade.com/api/version

# Manual checks
- [ ] Homepage loads
- [ ] Login works
- [ ] Create issue works
- [ ] Dashboard displays correctly
- [ ] No console errors
```

### 13. Monitor

```bash
# Watch error rates in Sentry
# Check server logs
# Monitor performance metrics
# Watch user feedback
```

### 14. Announce Release

```bash
# Discord/Slack
# Twitter/LinkedIn (if public)
# Email users (if major release)
# Update status page
```

---

## Hotfix Process

**For critical bugs in production**

### 1. Create Hotfix Branch

```bash
# From main (production)
git checkout main
git pull origin main
git checkout -b hotfix/v1.4.1
```

### 2. Fix the Bug

```bash
# Make minimal changes to fix issue
# Add test to prevent regression
```

### 3. Test Thoroughly

```bash
npm test
npm run build

# Test the specific bug fix
# Run smoke tests
```

### 4. Update Version

```bash
# Patch version (1.4.0 → 1.4.1)
npm version patch
```

### 5. Update CHANGELOG.md

```markdown
## [1.4.1] - 2025-11-02

### Fixed
- Fixed critical security vulnerability in authentication (CVE-2025-XXXX)
```

### 6. Fast-Track Review

```bash
# Create PR: hotfix/v1.4.1 → main
# Title: "[HOTFIX] Fix critical auth vulnerability"
# Label: priority: critical
```

### 7. Deploy ASAP

```bash
# Once approved, merge and deploy immediately
git checkout main
git merge hotfix/v1.4.1
git push origin main

# Deploy (same as regular release, but expedited)
```

### 8. Notify Users

```bash
# Send urgent notification if security-related
# Update status page
# Post incident report (if major outage)
```

---

## Rollback Procedure

**If release has critical issues**

### Quick Rollback (Vercel/Cloud)

```bash
# Vercel: Roll back to previous deployment
vercel rollback

# Or via dashboard: Deployments → Previous → Promote to Production
```

### Git Rollback

```bash
# Revert the release commit
git revert HEAD

# Or reset to previous tag (dangerous!)
git reset --hard v1.3.0
git push origin main --force  # Use with extreme caution
```

### Docker Rollback

```bash
# Deploy previous version
kubectl set image deployment/cascade cascade=yourregistry/cascade:1.3.0

# Or rollback deployment
kubectl rollout undo deployment/cascade
```

### Database Rollback

```bash
# If migrations were run, roll them back
npx prisma migrate reset  # ⚠️ DANGEROUS in production

# Better: Have tested rollback migrations
npx prisma migrate rollback
```

### Post-Rollback

1. **Investigate**: Find root cause
2. **Fix**: Create hotfix if possible
3. **Communicate**: Notify users of temporary rollback
4. **Document**: Add to incident report
5. **Prevent**: Add tests to prevent recurrence

---

## Post-Release Tasks

### Immediate (Day 1)

- [ ] Monitor error rates (Sentry, Logs)
- [ ] Check performance metrics
- [ ] Verify all features working
- [ ] Watch user feedback channels
- [ ] Update status page (if applicable)

### Short-term (Week 1)

- [ ] Respond to bug reports
- [ ] Gather user feedback
- [ ] Update documentation based on user questions
- [ ] Plan hotfixes if needed

### Long-term (Month 1)

- [ ] Review release process
- [ ] Document lessons learned
- [ ] Update roadmap based on feedback
- [ ] Plan next release

---

## Release Automation

### GitHub Actions Workflow

**File:** `.github/workflows/release.yml`

```yaml
name: Release

on:
  push:
    tags:
      - 'v*'

jobs:
  release:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: 18
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run tests
        run: npm test
      
      - name: Build
        run: npm run build
      
      - name: Create GitHub Release
        uses: actions/create-release@v1
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
        with:
          tag_name: ${{ github.ref }}
          release_name: Release ${{ github.ref }}
          draft: false
          prerelease: false
      
      - name: Deploy to Production
        run: |
          # Deploy script here
```

### Automated Changelog

```bash
# Install conventional-changelog
npm install --save-dev conventional-changelog-cli

# Generate changelog
npx conventional-changelog -p angular -i CHANGELOG.md -s

# Or use release-please (Google's tool)
npx release-please release-pr --release-type node
```

### Version Bumping Script

**File:** `scripts/bump-version.sh`

```bash
#!/bin/bash

VERSION_TYPE=$1  # major, minor, or patch

if [ -z "$VERSION_TYPE" ]; then
  echo "Usage: ./bump-version.sh [major|minor|patch]"
  exit 1
fi

# Bump version
npm version $VERSION_TYPE

# Update CHANGELOG
npx conventional-changelog -p angular -i CHANGELOG.md -s

# Commit changelog
git add CHANGELOG.md
git commit --amend --no-edit

# Push
git push origin main --tags
```

**Usage:**

```bash
./scripts/bump-version.sh minor
```

---

## Release Checklist Template

Copy this for each release:

```markdown
# Release vX.X.X Checklist

## Pre-Release
- [ ] All tests passing
- [ ] CHANGELOG.md updated
- [ ] Version bumped in package.json
- [ ] Documentation updated
- [ ] Staging tested
- [ ] Security scan passed

## Release
- [ ] Release branch created
- [ ] PR reviewed and approved
- [ ] Merged to main
- [ ] Tag created
- [ ] Deployed to production
- [ ] GitHub release created

## Post-Release
- [ ] Production verified
- [ ] Monitoring active
- [ ] Users notified
- [ ] Documentation published

## Rollback Plan
- Previous version: vX.X.X
- Rollback command: `vercel rollback`
- Database backup: Yes/No
```

---

## FAQ

### When should I do a major vs minor release?

- **Major**: Breaking changes, database schema changes, API incompatibility
- **Minor**: New features, backward-compatible changes
- **Patch**: Bug fixes only

### Can I skip the staging environment?

No. Always test in staging before production, even for hotfixes.

### How long should I support old versions?

- **Latest major**: Full support
- **Previous major**: Security patches only (6 months)
- **Older versions**: No support

### What if CI/CD fails during release?

Stop immediately. Fix the issue, re-test, and start the release process again.

---

## Resources

- [Semantic Versioning](https://semver.org/)
- [Conventional Commits](https://www.conventionalcommits.org/)
- [Keep a Changelog](https://keepachangelog.com/)
- [Release Please](https://github.com/googleapis/release-please)

---

**Last Updated:** October 2025  
**Version:** 1.0.0

