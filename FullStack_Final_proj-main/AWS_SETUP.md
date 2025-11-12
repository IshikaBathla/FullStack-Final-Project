# AWS Setup Guide for Blue/Green Deployment

Complete step-by-step guide to set up AWS infrastructure for the blue/green CI/CD pipeline.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [AWS Account Setup](#aws-account-setup)
3. [Create Elastic Beanstalk Application](#create-elastic-beanstalk-application)
4. [Create RDS Database](#create-rds-database)
5. [Configure Route53](#configure-route53)
6. [Setup S3 Artifact Bucket](#setup-s3-artifact-bucket)
7. [Configure CloudWatch](#configure-cloudwatch)
8. [Create GitHub Actions IAM Role](#create-github-actions-iam-role)
9. [Verification Checklist](#verification-checklist)

## Prerequisites

Before starting, ensure you have:

- AWS Account with appropriate permissions
- AWS CLI configured locally
- AWS Management Console access
- Docker installed (for local testing)
- Node.js 20+ installed
- Git configured

## AWS Account Setup

### 1. Enable Required Services

```bash
# Verify Elastic Beanstalk is available
aws elasticbeanstalk describe-environments

# Verify RDS is available
aws rds describe-db-instances

# Verify Route53 is available
aws route53 list-hosted-zones
```

### 2. Create Named Profiles (Optional but Recommended)

```bash
# Configure AWS CLI profiles for different environments
aws configure --profile blue-green-prod
aws configure --profile blue-green-staging

# Set region to us-east-1
AWS_REGION=us-east-1
```

## Create Elastic Beanstalk Application

### Step 1: Create Application

```bash
REGION=us-east-1
APP_NAME=blue-green-app
APP_DESCRIPTION="Blue/Green Deployment Application"

aws elasticbeanstalk create-application \
  --application-name $APP_NAME \
  --description "$APP_DESCRIPTION" \
  --region $REGION

echo "✓ Application created: $APP_NAME"
```

### Step 2: Create Blue Environment

```bash
BLUE_ENV=app-blue
BLUE_TIER=Standard
BLUE_INSTANCE_TYPE=t3.medium
BLUE_MIN_SIZE=2
BLUE_MAX_SIZE=10

aws elasticbeanstalk create-environment \
  --application-name $APP_NAME \
  --environment-name $BLUE_ENV \
  --description "Production environment (Blue)" \
  --solution-stack-name "64bit Amazon Linux 2 running Node.js 20" \
  --tier Name=$BLUE_TIER,Type=Standard \
  --instance-type $BLUE_INSTANCE_TYPE \
  --option-settings \
    Namespace=aws:ec2:instances,OptionName=InstanceTypes,Value="t3.medium,t3.small" \
    Namespace=aws:autoscaling:asg,OptionName=MinSize,Value=$BLUE_MIN_SIZE \
    Namespace=aws:autoscaling:asg,OptionName=MaxSize,Value=$BLUE_MAX_SIZE \
    Namespace=aws:autoscaling:launchconfiguration,OptionName=InstanceType,Value=$BLUE_INSTANCE_TYPE \
    Namespace=aws:autoscaling:updatepolicy:rollingupdate,OptionName=RollingUpdateEnabled,Value=true \
    Namespace=aws:autoscaling:updatepolicy:rollingupdate,OptionName=MaxBatchSize,Value=1 \
    Namespace=aws:elasticbeanstalk:healthreporting:system,OptionName=SystemType,Value=enhanced \
  --region $REGION

echo "✓ Blue environment created: $BLUE_ENV"
echo "Waiting for environment to be ready..."
aws elasticbeanstalk wait environment-exists \
  --environment-names $BLUE_ENV \
  --region $REGION
```

### Step 3: Create Green Environment

```bash
GREEN_ENV=app-green
GREEN_TIER=Standard
GREEN_INSTANCE_TYPE=t3.medium
GREEN_MIN_SIZE=2
GREEN_MAX_SIZE=10

aws elasticbeanstalk create-environment \
  --application-name $APP_NAME \
  --environment-name $GREEN_ENV \
  --description "Staging environment (Green)" \
  --solution-stack-name "64bit Amazon Linux 2 running Node.js 20" \
  --tier Name=$GREEN_TIER,Type=Standard \
  --instance-type $GREEN_INSTANCE_TYPE \
  --option-settings \
    Namespace=aws:ec2:instances,OptionName=InstanceTypes,Value="t3.medium,t3.small" \
    Namespace=aws:autoscaling:asg,OptionName=MinSize,Value=$GREEN_MIN_SIZE \
    Namespace=aws:autoscaling:asg,OptionName=MaxSize,Value=$GREEN_MAX_SIZE \
    Namespace=aws:autoscaling:launchconfiguration,OptionName=InstanceType,Value=$GREEN_INSTANCE_TYPE \
    Namespace=aws:autoscaling:updatepolicy:rollingupdate,OptionName=RollingUpdateEnabled,Value=true \
    Namespace=aws:autoscaling:updatepolicy:rollingupdate,OptionName=MaxBatchSize,Value=1 \
    Namespace=aws:elasticbeanstalk:healthreporting:system,OptionName=SystemType,Value=enhanced \
  --region $REGION

echo "✓ Green environment created: $GREEN_ENV"
echo "Waiting for environment to be ready..."
aws elasticbeanstalk wait environment-exists \
  --environment-names $GREEN_ENV \
  --region $REGION
```

### Step 4: Verify Environments

```bash
# Check environment status
aws elasticbeanstalk describe-environments \
  --application-name $APP_NAME \
  --query 'Environments[*].[EnvironmentName,Status,CNAME]' \
  --output table \
  --region $REGION
```

## Create RDS Database

### Step 1: Create DB Subnet Group

```bash
VPC_ID=$(aws ec2 describe-vpcs \
  --filters "Name=isDefault,Values=true" \
  --query 'Vpcs[0].VpcId' \
  --output text)

SUBNET_IDS=$(aws ec2 describe-subnets \
  --filters "Name=vpc-id,Values=$VPC_ID" \
  --query 'Subnets[*].SubnetId' \
  --output text)

aws rds create-db-subnet-group \
  --db-subnet-group-name blue-green-db-subnet \
  --db-subnet-group-description "Subnet group for blue/green application" \
  --subnet-ids $SUBNET_IDS \
  --region $REGION || echo "Subnet group may already exist"

echo "✓ DB Subnet Group created"
```

### Step 2: Create RDS Instance

```bash
DB_IDENTIFIER=blue-green-postgres
DB_NAME=appdb
DB_USER=postgres
DB_PASSWORD=GenerateSecurePassword123!

aws rds create-db-instance \
  --db-instance-identifier $DB_IDENTIFIER \
  --db-instance-class db.t3.micro \
  --engine postgres \
  --engine-version 15.3 \
  --master-username $DB_USER \
  --master-user-password "$DB_PASSWORD" \
  --allocated-storage 20 \
  --storage-type gp3 \
  --db-name $DB_NAME \
  --db-subnet-group-name blue-green-db-subnet \
  --backup-retention-period 30 \
  --multi-az false \
  --publicly-accessible false \
  --enable-cloudwatch-logs-exports postgresql \
  --enable-iam-database-authentication \
  --region $REGION

echo "✓ RDS instance created: $DB_IDENTIFIER"
echo "Waiting for instance to be ready..."
aws rds wait db-instance-available \
  --db-instance-identifier $DB_IDENTIFIER \
  --region $REGION
```

### Step 3: Create Read Replica (Optional)

```bash
aws rds create-db-instance-read-replica \
  --db-instance-identifier $DB_IDENTIFIER-replica \
  --source-db-instance-identifier $DB_IDENTIFIER \
  --db-instance-class db.t3.micro \
  --region $REGION

echo "✓ Read replica created"
```

### Step 4: Store Database URL in Secrets Manager

```bash
DB_HOST=$(aws rds describe-db-instances \
  --db-instance-identifier $DB_IDENTIFIER \
  --query 'DBInstances[0].Endpoint.Address' \
  --output text \
  --region $REGION)

DATABASE_URL="postgresql://$DB_USER:$DB_PASSWORD@$DB_HOST:5432/$DB_NAME"

aws secretsmanager create-secret \
  --name prod/database/url \
  --description "Production database connection URL" \
  --secret-string "$DATABASE_URL" \
  --region $REGION || echo "Secret may already exist"

echo "✓ Database URL stored in Secrets Manager"
```

## Configure Route53

### Step 1: Get Hosted Zone ID

```bash
DOMAIN=example.com
HOSTED_ZONE_ID=$(aws route53 list-hosted-zones-by-name \
  --dns-name $DOMAIN \
  --query 'HostedZones[0].Id' \
  --output text | cut -d'/' -f3)

echo "Hosted Zone ID: $HOSTED_ZONE_ID"
```

### Step 2: Get EB Environment CNAMEs

```bash
BLUE_CNAME=$(aws elasticbeanstalk describe-environments \
  --application-name $APP_NAME \
  --environment-names $BLUE_ENV \
  --query 'Environments[0].CNAME' \
  --output text \
  --region $REGION)

GREEN_CNAME=$(aws elasticbeanstalk describe-environments \
  --application-name $APP_NAME \
  --environment-names $GREEN_ENV \
  --query 'Environments[0].CNAME' \
  --output text \
  --region $REGION)

echo "Blue CNAME: $BLUE_CNAME"
echo "Green CNAME: $GREEN_CNAME"
```

### Step 3: Create Production CNAME Record

```bash
PROD_SUBDOMAIN=app.example.com

# Create JSON change batch
cat > /tmp/route53-change.json << EOF
{
  "Changes": [{
    "Action": "CREATE",
    "ResourceRecordSet": {
      "Name": "$PROD_SUBDOMAIN",
      "Type": "CNAME",
      "TTL": 60,
      "ResourceRecords": [
        {
          "Value": "$BLUE_CNAME"
        }
      ]
    }
  }]
}
EOF

aws route53 change-resource-record-sets \
  --hosted-zone-id $HOSTED_ZONE_ID \
  --change-batch file:///tmp/route53-change.json \
  --region $REGION

echo "✓ Production CNAME record created"
echo "✓ Traffic currently routed to: $BLUE_CNAME"
```

## Setup S3 Artifact Bucket

### Step 1: Create Bucket

```bash
ARTIFACT_BUCKET=blue-green-artifacts-$(date +%s)
REGION=us-east-1

aws s3api create-bucket \
  --bucket $ARTIFACT_BUCKET \
  --region $REGION \
  --create-bucket-configuration LocationConstraint=$REGION || \
aws s3api create-bucket \
  --bucket $ARTIFACT_BUCKET \
  --region $REGION

echo "✓ Artifact bucket created: $ARTIFACT_BUCKET"
```

### Step 2: Enable Versioning

```bash
aws s3api put-bucket-versioning \
  --bucket $ARTIFACT_BUCKET \
  --versioning-configuration Status=Enabled

echo "✓ Versioning enabled"
```

### Step 3: Block Public Access

```bash
aws s3api put-public-access-block \
  --bucket $ARTIFACT_BUCKET \
  --public-access-block-configuration \
    BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true

echo "✓ Public access blocked"
```

### Step 4: Enable Server-Side Encryption

```bash
aws s3api put-bucket-encryption \
  --bucket $ARTIFACT_BUCKET \
  --server-side-encryption-configuration '{
    "Rules": [{
      "ApplyServerSideEncryptionByDefault": {
        "SSEAlgorithm": "AES256"
      }
    }]
  }'

echo "✓ Encryption enabled"
```

### Step 5: Configure Lifecycle Policy

```bash
aws s3api put-bucket-lifecycle-configuration \
  --bucket $ARTIFACT_BUCKET \
  --lifecycle-configuration '{
    "Rules": [
      {
        "Id": "archive-old-versions",
        "Status": "Enabled",
        "Prefix": "versions/",
        "Transitions": [
          {
            "Days": 90,
            "StorageClass": "GLACIER"
          }
        ],
        "Expiration": {
          "Days": 365
        }
      }
    ]
  }'

echo "✓ Lifecycle policy configured"
```

## Configure CloudWatch

### Step 1: Create Error Rate Alarm

```bash
aws cloudwatch put-metric-alarm \
  --alarm-name app-blue-error-rate \
  --alarm-description "Alert if error rate exceeds 1%" \
  --metric-name ErrorRate \
  --namespace BlueGreenApp \
  --statistic Average \
  --period 300 \
  --threshold 1 \
  --comparison-operator GreaterThanThreshold \
  --evaluation-periods 2 \
  --alarm-actions arn:aws:sns:$REGION:ACCOUNT_ID:DeploymentAlerts

echo "✓ Error rate alarm created"
```

### Step 2: Create Latency Alarm

```bash
aws cloudwatch put-metric-alarm \
  --alarm-name app-blue-latency \
  --alarm-description "Alert if p99 latency exceeds 2000ms" \
  --metric-name LatencyP99 \
  --namespace BlueGreenApp \
  --statistic Average \
  --period 300 \
  --threshold 2000 \
  --comparison-operator GreaterThanThreshold \
  --evaluation-periods 3 \
  --alarm-actions arn:aws:sns:$REGION:ACCOUNT_ID:DeploymentAlerts

echo "✓ Latency alarm created"
```

### Step 3: Enable Enhanced Health Reporting

```bash
aws elasticbeanstalk update-environment \
  --environment-name $BLUE_ENV \
  --option-settings \
    Namespace=aws:elasticbeanstalk:healthreporting:system,OptionName=SystemType,Value=enhanced \
  --region $REGION

aws elasticbeanstalk update-environment \
  --environment-name $GREEN_ENV \
  --option-settings \
    Namespace=aws:elasticbeanstalk:healthreporting:system,OptionName=SystemType,Value=enhanced \
  --region $REGION

echo "✓ Enhanced health reporting enabled"
```

## Create GitHub Actions IAM Role

### Step 1: Create Trust Policy

```bash
cat > /tmp/trust-policy.json << 'EOF'
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Federated": "arn:aws:iam::ACCOUNT_ID:oidc-provider/token.actions.githubusercontent.com"
      },
      "Action": "sts:AssumeRoleWithWebIdentity",
      "Condition": {
        "StringEquals": {
          "token.actions.githubusercontent.com:aud": "sts.amazonaws.com"
        },
        "StringLike": {
          "token.actions.githubusercontent.com:sub": "repo:YOUR_GITHUB_ORG/YOUR_REPO:*"
        }
      }
    }
  ]
}
EOF

# Replace placeholders
sed -i "s/ACCOUNT_ID/$ACCOUNT_ID/g" /tmp/trust-policy.json
sed -i "s/YOUR_GITHUB_ORG/your-github-org/g" /tmp/trust-policy.json
sed -i "s/YOUR_REPO/your-repo/g" /tmp/trust-policy.json
```

### Step 2: Create Role

```bash
ROLE_NAME=github-actions-deployment-role

aws iam create-role \
  --role-name $ROLE_NAME \
  --assume-role-policy-document file:///tmp/trust-policy.json

echo "✓ IAM Role created: $ROLE_NAME"
```

### Step 3: Attach Permission Policy

```bash
cat > /tmp/policy.json << 'EOF'
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "ElasticBeanstalkPermissions",
      "Effect": "Allow",
      "Action": [
        "elasticbeanstalk:CreateEnvironment",
        "elasticbeanstalk:DescribeEnvironments",
        "elasticbeanstalk:DescribeEnvironmentHealth",
        "elasticbeanstalk:UpdateEnvironment",
        "elasticbeanstalk:CreateApplicationVersion",
        "elasticbeanstalk:DescribeApplicationVersions",
        "elasticbeanstalk:DescribeEvents"
      ],
      "Resource": [
        "arn:aws:elasticbeanstalk:*:ACCOUNT_ID:application/blue-green-app",
        "arn:aws:elasticbeanstalk:*:ACCOUNT_ID:environment/blue-green-app/*"
      ]
    },
    {
      "Sid": "S3Permissions",
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:GetObject",
        "s3:ListBucket"
      ],
      "Resource": [
        "arn:aws:s3:::blue-green-artifacts-*",
        "arn:aws:s3:::blue-green-artifacts-*/*"
      ]
    },
    {
      "Sid": "Route53Permissions",
      "Effect": "Allow",
      "Action": [
        "route53:GetChange",
        "route53:ChangeResourceRecordSets",
        "route53:ListResourceRecordSets"
      ],
      "Resource": [
        "arn:aws:route53:::hostedzone/HOSTED_ZONE_ID",
        "arn:aws:route53:::change/*"
      ]
    },
    {
      "Sid": "CloudWatchPermissions",
      "Effect": "Allow",
      "Action": [
        "cloudwatch:GetMetricStatistics",
        "cloudwatch:DescribeAlarms",
        "cloudwatch:PutMetricAlarm"
      ],
      "Resource": "*"
    },
    {
      "Sid": "SecretsManagerPermissions",
      "Effect": "Allow",
      "Action": [
        "secretsmanager:GetSecretValue"
      ],
      "Resource": "arn:aws:secretsmanager:*:ACCOUNT_ID:secret:prod/*"
    }
  ]
}
EOF

# Replace placeholders
sed -i "s/ACCOUNT_ID/$ACCOUNT_ID/g" /tmp/policy.json
sed -i "s/HOSTED_ZONE_ID/$HOSTED_ZONE_ID/g" /tmp/policy.json

aws iam put-role-policy \
  --role-name $ROLE_NAME \
  --policy-name github-actions-deployment \
  --policy-document file:///tmp/policy.json

echo "✓ IAM policy attached"
```

### Step 4: Get Role ARN

```bash
ROLE_ARN=$(aws iam get-role \
  --role-name $ROLE_NAME \
  --query 'Role.Arn' \
  --output text)

echo "Role ARN: $ROLE_ARN"
echo "Add this to GitHub Secrets as AWS_ROLE_TO_ASSUME"
```

## Verification Checklist

### Environment Setup

- [ ] Elastic Beanstalk application created
- [ ] Blue environment running and healthy
- [ ] Green environment running and healthy
- [ ] Both environments have same configuration
- [ ] Auto-scaling policies configured

### Database Setup

- [ ] RDS instance created and running
- [ ] Database accessible from EB environments
- [ ] Read replica created (optional)
- [ ] Backups enabled (30+ days retention)
- [ ] CloudWatch logs enabled

### Networking & DNS

- [ ] VPC and subnets configured
- [ ] Security groups allow EB ↔ RDS
- [ ] Route53 hosted zone configured
- [ ] Production CNAME points to blue
- [ ] DNS resolves correctly

### S3 & Artifacts

- [ ] Artifact bucket created
- [ ] Versioning enabled
- [ ] Public access blocked
- [ ] Encryption enabled
- [ ] Lifecycle policy configured

### Monitoring & Alarms

- [ ] CloudWatch alarms created
- [ ] SNS topic for notifications
- [ ] Enhanced health reporting enabled
- [ ] Log groups created

### GitHub Actions

- [ ] OIDC provider configured
- [ ] IAM role created
- [ ] GitHub Secrets populated
- [ ] Workflows visible in Actions tab

### Final Test

```bash
# Deploy test version to green
# Run smoke tests
# Verify health checks pass
# Test CNAME swap
# Verify rollback
```

## Next Steps

1. [Deploy test application](./DEPLOYMENT.md)
2. [Configure GitHub Secrets](./DEPLOYMENT.md#github-secrets-configuration)
3. [Create workflow runs](./DEPLOYMENT.md#deployment-workflows)
4. [Monitor and validate](./DEPLOYMENT.md#monitoring--observability)

## Support

For AWS-specific issues:

- Check AWS Console CloudWatch logs
- Review AWS EC2 instance system logs
- Check RDS instance logs
- Contact AWS Support for infrastructure issues
