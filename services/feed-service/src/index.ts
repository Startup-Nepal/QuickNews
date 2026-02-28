import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import dotenv from 'dotenv'
import compression from 'compression'
import rateLimit from 'express-rate-limit'
import feedRoutes from './routes/feedRoutes'
import { getRedisClient } from './utils/cache'
import { startNewsCollectionJob } from './tasks/NewsCollector'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3001

// 1. Performance: Gzip Compression
app.use(compression())

// 2. Safety: Rate Limiting (Basic)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per window
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: { code: 'TOO_MANY_REQUESTS', message: 'Too many requests, please try again later.' },
  },
})
app.use('/api/', limiter)

// 3. Middlewares
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true,
  })
)
app.use(express.json())

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'feed-service' })
})

// 4. API Routes
app.use('/api/v1/news', feedRoutes)
app.use('/api/v1/categories', (req, res, next) => {
  // Redirect /api/v1/categories to the feedRoutes handler
  // since the user requested /api/v1/categories specifically
  req.url = '/categories'
  feedRoutes(req, res, next)
})

// 5. Global Error Handling
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('[Global Error]:', err)
  res.status(err.status || 500).json({
    success: false,
    error: {
      code: err.code || 'INTERNAL_ERROR',
      message: err.message || 'Internal server error',
    },
  })
})

// 6. DB Connections
mongoose
  .connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/news')
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => {
    console.error('❌ MongoDB connection error:', err)
    process.exit(1)
  })

getRedisClient()
  .then(() => console.log('✅ Redis connected'))
  .catch(err => console.error('❌ Redis connection error:', err))

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Feed service running on port ${PORT}`)
  console.log(`📡 API available at http://localhost:${PORT}/api/v1/news`)

  // Start background tasks
  startNewsCollectionJob()
})
