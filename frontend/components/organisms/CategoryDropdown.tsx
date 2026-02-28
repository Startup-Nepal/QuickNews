'use client'

import React, { useState, useRef, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchCategories } from '@/lib/api'
import { useRouter, usePathname } from 'next/navigation'
import { ChevronDown, Filter } from 'lucide-react'

export const CategoryDropdown: React.FC = () => {
  const router = useRouter()
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
  })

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

  const currentCategorySlug = pathname.split('/').pop() || 'all'
  const categories = data?.data || []

  const formatName = (slug: string) => {
    if (slug === 'all' || slug === 'read') return 'All Categories'
    return slug
      .split('-')
      .map(w => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ')
  }

  const handleCategoryChange = (category: string) => {
    setIsOpen(false)
    if (category === 'all') {
      router.push('/read')
    } else {
      router.push(`/read/${category}`)
    }
  }

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 px-6 py-3 bg-[#1a0a0a] border border-rose-900/20 rounded-2xl hover:border-rose-500/40 transition-all group min-w-[200px]"
      >
        <Filter className="w-4 h-4 text-rose-500" />
        <span className="text-sm font-bold text-rose-100 flex-1 text-left uppercase tracking-wider italic">
          {isLoading ? 'Loading...' : formatName(currentCategorySlug)}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-rose-500/50 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div className="absolute left-0 mt-3 w-64 bg-[#1a0a0a] border border-rose-900/30 rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.7)] py-3 z-[100] animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="px-4 py-2 border-b border-rose-900/10 mb-2">
            <p className="text-[10px] font-black text-rose-900/40 uppercase tracking-[0.2em]">
              Select Genre
            </p>
          </div>

          <div className="space-y-0.5 px-2 max-h-[400px] overflow-y-auto scrollbar-thin scrollbar-thumb-rose-950">
            <button
              onClick={() => handleCategoryChange('all')}
              className={`w-full flex items-center px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                currentCategorySlug === 'all' || currentCategorySlug === 'read'
                  ? 'bg-rose-500 text-white'
                  : 'text-rose-100/60 hover:text-white hover:bg-rose-500/10'
              }`}
            >
              All Categories
            </button>
            {categories.map(slug => (
              <button
                key={slug}
                onClick={() => handleCategoryChange(slug)}
                className={`w-full flex items-center px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                  currentCategorySlug === slug
                    ? 'bg-rose-500 text-white'
                    : 'text-rose-100/60 hover:text-white hover:bg-rose-500/10'
                }`}
              >
                {formatName(slug)}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
