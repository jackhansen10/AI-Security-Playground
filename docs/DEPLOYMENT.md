# Deployment Guide

This guide covers deployment options and best practices for the AI Prompt Injection Defense Framework.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Git
- Database (SQLite for development, PostgreSQL for production)

### Local Development

```bash
# Clone the repository
git clone https://github.com/yourusername/ai-prompt-injection-defense
cd ai-prompt-injection-defense

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your configuration

# Run database migrations
npm run db:push

# Start development server
npm run dev
```

## 🌐 Production Deployment

### Environment Variables

Create a `.env.production` file with production values:

```bash
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/ai_security_db"

# AI API Keys
OPENAI_API_KEY="sk-your-production-openai-key"
ANTHROPIC_API_KEY="your-production-anthropic-key"

# Security
NEXTAUTH_URL="https://your-domain.com"
NEXTAUTH_SECRET="your-secure-production-secret"

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Logging
LOG_LEVEL="warn"
LOG_FILE="/var/log/ai-security.log"
```

### Build and Deploy

```bash
# Build the application
npm run build

# Start production server
npm start
```

## ☁️ Vercel Deployment (Recommended)

### 1. Connect to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy to Vercel
vercel --prod
```

### 2. Environment Variables

Set the following environment variables in Vercel dashboard:

- `DATABASE_URL`
- `OPENAI_API_KEY`
- `ANTHROPIC_API_KEY`
- `NEXTAUTH_SECRET`
- `NEXTAUTH_URL`

### 3. Database Setup

For Vercel deployment, use a managed PostgreSQL database:

```bash
# Using Vercel Postgres
vercel env add DATABASE_URL
# Enter your PostgreSQL connection string
```

### 4. Custom Domain (Optional)

```bash
# Add custom domain
vercel domains add your-domain.com
```

## 🐳 Docker Deployment

### Dockerfile

```dockerfile
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Install dependencies
COPY package.json package-lock.json* ./
RUN npm ci

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Build the application
RUN npm run build

# Production image
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000

CMD ["node", "server.js"]
```

### Docker Compose

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://postgres:password@db:5432/ai_security
      - OPENAI_API_KEY=${OPENAI_API_KEY}
      - ANTHROPIC_API_KEY=${ANTHROPIC_API_KEY}
      - NEXTAUTH_SECRET=${NEXTAUTH_SECRET}
    depends_on:
      - db
    volumes:
      - ./logs:/app/logs

  db:
    image: postgres:15
    environment:
      - POSTGRES_DB=ai_security
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

volumes:
  postgres_data:
```

### Build and Run

```bash
# Build Docker image
docker build -t ai-security-defense .

# Run with Docker Compose
docker-compose up -d

# View logs
docker-compose logs -f
```

## 🗄️ Database Setup

### PostgreSQL (Production)

```sql
-- Create database
CREATE DATABASE ai_security;

-- Create user
CREATE USER ai_security_user WITH PASSWORD 'secure_password';

-- Grant permissions
GRANT ALL PRIVILEGES ON DATABASE ai_security TO ai_security_user;
```

### Database Migrations

```bash
# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push

# Or run migrations
npx prisma migrate deploy
```

## 🔒 Security Configuration

### SSL/TLS

Ensure HTTPS is enabled in production:

```bash
# Using Let's Encrypt with Certbot
sudo certbot --nginx -d your-domain.com
```

### Security Headers

Add security headers to your deployment:

```typescript
// next.config.js
const nextConfig = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; script-src 'self' 'unsafe-eval'; style-src 'self' 'unsafe-inline';",
          },
        ],
      },
    ];
  },
};
```

### Environment Security

```bash
# Use strong secrets
NEXTAUTH_SECRET=$(openssl rand -base64 32)

# Rotate API keys regularly
# Use environment-specific keys
# Never commit secrets to version control
```

## 📊 Monitoring and Logging

### Application Monitoring

```typescript
// Add monitoring middleware
import { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // Log requests
  console.log(`${request.method} ${request.url} - ${new Date().toISOString()}`);
  
  // Add security headers
  const response = NextResponse.next();
  response.headers.set('X-Security-Scanner', 'AI-Defense-Framework');
  
  return response;
}
```

### Log Management

```bash
# Using PM2 for process management
npm install -g pm2

# Start application
pm2 start npm --name "ai-security" -- start

# Monitor logs
pm2 logs ai-security

# Setup log rotation
pm2 install pm2-logrotate
```

### Health Checks

```typescript
// Add health check endpoint
export async function GET() {
  try {
    // Check database connection
    await prisma.$queryRaw`SELECT 1`;
    
    // Check AI API connectivity
    // ... API health checks
    
    return NextResponse.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      services: {
        database: 'healthy',
        aiApis: 'healthy',
      },
    });
  } catch (error) {
    return NextResponse.json(
      { status: 'unhealthy', error: error.message },
      { status: 500 }
    );
  }
}
```

## 🚀 Performance Optimization

### Caching

```typescript
// Add Redis caching
import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL);

export async function getCachedAnalysis(input: string) {
  const cacheKey = `analysis:${Buffer.from(input).toString('base64')}`;
  const cached = await redis.get(cacheKey);
  
  if (cached) {
    return JSON.parse(cached);
  }
  
  return null;
}
```

### CDN Configuration

```typescript
// next.config.js
const nextConfig = {
  images: {
    domains: ['your-cdn-domain.com'],
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: '/api/:path*',
      },
    ];
  },
};
```

### Database Optimization

```sql
-- Add indexes for better performance
CREATE INDEX idx_threats_detected_at ON threats(detected_at);
CREATE INDEX idx_threats_type ON threats(type);
CREATE INDEX idx_threats_risk ON threats(risk_level);

-- Optimize queries
EXPLAIN ANALYZE SELECT * FROM threats WHERE type = 'direct_instruction_override';
```

## 🔄 CI/CD Pipeline

### GitHub Actions

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm test
      - run: npm run test:security

  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run build
      - run: npm run deploy:production
```

### Automated Testing

```bash
# Pre-deployment checks
npm run test:security
npm run test:integration
npm run type-check
npm run lint
```

## 📈 Scaling Considerations

### Horizontal Scaling

```yaml
# docker-compose.yml for multiple instances
version: '3.8'

services:
  app1:
    build: .
    ports:
      - "3000:3000"
    environment:
      - INSTANCE_ID=1
      
  app2:
    build: .
    ports:
      - "3001:3000"
    environment:
      - INSTANCE_ID=2
      
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
```

### Load Balancing

```nginx
# nginx.conf
upstream ai_security {
    server app1:3000;
    server app2:3000;
}

server {
    listen 80;
    
    location / {
        proxy_pass http://ai_security;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## 🚨 Backup and Recovery

### Database Backups

```bash
# Automated backup script
#!/bin/bash
BACKUP_DIR="/backups/ai_security"
DATE=$(date +%Y%m%d_%H%M%S)

# Create backup
pg_dump $DATABASE_URL > $BACKUP_DIR/backup_$DATE.sql

# Compress backup
gzip $BACKUP_DIR/backup_$DATE.sql

# Keep only last 7 days
find $BACKUP_DIR -name "backup_*.sql.gz" -mtime +7 -delete
```

### Disaster Recovery

```bash
# Restore from backup
gunzip backup_20240115_120000.sql.gz
psql $DATABASE_URL < backup_20240115_120000.sql
```

## 🔧 Maintenance

### Regular Updates

```bash
# Update dependencies
npm update

# Security audit
npm audit fix

# Update Docker images
docker-compose pull
docker-compose up -d
```

### Monitoring Alerts

```typescript
// Set up monitoring alerts
const alerts = {
  highThreatRate: {
    threshold: 0.1, // 10% threat rate
    action: 'notify_security_team'
  },
  systemError: {
    threshold: 5, // 5 errors per minute
    action: 'page_on_call'
  },
  rateLimitExceeded: {
    threshold: 50, // 50 rate limit events per hour
    action: 'investigate_abuse'
  }
};
```

## 📞 Support

### Troubleshooting

Common issues and solutions:

1. **Database Connection Errors**
   - Check connection string
   - Verify database is running
   - Check network connectivity

2. **API Key Issues**
   - Verify API keys are valid
   - Check rate limits
   - Ensure proper permissions

3. **Performance Issues**
   - Monitor resource usage
   - Check database performance
   - Review query optimization

### Getting Help

- Check the [Security Documentation](SECURITY.md)
- Review the [API Documentation](API.md)
- Open an issue on GitHub
- Contact the development team

---

For more deployment options and advanced configurations, see the project repository documentation.
