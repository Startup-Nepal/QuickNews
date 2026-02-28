#!/bin/bash
# Start all services in the background and redirect output to logs

# Load environment variables if necessary
echo "Starting Auth Service..."
cd services/auth-service && npm run dev > ../../auth_service.log 2>&1 &
echo $! > ../../auth_service.pid
cd ../..

echo "Starting Feed Service..."
cd services/feed-service && npm run dev > ../../feed_service.log 2>&1 &
echo $! > ../../feed_service.pid
cd ../..

echo "Starting News Search Engine..."
cd services/news-search-engine && source ../../.venv/bin/activate && python main.py > ../../search_engine.log 2>&1 &
echo $! > ../../search_engine.pid
cd ../..

echo "Starting Frontend..."
cd frontend && npm run dev > ../frontend.log 2>&1 &
echo $! > ../frontend.pid
cd ..

echo "All services started in the background."
