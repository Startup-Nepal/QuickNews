#!/bin/bash

# QuickNews - Automated Startup Script
# This script starts all services for local development

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}🚀 QuickNews - Starting all services...${NC}\n"

# Check if Docker is running
echo -e "${YELLOW}Checking Docker...${NC}"
if ! docker info > /dev/null 2>&1; then
    echo -e "${RED}❌ Docker is not running!${NC}"
    echo -e "${YELLOW}Please start Docker Desktop and run this script again.${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Docker is running${NC}\n"

# Start Docker infrastructure
echo -e "${YELLOW}Starting MongoDB and Redis...${NC}"
docker-compose up -d
sleep 3

# Check if containers are running
if docker ps | grep -q "news-mongodb" && docker ps | grep -q "news-redis"; then
    echo -e "${GREEN}✅ MongoDB and Redis are running${NC}\n"
else
    echo -e "${RED}❌ Failed to start Docker containers${NC}"
    exit 1
fi

# Check if database needs seeding
echo -e "${YELLOW}Checking database...${NC}"
cd services/feed-service
if ! npm run seed 2>&1 | grep -q "Inserted"; then
    echo -e "${YELLOW}⚠️  Database seeding may have failed, but continuing...${NC}"
fi
cd ../..
echo ""

# Function to open a new terminal and run a command
open_terminal() {
    local title=$1
    local cmd=$2
    osascript <<EOF
tell application "Terminal"
    do script "cd \"$PWD\" && echo \"--- $title ---\" && $cmd"
    activate
end tell
EOF
}

# Start services in separate terminals
echo -e "${YELLOW}Starting services in separate terminals...${NC}\n"

# Terminal 1: Feed Service
open_terminal "Feed Service (Port 3001)" "cd services/feed-service && npm run dev"
sleep 2

# Terminal 2: News Search Engine
open_terminal "News Search Engine (Port 8000)" "cd services/news-search-engine && source ../../.venv/bin/activate && python main.py"
sleep 2

# Terminal 3: Frontend
open_terminal "Frontend (Port 3000)" "cd frontend && npm run dev"
sleep 2

# Terminal 4: Auth Service
open_terminal "Auth Service (Port 3002)" "cd services/auth-service && npm run dev"

echo -e "${GREEN}✅ All services are starting!${NC}\n"
echo -e "${BLUE}Access points:${NC}"
echo -e "  🌐 Frontend:     ${GREEN}http://localhost:3000${NC}"
echo -e "  🔐 Auth API:     ${GREEN}http://localhost:3002/api/v1/auth/me${NC}"
echo -e "  🔧 Feed API:     ${GREEN}http://localhost:3001/api/v1/news/top${NC}"
echo -e "  🔍 Search API:   ${GREEN}http://localhost:8000/api/v1/search?q=nepal${NC}"
echo -e "  ❤️  Health Check: ${GREEN}http://localhost:3001/health${NC}\n"

echo -e "${YELLOW}Note: Services are starting in separate Terminal windows.${NC}"
echo -e "${YELLOW}Wait 10-15 seconds for all services to be ready.${NC}\n"

echo -e "${BLUE}To stop all services:${NC}"
echo -e "  1. Close the Terminal windows (Ctrl+C in each)"
echo -e "  2. Run: ${GREEN}docker-compose down${NC}\n"
