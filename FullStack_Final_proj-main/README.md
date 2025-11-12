# BlueGreen - Production CI/CD Pipeline

A complete, production-ready blue/green CI/CD deployment system for AWS Elastic Beanstalk with GitHub Actions, featuring zero-downtime deployments, automated health checks, instant rollback, and comprehensive monitoring.

## 🚀 Quick Start

### Local Development

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Run tests
npm run test

# Build for production
npm run build

# Type checking
npm run typecheck
```

Visit: http://localhost:5173

### Access Application

- **Homepage**: Shows blue/green pipeline concepts and features
- **Dashboard**: Real-time deployment status, health checks, and controls
- **API**: RESTful endpoints for deployment operations

## 📋 Features

### 🎯 Core Functionality

- **Zero-Downtime Deployments**: CNAME-based traffic switching with no downtime
- **Blue/Green Architecture**: Two identical production environments ensuring safe deployments
- **Automated Health Checks**: Post-deployment validation with smoke tests and health endpoints
- **Instant Rollback**: One-click traffic restoration to previous version
- **Database Migrations**: Safe, backward-compatible schema changes with feature flags
- **Comprehensive Testing**: Unit tests, E2E tests, and coverage reports in CI

### 🔒 Security & Compliance

- **Least-Privilege IAM**: Restricted permissions for GitHub Actions
- **GitHub Secrets Integration**: Secure credential management
- **Artifact Signing**: Optional artifact verification for integrity
- **Audit Trail**: Complete deployment history and logs
- **OIDC Authentication**: Token-based AWS authentication for GitHub Actions

### 📊 Observability & Monitoring

- **CloudWatch Integration**: Real-time metrics and alarms
- **Health Monitoring**: Automated alerts for error rates and latency
- **Structured Logging**: Application logs sent to CloudWatch
- **Deployment Analytics**: Success rates, rollback frequency, deployment time
- **Performance Tracking**: p50, p99 latency, error rates, throughput

### 🛠️ Developer Experience

- **Modern UI**: Beautiful, responsive React frontend
- **Real-time Dashboard**: Live status of blue/green environments
- **One-Click Promotion**: Simplified traffic swap interface
- **PR Integration**: Test results, coverage, and deployment status checks
- **Detailed Documentation**: Step-by-step setup and troubleshooting guides

## 📁 Project Structure

```
├── client/                          # React Frontend
│   ├── pages/
│   │   ├── Index.tsx               # Homepage with pipeline visualization
│   │   ├── Dashboard.tsx           # Deployment status and controls
│   │   └── NotFound.tsx            # 404 page
│   ├── components/
│   │   └── ui/                     # Radix UI component library
│   ├── hooks/
│   ├── lib/
│   ├── App.tsx                     # Main app with routing
│   ├── global.css                  # Global styles and theme
│   └── vite-env.d.ts
│
├── server/                          # Express Backend
│   ├── routes/
│   │   ├── health.ts               # Health check endpoints
│   │   ├── deployment.ts           # Deployment operations
│   │   └── demo.ts                 # Example endpoint
│   └── index.ts                    # Server setup and routes
│
├── shared/                          # Shared Types
│   └── api.ts                      # API interfaces
│
├── .github/
│   └── workflows/
│       ├── ci.yml                  # Build, test, coverage
│       ├── deploy-green.yml        # Deploy to staging (green)
│       ├── promote-to-blue.yml     # Swap traffic to production
│       ├── rollback.yml            # Instant rollback
│       └── migrations.yml          # Database migrations
│
├── DEPLOYMENT.md                    # Comprehensive deployment guide
├── AWS_SETUP.md                     # AWS infrastructure setup
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── README.md (this file)
```

## 🏗️ Architecture

### Deployment Pipeline

```
GitHub Push/PR
    ↓
[CI: Build & Test] ──── GitHub Checks ✓
    ↓
[Deploy to Green] ──── EB staging environment
    ↓
[Health Checks] ──── /health, /api/health, smoke tests
    ↓
[Pre-Promotion] ──── CloudWatch alarms, error rate checks
    ↓
[CNAME Swap] ──── Route53 update (traffic → green)
    ↓
[Post-Promotion Validation] ──── Monitor metrics
    ↓
[Production] ──── Green becomes production (blue becomes staging)
```

### Environment Setup

```
AWS Account
├── Elastic Beanstalk
│   ├── app-blue (Production)
│   │   ├── EC2 instances (auto-scaled)
│   │   ├── Load balancer
│   │   └── Health checks
│   └── app-green (Staging)
│       ├── EC2 instances (auto-scaled)
│       ├── Load balancer
│       └── Health checks
├── RDS Database
│   ├── Primary instance
│   ├── Read replicas
│   └── Automated backups
├── Route53
│   └── CNAME: app.example.com → app-blue.elasticbeanstalk.com
├── S3
│   └── Artifact bucket (versioned, encrypted)
└── CloudWatch
    ├── Metrics & alarms
    ├── Log groups
    └── Dashboards
```

## 🚢 API Endpoints

### Health & Status

```bash
GET /health
GET /api/health
GET /api/deployment/status
GET /api/deployment/history
GET /api/health-checks
```

### Operations

```bash
POST /api/deployment/swap          # Initiate CNAME swap
POST /api/deployment/rollback      # Rollback to previous version
```

## 📖 Documentation

### Setup & Configuration

- **[AWS_SETUP.md](./AWS_SETUP.md)**: Complete AWS infrastructure setup guide
  - Create EB environments
  - Configure RDS database
  - Setup Route53 DNS
  - Create S3 artifact bucket
  - Configure CloudWatch monitoring
  - Create IAM role for GitHub Actions

- **[DEPLOYMENT.md](./DEPLOYMENT.md)**: Comprehensive deployment guide
  - Workflow descriptions
  - GitHub Secrets configuration
  - Deployment procedures
  - Health checks
  - Monitoring & observability
  - Troubleshooting

### Quick Links

- [AWS Elastic Beanstalk Docs](https://docs.aws.amazon.com/elasticbeanstalk/)
- [GitHub Actions Docs](https://docs.github.com/en/actions)
- [Blue/Green Deployment Pattern](https://martinfowler.com/bliki/BlueGreenDeployment.html)

## 🔧 Development

### Prerequisites

- Node.js 20+
- npm or pnpm
- Git
- AWS CLI (for AWS operations)
- Docker (optional, for local testing)

### Local Setup

```bash
# Clone repository
git clone https://github.com/your-org/blue-green-app.git
cd blue-green-app

# Install dependencies
npm install

# Create .env.local (optional)
cat > .env.local << EOF
VITE_API_URL=http://localhost:5173
EOF

# Start dev server
npm run dev

# In another terminal, run tests
npm run test

# Type checking
npm run typecheck
```

### Development Workflow

1. Create feature branch: `git checkout -b feature/xyz`
2. Make changes and test locally: `npm run dev`
3. Run tests: `npm run test`
4. Commit changes: `git commit -m "Add feature"`
5. Push and create PR: `git push origin feature/xyz`
6. PR triggers CI workflow automatically
7. Once merged to main, deploy workflow runs
8. Monitor deployment in Actions tab

## 🧪 Testing

```bash
# Run all tests
npm run test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage

# Run E2E tests (if configured)
npm run test:e2e
```

## 📊 Monitoring

### Dashboard

Access the deployment dashboard at `/dashboard` to:

- View real-time status of blue/green environments
- See health check results
- Review deployment history
- Trigger traffic swap or rollback
- Monitor error rates and latency

### CloudWatch

Configure alarms in CloudWatch:

```bash
# Error rate > 1%
# Latency p99 > 2000ms
# EB environment health degraded
# RDS replication lag > 1000ms
```

## 🔐 Security Considerations

### Secrets Management

- Never commit secrets to git
- Use GitHub Secrets for sensitive values
- Rotate credentials regularly
- Audit access logs

### AWS Security

- Least-privilege IAM policy
- OIDC authentication (no long-lived credentials)
- VPC security groups restrict traffic
- S3 bucket encryption enabled
- Public access blocked on S3

### Application Security

- Validate all inputs
- HTTPS/TLS everywhere
- Rate limiting enabled
- CORS properly configured
- Regular security audits

## 🚀 Deployment Steps

### 1. AWS Infrastructure

Follow [AWS_SETUP.md](./AWS_SETUP.md):

```bash
# Create EB application
# Create blue/green environments
# Setup RDS database
# Configure Route53 DNS
# Create S3 bucket
# Setup CloudWatch
# Create IAM role
```

### 2. GitHub Configuration

```bash
# Add GitHub Secrets:
# - AWS_ROLE_TO_ASSUME
# - EB_ARTIFACT_BUCKET
# - EB_APP_NAME
# - EB_BLUE_ENV
# - EB_GREEN_ENV
# - AWS_REGION
# - DATABASE_URL (if needed)
```

### 3. Test Deployment

```bash
# Push to main
git push origin main

# Monitor in GitHub Actions
# Workflow runs: CI → Deploy → Health Checks
# Check Dashboard at /dashboard
```

### 4. Promote to Production

```bash
# Go to Actions → Promote Green to Blue
# Click "Run workflow"
# Monitor traffic swap
# Verify production is healthy
```

## 🆘 Troubleshooting

### Common Issues

**Health checks failing**

```bash
# Check logs
aws logs tail /aws/elasticbeanstalk/app-green/var/log/eb-activity.log

# SSH into instance
aws ssm start-session --target i-xxxxx

# Test endpoint
curl http://localhost:3000/health
```

**Deployment timeout**

```bash
# Check EB environment
aws elasticbeanstalk describe-environments --environment-names app-green

# Check CloudFormation
aws cloudformation describe-stacks --stack-name awseb-...
```

**CNAME swap issues**

```bash
# Verify Route53 records
aws route53 list-resource-record-sets --hosted-zone-id ZONE_ID

# Check DNS
nslookup app.example.com
dig app.example.com
```

See [DEPLOYMENT.md](./DEPLOYMENT.md#troubleshooting) for detailed troubleshooting.

## 📈 Performance Optimization

### Frontend

- Vite for fast build times
- Code splitting with React Router
- TailwindCSS for optimized CSS
- Image optimization
- Lazy loading components

### Backend

- Express.js with middleware
- Connection pooling (RDS)
- Caching strategies
- Database query optimization

### Deployment

- S3 artifact caching
- CloudFront CDN (optional)
- EB auto-scaling
- Instance right-sizing

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/xyz`
3. Make changes and test
4. Commit: `git commit -m "Add feature"`
5. Push: `git push origin feature/xyz`
6. Create Pull Request
7. Address review comments
8. Merge when approved

## 📝 Changelog

See [CHANGELOG.md](./CHANGELOG.md) for version history and changes.

## 📄 License

This project is licensed under the MIT License - see [LICENSE](./LICENSE) file for details.

## 🎯 Roadmap

- [ ] Multi-region deployment support
- [ ] Canary deployment option
- [ ] A/B testing integration
- [ ] Custom health check plugins
- [ ] Slack/PagerDuty integration
- [ ] Advanced rollback strategies
- [ ] Database read replica failover

## 📞 Support

For issues, questions, or suggestions:

1. Check [DEPLOYMENT.md](./DEPLOYMENT.md) troubleshooting section
2. Review GitHub Discussions
3. Create GitHub Issue with details
4. Contact DevOps team

## 🙏 Acknowledgments

- AWS Elastic Beanstalk for reliable hosting
- GitHub Actions for CI/CD automation
- React and Node.js communities
- Radix UI for component library
- TailwindCSS for styling

---

**Built with ❤️ for zero-downtime deployments**
  
  **Project Title**

BlueGreen — Production CI/CD Pipeline

**Short Description**

BlueGreen ek production-ready CI/CD pipeline hai jo AWS Elastic Beanstalk aur GitHub Actions use karke zero-downtime deployments, automated health checks, aur instant rollback provide karta hai. Yeh system Blue/Green architecture follow karta hai taaki nayi release safe tarike se promote ho aur agar kuch galat ho to turant previous version par rollback ho sake.

**Key Features**

Zero-downtime deployments (CNAME-based traffic swap)

Blue/Green environments (production ↔ staging)

Automated health checks & smoke tests after deploy

One-click instant rollback to previous environment

Safe database migrations with feature-flag approach

CI: unit tests, E2E tests, coverage reports in GitHub Actions

Observability: CloudWatch metrics, alarms, logs

Security: OIDC for GitHub → AWS, least-privilege IAM, secrets via GitHub Secrets

Deployment audit trail and logs

**Architecture (short)**

GitHub Actions → build, test, produce artifact

S3 → artifact storage (versioned, encrypted)

Elastic Beanstalk → 2 environments: app-blue (current prod) & app-green (candidate)

Route53 → CNAME swap to redirect traffic between environments

CloudWatch → metrics, alarms, dashboards

RDS → database with backups / read replicas

**API Endpoints (example)**

GET /health

GET /api/deployment/status

GET /api/deployment/history

POST /api/deployment/swap — initiate CNAME swap

POST /api/deployment/rollback — rollback to previous version

**Tech Stack**

Frontend: React, TypeScript, Vite, TailwindCSS

Backend: Node.js, Express (TypeScript)

CI/CD: GitHub Actions (workflows: ci.yml, deploy-green.yml, promote-to-blue.yml, rollback.yml, migrations.yml)

Cloud: AWS Elastic Beanstalk, S3, Route53, RDS, CloudWatch

**Quick Setup (summary)**

Clone repo, npm install in project root and client/ & server/ if needed.

Configure GitHub Secrets: AWS_ROLE_TO_ASSUME, EB_ARTIFACT_BUCKET, EB_APP_NAME, EB_BLUE_ENV, EB_GREEN_ENV, AWS_REGION, DATABASE_URL.

Push to main → CI runs → artifact deployed to green → health checks → swap to production when green is healthy.

How deployments work (short steps)

Push code → GitHub Actions builds and tests.

Artifact uploaded to S3.

Deploy to Green EB environment.

Run automated health checks & smoke tests.

If OK → Route53 CNAME swap → Green becomes production.

If failure detected → automatic/manual rollback → traffic restored to Blue.

Monitoring & Alerts

CloudWatch alarms for error rate, latency (p99), EB health, and RDS replication lag.

Logs shipped to CloudWatch log groups for troubleshooting.

Security Notes

Use GitHub OIDC to assume IAM role (no long-lived keys).

Follow least-privilege IAM policies for workflows.

Store secrets in GitHub Secrets; never commit secrets.

S3 artifacts encrypted and versioned.

Short README blurb (2–3 lines, for top of file)

BlueGreen is a CI/CD pipeline that delivers zero-downtime deployments using a Blue/Green strategy on AWS Elastic Beanstalk. It automates build, test, deploy, health checks, and instant rollback via GitHub Actions — ensuring safe, observable, and secure production releases.