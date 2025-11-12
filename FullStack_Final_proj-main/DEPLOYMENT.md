# Blue/Green CI/CD Deployment Pipeline

A production-ready blue/green deployment system for AWS Elastic Beanstalk with GitHub Actions, featuring zero-downtime deployments, automated health checks, and instant rollback capabilities.

## Overview

This blue/green CI/CD pipeline implements a sophisticated deployment strategy that maintains two identical Elastic Beanstalk environments (blue and green) to achieve zero-downtime deployments. Traffic is switched between environments using Route53 CNAME records, ensuring no service interruption during deployments.

### Key Features

- **Zero-Downtime Deployments**: CNAME-based traffic switching with no downtime
- **Automated Health Checks**: Post-deployment validation with smoke tests
- **Instant Rollback**: One-click rollback with instant traffic restoration
- **Security-First**: Least-privilege IAM, GitHub Secrets integration, and secure secret management
- **Database Migration Safety**: Backward-compatible schema changes with feature flags
- **Observability**: CloudWatch integration, structured logging, and automated alarming
- **PR Integration**: Test results, coverage reports, and status checks in pull requests
- **Multi-Environment**: Synchronized blue and green environments with auto-scaling

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    GitHub Repository                         │
│  ┌──────────────────────────────────────────────────────┐   │
│  │         GitHub Actions Workflows                      │   │
│  │  • ci.yml - Build, Test, Coverage                    │   │
│  │  • deploy-green.yml - Deploy to staging             │   │
│  │  • promote-to-blue.yml - Traffic swap               │   │
│  │  • rollback.yml - Instant rollback                  │   │
│  │  • migrations.yml - Database migration              │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                     AWS Environment                          │
│  ┌──────────────────┐              ┌──────────────────┐     │
│  │   Blue (Active)  │    CNAME     │  Green (Idle)    │     │
│  │   Environment    │    ────→     │  Environment     │     │
│  │  • v2.1.0        │    route53   │  • v2.2.0        │     │
│  │  • Production    │              │  • Staging       │     │
│  │  • Active        │              │  • Idle          │     │
│  └──────────────��───┘              └──────────────────┘     │
│         ↓                                   ↓                 │
│  ┌──────────────────┐              ┌──────────────────┐     │
│  │   RDS Primary    │◄────────────→│   RDS Replica    │     │
│  │   (Read/Write)   │   Replication│   (Read-Only)    │     │
│  └──────────────────┘              └──────────────────┘     │
└─────────────────────────────────────────────────────────────┘
```

## Setup Requirements

### Prerequisites

1. **AWS Account** with the following resources:
   - Elastic Beanstalk application and two environments (blue/green)
   - RDS database with read replicas
   - Route53 hosted zone for DNS management
   - CloudWatch for monitoring
   - S3 bucket for artifact storage

2. **GitHub Repository** with:
   - GitHub Actions enabled
   - Secrets configured (see secrets section below)
   - Branch protection rules (optional but recommended)

3. **Local Development Setup**:
   - Node.js 20+
   - npm/pnpm installed
   - AWS CLI configured
   - Docker (for local testing)

### AWS Infrastructure Setup

#### 1. Create Elastic Beanstalk Application

```bash
# Create application
aws elasticbeanstalk create-application \
  --application-name blue-green-app \
  --description "Blue/Green deployment application"

# Create blue environment
aws elasticbeanstalk create-environment \
  --application-name blue-green-app \
  --environment-name app-blue \
  --solution-stack-name "64bit Amazon Linux 2 running Node.js 20" \
  --tier Standard \
  --instance-type t3.medium \
  --option-settings \
    Namespace=aws:ec2:instances,OptionName=InstanceTypes,Value="t3.medium,t3.small" \
    Namespace=aws:autoscaling:asg,OptionName=MinSize,Value=2 \
    Namespace=aws:autoscaling:asg,OptionName=MaxSize,Value=10

# Create green environment
aws elasticbeanstalk create-environment \
  --application-name blue-green-app \
  --environment-name app-green \
  --solution-stack-name "64bit Amazon Linux 2 running Node.js 20" \
  --tier Standard \
  --instance-type t3.medium \
  --option-settings \
    Namespace=aws:ec2:instances,OptionName=InstanceTypes,Value="t3.medium,t3.small" \
    Namespace=aws:autoscaling:asg,OptionName=MinSize,Value=2 \
    Namespace=aws:autoscaling:asg,OptionName=MaxSize,Value=10
```

#### 2. Create S3 Artifact Bucket

```bash
aws s3api create-bucket \
  --bucket blue-green-artifacts-$(date +%s) \
  --region us-east-1

# Enable versioning
aws s3api put-bucket-versioning \
  --bucket blue-green-artifacts-$(date +%s) \
  --versioning-configuration Status=Enabled

# Block public access
aws s3api put-public-access-block \
  --bucket blue-green-artifacts-$(date +%s) \
  --public-access-block-configuration \
    "BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true"
```

#### 3. Configure Route53 DNS

```bash
# Create CNAME record pointing to blue environment
aws route53 change-resource-record-sets \
  --hosted-zone-id <HOSTED_ZONE_ID> \
  --change-batch '{
    "Changes": [{
      "Action": "CREATE",
      "ResourceRecordSet": {
        "Name": "app.example.com",
        "Type": "CNAME",
        "TTL": 60,
        "ResourceRecords": [{"Value": "app-blue.elasticbeanstalk.com"}]
      }
    }]
  }'
```

#### 4. Create CloudWatch Alarms

```bash
# Error rate alarm
aws cloudwatch put-metric-alarm \
  --alarm-name app-blue-error-rate \
  --alarm-description "Alert if error rate exceeds 5%" \
  --metric-name ErrorRate \
  --namespace BlueGreenApp \
  --statistic Average \
  --period 300 \
  --threshold 5 \
  --comparison-operator GreaterThanThreshold \
  --evaluation-periods 2

# Latency alarm
aws cloudwatch put-metric-alarm \
  --alarm-name app-blue-latency \
  --alarm-description "Alert if p99 latency exceeds 2000ms" \
  --metric-name Latency \
  --namespace BlueGreenApp \
  --statistic p99 \
  --period 300 \
  --threshold 2000 \
  --comparison-operator GreaterThanThreshold \
  --evaluation-periods 3
```

## GitHub Secrets Configuration

Configure the following secrets in your GitHub repository (Settings → Secrets and variables → Actions):

```
AWS_ROLE_TO_ASSUME
  Value: arn:aws:iam::ACCOUNT_ID:role/github-actions-deployment-role

EB_ARTIFACT_BUCKET
  Value: blue-green-artifacts-TIMESTAMP

EB_APP_NAME
  Value: blue-green-app

EB_BLUE_ENV
  Value: app-blue

EB_GREEN_ENV
  Value: app-green

AWS_REGION
  Value: us-east-1

DATABASE_URL
  Value: postgresql://user:password@rds-endpoint:5432/dbname
  (Should be stored in AWS Secrets Manager in production)

SLACK_WEBHOOK_URL
  Value: https://hooks.slack.com/services/... (optional)
```

### Create IAM Role for GitHub Actions

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "elasticbeanstalk:CreateEnvironment",
        "elasticbeanstalk:DescribeEnvironments",
        "elasticbeanstalk:UpdateEnvironment",
        "elasticbeanstalk:CreateApplicationVersion",
        "elasticbeanstalk:DescribeApplicationVersions"
      ],
      "Resource": [
        "arn:aws:elasticbeanstalk:*:ACCOUNT_ID:application/blue-green-app",
        "arn:aws:elasticbeanstalk:*:ACCOUNT_ID:environment/blue-green-app/*"
      ]
    },
    {
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:GetObject", "s3:ListBucket"],
      "Resource": [
        "arn:aws:s3:::blue-green-artifacts-*",
        "arn:aws:s3:::blue-green-artifacts-*/*"
      ]
    },
    {
      "Effect": "Allow",
      "Action": ["route53:ChangeResourceRecordSets", "route53:GetChange"],
      "Resource": [
        "arn:aws:route53:::hostedzone/HOSTED_ZONE_ID",
        "arn:aws:route53:::change/*"
      ]
    },
    {
      "Effect": "Allow",
      "Action": ["cloudwatch:GetMetricStatistics", "cloudwatch:DescribeAlarms"],
      "Resource": "*"
    }
  ]
}
```

## Deployment Workflows

### 1. Development Workflow

```bash
# Create feature branch
git checkout -b feature/new-feature

# Make changes, commit
git add .
git commit -m "Add new feature"

# Push to GitHub
git push origin feature/new-feature

# Create Pull Request
# → Triggers: ci.yml (build, test, coverage)
# → Results appear in PR checks
```

### 2. Merge & Deploy to Staging

```bash
# When PR is approved and all checks pass:
# Merge to main branch
# → Triggers: deploy-green.yml
# → Deploys to green (staging) environment
# → Runs health checks
# → If healthy: ready for promotion
```

### 3. Promote to Production

```bash
# Manual trigger for production promotion
# Go to: Actions → Promote Green to Blue (Swap Traffic)
# → Click "Run workflow"
# → Pre-promotion checks verify green health
# → CNAME swap: app.example.com → app-green.elasticbeanstalk.com
# → Post-promotion validation
# → Green becomes new production (blue), blue becomes new staging
```

### 4. Database Migrations

```bash
# Before major deployments with schema changes:
# Go to: Actions → Database Migrations
# → Select environment (staging or production)
# → Choose strategy: expand (safe), contract (cleanup), or feature-flag
# → Workflow runs pre-checks, creates backup, executes migration
# → Validates integrity and application compatibility
# → Safe to proceed with application deployment
```

### 5. Instant Rollback

```bash
# If critical issue detected in production:
# Go to: Actions → Instant Rollback
# → Select reason for rollback
# → Workflow executes CNAME swap back to blue environment
# → Traffic restored to previous version
# → Incident record created for post-mortem
```

## Monitoring & Observability

### CloudWatch Dashboard

Monitor key metrics:

```bash
# View deployment metrics
aws cloudwatch get-metric-statistics \
  --namespace BlueGreenApp \
  --metric-name Deployments \
  --dimensions Name=Environment,Value=production \
  --start-time 2024-01-15T00:00:00Z \
  --end-time 2024-01-16T00:00:00Z \
  --period 86400 \
  --statistics Sum
```

### Application Dashboard

Access the deployment dashboard at `/dashboard` to see:

- Current environment status (blue/green)
- Health check results
- Deployment history
- Error rates and latency
- Traffic swap controls

## Best Practices

### Pre-Deployment

1. **Run Full Test Suite**: All tests must pass in CI
2. **Verify Coverage**: Maintain minimum code coverage threshold
3. **Database Check**: Ensure all migrations are compatible
4. **Security Scan**: Run dependency audit and vulnerability scan
5. **Performance Test**: Validate latency and throughput

### During Deployment

1. **Monitor Metrics**: Watch CloudWatch during traffic swap
2. **Watch Logs**: Monitor application logs for errors
3. **Health Checks**: Verify all health endpoints respond
4. **Smoke Tests**: Run critical user path tests
5. **Error Rate**: Keep error rate < 0.5% threshold

### Post-Deployment

1. **Validate Traffic**: Ensure traffic is routing correctly
2. **Monitor Errors**: Track error rate for 30 minutes
3. **Database Queries**: Verify no slow queries introduced
4. **Business Metrics**: Confirm revenue/conversion metrics stable
5. **Performance**: Check p99 latency and throughput

### Rollback Criteria

Trigger immediate rollback if:

- Error rate exceeds 1% sustained for 5+ minutes
- p99 latency exceeds 3000ms
- Health checks failing on critical endpoints
- Data corruption detected
- Security vulnerability discovered
- Database connection pool exhausted

## Troubleshooting

### Deployment Failed

```bash
# Check EB environment logs
eb logs -e app-green

# View CloudFormation events
aws cloudformation describe-stack-events \
  --stack-name awseb-e-ENVID-stack

# Check application logs
aws logs tail /aws/elasticbeanstalk/app-green/var/log/eb-activity.log
```

### Health Check Failing

```bash
# Test health endpoint directly
curl https://app-green.elasticbeanstalk.com/health

# Check application connectivity
ssh into EC2 instance:
aws ssm start-session --target i-xxxxx

# Inside instance:
curl http://localhost:3000/health
curl http://localhost:3000/api/health
```

### CNAME Swap Issues

```bash
# Verify Route53 records
aws route53 list-resource-record-sets \
  --hosted-zone-id HOSTED_ZONE_ID \
  --query "ResourceRecordSets[?Name=='app.example.com.']"

# Check DNS propagation
nslookup app.example.com
dig app.example.com

# Manually update CNAME if needed
aws route53 change-resource-record-sets \
  --hosted-zone-id HOSTED_ZONE_ID \
  --change-batch '{...}'
```

### Database Migration Rollback

```bash
# Restore from backup
aws rds restore-db-instance-from-db-snapshot \
  --db-instance-identifier prod-db-restored \
  --db-snapshot-identifier backup-TIMESTAMP

# Verify data integrity
# Run compatibility tests
# Failover to restored instance
```

## Security Considerations

### 1. Secrets Management

- Never commit secrets to git
- Use GitHub Secrets for sensitive values
- Rotate AWS credentials regularly
- Audit secret access logs

### 2. IAM Permissions

- Use least-privilege role (provided template)
- Limit scope to specific resources
- Regular access reviews
- Implement cross-account access if needed

### 3. Network Security

- Use VPC endpoints for AWS service access
- Enable VPC Flow Logs
- Restrict security group rules
- Use private subnets for EB environments

### 4. Application Security

- Validate all inputs
- Implement rate limiting
- Use HTTPS/TLS everywhere
- Regular security scans
- Dependency vulnerability checks

### 5. Audit & Compliance

- Enable CloudTrail for all API calls
- Store deployment logs for 90+ days
- Document all manual overrides
- Regular compliance audits
- Incident response procedures

## Cost Optimization

### 1. Right-Sizing Instances

```bash
# Monitor instance utilization
# Adjust instance types based on demand
# Use Reserved Instances for baseline capacity

aws ec2 describe-instances \
  --filters "Name=tag:aws:elasticbeanstalk:environment-name,Values=app-blue" \
  --query 'Reservations[].Instances[].InstanceType'
```

### 2. Auto-Scaling Configuration

```bash
# Optimize scaling policies
# Target CPU: 70-80%
# Scale down when utilization drops

aws elasticbeanstalk update-environment \
  --environment-name app-blue \
  --option-settings \
    Namespace=aws:autoscaling:trigger,OptionName=MeasureName,Value=CPUUtilization \
    Namespace=aws:autoscaling:trigger,OptionName=TargetProperty,Value=DesiredCapacity \
    Namespace=aws:autoscaling:trigger,OptionName=UpperThreshold,Value=80 \
    Namespace=aws:autoscaling:trigger,OptionName=LowerThreshold,Value=40
```

### 3. S3 Lifecycle Policies

```bash
# Archive old artifacts to Glacier
aws s3api put-bucket-lifecycle-configuration \
  --bucket blue-green-artifacts \
  --lifecycle-configuration '{
    "Rules": [{
      "Id": "archive-rule",
      "Status": "Enabled",
      "Prefix": "versions/",
      "Transitions": [{
        "Days": 90,
        "StorageClass": "GLACIER"
      }],
      "Expiration": {
        "Days": 365
      }
    }]
  }'
```

## Additional Resources

- [AWS Elastic Beanstalk Documentation](https://docs.aws.amazon.com/elasticbeanstalk/)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [AWS Route53 Documentation](https://docs.aws.amazon.com/route53/)
- [AWS CloudWatch Documentation](https://docs.aws.amazon.com/cloudwatch/)
- [Blue/Green Deployment Pattern](https://martinfowler.com/bliki/BlueGreenDeployment.html)

## Support

For issues or questions:

1. Check CloudWatch Logs and Metrics
2. Review GitHub Actions workflow logs
3. Check Elastic Beanstalk environment logs
4. Consult troubleshooting section above
5. Contact AWS Support or DevOps team

## License

This deployment pipeline is provided as-is for use with your applications.
