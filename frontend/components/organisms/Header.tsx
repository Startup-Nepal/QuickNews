'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { Search, Calendar, X, SortAsc, SortDesc, Menu, User, LogOut } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import Link from 'next/link'
import { ProfileDropdown } from './ProfileDropdown'
import { SettingsDropdown } from './SettingsDropdown'

const HeaderContent = () => {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { user, logout, translation } = useAuth()

  const [search, setSearch] = useState(searchParams.get('q') || '')
  const [timeRange, setTimeRange] = useState(searchParams.get('time') || '')
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'created_at')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>(
    (searchParams.get('order') as 'asc' | 'desc') || 'desc'
  )
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  // Update URL when filters change
  useEffect(() => {
    if (pathname !== '/read') return // Only update filters on /read page

    const params = new URLSearchParams(searchParams)
    if (search) params.set('q', search)
    else params.delete('q')

    if (timeRange) params.set('time', timeRange)
    else params.delete('time')

    params.set('sort', sortBy)
    params.set('order', sortOrder)

    const timer = setTimeout(() => {
      router.push(`${pathname}?${params.toString()}`)
    }, 300)

    return () => clearTimeout(timer)
  }, [search, timeRange, sortBy, sortOrder, pathname])

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' })
    } else {
      router.push('/read')
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
      }, 100)
    }
    setIsMenuOpen(false)
  }

  return (
    <header className="bg-[#0c0202]/90 backdrop-blur-xl border-b border-rose-900/30 sticky top-0 z-50 transition-all duration-500 shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-6">
          {/* Logo */}
          <div className="flex-shrink-0 cursor-pointer" onClick={() => router.push('/read')}>
            <h1 className="text-2xl lg:text-3xl font-black text-rose-500 tracking-tighter uppercase italic hover:scale-105 transition-transform">
              QuickNews
            </h1>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-8">
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="text-sm font-bold text-rose-100/70 hover:text-rose-500 transition-colors uppercase tracking-widest"
            >
              {translation.home}
            </button>

            <button
              onClick={() => scrollToSection('feedback')}
              className="text-sm font-bold text-rose-100/70 hover:text-rose-500 transition-colors uppercase tracking-widest"
            >
              {translation.feedback}
            </button>
          </nav>

          {/* Search Bar (Desktop) */}
          <div className="hidden md:flex flex-1 max-w-md relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-rose-800 group-focus-within:text-rose-500 transition-colors w-4 h-4" />
            <input
              type="text"
              placeholder={translation.searchNews}
              className="w-full bg-[#1a0a0a] border border-rose-900/10 rounded-xl py-2 pl-10 pr-10 text-rose-100 placeholder-rose-900/30 focus:outline-none focus:ring-1 focus:ring-rose-500/30 transition-all text-sm font-medium"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          {/* Auth & Mobile Menu */}
          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-2">
                <div className="hidden lg:block">
                  <ProfileDropdown />
                </div>
                <div className="hidden sm:block">
                  <SettingsDropdown />
                </div>
              </div>
            ) : (
              <div className="hidden lg:flex items-center gap-3">
                <Link
                  href="/login"
                  className="text-sm font-bold text-rose-100 hover:text-rose-500 transition-colors px-4 py-2"
                >
                  {translation.login}
                </Link>
                <Link
                  href="/register"
                  className="text-sm font-bold bg-rose-600 hover:bg-rose-500 text-white px-5 py-2 rounded-xl transition-all shadow-lg shadow-rose-600/20"
                >
                  {translation.signUp}
                </Link>
              </div>
            )}

            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="lg:hidden p-2 text-rose-500 hover:bg-rose-500/10 rounded-xl transition-all"
            >
              {isMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="lg:hidden mt-4 pb-4 space-y-4 animate-in slide-in-from-top duration-300">
            <div className="md:hidden relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-rose-800 w-4 h-4" />
              <input
                type="text"
                placeholder={translation.searchNews}
                className="w-full bg-[#1a0a0a] border border-rose-900/10 rounded-xl py-3 pl-10 pr-10 text-rose-100 text-sm"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <nav className="flex flex-col gap-2">
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="text-left py-2 px-4 text-rose-100 hover:bg-rose-500/10 rounded-xl font-bold uppercase tracking-wider text-xs"
              >
                {translation.home}
              </button>

              <button
                onClick={() => scrollToSection('feedback')}
                className="text-left py-2 px-4 text-rose-100 hover:bg-rose-500/10 rounded-xl font-bold uppercase tracking-wider text-xs"
              >
                {translation.feedback}
              </button>
            </nav>
            <div className="h-px bg-rose-900/20" />
            {user ? (
              <div className="flex items-center justify-between px-4">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <User className="w-5 h-5 text-rose-500" />
                    <span className="font-bold text-rose-100 uppercase tracking-tighter italic">
                      {user.username}
                    </span>
                  </div>
                  <SettingsDropdown />
                </div>
                <button
                  onClick={logout}
                  className="text-rose-500 font-bold uppercase text-xs tracking-widest"
                >
                  {translation.signOut}
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2 px-2">
                <Link
                  href="/login"
                  onClick={() => setIsMenuOpen(false)}
                  className="w-full text-center py-3 text-rose-100 font-bold border border-rose-900/20 rounded-xl uppercase text-xs"
                >
                  {translation.login}
                </Link>
                <Link
                  href="/register"
                  onClick={() => setIsMenuOpen(false)}
                  className="w-full text-center py-3 bg-rose-600 text-white font-bold rounded-xl uppercase text-xs"
                >
                  {translation.signUp}
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  )
}

export const Header = () => (
  <Suspense fallback={<div className="h-20 bg-[#0c0202]"></div>}>
    <HeaderContent />
  </Suspense>
)
