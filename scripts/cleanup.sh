#!/bin/bash

# Docker cleanup script - removes stopped containers and unused resources

set -e

echo "================================"
echo "Docker Cleanup Script"
echo "================================"
echo ""

# Stop all running containers
echo "Stopping all containers..."
docker stop $(docker ps -q) 2>/dev/null || true

# Remove stopped containers
echo "Removing stopped containers..."
docker rm $(docker ps -a -q) 2>/dev/null || true

# Remove dangling images
echo "Removing dangling images..."
docker image prune -f

# Remove unused volumes
echo "Removing unused volumes..."
docker volume prune -f

# Remove unused networks
echo "Removing unused networks..."
docker network prune -f

# Show remaining Docker resources
echo ""
echo "Remaining Docker resources:"
echo "Containers: $(docker ps -a -q | wc -l)"
echo "Images: $(docker images -q | wc -l)"
echo "Volumes: $(docker volume ls -q | wc -l)"
echo ""
echo "✓ Cleanup completed!"
