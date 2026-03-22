#!/bin/bash

# Health Check Script - Verify all services are running and healthy

echo "================================"
echo "eCommerce System Health Check"
echo "================================"
echo ""

# Color codes
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Counter for checks
PASSED=0
FAILED=0

# Function to check service
check_service() {
    local name=$1
    local port=$2
    local endpoint=$3
    
    if [ -z "$endpoint" ]; then
        endpoint="/health"
    fi
    
    echo -n "Checking $name ($port)... "
    
    if curl -s -f "http://localhost:$port$endpoint" > /dev/null 2>&1; then
        echo -e "${GREEN}✓ OK${NC}"
        ((PASSED++))
    else
        echo -e "${RED}✗ FAILED${NC}"
        ((FAILED++))
    fi
}

# Function to check Docker container
check_container() {
    local container=$1
    
    echo -n "Checking Docker container '$container'... "
    
    state=$(docker ps --filter "name=$container" --format "{{.State}}" 2>/dev/null)
    
    if [ "$state" = "running" ]; then
        echo -e "${GREEN}✓ Running${NC}"
        ((PASSED++))
    else
        echo -e "${RED}✗ Not running${NC}"
        ((FAILED++))
    fi
}

echo -e "${YELLOW}=== Docker Containers ===${NC}"
check_container "ecommerce-mysql"
check_container "ecommerce-postgres"
check_container "ecommerce-mongodb"
check_container "ecommerce-zookeeper"
check_container "ecommerce-kafka"
check_container "ecommerce-elasticsearch"
check_container "ecommerce-eureka"
check_container "ecommerce-api-gateway"

echo ""
echo -e "${YELLOW}=== Microservices ===${NC}"
check_service "User Service" 8081
check_service "Product Service" 8082
check_service "Media Service" 8083
check_service "Order Service" 8084
check_service "Payment Service" 8085
check_service "Inventory Service" 8086
check_service "Shipping Service" 8087
check_service "Favourite Service" 8088
check_service "Rating Service" 8089
check_service "Tax Service" 8090
check_service "Promotion Service" 8091
check_service "Search Service" 8092
check_service "Notification Service" 8093

echo ""
echo -e "${YELLOW}=== Infrastructure Services ===${NC}"
check_service "Eureka Server" 8761 "/eureka/apps"
check_service "API Gateway" 8888 "/actuator/health"
check_service "Kafka Broker" 9092
check_service "Elasticsearch" 9200 "/_cluster/health"
check_service "Kafka UI" 9021

echo ""
echo -e "${YELLOW}=== Databases ===${NC}"

# MySQL check
echo -n "Checking MySQL... "
if docker exec ecommerce-mysql mysqladmin ping -h localhost -u root -proot_password > /dev/null 2>&1; then
    echo -e "${GREEN}✓ OK${NC}"
    ((PASSED++))
else
    echo -e "${RED}✗ FAILED${NC}"
    ((FAILED++))
fi

# PostgreSQL check
echo -n "Checking PostgreSQL... "
if docker exec ecommerce-postgres pg_isready -U ecommerce_user > /dev/null 2>&1; then
    echo -e "${GREEN}✓ OK${NC}"
    ((PASSED++))
else
    echo -e "${RED}✗ FAILED${NC}"
    ((FAILED++))
fi

# MongoDB check
echo -n "Checking MongoDB... "
if docker exec ecommerce-mongodb mongosh --eval "db.adminCommand('ping')" > /dev/null 2>&1; then
    echo -e "${GREEN}✓ OK${NC}"
    ((PASSED++))
else
    echo -e "${RED}✗ FAILED${NC}"
    ((FAILED++))
fi

echo ""
echo "================================"
echo -e "Results: ${GREEN}$PASSED passed${NC}, ${RED}$FAILED failed${NC}"
echo "================================"

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}✓ All services are healthy!${NC}"
    exit 0
else
    echo -e "${RED}✗ Some services are not healthy.${NC}"
    echo -e "${YELLOW}Try: docker-compose -f docker-compose-complete.yml logs -f${NC}"
    exit 1
fi
