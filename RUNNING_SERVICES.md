# 🚀 QuickNews - Currently Running Services

**Status**: ✅ All services are running successfully!

## 📊 Service Status

### Infrastructure (Docker Containers)

- ✅ **MongoDB** - Running on port `27017` (healthy)
- ✅ **Redis** - Running on port `6379` (healthy)

### Backend Services

- ✅ **Feed Service** (Node.js/Express) - Running on port `3001`
  - Health check: http://localhost:3001/health
  - API endpoint: http://localhost:3001/api/v1/news/top
- ✅ **News Search Engine** (Python/FastAPI) - Running on port `8000`
  - API endpoint: http://localhost:8000/api/v1/search?q=technology
  - Docs: http://localhost:8000/docs

### Frontend

- ✅ **Next.js Frontend** - Running on port `3000`
  - URL: http://localhost:3000
  - Network: http://192.168.2.125:3000

## 🌐 Quick Access Links

| Service          | URL                                          | Description           |
| ---------------- | -------------------------------------------- | --------------------- |
| **Frontend**     | http://localhost:3000                        | Main web application  |
| **Feed API**     | http://localhost:3001/api/v1/news/top        | Get top news articles |
| **Categories**   | http://localhost:3001/api/v1/news/categories | Get all categories    |
| **Search API**   | http://localhost:8000/api/v1/search?q=nepal  | Search news articles  |
| **Health Check** | http://localhost:3001/health                 | Service health status |
| **API Docs**     | http://localhost:8000/docs                   | FastAPI documentation |

## 📝 Database Status

✅ Database seeded with **8 sample articles**

**Category Distribution:**

- Technology: 6 articles
- AI: 3 articles
- Science: 2 articles
- Business: 2 articles
- Finance: 2 articles
- Entertainment: 2 articles
- Health: 1 article

## 🧪 Test Commands

```bash
# Test Feed API
curl http://localhost:3001/api/v1/news/top

# Test with limit
curl "http://localhost:3001/api/v1/news/top?limit=5"

# Get categories
curl http://localhost:3001/api/v1/news/categories

# Get specific article
curl http://localhost:3001/api/v1/news/articles/tech-001

# Test Search API
curl "http://localhost:8000/api/v1/search?q=technology&limit=10"

# Health check
curl http://localhost:3001/health
```

## 🛑 How to Stop Services

### Stop Backend Services

Press `Ctrl+C` in each terminal running:

- Feed Service
- News Search Engine
- Frontend

### Stop Docker Containers

```bash
cd /Users/bheshu/Desktop/QuickNews
docker-compose down
```

Or to keep data and just stop:

```bash
docker-compose stop
```

## 🔄 How to Restart

### Restart Everything

```bash
cd /Users/bheshu/Desktop/QuickNews
./scripts/start-all.sh
```

### Restart Individual Services

**Feed Service:**

```bash
cd services/feed-service
npm run dev
```

**Search Engine:**

```bash
cd services/news-search-engine
source ../../.venv/bin/activate
python main.py
```

**Frontend:**

```bash
cd frontend
npm run dev
```

## 📋 Running Processes

| Process       | PID        | Port  | Status     |
| ------------- | ---------- | ----- | ---------- |
| MongoDB       | Docker     | 27017 | ✅ Healthy |
| Redis         | Docker     | 6379  | ✅ Healthy |
| Feed Service  | Background | 3001  | ✅ Running |
| Search Engine | Background | 8000  | ✅ Running |
| Frontend      | Background | 3000  | ✅ Running |

## 🎯 Next Steps

1. **View the application**: http://localhost:3000
2. **Test the API**: Use the test commands above
3. **Check logs**: View terminal outputs for each service
4. **Add more data**: Run `npm run seed` in feed-service to reset data

---

**Last Updated**: 2026-02-06 14:28:58 NPT
**All systems operational** ✅
