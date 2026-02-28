# News Aggregation Platform

A scalable, high-performance news aggregation platform built with modern web technologies.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start infrastructure (MongoDB, Redis)
docker-compose up -d

# Seed database
cd services/feed-service
npm run seed

# Start all services
npm run dev
```

## 📁 Project Structure

```
news-platform/
├── frontend/              # Next.js frontend
├── services/             # Microservices
│   ├── feed-service/     # Feed API
│   ├── cms-service/      # CMS API
│   └── bff/             # Backend-for-Frontend
├── shared/              # Shared code
└── infrastructure/      # Docker, K8s configs
```

## 📚 Documentation

- [Architecture](./docs/ARCHITECTURE.md)
- [API Contracts](./docs/API_CONTRACTS.md)
- [Implementation Guide](./docs/IMPLEMENTATION_GUIDE.md)

## 🛠️ Tech Stack

- **Frontend:** Next.js 14, React 18, Tailwind CSS
- **Backend:** Node.js, Express, TypeScript
- **Databases:** MongoDB, Redis, Elasticsearch
- **Infrastructure:** Docker, Kubernetes
