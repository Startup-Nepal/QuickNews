import { Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import User from '../models/User'
const mongo_sanitize = require('mongo-sanitize')

const generateToken = (userId: any) => {
  return jwt.sign({ id: userId }, (process.env.JWT_SECRET || 'secret') as string, {
    expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as any,
  })
}

export const register = async (req: Request, res: Response) => {
  try {
    const body = req.body
    const { username, password } = mongo_sanitize(body)
    console.log(`[Auth] Registration attempt for: ${username}`)

    if (!username || !password) {
      return res
        .status(400)
        .json({ success: false, message: 'Please provide username and password' })
    }

    const existingUser = await User.findOne({ username })
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Username already exists' })
    }

    const user = await User.create({ username, password })
    const token = generateToken(user._id)

    // Set cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })

    res.status(201).json({
      success: true,
      data: {
        id: user._id,
        username: user.username,
        role: user.role,
        followedSources: user.followedSources || [],
        savedArticles: user.savedArticles || [],
      },
    })
  } catch (error: any) {
    console.error('[Auth] Registration Error:', error)
    // Handle specific Mongoose validation errors
    if (error.name === 'ValidationError') {
      const message = Object.values(error.errors)
        .map((val: any) => val.message)
        .join(', ')
      return res.status(400).json({ success: false, message })
    }
    // Handle duplicate key errors
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'Username or email already exists' })
    }
    res
      .status(500)
      .json({ success: false, message: 'Registration failed. Please try again later.' })
  }
}

export const login = async (req: Request, res: Response) => {
  try {
    const { username, password } = mongo_sanitize(req.body)
    console.log(`[Auth] Login attempt for: ${username}`)

    if (!username || !password) {
      return res
        .status(400)
        .json({ success: false, message: 'Please provide username and password' })
    }

    const user = await User.findOne({ username }).select('+password')
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' })
    }

    const token = generateToken(user._id)

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })

    res.status(200).json({
      success: true,
      data: {
        id: user._id,
        username: user.username,
        role: user.role,
        followedSources: user.followedSources || [],
        savedArticles: user.savedArticles || [],
      },
    })
  } catch (error: any) {
    console.error('[Auth] Login Error:', error)
    res.status(500).json({ success: false, message: 'Login failed. Please try again.' })
  }
}

export const logout = (req: Request, res: Response) => {
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
  })
  res.status(200).json({ success: true, message: 'Logged out' })
}

export const getMe = async (req: Request, res: Response) => {
  try {
    const user = await User.findById((req as any).user.id)
    res.status(200).json({
      success: true,
      data: user,
    })
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message })
  }
}
