# 🚀 QuickNews - Localhost Startup Guide

## Prerequisites Check

- ✅ Node.js dependencies installed
- ✅ Python virtual environment exists
- ⚠️ **Docker Desktop must be running**

## Quick Start (After Docker is Running)

### Option 1: Automated Startup (Recommended)

```bash
# Run the startup script
./scripts/start-all.sh
```

### Option 2: Manual Startup

#### Step 1: Start Docker Infrastructure

```bash
# Start MongoDB and Redis
docker-compose up -d

# Verify containers are running
docker ps
```

You should see `news-mongodb` and `news-redis` containers.

#### Step 2: Start Backend Services

**Terminal 1 - Feed Service (Node.js)**

```bash
cd services/feed-service
npm run dev
```

Expected output:

```
✅ MongoDB connected
✅ Redis connected
🚀 Feed service running on port 3001
```

**Terminal 2 - News Search Engine (Python)**

```bash
cd services/news-search-engine
source ../../.venv/bin/activate  # or: source news_env/bin/activate
python main.py
```

Expected output:

```
INFO:     Started server process
INFO:     Uvicorn running on http://0.0.0.0:8000
```

**Terminal 3 - Frontend (Next.js)**

```bash
cd frontend
npm run dev
```

Expected output:

```
▲ Next.js 16.1.6
- Local:        http://localhost:3000
```

## Access Points

Once all services are running:

- 🌐 **Frontend**: http://localhost:3000
- 🔧 **Feed API**: http://localhost:3001/api/v1/news/top
- 🔍 **Search API**: http://localhost:8000/api/v1/search?q=nepal
- ❤️ **Health Check**: http://localhost:3001/health

## Testing the System

```bash
# Test Feed API
curl http://localhost:3001/api/v1/news/top

# Test Search API
curl "http://localhost:8000/api/v1/search?q=nepal&limit=10"

# Get categories
curl http://localhost:3001/api/v1/news/categories
```

## Troubleshooting

### Docker not running

```bash
# Check if Docker is running
docker ps

# If not, start Docker Desktop from Applications
open -a Docker
```

### Port already in use

```bash
# Find process using port
lsof -i :3001  # or :3000, :8000

# Kill process
kill -9 <PID>
```

### MongoDB connection error

```bash
# Check MongoDB logs
docker logs news-mongodb

# Restart MongoDB
docker-compose restart mongodb
```

### Redis connection error

```bash
# Check Redis logs
docker logs news-redis

# Test Redis
docker exec -it news-redis redis-cli ping
```

### Python dependencies missing

```bash
cd services/news-search-engine
source ../../.venv/bin/activate
pip install -r requirements.txt
```

## Stopping the System

```bash
# Stop all Node.js services (Ctrl+C in each terminal)

# Stop Docker containers
docker-compose down

# Or keep data and just stop
docker-compose stop
```

## First Time Setup

If this is your first time running the system:

```bash
# Seed the database with sample data
cd services/feed-service
npm run seed
```

You should see:

```
✅ Connected to MongoDB
🗑️  Cleared existing articles
✅ Inserted 8 articles
📊 Category Summary:
   technology: 4 articles
   business: 2 articles
   ...
```
