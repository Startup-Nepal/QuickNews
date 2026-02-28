import express from 'express'
import { register, login, logout, getMe } from '../controllers/authController'
import { protect } from '../middleware/auth'
import passport from 'passport'
import jwt from 'jsonwebtoken'
import '../utils/passport' // Initialize passport strategy

const router = express.Router()

router.post('/register', register)
router.post('/login', login)
router.get('/logout', logout)
router.get('/me', protect, getMe)

/**
 * @route   GET /api/v1/auth/google
 * @desc    Initiate Google OAuth flow
 * @access  Public
 * @note    Uses prompt: 'select_account' to always show the Google account chooser
 */
router.get(
  '/google',
  passport.authenticate('google', {
    scope: ['profile', 'email'],
    session: false,
    prompt: 'select_account', // Forces Google to show the account selector
    accessType: 'offline', // Request offline access if needed for refreshing tokens
  })
)

/**
 * @route   GET /api/v1/auth/google/callback
 * @desc    Handle Google OAuth callback
 * @access  Public
 */
router.get(
  '/google/callback',
  passport.authenticate('google', {
    failureRedirect: '/login?error=oauth_failed',
    session: false,
  }),
  (req, res) => {
    try {
      // 1. Validate User Exists
      const user = req.user as any
      if (!user) {
        return res.redirect('/login?error=auth_failed')
      }

      // 2. Generate Secure Token
      const token = jwt.sign({ id: user._id }, (process.env.JWT_SECRET || 'secret') as string, {
        expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as any,
      })

      // 3. Set Secure HTTP-Only Cookie
      res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      })

      // 4. Redirect to Frontend
      const redirectUrl = `${process.env.CORS_ORIGIN || 'http://localhost:3000'}/read`
      console.log(`[OAuth] Successful login for ${user.email}, redirecting to ${redirectUrl}`)
      res.redirect(redirectUrl)
    } catch (error) {
      console.error('[OAuth] Token generation error:', error)
      res.redirect('/login?error=server_error')
    }
  }
)

export default router
