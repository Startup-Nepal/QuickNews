# Troubleshooting Guide

## Network Error - "Error loading feed"

This error means the frontend cannot connect to the backend API. Follow these steps:

### Step 1: Verify Backend is Running

Open a terminal and check if the backend service is running:

```bash
# Check if port 3001 is in use
lsof -i :3001
# or
netstat -an | grep 3001
```

If nothing is running, start the backend:

```bash
cd /Users/bheshu/Desktop/QuickNews/services/feed-service
npm run dev
```

You should see:
```
✅ MongoDB connected
✅ Redis connected
🚀 Feed service running on port 3001
```

### Step 2: Verify MongoDB and Redis are Running

**Option A: Using Docker**
```bash
cd /Users/bheshu/Desktop/QuickNews
docker compose up -d
# or if that doesn't work:
docker-compose up -d
```

**Option B: Check if containers are running**
```bash
docker ps
```

You should see `news-mongodb` and `news-redis` containers.

**Option C: If Docker isn't installed, run MongoDB/Redis locally**

For MongoDB:
```bash
# Install via Homebrew
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

For Redis:
```bash
brew install redis
brew services start redis
```

### Step 3: Test Backend API Directly

Open your browser or use curl:

```bash
# Health check
curl http://localhost:3001/health

# Should return: {"status":"ok","service":"feed-service"}

# Test feed endpoint
curl http://localhost:3001/api/v1/news/top

# Should return JSON with articles
```

If these fail, the backend isn't running or MongoDB/Redis aren't connected.

### Step 4: Check Environment Variables

**Backend (.env file):**
```bash
cd /Users/bheshu/Desktop/QuickNews/services/feed-service
cat .env
```

Should contain:
```
MONGODB_URI=mongodb://localhost:27017/news
REDIS_URL=redis://localhost:6379
PORT=3001
CORS_ORIGIN=http://localhost:3000
```

**Frontend (.env.local file):**
```bash
cd /Users/bheshu/Desktop/QuickNews/frontend
cat .env.local
```

Should contain:
```
NEXT_PUBLIC_API_URL=http://localhost:3001
```

**Important:** If you created `.env` files, make sure:
- Frontend uses `.env.local` (Next.js convention)
- Or restart Next.js dev server after creating `.env`

### Step 5: Check Browser Console

Open browser DevTools (F12) and check:
1. **Console tab** - Look for error messages
2. **Network tab** - Check if requests to `localhost:3001` are failing
3. Look for CORS errors or connection refused errors

### Step 6: Common Issues

**Issue: "ECONNREFUSED"**
- Backend isn't running
- Wrong port number
- Firewall blocking connection

**Issue: CORS Error**
- Check CORS_ORIGIN in backend .env matches frontend URL
- Default should be `http://localhost:3000`

**Issue: MongoDB Connection Error**
- MongoDB isn't running
- Wrong connection string
- MongoDB not accessible on port 27017

**Issue: Redis Connection Error**
- Redis isn't running
- Wrong connection string
- Redis not accessible on port 6379

### Step 7: Restart Everything

Sometimes a clean restart fixes issues:

```bash
# Stop all processes (Ctrl+C in terminals)

# Restart infrastructure
cd /Users/bheshu/Desktop/QuickNews
docker compose down
docker compose up -d

# Restart backend
cd services/feed-service
npm run dev

# In new terminal, restart frontend
cd /Users/bheshu/Desktop/QuickNews/frontend
npm run dev
```

### Step 8: Verify Database is Seeded

Make sure you've seeded the database:

```bash
cd /Users/bheshu/Desktop/QuickNews/services/feed-service
npm run seed
```

You should see:
```
✅ Connected to MongoDB
🗑️  Cleared existing articles
✅ Inserted 8 articles
```

## Still Having Issues?

1. Check all terminal windows for error messages
2. Verify all services are running:
   - MongoDB (port 27017)
   - Redis (port 6379)
   - Backend API (port 3001)
   - Frontend (port 3000)
3. Check logs in each service terminal
4. Try accessing http://localhost:3001/health directly in browser
