# 🐳 Docker Guide

**Complete guide for containerizing and deploying Cascade with Docker**

---

## Table of Contents

1. [Quick Start](#quick-start)
2. [Dockerfile Explained](#dockerfile-explained)
3. [Docker Compose](#docker-compose)
4. [Multi-Stage Builds](#multi-stage-builds)
5. [Environment Variables](#environment-variables)
6. [Docker Networking](#docker-networking)
7. [Volumes & Persistence](#volumes--persistence)
8. [Production Optimization](#production-optimization)
9. [Docker Swarm](#docker-swarm)
10. [Kubernetes](#kubernetes)
11. [Troubleshooting](#troubleshooting)

---

## Quick Start

### Prerequisites

```bash
# Install Docker
https://docs.docker.com/get-docker/

# Verify installation
docker --version
docker-compose --version
```

### Build & Run

```bash
# Build image
docker build -t cascade:latest .

# Run container
docker run -p 3000:3000 --env-file .env.local cascade:latest

# Or use Docker Compose
docker-compose up
```

---

## Dockerfile Explained

### Basic Dockerfile

**File:** `Dockerfile`

```dockerfile
# =====================================
# Stage 1: Dependencies
# =====================================
FROM node:18-alpine AS deps

# Install libc6-compat for Alpine compatibility
RUN apk add --no-cache libc6-compat

WORKDIR /app

# Copy package files
COPY package.json package-lock.json ./

# Install dependencies
RUN npm ci --only=production

# =====================================
# Stage 2: Builder
# =====================================
FROM node:18-alpine AS builder

WORKDIR /app

# Copy dependencies from deps stage
COPY --from=deps /app/node_modules ./node_modules

# Copy source code
COPY . .

# Build application
ENV NEXT_TELEMETRY_DISABLED 1
RUN npm run build

# =====================================
# Stage 3: Runner (Production)
# =====================================
FROM node:18-alpine AS runner

WORKDIR /app

# Create non-root user for security
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy built application
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

# Change ownership to non-root user
RUN chown -R nextjs:nodejs /app

# Switch to non-root user
USER nextjs

# Expose port
EXPOSE 3000

ENV PORT 3000
ENV NODE_ENV production

# Start application
CMD ["node", "server.js"]
```

### Development Dockerfile

**File:** `Dockerfile.dev`

```dockerfile
FROM node:18-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install

# Copy source
COPY . .

# Expose port
EXPOSE 3000

# Start dev server with hot reload
CMD ["npm", "run", "dev"]
```

---

## Docker Compose

### Development Setup

**File:** `docker-compose.yml`

```yaml
version: '3.8'

services:
  # Next.js Application
  app:
    build:
      context: .
      dockerfile: Dockerfile.dev
    container_name: cascade-app
    ports:
      - "3000:3000"
    volumes:
      - .:/app
      - /app/node_modules
      - /app/.next
    environment:
      - NODE_ENV=development
      - DATABASE_URL=postgresql://postgres:password@db:5432/cascade
      - REDIS_URL=redis://redis:6379
    depends_on:
      - db
      - redis
    networks:
      - cascade-network

  # PostgreSQL Database
  db:
    image: postgres:15-alpine
    container_name: cascade-db
    ports:
      - "5432:5432"
    environment:
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=password
      - POSTGRES_DB=cascade
    volumes:
      - postgres-data:/var/lib/postgresql/data
    networks:
      - cascade-network

  # Redis Cache
  redis:
    image: redis:7-alpine
    container_name: cascade-redis
    ports:
      - "6379:6379"
    volumes:
      - redis-data:/data
    networks:
      - cascade-network

  # pgAdmin (Database GUI)
  pgadmin:
    image: dpage/pgadmin4:latest
    container_name: cascade-pgadmin
    ports:
      - "5050:80"
    environment:
      - PGADMIN_DEFAULT_EMAIL=admin@cascade.com
      - PGADMIN_DEFAULT_PASSWORD=admin
    depends_on:
      - db
    networks:
      - cascade-network

networks:
  cascade-network:
    driver: bridge

volumes:
  postgres-data:
  redis-data:
```

### Production Setup

**File:** `docker-compose.prod.yml`

```yaml
version: '3.8'

services:
  app:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: cascade-app-prod
    restart: always
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=${DATABASE_URL}
      - REDIS_URL=${REDIS_URL}
      - JWT_SECRET=${JWT_SECRET}
    depends_on:
      - db
      - redis
    networks:
      - cascade-network
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/api/health"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s

  db:
    image: postgres:15-alpine
    container_name: cascade-db-prod
    restart: always
    ports:
      - "5432:5432"
    environment:
      - POSTGRES_USER=${DB_USER}
      - POSTGRES_PASSWORD=${DB_PASSWORD}
      - POSTGRES_DB=${DB_NAME}
    volumes:
      - postgres-data:/var/lib/postgresql/data
      - ./backups:/backups
    networks:
      - cascade-network

  redis:
    image: redis:7-alpine
    container_name: cascade-redis-prod
    restart: always
    command: redis-server --requirepass ${REDIS_PASSWORD}
    ports:
      - "6379:6379"
    volumes:
      - redis-data:/data
    networks:
      - cascade-network

  nginx:
    image: nginx:alpine
    container_name: cascade-nginx
    restart: always
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - app
    networks:
      - cascade-network

networks:
  cascade-network:
    driver: bridge

volumes:
  postgres-data:
  redis-data:
```

---

## Multi-Stage Builds

### Benefits

- **Smaller image size**: Only production dependencies included
- **Faster builds**: Caching intermediate stages
- **Security**: No build tools in final image

### Layer Caching

```dockerfile
# ❌ Bad: Copies everything first (invalidates cache often)
COPY . .
RUN npm install

# ✅ Good: Copy package files first (better caching)
COPY package*.json ./
RUN npm install
COPY . .
```

### Build Arguments

```dockerfile
# Define build arguments
ARG NODE_ENV=production
ARG API_URL=https://api.example.com

# Use in build
ENV NODE_ENV=${NODE_ENV}
ENV NEXT_PUBLIC_API_URL=${API_URL}
```

**Build with custom args:**

```bash
docker build \
  --build-arg NODE_ENV=staging \
  --build-arg API_URL=https://staging-api.example.com \
  -t cascade:staging .
```

---

## Environment Variables

### .env Files

```bash
# Development
docker-compose --env-file .env.dev up

# Production
docker-compose -f docker-compose.prod.yml --env-file .env.prod up
```

### Passing Env Vars

```bash
# Via command line
docker run -e DATABASE_URL="postgresql://..." cascade:latest

# Via .env file
docker run --env-file .env.prod cascade:latest

# Via docker-compose
environment:
  - DATABASE_URL=${DATABASE_URL}
```

### Secrets Management

```bash
# Using Docker secrets (Swarm)
echo "my-secret-password" | docker secret create db_password -

# In docker-compose
services:
  app:
    secrets:
      - db_password

secrets:
  db_password:
    external: true
```

---

## Docker Networking

### Network Types

```yaml
# Bridge (default)
networks:
  cascade-network:
    driver: bridge

# Host (use host's network)
networks:
  cascade-network:
    driver: host

# Overlay (multi-host, Swarm)
networks:
  cascade-network:
    driver: overlay
```

### Service Discovery

```bash
# Services can communicate using service names
DATABASE_URL=postgresql://postgres:password@db:5432/cascade
#                                           ^^
#                              Service name from docker-compose
```

### Port Mapping

```yaml
ports:
  - "3000:3000"      # host:container
  - "127.0.0.1:3000:3000"  # Bind to localhost only
```

---

## Volumes & Persistence

### Volume Types

#### Named Volumes

```yaml
volumes:
  - postgres-data:/var/lib/postgresql/data

volumes:
  postgres-data:  # Created and managed by Docker
```

#### Bind Mounts

```yaml
volumes:
  - ./data:/app/data  # Host directory mounted to container
  - ./logs:/var/log
```

#### Anonymous Volumes

```yaml
volumes:
  - /app/node_modules  # Unnamed, temporary
```

### Backup & Restore

#### Backup Database

```bash
# Backup PostgreSQL
docker exec cascade-db pg_dump -U postgres cascade > backup.sql

# Or with docker-compose
docker-compose exec db pg_dump -U postgres cascade > backup.sql
```

#### Restore Database

```bash
# Restore PostgreSQL
docker exec -i cascade-db psql -U postgres cascade < backup.sql

# Or with docker-compose
docker-compose exec -T db psql -U postgres cascade < backup.sql
```

#### Backup Volumes

```bash
# Backup volume to tar
docker run --rm \
  -v postgres-data:/data \
  -v $(pwd):/backup \
  alpine tar czf /backup/postgres-backup.tar.gz /data
```

---

## Production Optimization

### Image Size Optimization

```dockerfile
# Use Alpine base (smaller)
FROM node:18-alpine  # ~50MB
# vs
FROM node:18         # ~900MB

# Remove unnecessary files
RUN rm -rf /app/.git /app/node_modules/.cache

# Use .dockerignore
# See .dockerignore section below
```

### .dockerignore

**File:** `.dockerignore`

```
# Git
.git
.gitignore

# Dependencies
node_modules
npm-debug.log

# Build
.next
out
dist
build

# Environment
.env
.env.local
.env.*.local

# IDE
.vscode
.idea

# OS
.DS_Store
Thumbs.db

# Docs
README.md
CHANGELOG.md
*.md

# Tests
__tests__
*.test.ts
*.spec.ts
coverage

# CI/CD
.github
.gitlab-ci.yml
```

### Health Checks

```dockerfile
# In Dockerfile
HEALTHCHECK --interval=30s --timeout=10s --retries=3 \
  CMD curl -f http://localhost:3000/api/health || exit 1
```

```yaml
# In docker-compose
healthcheck:
  test: ["CMD", "curl", "-f", "http://localhost:3000/api/health"]
  interval: 30s
  timeout: 10s
  retries: 3
  start_period: 40s
```

### Resource Limits

```yaml
services:
  app:
    deploy:
      resources:
        limits:
          cpus: '0.5'
          memory: 512M
        reservations:
          cpus: '0.25'
          memory: 256M
```

---

## Docker Swarm

### Initialize Swarm

```bash
# On manager node
docker swarm init

# On worker nodes
docker swarm join --token TOKEN MANAGER_IP:2377
```

### Deploy Stack

**File:** `docker-stack.yml`

```yaml
version: '3.8'

services:
  app:
    image: yourregistry/cascade:latest
    deploy:
      replicas: 3
      update_config:
        parallelism: 1
        delay: 10s
      restart_policy:
        condition: on-failure
    ports:
      - "3000:3000"
    networks:
      - cascade-network

  db:
    image: postgres:15-alpine
    deploy:
      replicas: 1
      placement:
        constraints:
          - node.role == manager
    volumes:
      - postgres-data:/var/lib/postgresql/data

networks:
  cascade-network:
    driver: overlay

volumes:
  postgres-data:
```

**Deploy:**

```bash
docker stack deploy -c docker-stack.yml cascade
```

### Manage Stack

```bash
# List stacks
docker stack ls

# List services
docker stack services cascade

# Scale service
docker service scale cascade_app=5

# Remove stack
docker stack rm cascade
```

---

## Kubernetes

### Deployment

**File:** `k8s/deployment.yml`

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: cascade-app
spec:
  replicas: 3
  selector:
    matchLabels:
      app: cascade
  template:
    metadata:
      labels:
        app: cascade
    spec:
      containers:
      - name: cascade
        image: yourregistry/cascade:latest
        ports:
        - containerPort: 3000
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: cascade-secrets
              key: database-url
        - name: NODE_ENV
          value: "production"
        resources:
          limits:
            memory: "512Mi"
            cpu: "500m"
          requests:
            memory: "256Mi"
            cpu: "250m"
        livenessProbe:
          httpGet:
            path: /api/health
            port: 3000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /api/health
            port: 3000
          initialDelaySeconds: 5
          periodSeconds: 5
```

### Service

**File:** `k8s/service.yml`

```yaml
apiVersion: v1
kind: Service
metadata:
  name: cascade-service
spec:
  selector:
    app: cascade
  ports:
  - protocol: TCP
    port: 80
    targetPort: 3000
  type: LoadBalancer
```

### Ingress

**File:** `k8s/ingress.yml`

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: cascade-ingress
  annotations:
    cert-manager.io/cluster-issuer: letsencrypt-prod
spec:
  rules:
  - host: cascade.example.com
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: cascade-service
            port:
              number: 80
  tls:
  - hosts:
    - cascade.example.com
    secretName: cascade-tls
```

### Deploy to Kubernetes

```bash
# Apply configurations
kubectl apply -f k8s/

# Check status
kubectl get pods
kubectl get services

# Scale deployment
kubectl scale deployment cascade-app --replicas=5

# Update image
kubectl set image deployment/cascade-app cascade=yourregistry/cascade:v1.1.0

# Rollback
kubectl rollout undo deployment/cascade-app
```

---

## Troubleshooting

### Common Issues

#### Container Exits Immediately

```bash
# Check logs
docker logs cascade-app

# Run interactively
docker run -it cascade:latest sh

# Check entrypoint
docker inspect cascade:latest | grep Entrypoint
```

#### Permission Denied

```bash
# Fix: Use non-root user in Dockerfile
RUN adduser --system --uid 1001 nextjs
USER nextjs

# Or run with --user flag
docker run --user 1001:1001 cascade:latest
```

#### Database Connection Failed

```bash
# Check network
docker network ls
docker network inspect cascade-network

# Check if db is running
docker ps
docker logs cascade-db

# Test connection
docker exec cascade-app ping db
```

#### Out of Memory

```bash
# Check memory usage
docker stats

# Increase memory limit
docker run -m 1g cascade:latest

# Or in docker-compose
deploy:
  resources:
    limits:
      memory: 1G
```

### Debugging

```bash
# Enter running container
docker exec -it cascade-app sh

# Copy files from container
docker cp cascade-app:/app/logs/error.log ./

# Inspect container
docker inspect cascade-app

# View all logs
docker logs -f cascade-app

# View resource usage
docker stats cascade-app
```

### Clean Up

```bash
# Remove stopped containers
docker container prune

# Remove unused images
docker image prune -a

# Remove unused volumes
docker volume prune

# Remove everything
docker system prune -a --volumes
```

---

## Best Practices

### Security

1. **Use non-root user**
2. **Scan images for vulnerabilities**: `docker scan cascade:latest`
3. **Keep base images updated**
4. **Don't store secrets in image**
5. **Use minimal base images** (Alpine)

### Performance

1. **Multi-stage builds** for smaller images
2. **Layer caching** (order matters)
3. **Use .dockerignore**
4. **Optimize dependencies** (production only)

### Monitoring

1. **Health checks** in all services
2. **Logging** to stdout/stderr
3. **Resource limits** defined
4. **Metrics** collected (Prometheus)

---

## Resources

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Reference](https://docs.docker.com/compose/compose-file/)
- [Kubernetes Documentation](https://kubernetes.io/docs/)
- [Next.js with Docker](https://nextjs.org/docs/deployment#docker-image)

---

**Last Updated:** October 2025  
**Version:** 1.0.0

