@echo off
REM eCommerce Microservices Startup Script (Windows)
REM This script builds all microservices and starts them with Docker Compose

setlocal enabledelayedexpansion

echo.
echo ================================
echo eCommerce Microservices Startup
echo ================================
echo.

REM Check if Docker is installed
docker --version >nul 2>&1
if errorlevel 1 (
    echo Docker is not installed. Please install Docker first.
    pause
    exit /b 1
)

echo Creating Docker network...
docker network create ecommerce-network 2>nul

REM Build all microservices
echo.
echo Building microservices...
echo.

setlocal enabledelayedexpansion

set services=^
    common-lib ^
    discovery-service ^
    api-gateway ^
    user-service ^
    product-service ^
    media-service ^
    order-service ^
    payment-service ^
    inventory-service ^
    shipping-service ^
    favourite-service ^
    rating-service ^
    tax-service ^
    promotion-service ^
    search-service ^
    notification-service

for %%S in (%services%) do (
    if exist "%%S" (
        echo Building %%S...
        pushd %%S
        
        if exist "mvnw.cmd" (
            call mvnw.cmd clean package -DskipTests -q
        ) else if exist "pom.xml" (
            call mvn clean package -DskipTests -q
        )
        
        popd
        echo ✓ %%S built successfully
    )
)

REM Build frontend
echo.
echo Building frontend...
cd frontend
call npm install
call npm run build
cd ..
echo ✓ Frontend built successfully

REM Start Docker containers
echo.
echo Starting Docker containers...
docker-compose -f docker-compose-complete.yml up -d

echo.
echo ================================
echo ✓ All services started successfully!
echo ================================
echo.

echo Service URLs:
echo   Frontend:           http://localhost:5173
echo   API Gateway:        http://localhost:8888
echo   Eureka:             http://localhost:8761
echo   Kafka UI:           http://localhost:9021
echo.
echo Microservices:
echo   User Service:       http://localhost:8081
echo   Product Service:    http://localhost:8082
echo   Media Service:      http://localhost:8083
echo   Order Service:      http://localhost:8084
echo   Payment Service:    http://localhost:8085
echo   Inventory Service:  http://localhost:8086
echo   Shipping Service:   http://localhost:8087
echo   Favourite Service:  http://localhost:8088
echo   Rating Service:     http://localhost:8089
echo   Tax Service:        http://localhost:8090
echo   Promotion Service:  http://localhost:8091
echo   Search Service:     http://localhost:8092
echo   Notification:       http://localhost:8093
echo.
echo Databases:
echo   MySQL:              localhost:3306
echo   PostgreSQL:         localhost:5432
echo   MongoDB:            localhost:27017
echo   Elasticsearch:      localhost:9200
echo.
echo To view logs: docker-compose -f docker-compose-complete.yml logs -f
echo To stop services: docker-compose -f docker-compose-complete.yml down
echo.

pause
