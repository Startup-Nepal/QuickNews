import express from 'express'
import {
  getUserProfile,
  getMyProfile,
  updateProfile,
  saveArticle,
  removeSavedArticle,
  toggleFollow,
  toggleFollowSource,
  updatePreferences,
  rateApp,
  deleteAccount,
} from '../controllers/userController'
import { protect } from '../middleware/auth'

import rateLimit from 'express-rate-limit'

const router = express.Router()

// Stricter rate limit for profile updates
const profileUpdateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // Max 10 updates per hour
  message: { success: false, message: 'Too many profile updates, please try again later' },
})

// Profile routes
router.get('/me', protect, getMyProfile)
router.get('/profile/:id', getUserProfile)
router.put('/profile', protect, profileUpdateLimiter, updateProfile)

// Saved articles routes
router.post('/saved', protect, saveArticle)
router.delete('/saved/:articleId', protect, removeSavedArticle)

// Follow routes
router.post('/follow/:id', protect, toggleFollow)
router.post('/follow-source', protect, toggleFollowSource)

// Settings & Preferences routes
router.put('/preferences', protect, updatePreferences)
router.post('/rate', protect, rateApp)
router.delete('/account', protect, deleteAccount)

export default router
