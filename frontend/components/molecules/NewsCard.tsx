'use client'

import Image from 'next/image'
import { Article } from '@/lib/api'
import { Timestamp } from '../atoms/Timestamp'
import { Bookmark, Loader2, Check, UserPlus, UserMinus } from 'lucide-react'
import axios from 'axios'
import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'

interface NewsCardProps {
  article: Article
  priority?: boolean
}

export const NewsCard: React.FC<NewsCardProps> = ({ article, priority = false }) => {
  const { user, toggleFollowSource, saveArticle } = useAuth()
  const [isSaving, setIsSaving] = useState(false)
  const [isFollowing, setIsFollowing] = useState(false)

  const [imgError, setImgError] = useState(false)
  const fallbackImages = [
    'https://images.unsplash.com/photo-1504711434969-e33886168f5c?q=80&w=1000',
    'https://images.unsplash.com/photo-1495020689067-958852a7765e?q=80&w=1000',
    'https://images.unsplash.com/photo-1585829365294-118ba986e66e?q=80&w=1000',
    'https://images.unsplash.com/photo-1572949645841-3947a4cd37f1?q=80&w=1000',
  ]
  const charSum = article.hash_id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
  const fallbackImage = fallbackImages[charSum % fallbackImages.length]

  const isFollowed = user?.followedSources?.includes(article.source_name)
  const isPreviouslySaved = user?.savedArticles?.some(a => a.articleId === article.hash_id)

  const handleFollow = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!user) {
      alert('Please login to follow sources')
      return
    }
    setIsFollowing(true)
    await toggleFollowSource(article.source_name)
    setIsFollowing(false)
  }

  const handleSave = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (!user) {
      alert('Please login to save articles')
      return
    }

    if (isPreviouslySaved) return // Already saved

    setIsSaving(true)
    try {
      await saveArticle({
        articleId: article.hash_id,
        title: article.title,
        source: article.source_name,
        url: article.content_url,
        imageUrl: article.image_url,
        publishedAt: article.created_at,
      })
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to save article')
    } finally {
      setIsSaving(false)
    }
  }

  const showGlow = isPreviouslySaved

  return (
    <article className="bg-[#1a0a0a] rounded-2xl border border-rose-900/20 overflow-hidden hover:border-rose-700/40 hover:shadow-[0_0_30px_rgba(225,29,72,0.1)] transition-all duration-500 group">
      <div className="relative h-64 w-full bg-[#2a1010] overflow-hidden">
        <Image
          src={imgError || !article.image_url ? fallbackImage : article.image_url}
          alt={article.title}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-110 grayscale-[30%] group-hover:grayscale-0"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          priority={priority}
          placeholder={article.image_blur_data_url ? 'blur' : 'empty'}
          blurDataURL={article.image_blur_data_url}
          onError={() => setImgError(true)}
          unoptimized={true} // Bypasses Next.js image optimization which can fail for some external domains
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1a0a0a] via-transparent to-transparent opacity-60" />

        {/* Actions overlay */}
        <div className="absolute top-4 right-4 flex flex-col gap-2">
          {/* Bookmark Button */}
          <button
            onClick={handleSave}
            disabled={isSaving}
            className={`p-3 rounded-2xl border transition-all duration-300 backdrop-blur-md ${
              showGlow
                ? 'bg-rose-500 border-rose-500 text-white shadow-[0_0_20px_rgba(225,29,72,0.8)] animate-pulse-subtle'
                : 'bg-[#1a0a0a]/40 border-rose-900/20 text-rose-100/70 hover:bg-rose-500 hover:border-rose-500 hover:text-white'
            }`}
          >
            {isSaving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Bookmark className={`w-4 h-4 ${showGlow ? 'fill-white' : ''}`} />
            )}
          </button>

          {/* Follow Button */}
          <button
            onClick={handleFollow}
            disabled={isFollowing}
            title={isFollowed ? `Unfollow ${article.source_name}` : `Follow ${article.source_name}`}
            className={`p-3 rounded-2xl border transition-all duration-300 backdrop-blur-md ${
              isFollowed
                ? 'bg-emerald-500 border-emerald-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.4)]'
                : 'bg-[#1a0a0a]/40 border-rose-900/20 text-rose-100/70 hover:bg-emerald-500 hover:border-emerald-500 hover:text-white'
            }`}
          >
            {isFollowing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : isFollowed ? (
              <UserMinus className="w-4 h-4" />
            ) : (
              <UserPlus className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      <div className="p-8">
        <h2 className="text-2xl font-bold mb-4 text-rose-50/90 line-clamp-2 leading-tight group-hover:text-rose-400 transition-colors">
          {article.title}
        </h2>

        <p className="text-rose-100/60 mb-8 text-sm line-clamp-3 leading-relaxed font-light">
          {article.summary}
        </p>

        <div className="flex items-center justify-between mt-auto border-t border-rose-900/20 pt-6">
          <div className="flex items-center gap-3 flex-wrap text-[11px] tracking-widest uppercase font-bold text-rose-500/80">
            <span>{article.source_name}</span>
            <span className="text-rose-900/50">•</span>
            <Timestamp date={article.created_at} />
          </div>

          <a
            href={article.content_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-rose-500 hover:text-rose-400 text-sm font-black transition-all flex items-center group/link"
          >
            VIEW FULL
            <span className="ml-2 transform group-hover/link:translate-x-1 transition-transform">
              →
            </span>
          </a>
        </div>
      </div>
    </article>
  )
}
