'use client'

import { useQuery } from '@tanstack/react-query'
import { fetchCategories } from '@/lib/api'
import { Chip } from '../atoms/Chip'
import { useRouter, usePathname } from 'next/navigation'

export const CategorySidebar: React.FC = () => {
  const router = useRouter()
  const pathname = usePathname()

  const { data, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
  })

  const currentCategory = pathname.split('/').pop() || 'all'

  const handleCategoryChange = (category: string) => {
    if (category === 'all') {
      router.push('/read')
    } else {
      router.push(`/read/${category}`)
    }
  }

  if (isLoading) {
    return (
      <aside className="space-y-4">
        <div className="h-6 bg-rose-950/20 rounded-lg w-1/2 animate-pulse mb-6" />
        <div className="space-y-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-10 bg-rose-950/10 rounded-xl animate-pulse" />
          ))}
        </div>
      </aside>
    )
  }

  const categories = data?.data || []

  const formatName = (slug: string) =>
    slug
      .split('-')
      .map(w => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ')

  return (
    <aside className="space-y-6">
      <div className="px-4">
        <h2 className="text-xs font-bold text-rose-900/50 uppercase tracking-[0.2em] mb-4">
          Discover
        </h2>
        <div className="space-y-2">
          <Chip
            label="All Stories"
            active={currentCategory === 'all' || currentCategory === 'read'}
            onClick={() => handleCategoryChange('all')}
          />
          {categories.map(slug => (
            <Chip
              key={slug}
              label={formatName(slug)}
              active={currentCategory === slug}
              onClick={() => handleCategoryChange(slug)}
            />
          ))}
        </div>
      </div>
    </aside>
  )
}
