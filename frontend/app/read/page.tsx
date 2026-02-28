'use client'

import { NewsFeed } from '@/components/organisms/NewsFeed'
import { Header } from '@/components/organisms/Header'
import { SidebarAds } from '@/components/organisms/SidebarAds'
import { CategoryDropdown } from '@/components/organisms/CategoryDropdown'
import { useAuth } from '@/contexts/AuthContext'

export default function ReadPage() {
  const { translation } = useAuth()

  return (
    <div className="min-h-screen bg-[#0c0202]">
      <Header />

      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Sidebar - Ads Section */}
          <div className="hidden lg:block w-72 flex-shrink-0 sticky top-24 self-start h-[calc(100vh-6rem)] overflow-y-auto pr-2 scrollbar-none">
            <SidebarAds />
          </div>

          {/* Feed */}
          <div className="flex-1 max-w-4xl space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-rose-900/10">
              <div>
                <h1 className="text-3xl font-black text-rose-100 italic uppercase tracking-tighter">
                  {translation.latestStories.split(' ')[0]}{' '}
                  <span className="text-rose-500">
                    {translation.latestStories.split(' ').slice(1).join(' ')}
                  </span>
                </h1>
                <p className="text-rose-100/40 text-xs font-bold uppercase tracking-widest mt-1">
                  {translation.curatedIntelligence}
                </p>
              </div>

              <CategoryDropdown />
            </div>

            <NewsFeed category={null} />
          </div>
        </div>
      </main>
    </div>
  )
}
