'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { UserPlus, Mail } from 'lucide-react'

export default function RegisterPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const { register } = useAuth()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      return setError('Passwords do not match')
    }

    if (password.length < 8) {
      return setError('Password must be at least 8 characters')
    }

    setLoading(true)

    try {
      await register(username, password)
      router.push('/read')
    } catch (err: any) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleLogin = () => {
    window.location.href = 'http://localhost:3002/api/v1/auth/google'
  }

  return (
    <div className="min-h-screen bg-[#0c0202] flex items-center justify-center px-4">
      <div className="max-w-md w-full py-12">
        {/* Logo */}
        <div className="text-center mb-10">
          <Link href="/read">
            <h1 className="text-4xl font-black text-rose-500 tracking-tighter uppercase italic hover:scale-105 transition-transform inline-block">
              QuickNews
            </h1>
          </Link>
          <p className="text-rose-100/60 mt-2 font-medium">Join the Future of Information</p>
        </div>

        {/* Card */}
        <div className="bg-[#1a0a0a] border border-rose-900/20 rounded-3xl p-8 shadow-2xl backdrop-blur-sm">
          <h2 className="text-2xl font-bold text-rose-100 mb-6 flex items-center gap-3">
            <UserPlus className="w-6 h-6 text-rose-500" />
            Create Account
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-rose-100/90 mb-2 ml-1">
                Username
              </label>
              <input
                type="text"
                required
                className="w-full bg-[#0c0202] border border-rose-900/20 rounded-2xl py-3.5 px-5 text-rose-100 placeholder-white/60 placeholder:text-xs focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500/50 transition-all font-medium"
                placeholder="Choose a unique username"
                value={username}
                onChange={e => setUsername(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-rose-100/90 mb-2 ml-1">
                Password
              </label>
              <input
                type="password"
                required
                className="w-full bg-[#0c0202] border border-rose-900/20 rounded-2xl py-3.5 px-5 text-rose-100 placeholder-white/60 placeholder:text-xs focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500/50 transition-all font-medium"
                placeholder="At least 8 characters"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-rose-100/90 mb-2 ml-1">
                Confirm Password
              </label>
              <input
                type="password"
                required
                className="w-full bg-[#0c0202] border border-rose-900/20 rounded-2xl py-3.5 px-5 text-rose-100 placeholder-white/60 placeholder:text-xs focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500/50 transition-all font-medium"
                placeholder="Repeat your password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
              />
            </div>

            {error && (
              <div className="bg-rose-500/10 border border-rose-500/20 text-rose-500 text-sm py-3 px-4 rounded-xl font-medium animate-pulse">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-rose-600 hover:bg-rose-500 text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-rose-600/20 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed group"
            >
              {loading ? 'Creating Account...' : 'Get Started'}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-rose-900/20"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-[#1a0a0a] px-3 text-white/40 font-bold tracking-widest">
                Or continue with
              </span>
            </div>
          </div>

          {/* Social Auth */}
          <button
            onClick={handleGoogleLogin}
            className="w-full bg-[#0c0202] border border-rose-900/20 hover:border-rose-500/50 text-rose-200 font-semibold py-3.5 rounded-2xl transition-all flex items-center justify-center gap-3 hover:bg-rose-950/10"
          >
            <Mail className="w-5 h-5 text-rose-500" />
            Sign up with Google
          </button>

          <p className="text-center text-rose-100/60 mt-8 font-medium">
            Already have an account?{' '}
            <Link
              href="/login"
              className="text-rose-500 hover:text-rose-400 font-bold transition-colors underline decoration-rose-500/30 underline-offset-4"
            >
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
