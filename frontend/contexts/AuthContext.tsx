'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'
import axios from 'axios'
import { translations, Translations, Language } from '@/lib/translations'

interface User {
  id: string
  username: string
  role: string
  followedSources: string[]
  bio?: string
  savedArticles?: { articleId: string }[]
  preferences?: {
    textSize: 'small' | 'medium' | 'large'
    language: Language
    notificationsEnabled: boolean
    notificationsExpiry: string | null
  }
}

interface AuthContextType {
  user: User | null
  loading: boolean
  translation: Translations
  login: (username: string, password: string) => Promise<void>
  register: (username: string, password: string) => Promise<void>
  logout: () => Promise<void>
  toggleFollowSource: (sourceName: string) => Promise<void>
  saveArticle: (article: any) => Promise<void>
  updatePreferences: (prefs: any) => Promise<void>
  rateApp: (rating: number, feedback?: string) => Promise<void>
  deleteAccount: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const AUTH_API_URL = process.env.NEXT_PUBLIC_AUTH_API_URL || 'http://localhost:3002/api/v1'

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const api = axios.create({
    baseURL: AUTH_API_URL,
    withCredentials: true,
  })

  useEffect(() => {
    checkUser()
  }, [])

  const checkUser = async () => {
    try {
      const { data } = await api.get('/auth/me')
      if (data.success) {
        setUser(data.data)
        if (data.data.preferences?.textSize) {
          document.documentElement.setAttribute('data-text-size', data.data.preferences.textSize)
        }
      }
    } catch (err) {
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  const login = async (username: string, password: string) => {
    const { data } = await api.post('/auth/login', { username, password })
    if (data.success) {
      setUser(data.data)
    }
  }

  const register = async (username: string, password: string) => {
    const { data } = await api.post('/auth/register', { username, password })
    if (data.success) {
      setUser(data.data)
    }
  }

  const logout = async () => {
    await api.get('/auth/logout')
    setUser(null)
  }

  const toggleFollowSource = async (sourceName: string) => {
    try {
      const { data } = await api.post('/user/follow-source', { sourceName })
      if (data.success && user) {
        setUser({ ...user, followedSources: data.followedSources })
      }
    } catch (err) {
      console.error('Error toggling follow source:', err)
    }
  }

  const saveArticle = async (article: any) => {
    try {
      const { data } = await api.post('/user/saved', article)
      if (data.success && user) {
        // Find existing or update
        const existing = user.savedArticles || []
        if (!existing.some(a => a.articleId === article.articleId)) {
          setUser({ ...user, savedArticles: [...existing, { articleId: article.articleId }] })
        }
      }
    } catch (err) {
      console.error('Error saving article:', err)
      throw err
    }
  }

  const updatePreferences = async (prefs: any) => {
    try {
      const { data } = await api.put('/user/preferences', prefs)
      if (data.success && user) {
        setUser({ ...user, preferences: data.data })

        // Apply text size globally via CSS variable if needed
        if (prefs.textSize) {
          document.documentElement.setAttribute('data-text-size', prefs.textSize)
        }
      }
    } catch (err) {
      console.error('Error updating preferences:', err)
      throw err
    }
  }

  const rateApp = async (rating: number, feedback?: string) => {
    try {
      await api.post('/user/rate', { rating, feedback })
    } catch (err) {
      console.error('Error rating app:', err)
      throw err
    }
  }

  const deleteAccount = async () => {
    try {
      await api.delete('/user/account')
      setUser(null)
    } catch (err) {
      console.error('Error deleting account:', err)
      throw err
    }
  }

  const translation = translations[user?.preferences?.language || 'en'] || translations.en

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        translation,
        login,
        register,
        logout,
        toggleFollowSource,
        saveArticle,
        updatePreferences,
        rateApp,
        deleteAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
