#!/bin/bash

# eCommerce Microservices Startup Script
# This script builds all microservices and starts them with Docker Compose

set -e

echo "================================"
echo "eCommerce Microservices Startup"
echo "================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo -e "${RED}Docker is not installed. Please install Docker first.${NC}"
    exit 1
fi

echo -e "${YELLOW}Creating Docker network...${NC}"
docker network create ecommerce-network 2>/dev/null || true

# Build all microservices
echo -e "${YELLOW}Building microservices...${NC}"

services=(
    "common-lib"
    "discovery-service"
    "api-gateway"
    "user-service"
    "product-service"
    "media-service"
    "order-service"
    "payment-service"
    "inventory-service"
    "shipping-service"
    "favourite-service"
    "rating-service"
    "tax-service"
    "promotion-service"
    "search-service"
    "notification-service"
)

for service in "${services[@]}"; do
    if [ -d "$service" ]; then
        echo -e "${YELLOW}Building $service...${NC}"
        cd "$service"
        
        if [ -f "mvnw" ]; then
            ./mvnw clean package -DskipTests -q
        elif [ -f "pom.xml" ]; then
            mvn clean package -DskipTests -q
        fi
        
        cd ..
        echo -e "${GREEN}✓ $service built successfully${NC}"
    fi
done

# Build frontend
echo -e "${YELLOW}Building frontend...${NC}"
cd frontend
npm install --silent
npm run build
cd ..
echo -e "${GREEN}✓ Frontend built successfully${NC}"

# Start Docker containers
echo -e "${YELLOW}Starting Docker containers...${NC}"
docker-compose -f docker-compose-complete.yml up -d

echo -e "${GREEN}================================"
echo "✓ All services started successfully!"
echo "================================${NC}"

# Print service URLs
echo ""
echo -e "${GREEN}Service URLs:${NC}"
echo "  Frontend:           http://localhost:5173"
echo "  API Gateway:        http://localhost:8888"
echo "  Eureka:             http://localhost:8761"
echo "  Kafka UI:           http://localhost:9021"
echo ""
echo -e "${YELLOW}Microservices:${NC}"
echo "  User Service:       http://localhost:8081"
echo "  Product Service:    http://localhost:8082"
echo "  Media Service:      http://localhost:8083"
echo "  Order Service:      http://localhost:8084"
echo "  Payment Service:    http://localhost:8085"
echo "  Inventory Service:  http://localhost:8086"
echo "  Shipping Service:   http://localhost:8087"
echo "  Favourite Service:  http://localhost:8088"
echo "  Rating Service:     http://localhost:8089"
echo "  Tax Service:        http://localhost:8090"
echo "  Promotion Service:  http://localhost:8091"
echo "  Search Service:     http://localhost:8092"
echo "  Notification:       http://localhost:8093"
echo ""
echo -e "${YELLOW}Databases:${NC}"
echo "  MySQL:              localhost:3306"
echo "  PostgreSQL:         localhost:5432"
echo "  MongoDB:            localhost:27017"
echo "  Elasticsearch:      localhost:9200"
echo ""
echo -e "${YELLOW}To view logs: ${NC}docker-compose -f docker-compose-complete.yml logs -f"
echo -e "${YELLOW}To stop services: ${NC}docker-compose -f docker-compose-complete.yml down"
