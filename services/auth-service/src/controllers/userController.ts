import { Request, Response } from 'express'
import User from '../models/User'
import Rating from '../models/Rating'
const mongoSanitize = require('mongo-sanitize')

// @desc    Get user profile
// @route   GET /api/v1/user/profile/:id
// @access  Public (sensitive info protected)
export const getUserProfile = async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.params.id)
      .select('username avatar bio followers following createdAt')
      .populate('followers', 'username avatar')
      .populate('following', 'username avatar')

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' })
    }

    res.status(200).json({ success: true, data: user })
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// @desc    Get current user profile (with saved news)
// @route   GET /api/v1/user/me
// @access  Private
export const getMyProfile = async (req: Request, res: Response) => {
  try {
    const user = await User.findById((req as any).user.id)
      .populate('followers', 'username avatar')
      .populate('following', 'username avatar')

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' })
    }

    res.status(200).json({ success: true, data: user })
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// @desc    Update user profile
// @route   PUT /api/v1/user/profile
// @access  Private
export const updateProfile = async (req: Request, res: Response) => {
  try {
    const { bio, userLocation, avatar, preferredLanguage } = mongoSanitize(req.body)

    const updateData: any = { bio, userLocation, avatar }
    if (preferredLanguage) updateData.preferredLanguage = preferredLanguage

    const user = await User.findByIdAndUpdate((req as any).user.id, updateData, {
      new: true,
      runValidators: true,
    })

    res.status(200).json({ success: true, data: user })
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// @desc    Save news article
// @route   POST /api/v1/user/saved
// @access  Private
export const saveArticle = async (req: Request, res: Response) => {
  try {
    const { articleId, title, source, url, imageUrl, publishedAt } = req.body

    const user = await User.findById((req as any).user.id)
    if (!user) return res.status(404).json({ success: false, message: 'User not found' })

    // Check if already saved
    const isAlreadySaved = user.savedArticles.some(a => a.articleId === articleId)
    if (isAlreadySaved) {
      return res.status(400).json({ success: false, message: 'Article already saved' })
    }

    user.savedArticles.push({
      articleId,
      title,
      source,
      url,
      imageUrl,
      publishedAt,
      savedAt: new Date(),
    })

    await user.save()
    res.status(200).json({ success: true, data: user.savedArticles })
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// @desc    Remove saved article
// @route   DELETE /api/v1/user/saved/:articleId
// @access  Private
export const removeSavedArticle = async (req: Request, res: Response) => {
  try {
    const user = await User.findById((req as any).user.id)
    if (!user) return res.status(404).json({ success: false, message: 'User not found' })

    user.savedArticles = user.savedArticles.filter(a => a.articleId !== req.params.articleId)

    await user.save()
    res.status(200).json({ success: true, data: user.savedArticles })
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// @desc    Toggle follow user
// @route   POST /api/v1/user/follow/:id
// @access  Private
export const toggleFollow = async (req: Request, res: Response) => {
  try {
    const targetUserId = req.params.id
    const currentUserId = (req as any).user.id

    if (targetUserId === currentUserId) {
      return res.status(400).json({ success: false, message: 'You cannot follow yourself' })
    }

    const targetUser = await User.findById(targetUserId)
    const currentUser = await User.findById(currentUserId)

    if (!targetUser || !currentUser) {
      return res.status(404).json({ success: false, message: 'User not found' })
    }

    const isFollowing = currentUser.following.includes(targetUser._id as any)

    if (isFollowing) {
      // Unfollow
      currentUser.following = currentUser.following.filter(id => id.toString() !== targetUserId)
      targetUser.followers = targetUser.followers.filter(id => id.toString() !== currentUserId)
    } else {
      // Follow
      currentUser.following.push(targetUser._id as any)
      targetUser.followers.push(currentUser._id as any)
    }

    await currentUser.save()
    await targetUser.save()

    res.status(200).json({ success: true, isFollowing: !isFollowing })
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// @desc    Toggle follow source/channel
// @route   POST /api/v1/user/follow-source
// @access  Private
export const toggleFollowSource = async (req: Request, res: Response) => {
  try {
    const { sourceName } = req.body
    const currentUserId = (req as any).user.id

    if (!sourceName) {
      return res.status(400).json({ success: false, message: 'Source name is required' })
    }

    const user = await User.findById(currentUserId)
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' })
    }

    const isFollowing = user.followedSources.includes(sourceName)

    if (isFollowing) {
      user.followedSources = user.followedSources.filter(s => s !== sourceName)
    } else {
      user.followedSources.push(sourceName)
    }

    await user.save()

    res.status(200).json({
      success: true,
      isFollowing: !isFollowing,
      followedSources: user.followedSources,
    })
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// @desc    Update user preferences
// @route   PUT /api/v1/user/preferences
// @access  Private
export const updatePreferences = async (req: Request, res: Response) => {
  try {
    const { textSize, language, notificationsEnabled, notificationsExpiry } = mongoSanitize(
      req.body
    )

    const user = await User.findById((req as any).user.id)
    if (!user) return res.status(404).json({ success: false, message: 'User not found' })

    if (!user.preferences) {
      user.preferences = {
        textSize: 'medium',
        language: 'en',
        notificationsEnabled: true,
        notificationsExpiry: null,
      }
    }

    if (textSize) user.preferences.textSize = textSize
    if (language) {
      user.preferences.language = language
      user.preferredLanguage = language as any
    }
    if (notificationsEnabled !== undefined)
      user.preferences.notificationsEnabled = notificationsEnabled
    if (notificationsExpiry !== undefined)
      user.preferences.notificationsExpiry = notificationsExpiry

    await user.save()
    res.status(200).json({ success: true, data: user.preferences })
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// @desc    Rate the application
// @route   POST /api/v1/user/rate
// @access  Private
export const rateApp = async (req: Request, res: Response) => {
  try {
    const { rating, feedback } = mongoSanitize(req.body)
    const userId = (req as any).user.id

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'Invalid rating' })
    }

    // Check if user already rated
    const existingRating = await Rating.findOne({ user: userId })
    if (existingRating) {
      return res.status(400).json({ success: false, message: 'You have already rated the app' })
    }

    await Rating.create({
      user: userId,
      rating,
      feedback,
    })

    res.status(201).json({ success: true, message: 'Thank you for your feedback!' })
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// @desc    Delete user account
// @route   DELETE /api/v1/user/account
// @access  Private
export const deleteAccount = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id

    const user = await User.findByIdAndDelete(userId)
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' })
    }

    await Rating.deleteOne({ user: userId })

    res.cookie('token', 'none', {
      expires: new Date(Date.now() + 10 * 1000),
      httpOnly: true,
    })

    res.status(200).json({ success: true, message: 'Account deleted successfully' })
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message })
  }
}
