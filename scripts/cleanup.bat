@echo off
REM Docker cleanup script for Windows

echo.
echo ================================
echo Docker Cleanup Script
echo ================================
echo.

echo Stopping all containers...
for /f "tokens=*" %%i in ('docker ps -q') do docker stop %%i 2>nul

echo Removing stopped containers...
for /f "tokens=*" %%i in ('docker ps -a -q') do docker rm %%i 2>nul

echo Removing dangling images...
docker image prune -f

echo Removing unused volumes...
docker volume prune -f

echo Removing unused networks...
docker network prune -f

echo.
echo Remaining Docker resources:
for /f "tokens=*" %%i in ('docker ps -a -q ^| find /v /c ""') do echo Containers: %%i
for /f "tokens=*" %%i in ('docker images -q ^| find /v /c ""') do echo Images: %%i  
for /f "tokens=*" %%i in ('docker volume ls -q ^| find /v /c ""') do echo Volumes: %%i

echo.
echo ✓ Cleanup completed!
pause
