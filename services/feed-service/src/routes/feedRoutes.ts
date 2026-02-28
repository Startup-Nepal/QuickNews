import { Router } from 'express'
import { newsController } from '../controllers/NewsController'

const router = Router()

/**
 * 1. Fetch News Feed
 * GET /api/v1/news/top
 * Cache-first, Cursor-based pagination
 */
router.get('/top', newsController.getFeed)

/**
 * 2. Fetch Categories
 * GET /api/v1/categories
 */
router.get('/categories', newsController.getCategories)

/**
 * 3. Track Impression (Analytics)
 * POST /api/v1/analytics/impression
 * Fire-and-forget, Async processing
 */
router.post('/analytics/impression', newsController.trackImpression)

/**
 * 4. User Feedback
 * POST /api/v1/news/feedback
 */
router.post('/feedback', newsController.submitFeedback)

export default router
