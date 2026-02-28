# Quick Start Guide

Get the news platform running in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- Docker Desktop installed (for MongoDB and Redis)
- npm or yarn

## Step 1: Start Infrastructure

```bash
# Start MongoDB and Redis containers
docker-compose up -d

# Verify containers are running
docker ps
```

You should see `news-mongodb` and `news-redis` containers running.

## Step 2: Install Dependencies

```bash
# Install root dependencies
npm install

# Install feed service dependencies
cd services/feed-service
npm install

# Install frontend dependencies
cd ../../frontend
npm install
```

## Step 3: Configure Environment

```bash
# Copy environment files
cd services/feed-service
cp .env.example .env

cd ../../frontend
cp .env.example .env
```

The default `.env` files should work for local development. If MongoDB or Redis are running on different ports, update the `.env` files accordingly.

## Step 4: Seed Database

```bash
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

## Step 5: Start Services

### Terminal 1 - Backend
```bash
cd services/feed-service
npm run dev
```

You should see:
```
✅ MongoDB connected
✅ Redis connected
🚀 Feed service running on port 3001
```

### Terminal 2 - Frontend
```bash
cd frontend
npm run dev
```

You should see:
```
▲ Next.js 14.0.4
- Local:        http://localhost:3000
```

## Step 6: Access the Application

Open your browser and navigate to:
- **Frontend:** http://localhost:3000
- **API:** http://localhost:3001/api/v1/news/top
- **Health Check:** http://localhost:3001/health

## Testing the API

```bash
# Get feed
curl http://localhost:3001/api/v1/news/top

# Get categories
curl http://localhost:3001/api/v1/news/categories

# Get article by hash_id
curl http://localhost:3001/api/v1/news/articles/tech-001
```

## Troubleshooting

### MongoDB connection error
- Ensure Docker container is running: `docker ps`
- Check MongoDB logs: `docker logs news-mongodb`
- Verify connection string in `.env`

### Redis connection error
- Ensure Docker container is running: `docker ps`
- Check Redis logs: `docker logs news-redis`
- Try connecting manually: `docker exec -it news-redis redis-cli ping`

### Port already in use
- Change ports in `.env` files
- Or stop the service using the port:
  ```bash
  # Find process using port 3001
  lsof -i :3001
  # Kill process
  kill -9 <PID>
  ```

### Frontend can't connect to API
- Verify `NEXT_PUBLIC_API_URL` in `frontend/.env`
- Check CORS settings in `services/feed-service/src/index.ts`
- Ensure backend is running on the correct port

## Next Steps

- Read [ARCHITECTURE.md](./ARCHITECTURE.md) for system design details
- Check [API_CONTRACTS.md](./API_CONTRACTS.md) for API documentation
- Review [IMPLEMENTATION_GUIDE.md](./IMPLEMENTATION_GUIDE.md) for detailed setup

## Development Commands

```bash
# Run all services (if using turbo)
npm run dev

# Build all services
npm run build

# Run tests
npm run test

# Lint code
npm run lint
```

Happy coding! 🚀
