import axios from 'axios'

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
  timeout: 30000, // 30 seconds timeout
  headers: {
    'Content-Type': 'application/json',
  },
})

export interface FeedParams {
  category?: string | null
  limit?: number
  cursor?: string | null
  search?: string
  timeRange?: string
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
  sources?: string[]
  lang?: string
}

export interface Article {
  hash_id: string
  title: string
  summary: string
  image_url: string
  image_blur_data_url?: string
  source_name: string
  source_url?: string
  content_url: string
  category: string[]
  created_at: string
  popularity_score: number
}

export interface FeedResponse {
  success: boolean
  data: Article[]
  meta: {
    next_cursor: string | null
  }
}

export interface CategoriesResponse {
  success: boolean
  data: string[]
  meta: {
    total: number
  }
}

export async function fetchFeed(params: FeedParams): Promise<FeedResponse> {
  try {
    const { sources, ...rest } = params
    const response = await api.get<FeedResponse>('/api/v1/news/top', {
      params: {
        ...rest,
        sources: sources?.join(','),
      },
    })
    return response.data
  } catch (error: any) {
    // Provide more helpful error messages
    if (error.code === 'ECONNREFUSED' || error.message?.includes('Network Error')) {
      throw new Error(
        'Cannot connect to backend API. Please ensure the backend service is running on port 3001.'
      )
    }
    throw error
  }
}

export async function fetchCategories(): Promise<CategoriesResponse> {
  try {
    const response = await api.get<CategoriesResponse>('/api/v1/news/categories')
    return response.data
  } catch (error: any) {
    if (error.code === 'ECONNREFUSED' || error.message?.includes('Network Error')) {
      throw new Error(
        'Cannot connect to backend API. Please ensure the backend service is running on port 3001.'
      )
    }
    throw error
  }
}

export async function fetchArticle(hashId: string) {
  const response = await api.get(`/api/v1/news/articles/${hashId}`)
  return response.data
}
