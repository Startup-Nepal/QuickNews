'use client'

import { useInfiniteQuery } from '@tanstack/react-query'
import { useSearchParams } from 'next/navigation'
import { fetchFeed, FeedResponse } from '@/lib/api'
import { NewsCard } from '../molecules/NewsCard'
import { Button } from '../atoms/Button'
import { Search, UserPlus } from 'lucide-react'
import { Suspense, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'

interface NewsFeedProps {
  category?: string | null
}

const NewsFeedContent: React.FC<NewsFeedProps> = ({ category = null }) => {
  const { user } = useAuth()
  const [feedType, setFeedType] = useState<'all' | 'for-you'>('all')
  const searchParams = useSearchParams()

  const search = searchParams.get('q') || ''
  const timeRange = searchParams.get('time') || ''
  const sortBy = searchParams.get('sort') || 'created_at'
  const sortOrder = (searchParams.get('order') as 'asc' | 'desc') || 'desc'

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, status, error, refetch } =
    useInfiniteQuery<FeedResponse, Error>({
      queryKey: [
        'news',
        category || 'all',
        search,
        timeRange,
        sortBy,
        sortOrder,
        feedType,
        user?.followedSources,
        user?.preferences?.language,
      ],
      queryFn: ({ pageParam }) =>
        fetchFeed({
          category: category === 'all' ? null : category,
          cursor: pageParam as string | null,
          limit: 20,
          search: search || undefined,
          timeRange: timeRange || undefined,
          sortBy: sortBy || undefined,
          sortOrder: sortOrder,
          sources:
            feedType === 'for-you' && user?.followedSources?.length
              ? user.followedSources
              : undefined,
          lang: user?.preferences?.language || 'en',
        }),
      getNextPageParam: lastPage => lastPage.meta.next_cursor,
      initialPageParam: null as string | null,
    })

  const articles = data?.pages.flatMap(page => page.data) || []

  if (status === 'pending') {
    return (
      <div className="space-y-6">
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="bg-[#1a0a0a] rounded-2xl border border-rose-900/20 animate-pulse overflow-hidden"
          >
            <div className="h-64 bg-rose-950/10" />
            <div className="p-8 space-y-4">
              <div className="h-8 bg-rose-950/10 rounded-lg w-3/4" />
              <div className="h-4 bg-rose-950/10 rounded w-full" />
              <div className="h-4 bg-rose-950/10 rounded w-5/6" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="text-center py-12 bg-rose-950/5 border border-rose-900/20 rounded-3xl">
        <p className="text-rose-500 mb-4 font-semibold">Error loading feed</p>
        <p className="text-rose-200/50 text-sm">
          {error instanceof Error ? error.message : 'Unknown error'}
        </p>
        <Button onClick={() => refetch()} className="mt-6 border-rose-900/50 text-rose-500">
          Try Again
        </Button>
      </div>
    )
  }

  if (articles.length === 0) {
    return (
      <div className="text-center py-24 bg-rose-950/5 border border-rose-900/20 rounded-3xl flex flex-col items-center">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-rose-950/20 mb-6">
          <Search className="w-10 h-10 text-rose-900" />
        </div>
        <p className="text-rose-200 font-medium text-lg">No matches found locally</p>
        <p className="text-rose-900 text-sm mt-2 mb-6 italic uppercase tracking-wider">
          Try a live search for "{category || 'Nepal'}" to see what's trending now.
        </p>
        <Button
          onClick={() => {
            const params = new URLSearchParams(window.location.search)
            params.set('q', category || 'nepal')
            window.location.search = params.toString()
          }}
          className="rounded-2xl bg-rose-600 hover:bg-rose-500 border-none shadow-[0_0_20px_rgba(225,29,72,0.3)] transition-transform hover:scale-105 active:scale-95"
        >
          Search Latest {category ? `in ${category}` : 'Live Coverage'}
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Feed Type Switcher */}
      <div className="flex items-center gap-2 p-1 bg-[#1a0a0a] border border-rose-900/20 rounded-2xl w-fit">
        <button
          onClick={() => setFeedType('all')}
          className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
            feedType === 'all'
              ? 'bg-rose-500 text-white shadow-lg shadow-rose-600/20'
              : 'text-rose-100/40 hover:text-rose-100'
          }`}
        >
          Explore All
        </button>
        <button
          onClick={() => setFeedType('for-you')}
          className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2 ${
            feedType === 'for-you'
              ? 'bg-rose-500 text-white shadow-lg shadow-rose-600/20'
              : 'text-rose-100/40 hover:text-rose-100'
          }`}
        >
          For You
          {user?.followedSources?.length ? (
            <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
          ) : null}
        </button>
      </div>

      {feedType === 'for-you' && !user && (
        <div className="bg-rose-500/5 border border-rose-500/10 rounded-3xl p-8 text-center">
          <p className="text-rose-100 font-bold mb-2 uppercase tracking-tighter italic">
            Login to Personalize
          </p>
          <p className="text-rose-900/60 text-sm">
            Sign in to follow channels and build your custom news feed.
          </p>
        </div>
      )}

      {feedType === 'for-you' && user && !user.followedSources?.length && (
        <div className="bg-rose-500/5 border border-rose-500/10 rounded-3xl p-12 text-center space-y-4">
          <div className="w-16 h-16 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <UserPlus className="w-8 h-8 text-rose-500" />
          </div>
          <h3 className="text-2xl font-black italic uppercase tracking-tighter text-rose-500">
            Your Feed is Empty
          </h3>
          <p className="text-rose-900/60 font-medium max-w-sm mx-auto">
            Follow news sources to see articles here. Go back to{' '}
            <button onClick={() => setFeedType('all')} className="text-rose-500 underline">
              Explore All
            </button>{' '}
            to find sources.
          </p>
        </div>
      )}

      <div className="space-y-6">
        {articles.map((article, index) => (
          <NewsCard
            key={article.hash_id}
            article={article}
            priority={index < 3} // Prioritize first 3 images
          />
        ))}

        {!hasNextPage && articles.length > 0 && articles.length < 10 && !search && (
          <div className="flex flex-col items-center gap-4 pt-8 bg-rose-500/5 rounded-3xl p-8 border border-rose-500/10">
            <p className="text-rose-100/60 text-sm font-medium">
              Only found {articles.length} locally.
            </p>
            <Button
              onClick={() => {
                const params = new URLSearchParams(window.location.search)
                params.set('q', category || 'nepal')
                window.location.search = params.toString()
              }}
              className="rounded-2xl bg-transparent border-rose-500 text-rose-500 hover:bg-rose-500 hover:text-white"
            >
              Search Latest {category ? `in ${category}` : 'Live Coverage'}
            </Button>
          </div>
        )}

        {hasNextPage && (
          <div className="flex justify-center pt-6">
            <Button
              onClick={() => fetchNextPage()}
              disabled={isFetchingNextPage}
              loading={isFetchingNextPage}
              className="min-w-[200px] rounded-2xl bg-rose-600 hover:bg-rose-500 border-none shadow-[0_0_20px_rgba(225,29,72,0.3)] transition-transform hover:scale-105 active:scale-95"
            >
              {isFetchingNextPage ? 'Brewing more news...' : 'Load More Stories'}
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

export const NewsFeed: React.FC<NewsFeedProps> = props => (
  <Suspense fallback={<div>Loading Search...</div>}>
    <NewsFeedContent {...props} />
  </Suspense>
)
