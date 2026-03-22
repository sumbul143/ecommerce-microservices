#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# setup-aws.sh — One-time AWS setup for the CI/CD pipeline
# Run this once before the GitHub Actions pipeline is active.
# Prerequisites: AWS CLI v2, kubectl, eksctl
# ─────────────────────────────────────────────────────────────────────────────
set -euo pipefail

AWS_REGION="${AWS_REGION:-ap-southeast-1}"
AWS_ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
ECR_REGISTRY="${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com"
EKS_CLUSTER="${EKS_CLUSTER_NAME:-ecommerce-cluster}"

SERVICES=(
  api-gateway
  discovery-service
  user-service
  product-service
  order-service
  payment-service
  inventory-service
  shipping-service
  notification-service
  rating-service
  search-service
  promotion-service
  tax-service
  favourite-service
  media-service
  frontend
)

echo "=== AWS Account: ${AWS_ACCOUNT_ID} | Region: ${AWS_REGION} ==="

# ── 1. Create ECR repositories ───────────────────────────────────────────────
echo ""
echo "--- Creating ECR repositories ---"
for svc in "${SERVICES[@]}"; do
  aws ecr describe-repositories \
    --repository-names "ecommerce/${svc}" \
    --region "${AWS_REGION}" 2>/dev/null && echo "  [exists] ecommerce/${svc}" || \
  aws ecr create-repository \
    --repository-name "ecommerce/${svc}" \
    --image-scanning-configuration scanOnPush=true \
    --region "${AWS_REGION}" \
    --query 'repository.repositoryUri' --output text && \
  echo "  [created] ecommerce/${svc}"
done

# ── 2. Create EKS cluster (skip if already exists) ───────────────────────────
echo ""
echo "--- Checking EKS cluster ---"
if eksctl get cluster --name "${EKS_CLUSTER}" --region "${AWS_REGION}" 2>/dev/null; then
  echo "  [exists] Cluster ${EKS_CLUSTER}"
else
  echo "  [creating] Cluster ${EKS_CLUSTER} (this takes ~15 minutes)..."
  eksctl create cluster \
    --name "${EKS_CLUSTER}" \
    --region "${AWS_REGION}" \
    --nodegroup-name standard-workers \
    --node-type t3.medium \
    --nodes 3 \
    --nodes-min 2 \
    --nodes-max 5 \
    --managed
fi

# ── 3. Update kubeconfig ─────────────────────────────────────────────────────
echo ""
echo "--- Updating kubeconfig ---"
aws eks update-kubeconfig --name "${EKS_CLUSTER}" --region "${AWS_REGION}"

# ── 4. Install AWS Load Balancer Controller ───────────────────────────────────
echo ""
echo "--- Installing AWS Load Balancer Controller ---"
# Create IAM OIDC provider
eksctl utils associate-iam-oidc-provider \
  --cluster "${EKS_CLUSTER}" \
  --region "${AWS_REGION}" \
  --approve

# Download IAM policy
curl -O https://raw.githubusercontent.com/kubernetes-sigs/aws-load-balancer-controller/v2.7.2/docs/install/iam_policy.json

aws iam create-policy \
  --policy-name AWSLoadBalancerControllerIAMPolicy \
  --policy-document file://iam_policy.json 2>/dev/null || echo "  [exists] IAM policy"

eksctl create iamserviceaccount \
  --cluster="${EKS_CLUSTER}" \
  --namespace=kube-system \
  --name=aws-load-balancer-controller \
  --role-name AmazonEKSLoadBalancerControllerRole \
  --attach-policy-arn="arn:aws:iam::${AWS_ACCOUNT_ID}:policy/AWSLoadBalancerControllerIAMPolicy" \
  --approve 2>/dev/null || echo "  [exists] Service account"

helm repo add eks https://aws.github.io/eks-charts 2>/dev/null || true
helm repo update
helm upgrade --install aws-load-balancer-controller eks/aws-load-balancer-controller \
  -n kube-system \
  --set clusterName="${EKS_CLUSTER}" \
  --set serviceAccount.create=false \
  --set serviceAccount.name=aws-load-balancer-controller

# ── 5. Print GitHub Secrets to configure ─────────────────────────────────────
echo ""
echo "=========================================================="
echo " Configure these secrets in GitHub → Settings → Secrets"
echo "=========================================================="
echo "  AWS_ACCESS_KEY_ID     = <your-iam-key>"
echo "  AWS_SECRET_ACCESS_KEY = <your-iam-secret>"
echo "  AWS_ACCOUNT_ID        = ${AWS_ACCOUNT_ID}"
echo "  JWT_SECRET            = <your-jwt-secret>"
echo "  DB_PASSWORD           = <your-db-password>"
echo "  REDIS_PASSWORD        = <your-redis-password>"
echo "  KAFKA_PASSWORD        = <your-kafka-password>"
echo ""
echo " Configure these variables in GitHub → Settings → Variables"
echo "=========================================================="
echo "  AWS_REGION            = ${AWS_REGION}"
echo "  EKS_CLUSTER_NAME      = ${EKS_CLUSTER}"
echo "  VITE_API_BASE_URL     = https://api.yourdomain.com"
echo ""
echo "ECR Registry: ${ECR_REGISTRY}"
echo "=== Setup complete ==="
