#!/bin/bash

echo "🔍 Checking News Platform Services..."
echo ""

# Check MongoDB
echo "📦 MongoDB (port 27017):"
if lsof -Pi :27017 -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    echo "   ✅ Running"
else
    echo "   ❌ Not running"
    echo "   💡 Start with: docker compose up -d mongodb"
fi

# Check Redis
echo "📦 Redis (port 6379):"
if lsof -Pi :6379 -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    echo "   ✅ Running"
else
    echo "   ❌ Not running"
    echo "   💡 Start with: docker compose up -d redis"
fi

# Check Backend API
echo "📦 Backend API (port 3001):"
if lsof -Pi :3001 -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    echo "   ✅ Running"
    echo "   🌐 Testing health endpoint..."
    if curl -s http://localhost:3001/health > /dev/null 2>&1; then
        echo "   ✅ Health check passed"
    else
        echo "   ⚠️  Port in use but health check failed"
    fi
else
    echo "   ❌ Not running"
    echo "   💡 Start with: cd services/feed-service && npm run dev"
fi

# Check Frontend
echo "📦 Frontend (port 3000):"
if lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    echo "   ✅ Running"
else
    echo "   ❌ Not running"
    echo "   💡 Start with: cd frontend && npm run dev"
fi

echo ""
echo "📋 Summary:"
echo "   - MongoDB: $(lsof -Pi :27017 -sTCP:LISTEN -t >/dev/null 2>&1 && echo '✅' || echo '❌')"
echo "   - Redis: $(lsof -Pi :6379 -sTCP:LISTEN -t >/dev/null 2>&1 && echo '✅' || echo '❌')"
echo "   - Backend: $(lsof -Pi :3001 -sTCP:LISTEN -t >/dev/null 2>&1 && echo '✅' || echo '❌')"
echo "   - Frontend: $(lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null 2>&1 && echo '✅' || echo '❌')"
