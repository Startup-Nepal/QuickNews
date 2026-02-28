import dotenv from 'dotenv'
dotenv.config()

import express from 'express'
import mongoose from 'mongoose'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import cookieParser from 'cookie-parser'
import passport from 'passport'
import authRoutes from './routes/authRoutes'
import userRoutes from './routes/userRoutes'

const app = express()
const PORT = process.env.PORT || 3002

// Request Logging Middleware
app.use((req, res, next) => {
  console.log(`[Auth] ${req.method} ${req.url}`)
  next()
})

// app.use(helmet())
app.use(cookieParser())
app.use(express.json())
app.use(passport.initialize())

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true,
  })
)

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 mins
  max: 200, // max 200 requests per window
  message: { success: false, message: 'Too many requests' },
})
app.use('/api/v1', limiter) // Apply to all API routes

// Routes
app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/user', userRoutes)

// Database Connection
mongoose
  .connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/news')
  .then(() => console.log('✅ Auth Service: MongoDB Connected'))
  .catch(err => console.error('❌ MongoDB Connection Error:', err))

app.listen(PORT, () => {
  console.log(`🚀 Auth Service running on port ${PORT}`)
})
