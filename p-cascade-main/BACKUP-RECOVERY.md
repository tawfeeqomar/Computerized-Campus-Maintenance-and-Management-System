# 💾 Backup & Disaster Recovery Guide

Complete guide to backing up Cascade and recovering from disasters.

---

## 🎯 Backup Strategy

### What to Backup

1. **Database** - All user data and posts (CRITICAL)
2. **Images** - User-uploaded files (IMPORTANT)
3. **Configuration** - Environment variables, settings (IMPORTANT)
4. **Code** - Git repository (MEDIUM - already on GitHub)
5. **Logs** - Application logs (LOW - for debugging)

### Backup Schedule

| Data | Frequency | Retention | Priority |
|------|-----------|-----------|----------|
| **Database** | Every 6 hours | 30 days | CRITICAL |
| **Images** | Daily | 90 days | HIGH |
| **Configuration** | On change | Forever | MEDIUM |
| **Logs** | Daily | 7 days | LOW |

---

## 🗄️ Database Backup

### Automated Backups (PostgreSQL)

#### Method 1: pg_dump Script

```bash
#!/bin/bash
# scripts/backup-database.sh

# Configuration
DB_URL="$DATABASE_URL"
BACKUP_DIR="/backups/database"
DATE=$(date +%Y%m%d-%H%M%S)
FILENAME="cascade-db-$DATE.sql"
S3_BUCKET="cascade-backups"

# Create backup
echo "Starting database backup..."
pg_dump $DB_URL > "$BACKUP_DIR/$FILENAME"

# Compress
gzip "$BACKUP_DIR/$FILENAME"

# Upload to S3
aws s3 cp "$BACKUP_DIR/$FILENAME.gz" "s3://$S3_BUCKET/database/"

# Keep only last 30 days locally
find $BACKUP_DIR -name "*.gz" -mtime +30 -delete

echo "Backup complete: $FILENAME.gz"
```

Make executable and schedule:
```bash
chmod +x scripts/backup-database.sh

# Add to crontab (every 6 hours)
crontab -e
0 */6 * * * /path/to/scripts/backup-database.sh
```

#### Method 2: Supabase Automated Backups

If using Supabase:
1. Go to Project Settings
2. Enable automatic backups
3. Configure retention period
4. Set backup frequency

### Manual Backup

```bash
# One-time backup
pg_dump $DATABASE_URL > backup-$(date +%Y%m%d).sql

# Compress
gzip backup-$(date +%Y%m%d).sql

# Verify
gunzip -c backup-$(date +%Y%m%d).sql.gz | head -n 20
```

### Backup Verification

```bash
#!/bin/bash
# scripts/verify-backup.sh

BACKUP_FILE=$1

# Restore to test database
createdb cascade_test
psql cascade_test < $BACKUP_FILE

# Run simple queries
psql cascade_test -c "SELECT COUNT(*) FROM users;"
psql cascade_test -c "SELECT COUNT(*) FROM posts;"

# Cleanup
dropdb cascade_test

echo "Backup verification complete"
```

---

## 🖼️ Image Backup

### S3 Cross-Region Replication

```typescript
// Configure S3 bucket replication
// In AWS Console or via Terraform:

resource "aws_s3_bucket_replication_configuration" "replication" {
  bucket = aws_s3_bucket.cascade_uploads.id

  rule {
    id     = "replicate-all"
    status = "Enabled"

    destination {
      bucket        = aws_s3_bucket.cascade_uploads_backup.arn
      storage_class = "GLACIER"  // Cheaper storage
    }
  }
}
```

### Manual Image Backup

```bash
#!/bin/bash
# scripts/backup-images.sh

S3_BUCKET="cascade-uploads"
BACKUP_BUCKET="cascade-backups"
DATE=$(date +%Y%m%d)

# Sync to backup bucket
aws s3 sync \
  s3://$S3_BUCKET \
  s3://$BACKUP_BUCKET/images/$DATE/ \
  --storage-class GLACIER

echo "Image backup complete: $DATE"
```

---

## ⚙️ Configuration Backup

### Environment Variables

```bash
# Export environment variables
env | grep -E '^(DATABASE_URL|JWT_SECRET|AWS_|NEXT_PUBLIC_)' > env-backup.txt

# Encrypt backup
gpg -c env-backup.txt

# Upload to secure storage
aws s3 cp env-backup.txt.gpg s3://cascade-backups/config/

# Remove unencrypted file
rm env-backup.txt
```

### Restore

```bash
# Download
aws s3 cp s3://cascade-backups/config/env-backup.txt.gpg .

# Decrypt
gpg -d env-backup.txt.gpg > .env.local

# Clean up
rm env-backup.txt.gpg
```

---

## 🔄 Disaster Recovery

### Scenario 1: Database Corrupted

**Recovery Time Objective (RTO):** 15 minutes

**Steps:**

1. **Stop application**
```bash
# Prevent new writes
pm2 stop cascade
```

2. **Assess damage**
```bash
psql $DATABASE_URL -c "SELECT COUNT(*) FROM posts;"
# If returns error, database is corrupted
```

3. **Download latest backup**
```bash
aws s3 cp s3://cascade-backups/database/latest.sql.gz .
gunzip latest.sql.gz
```

4. **Restore database**
```bash
# Drop corrupted database
dropdb cascade_production

# Create fresh database
createdb cascade_production

# Restore from backup
psql cascade_production < latest.sql
```

5. **Verify restoration**
```bash
psql cascade_production -c "SELECT COUNT(*) FROM users;"
psql cascade_production -c "SELECT COUNT(*) FROM posts;"
```

6. **Restart application**
```bash
pm2 start cascade
```

7. **Monitor for errors**
```bash
pm2 logs cascade
```

---

### Scenario 2: Complete Server Failure

**Recovery Time Objective (RTO):** 2 hours

**Steps:**

1. **Provision new server**
```bash
# Use Infrastructure as Code (Terraform)
terraform apply

# Or manually:
# - Create new VM
# - Install Node.js, PostgreSQL
# - Configure firewall
```

2. **Clone repository**
```bash
git clone https://github.com/your-org/cascade.git
cd cascade
npm install
```

3. **Restore configuration**
```bash
aws s3 cp s3://cascade-backups/config/env-backup.txt.gpg .
gpg -d env-backup.txt.gpg > .env.local
```

4. **Restore database**
```bash
createdb cascade_production
aws s3 cp s3://cascade-backups/database/latest.sql.gz .
gunzip latest.sql.gz
psql cascade_production < latest.sql
```

5. **Restore images** (optional if using S3)
```bash
# Images are already in S3, just verify
aws s3 ls s3://cascade-uploads
```

6. **Build and start**
```bash
npm run build
npm start
```

7. **Update DNS**
```bash
# Point domain to new server IP
# Wait for DNS propagation (5-30 minutes)
```

8. **Verify functionality**
- Check health endpoint
- Test login
- Create test post
- View images

---

### Scenario 3: Accidental Data Deletion

**Recovery Time Objective (RTO):** 30 minutes

**Steps:**

1. **Identify deleted data**
```bash
# Check what's missing
psql $DATABASE_URL -c "SELECT * FROM posts WHERE id = 123;"
# Returns nothing if deleted
```

2. **Find backup with data**
```bash
# List available backups
aws s3 ls s3://cascade-backups/database/

# Download recent backups
aws s3 cp s3://cascade-backups/database/cascade-db-20250115-120000.sql.gz .
```

3. **Extract deleted data**
```bash
# Restore to temporary database
gunzip cascade-db-20250115-120000.sql.gz
createdb cascade_temp
psql cascade_temp < cascade-db-20250115-120000.sql

# Export deleted post
psql cascade_temp -c "COPY (SELECT * FROM posts WHERE id = 123) TO '/tmp/deleted-post.csv' CSV HEADER;"
```

4. **Restore to production**
```bash
# Import deleted post
psql $DATABASE_URL -c "COPY posts FROM '/tmp/deleted-post.csv' CSV HEADER;"
```

5. **Verify**
```bash
psql $DATABASE_URL -c "SELECT * FROM posts WHERE id = 123;"
```

6. **Clean up**
```bash
dropdb cascade_temp
rm /tmp/deleted-post.csv
```

---

## 📊 Backup Monitoring

### Monitor Backup Success

```typescript
// lib/monitoring/backups.ts
import { S3Client, ListObjectsV2Command } from '@aws-sdk/client-s3'

export async function checkBackupHealth() {
  const s3 = new S3Client({ region: process.env.AWS_REGION })
  
  // Check latest database backup
  const dbBackups = await s3.send(new ListObjectsV2Command({
    Bucket: 'cascade-backups',
    Prefix: 'database/'
  }))
  
  const latestBackup = dbBackups.Contents
    ?.sort((a, b) => b.LastModified! - a.LastModified!)[0]
  
  const hoursSinceBackup = latestBackup
    ? (Date.now() - latestBackup.LastModified!.getTime()) / (1000 * 60 * 60)
    : Infinity
  
  // Alert if no backup in 12 hours
  if (hoursSinceBackup > 12) {
    await sendAlert({
      title: '🚨 Backup Alert',
      message: `No database backup in ${hoursSinceBackup.toFixed(1)} hours!`,
      severity: 'critical'
    })
  }
  
  return {
    lastBackup: latestBackup?.LastModified,
    hoursSinceBackup,
    status: hoursSinceBackup < 12 ? 'ok' : 'error'
  }
}

// Run every hour
setInterval(checkBackupHealth, 60 * 60 * 1000)
```

---

## 🧪 Testing Recovery

### Monthly DR Drill

**Practice disaster recovery monthly:**

1. **Choose random backup**
```bash
aws s3 ls s3://cascade-backups/database/ | shuf -n 1
```

2. **Restore to test environment**
```bash
createdb cascade_dr_test
aws s3 cp s3://cascade-backups/database/selected-backup.sql.gz .
gunzip selected-backup.sql.gz
psql cascade_dr_test < selected-backup.sql
```

3. **Verify data integrity**
```bash
# Run queries
psql cascade_dr_test -c "SELECT COUNT(*) FROM users;"
psql cascade_dr_test -c "SELECT COUNT(*) FROM posts;"

# Check recent data
psql cascade_dr_test -c "SELECT * FROM posts ORDER BY created_at DESC LIMIT 10;"
```

4. **Time the recovery**
```bash
# Document how long it took
# Target: < 30 minutes
```

5. **Document issues**
```bash
# Note any problems encountered
# Update procedures
```

6. **Clean up**
```bash
dropdb cascade_dr_test
```

---

## 📋 Recovery Checklist

### Pre-Disaster
- [ ] Automated backups configured
- [ ] Backups tested monthly
- [ ] Recovery procedures documented
- [ ] Team trained on recovery
- [ ] Backup monitoring active
- [ ] Alerts configured

### During Disaster
- [ ] Assess damage
- [ ] Notify team
- [ ] Stop application (if needed)
- [ ] Download backups
- [ ] Begin restoration
- [ ] Verify data
- [ ] Restart application
- [ ] Monitor closely

### Post-Disaster
- [ ] Document what happened
- [ ] Document recovery steps
- [ ] Identify root cause
- [ ] Implement prevention
- [ ] Update procedures
- [ ] Conduct post-mortem
- [ ] Improve monitoring

---

## 🔐 Backup Security

### Encryption

```bash
# Encrypt backups before upload
gpg --symmetric --cipher-algo AES256 backup.sql

# Decrypt when needed
gpg --decrypt backup.sql.gpg > backup.sql
```

### Access Control

```bash
# S3 bucket policy (restrict access)
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Deny",
    "Principal": "*",
    "Action": "s3:*",
    "Resource": "arn:aws:s3:::cascade-backups/*",
    "Condition": {
      "IpAddress": {
        "aws:SourceIp": "1.2.3.4/32"  // Only from your IP
      }
    }
  }]
}
```

---

## 💰 Backup Costs

**Example costs (AWS):**

- **S3 Standard:** $0.023/GB/month
- **S3 Glacier:** $0.004/GB/month
- **Data transfer:** $0.09/GB

**Monthly cost estimate:**
- Database backups (10GB): $2.30
- Images (50GB): $11.50
- Total: ~$15/month

**Cost optimization:**
- Use Glacier for old backups
- Lifecycle policies (move to Glacier after 30 days)
- Delete very old backups (> 1 year)

---

## 📞 Emergency Contacts

**Keep this list updated:**

```
Database Admin: name@email.com, +1-555-0001
Infrastructure: name@email.com, +1-555-0002
On-Call: oncall@cascade.com, +1-555-0003

AWS Support: 1-888-XXX-XXXX
Supabase Support: support@supabase.io
Vercel Support: support@vercel.com
```

---

**Hope for the best. Prepare for the worst. 💾**

