# ─────────────────────────────────────────────────────────────────────────────
# GitHub Actions CI/CD — Required Secrets & Variables
# Configure these in: GitHub repo → Settings → Secrets and variables → Actions
# ─────────────────────────────────────────────────────────────────────────────

## SECRETS (encrypted, never shown in logs)
# ┌──────────────────────────┬──────────────────────────────────────────────┐
# │ Secret Name              │ Description                                  │
# ├──────────────────────────┼──────────────────────────────────────────────┤
# │ AWS_ACCESS_KEY_ID        │ IAM user access key with ECR + EKS perms     │
# │ AWS_SECRET_ACCESS_KEY    │ IAM user secret key                          │
# │ AWS_ACCOUNT_ID           │ 12-digit AWS account ID (e.g. 123456789012)  │
# │ JWT_SECRET               │ JWT signing secret for all services          │
# │ DB_PASSWORD              │ MySQL/Postgres master password               │
# │ MAIL_USERNAME            │ SMTP email address for notifications         │
# │ MAIL_PASSWORD            │ SMTP app password for notifications          │
# │ ACM_CERTIFICATE_ARN      │ ARN of ACM TLS certificate for ALB           │
# └──────────────────────────┴──────────────────────────────────────────────┘

## VARIABLES (plaintext, visible in logs)
# ┌──────────────────────────┬──────────────────────────────────────────────┐
# │ Variable Name            │ Example Value                                │
# ├──────────────────────────┼──────────────────────────────────────────────┤
# │ AWS_REGION               │ ap-southeast-1                               │
# │ EKS_CLUSTER_NAME         │ ecommerce-cluster                            │
# │ VITE_API_BASE_URL        │ https://api.yourdomain.com                   │
# │ APP_DOMAIN               │ yourdomain.com                               │
# └──────────────────────────┴──────────────────────────────────────────────┘

## REQUIRED IAM PERMISSIONS for the CI/CD IAM user
# {
#   "Version": "2012-10-17",
#   "Statement": [
#     {
#       "Effect": "Allow",
#       "Action": [
#         "ecr:GetAuthorizationToken",
#         "ecr:BatchCheckLayerAvailability",
#         "ecr:GetDownloadUrlForLayer",
#         "ecr:GetRepositoryPolicy",
#         "ecr:DescribeRepositories",
#         "ecr:ListImages",
#         "ecr:InitiateLayerUpload",
#         "ecr:UploadLayerPart",
#         "ecr:CompleteLayerUpload",
#         "ecr:PutImage",
#         "ecr:CreateRepository"
#       ],
#       "Resource": "*"
#     },
#     {
#       "Effect": "Allow",
#       "Action": [
#         "eks:DescribeCluster"
#       ],
#       "Resource": "arn:aws:eks:*:*:cluster/ecommerce-*"
#     }
#   ]
# }
# Note: kubectl access is granted via aws-auth ConfigMap in EKS.
# The IAM user must also be mapped in the EKS aws-auth ConfigMap.

## HOW TO ADD THE IAM USER TO EKS aws-auth:
# kubectl edit configmap aws-auth -n kube-system
# Add under mapUsers:
#   - userarn: arn:aws:iam::ACCOUNT_ID:user/github-actions-deployer
#     username: github-actions
#     groups:
#       - system:masters
