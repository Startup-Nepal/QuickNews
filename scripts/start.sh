#!/bin/bash

echo "🚀 Starting News Platform..."
echo ""

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: Please run this script from the project root directory"
    exit 1
fi

# Check if Docker is available
if command -v docker &> /dev/null; then
    echo "📦 Starting Docker containers (MongoDB & Redis)..."
    docker compose up -d 2>/dev/null || docker-compose up -d 2>/dev/null
    
    if [ $? -eq 0 ]; then
        echo "✅ Docker containers started"
        sleep 2
    else
        echo "⚠️  Docker compose failed. Trying alternative methods..."
    fi
else
    echo "⚠️  Docker not found. Please ensure MongoDB and Redis are running manually."
fi

# Check if backend .env exists
if [ ! -f "services/feed-service/.env" ]; then
    echo "📝 Creating backend .env file..."
    cp services/feed-service/.env.example services/feed-service/.env
    echo "✅ Created services/feed-service/.env"
fi

# Check if frontend .env.local exists
if [ ! -f "frontend/.env.local" ]; then
    echo "📝 Creating frontend .env.local file..."
    echo "NEXT_PUBLIC_API_URL=http://localhost:3001" > frontend/.env.local
    echo "✅ Created frontend/.env.local"
fi

echo ""
echo "📋 Next steps:"
echo ""
echo "1. Start Backend (Terminal 1):"
echo "   cd services/feed-service"
echo "   npm install  # if not done"
echo "   npm run seed  # seed database"
echo "   npm run dev"
echo ""
echo "2. Start Frontend (Terminal 2):"
echo "   cd frontend"
echo "   npm install  # if not done"
echo "   npm run dev"
echo ""
echo "3. Open browser:"
echo "   http://localhost:3000"
echo ""
echo "💡 To check service status, run: ./scripts/check-services.sh"
