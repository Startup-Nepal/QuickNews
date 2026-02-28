import { articleRepository } from '../repositories/ArticleRepository'

const TOPICS = [
  'nepal',
  'cricket',
  'everest',
  'technology',
  'business',
  'entertainment',
  'sports',
  'health',
  'finance',
  'travel',
  'politics',
  'environment',
]

const FETCH_LIMIT = 20 // Increase from 10 to 20 per topic

export async function collectLatestNews() {
  console.log('[NewsCollector] Starting news collection...')

  // Parallel Fetching
  const collectionTasks = TOPICS.map(async topic => {
    try {
      const pythonSearchUrl = `http://localhost:8000/api/v1/search?q=${encodeURIComponent(topic)}&limit=${FETCH_LIMIT}`
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 15000)

      const response = await fetch(pythonSearchUrl, { signal: controller.signal })
      clearTimeout(timeoutId)

      if (!response.ok) return []
      return (await response.json()) as any[]
    } catch (error: any) {
      console.error(`[NewsCollector] Error fetching news for topic ${topic}:`, error.message)
      return []
    }
  })

  const results = await Promise.allSettled(collectionTasks)

  // Aggregate all unique articles fetched across all topics
  let allArticles: any[] = []
  results.forEach(res => {
    if (res.status === 'fulfilled' && Array.isArray(res.value)) {
      allArticles.push(...res.value)
    }
  })

  // Dedup by URL before sending to Python for semantic dedupe (optimization)
  const urlMap = new Map()
  allArticles.forEach(art => urlMap.set(art.url, art))
  const candidateArticles = Array.from(urlMap.values())

  if (candidateArticles.length === 0) return

  // Call Semantic Deduplication Model Service (Python)
  try {
    const dedupeResponse = await fetch('http://localhost:8000/api/v1/deduplicate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ articles: candidateArticles }),
    })

    if (dedupeResponse.ok) {
      const uniqueArticles = (await dedupeResponse.json()) as any[]
      console.log(
        `🔍 [NewsCollector] Semantic Model: Reduced ${allArticles.length} -> ${uniqueArticles.length} unique articles`
      )

      const articlesToUpsert = uniqueArticles.map((art: any) => ({
        hash_id: art.id,
        title: art.title,
        summary: art.summary,
        content_url: art.url,
        image_url:
          art.image_url ||
          'https://images.unsplash.com/photo-1504711434969-e33886168f5c?q=80&w=1000',
        source_name: art.source,
        category:
          art.matched_keywords && art.matched_keywords.length > 0 ? art.matched_keywords : [],
        created_at: new Date(art.published_at),
        popularity_score: Math.floor(art.confidence_score * 100),
      }))

      await articleRepository.upsertArticles(articlesToUpsert)
      console.log(`✅ [NewsCollector] Collection Complete. Database Synchronized.`)
    }
  } catch (error) {
    console.error('[NewsCollector] Semantic Deduplication Model check failed:', error)
    // Fallback: If deduplication service is down, just sync what we have (best effort)
    const fallbackArticles = allArticles.map((art: any) => ({
      hash_id: art.id,
      title: art.title,
      summary: art.summary,
      content_url: art.url,
      image_url: art.image_url,
      source_name: art.source,
      category: art.matched_keywords || [],
      created_at: new Date(art.published_at),
    }))
    await articleRepository.upsertArticles(fallbackArticles)
  }
}

export function startNewsCollectionJob() {
  // Collect news immediately on start
  collectLatestNews()

  // Every 12 hours (43200000 ms)
  setInterval(() => {
    collectLatestNews()
  }, 43200000)
}
