# Quick Fix: Network Error

## The Problem
"Error loading feed - Network Error" means the frontend can't connect to the backend API.

## Quick Solution (3 Steps)

### Step 1: Ensure MongoDB and Redis are Running

**Option A: Using Docker (Recommended)**
```bash
cd /Users/bheshu/Desktop/QuickNews
docker compose up -d
# Wait a few seconds, then verify:
docker ps
# You should see news-mongodb and news-redis
```

**Option B: If Docker doesn't work**
Install and run MongoDB/Redis locally:
```bash
# MongoDB
brew install mongodb-community
brew services start mongodb-community

# Redis  
brew install redis
brew services start redis
```

### Step 2: Start the Backend Service

Open a **new terminal** and run:

```bash
cd /Users/bheshu/Desktop/QuickNews/services/feed-service

# Install dependencies (first time only)
npm install

# Create .env file (first time only)
cp .env.example .env

# Seed database (first time only, or to reset)
npm run seed

# Start backend
npm run dev
```

**You should see:**
```
✅ MongoDB connected
✅ Redis connected
🚀 Feed service running on port 3001
```

**Keep this terminal open!**

### Step 3: Verify Backend is Working

Open a browser and go to:
```
http://localhost:3001/health
```

You should see: `{"status":"ok","service":"feed-service"}`

If this works, the backend is running correctly.

### Step 4: Restart Frontend

In your **frontend terminal**, stop it (Ctrl+C) and restart:

```bash
cd /Users/bheshu/Desktop/QuickNews/frontend

# Create .env.local if it doesn't exist
echo "NEXT_PUBLIC_API_URL=http://localhost:3001" > .env.local

# Restart
npm run dev
```

### Step 5: Test Again

Open browser: `http://localhost:3000/read`

The feed should now load!

---

## Still Not Working?

### Check Service Status

Run this command to see what's running:
```bash
cd /Users/bheshu/Desktop/QuickNews
./scripts/check-services.sh
```

### Common Issues:

1. **Backend not running** → Start it in Step 2
2. **MongoDB/Redis not running** → Fix in Step 1  
3. **Wrong port** → Check `.env` files match
4. **Firewall blocking** → Check macOS firewall settings

### Test Backend Directly

```bash
# Health check
curl http://localhost:3001/health

# Get feed
curl http://localhost:3001/api/v1/news/top
```

If these work, the backend is fine. The issue is frontend connection.

### Check Browser Console

Press F12 → Console tab → Look for specific error messages

---

## Need More Help?

See [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) for detailed troubleshooting steps.
