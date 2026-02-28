'use client'

import React, { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { User, LogOut, Heart, Users, Edit3, Bookmark, ChevronDown } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'

export const ProfileDropdown: React.FC = () => {
  const { user, logout } = useAuth()
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Close on Escape key
  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false)
    }
    document.addEventListener('keydown', handleEsc)
    return () => document.removeEventListener('keydown', handleEsc)
  }, [])

  if (!user) return null

  const menuItems = [
    { label: 'My Profile', icon: User, href: '/profile' },
    { label: 'Following', icon: Users, href: '/profile?tab=following' },
    { label: 'Saved', icon: Bookmark, href: '/profile?tab=saved' },
    { label: 'Edit Profile', icon: Edit3, href: '/profile?tab=edit' },
    { label: 'Followers', icon: Heart, href: '/profile?tab=followers' },
  ]

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 bg-rose-500/10 border border-rose-500/20 rounded-full hover:bg-rose-500/20 transition-all group"
      >
        <div className="w-6 h-6 rounded-full bg-rose-500 flex items-center justify-center text-[10px] font-black text-white uppercase italic">
          {user.username.charAt(0)}
        </div>
        <span className="text-xs font-bold text-rose-100 hidden sm:inline-block">
          {user.username}
        </span>
        <ChevronDown
          className={`w-3 h-3 text-rose-500 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-3 w-64 bg-[#1a0a0a] border border-rose-900/30 rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.7)] py-3 z-[100] animate-in fade-in slide-in-from-top-2 duration-200">
          {/* Decorative Arrow */}
          <div className="absolute -top-1.5 right-6 w-3 h-3 bg-[#1a0a0a] border-l border-t border-rose-900/30 rotate-45" />

          <div className="px-4 py-3 border-b border-rose-900/10 mb-2">
            <p className="text-xs font-bold text-rose-900/40 uppercase tracking-widest mb-1">
              Signed in as
            </p>
            <p className="text-sm font-bold text-rose-100 truncate">{user.username}</p>
          </div>

          <div className="space-y-0.5 px-2">
            {menuItems.map(item => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium text-rose-100/70 hover:text-white hover:bg-rose-500/10 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <item.icon className="w-4 h-4 text-rose-500/50 group-hover:text-rose-500 transition-colors" />
                  {item.label}
                </div>
                {item.label === 'Following' &&
                  user.followedSources?.length > 0 &&
                  !pathname.startsWith('/profile') && (
                    <span className="bg-rose-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-lg shadow-rose-600/20">
                      {user.followedSources.length}
                    </span>
                  )}
              </Link>
            ))}
          </div>

          <div className="mt-2 pt-2 border-t border-rose-900/10 px-2">
            <button
              onClick={() => {
                setIsOpen(false)
                logout()
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-rose-500 hover:bg-rose-500/10 transition-all group"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
