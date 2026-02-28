import { articleRepository } from '../repositories/ArticleRepository'
import { getCached, setCached } from '../utils/cache'
import { IArticle } from '../models/Article'

export interface FeedResponse {
  articles: IArticle[]
  next_cursor: string | null
}

export class NewsService {
  /**
   * Fetch top news with Cache-First strategy.
   * Cursor calculation: base64(created_at|id)
   */
  async getTopNews(
    category: string | null,
    limit: number,
    cursor: string | null,
    search?: string,
    timeRange?: string,
    sortBy?: 'created_at' | 'source_name' | 'popularity_score',
    sortOrder?: 'asc' | 'desc',
    sources?: string[],
    lang?: 'en' | 'ne' | 'roman_ne'
  ): Promise<FeedResponse> {
    const cacheKey = `news:top:${category || 'all'}:${cursor || 'initial'}:${limit}:${search || 'none'}:${timeRange || 'any'}:${sortBy || 'date'}:${sortOrder || 'desc'}:${sources?.join(',') || 'none'}:${lang || 'en'}`

    // 1. Check Redis Cache
    const cached = await getCached<FeedResponse>(cacheKey)
    if (cached) return cached

    // 2. Parse Cursor
    let cursorDate: Date | undefined
    let cursorId: string | undefined

    if (cursor) {
      try {
        const decoded = Buffer.from(cursor, 'base64').toString('ascii')
        const [dateStr, idStr] = decoded.split('|')
        cursorDate = new Date(dateStr)
        cursorId = idStr
      } catch (e) {
        throw new Error('Invalid pagination cursor')
      }
    }

    // 3. Logic: If search exists, or if it's a category request with few results in DB
    // we call the Python News Search Engine for on-demand results
    let results: any[] = []
    let hasMore = false

    // Smart Fetch: Trigger live search if:
    // 1. Explicit search query exists
    // 2. OR Category is requested and we are on page 1 (no cursor)
    //    We check count first for category to see if it's worth a live call
    const shouldTryLive = !!search || (!!category && !cursor)

    if (shouldTryLive) {
      try {
        const liveQuery = search || category
        const pythonSearchUrl = `http://localhost:8000/api/v1/search?q=${encodeURIComponent(liveQuery!)}&limit=${limit}`

        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 10000) // 10s timeout

        const response = await fetch(pythonSearchUrl, { signal: controller.signal })
        clearTimeout(timeoutId)

        if (response.ok) {
          const externalData = (await response.json()) as any[]
          // Map Python Article model to our IArticle interface
          results = externalData.map((art: any) => ({
            _id: art.id,
            hash_id: art.id,
            title: art.title,
            summary: art.summary,
            content_url: art.url,
            image_url: art.image_url,
            source_name: art.source,
            category: art.matched_keywords,
            created_at: new Date(art.published_at),
            popularity_score: art.confidence_score * 100,
          }))
        }
      } catch (error: any) {
        console.error(
          '[Search Integration] Python service timeout/unavailable, falling back to local DB:',
          error.name === 'AbortError' ? 'Timeout' : error.message
        )
      }
    }

    // If no search or Python service failed, use local DB
    if (results.length === 0) {
      // Logic for personalized feed with fallback
      if (sources && sources.length > 0) {
        const followedArticles = await articleRepository.findArticles({
          category,
          limit: limit + 1,
          cursorDate,
          cursorId,
          search,
          timeRange,
          sortBy,
          sortOrder,
          sources,
        })

        // Smart Fallback: If few followed articles, mix in global trending news
        if (followedArticles.length <= limit / 2) {
          const trendingArticles = await articleRepository.findArticles({
            category,
            limit: limit,
            sortBy: 'popularity_score',
            sortOrder: 'desc',
            timeRange: 'week', // Mix in recent trending news
          })

          // Combine and deduplicate
          const combined = [...followedArticles]
          trendingArticles.forEach(ta => {
            if (!combined.some(fa => fa.hash_id === ta.hash_id)) {
              combined.push(ta)
            }
          })

          results = combined.slice(0, limit)
          hasMore = followedArticles.length > limit // Only follow cursor for followed articles for now
        } else {
          hasMore = followedArticles.length > limit
          results = hasMore ? followedArticles.slice(0, limit) : followedArticles
        }
      } else {
        // Standard feed (Trending fallback if no sources followed but on personalized tab)
        const dbArticles = await articleRepository.findArticles({
          category,
          limit: limit + 1,
          cursorDate,
          cursorId,
          search,
          timeRange,
          sortBy: sources ? 'popularity_score' : sortBy,
          sortOrder,
        })
        hasMore = dbArticles.length > limit
        results = hasMore ? dbArticles.slice(0, limit) : dbArticles
      }
    }

    // 3.5 Translate results if language is not English
    if (lang && lang !== 'en' && results.length > 0) {
      try {
        const pythonTranslateBatchUrl = `http://localhost:8000/api/v1/translate/batch`

        // 1. Prepare all texts for translation
        const textsToTranslate: string[] = []
        results.forEach((art: any) => {
          textsToTranslate.push(art.title)
          textsToTranslate.push(art.summary)
        })

        // 2. Request batch translation with timeout
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 12000) // 12s timeout for translation

        const response = await fetch(pythonTranslateBatchUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ texts: textsToTranslate, target_lang: lang }),
          signal: controller.signal,
        })
        clearTimeout(timeoutId)

        if (response.ok) {
          const { translated_texts } = (await response.json()) as any

          // 3. Map translated texts back to the results
          results = results.map((art: any, index: number) => ({
            ...art,
            title: translated_texts[index * 2] || art.title,
            summary: translated_texts[index * 2 + 1] || art.summary,
          }))
        }
      } catch (error: any) {
        console.error(
          '[Batch Translation Error]:',
          error.name === 'AbortError' ? 'Timeout' : error.message
        )
        // results remain untranslated on error
      }
    }

    // 4. Calculate Next Cursor
    let nextCursor: string | null = null
    if (hasMore && results.length > 0) {
      const lastItem = results[results.length - 1]
      const rawCursor = `${lastItem.created_at.toISOString()}|${lastItem._id}`
      nextCursor = Buffer.from(rawCursor).toString('base64')
    }

    const response: FeedResponse = {
      articles: results,
      next_cursor: nextCursor,
    }

    // 5. Cache result (TTL: 60-120s as requested)
    await setCached(cacheKey, response, 60)

    return response
  }

  async getCategories(): Promise<string[]> {
    const cacheKey = 'categories:list'
    const cached = await getCached<string[]>(cacheKey)
    if (cached) return cached

    const categories = (await articleRepository.getDistinctCategories()).filter(
      c => c && c !== 'deuba' && c !== 'undefined'
    )

    // Cache for 1 hour
    await setCached(cacheKey, categories, 3600)

    return categories
  }

  async trackImpression(articleId: string, userId: string): Promise<void> {
    // Fire-and-forget: we don't await this in the controller
    articleRepository.incrementPopularity(articleId).catch(console.error)

    // In a real production environment, this would push to a message queue (Kafka/RabbitMQ)
    console.log(`[Analytics] Article ${articleId} viewed by ${userId}`)
  }
}

export const newsService = new NewsService()
