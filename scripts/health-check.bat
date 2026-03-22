@echo off
REM Health Check Script for Windows

setlocal enabledelayedexpansion

echo.
echo ================================
echo eCommerce System Health Check
echo ================================
echo.

set /a PASSED=0
set /a FAILED=0

REM Function to check service via HTTP
:check_service
setlocal
set name=%1
set port=%2
set endpoint=%3
if "!endpoint!"=="" set endpoint=/health

echo Checking !name! (%port%)...
for /f %%A in ('powershell -Command "try { $response = Invoke-WebRequest -Uri http://localhost:%port%!endpoint! -UseBasicParsing; if($response.StatusCode -eq 200) { Write-Host '1' } else { Write-Host '0' } } catch { Write-Host '0' }"') do (
    if %%A equ 1 (
        echo   [OK]
        set /a PASSED=!PASSED!+1
    ) else (
        echo   [FAILED]
        set /a FAILED=!FAILED!+1
    )
)
endlocal & set "PASSED=%PASSED%" & set "FAILED=%FAILED%"
goto :eof

REM Function to check Docker container
:check_container
setlocal
set container=%1
echo Checking Docker container '%container%'...
for /f %%A in ('docker ps --filter "name=!container!" --format "{{.State}}" 2^>nul') do (
    if "%%A"=="running" (
        echo   [Running]
        set /a PASSED=!PASSED!+1
    ) else (
        echo   [Not running]
        set /a FAILED=!FAILED!+1
    )
)
endlocal & set "PASSED=%PASSED%" & set "FAILED=%FAILED%"
goto :eof

REM Check Docker Containers
echo === Docker Containers ===
call :check_container "ecommerce-mysql"
call :check_container "ecommerce-postgres"
call :check_container "ecommerce-mongodb"
call :check_container "ecommerce-zookeeper"
call :check_container "ecommerce-kafka"
call :check_container "ecommerce-elasticsearch"
call :check_container "ecommerce-eureka"
call :check_container "ecommerce-api-gateway"

echo.
echo === Microservices ===
call :check_service "User Service" 8081
call :check_service "Product Service" 8082
call :check_service "Media Service" 8083
call :check_service "Order Service" 8084
call :check_service "Payment Service" 8085
call :check_service "Inventory Service" 8086
call :check_service "Shipping Service" 8087
call :check_service "Favourite Service" 8088
call :check_service "Rating Service" 8089
call :check_service "Tax Service" 8090
call :check_service "Promotion Service" 8091
call :check_service "Search Service" 8092
call :check_service "Notification Service" 8093

echo.
echo === Infrastructure Services ===
call :check_service "Eureka Server" 8761 "/eureka/apps"
call :check_service "API Gateway" 8888 "/actuator/health"
call :check_service "Elasticsearch" 9200 "/_cluster/health"
call :check_service "Kafka UI" 9021

echo.
echo === Databases ===
echo Checking MySQL...
docker exec ecommerce-mysql mysqladmin ping -h localhost -u root -proot_password >nul 2>&1
if errorlevel 1 (
    echo   [FAILED]
    set /a FAILED=!FAILED!+1
) else (
    echo   [OK]
    set /a PASSED=!PASSED!+1
)

echo Checking PostgreSQL...
docker exec ecommerce-postgres pg_isready -U ecommerce_user >nul 2>&1
if errorlevel 1 (
    echo   [FAILED]
    set /a FAILED=!FAILED!+1
) else (
    echo   [OK]
    set /a PASSED=!PASSED!+1
)

echo Checking MongoDB...
docker exec ecommerce-mongodb mongosh --eval "db.adminCommand('ping')" >nul 2>&1
if errorlevel 1 (
    echo   [FAILED]
    set /a FAILED=!FAILED!+1
) else (
    echo   [OK]
    set /a PASSED=!PASSED!+1
)

echo.
echo ================================
echo Results: %PASSED% passed, %FAILED% failed
echo ================================

if %FAILED% equ 0 (
    echo OK - All services are healthy!
) else (
    echo ERROR - Some services are not healthy.
    echo Try: docker-compose -f docker-compose-complete.yml logs -f
)

pause
