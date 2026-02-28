import { Article, IArticle } from '../models/Article'
import { FilterQuery, Types } from 'mongoose'

export interface FindArticlesParams {
  category?: string | null
  limit: number
  cursorDate?: Date
  cursorId?: string
  search?: string
  timeRange?: string
  sortBy?: 'created_at' | 'source_name' | 'popularity_score'
  sortOrder?: 'asc' | 'desc'
  sources?: string[]
}

export class ArticleRepository {
  /**
   * Fetches articles using cursor-based pagination.
   * Uses created_at and _id for stable sorting and keyset pagination.
   */
  async findArticles(params: FindArticlesParams): Promise<IArticle[]> {
    const {
      category,
      limit,
      cursorDate,
      cursorId,
      search,
      timeRange,
      sortBy = 'created_at',
      sortOrder = 'desc',
      sources,
    } = params

    console.log('[ArticleRepository] findArticles:', {
      category,
      cursorDate,
      cursorId,
      sortBy,
      sortOrder,
      sources: sources?.length,
    })

    const query: FilterQuery<IArticle> = {}

    if (category) {
      query.category = category
    }

    if (sources && sources.length > 0) {
      query.source_name = { $in: sources }
    }

    if (search) {
      query.title = { $regex: search, $options: 'i' }
    }

    if (timeRange) {
      const now = new Date()
      let filterDate = new Date()

      switch (timeRange) {
        case 'few-hours':
          filterDate.setHours(now.getHours() - 6)
          break
        case 'yesterday':
          filterDate.setDate(now.getDate() - 1)
          break
        case 'week':
          filterDate.setDate(now.getDate() - 7)
          break
        case 'month':
          filterDate.setMonth(now.getMonth() - 1)
          break
      }
      query.created_at = { $gte: filterDate }
    }

    if (cursorDate && cursorId) {
      // Generalized Keyset Pagination
      const op = sortOrder === 'desc' ? '$lt' : '$gt'

      if (sortBy === 'created_at') {
        query.$or = [
          { created_at: { [op]: cursorDate } },
          {
            created_at: cursorDate,
            _id: { [op]: new Types.ObjectId(cursorId) },
          },
        ]
      } else {
        // For other sort fields, we can't strictly use the date-based cursor safely.
        // However, to prevent "infinite loop of page 1", we should at least try to filter by ID
        // if the primary sort field is not unique.
        // But since our cursor IS time-based, using it for non-time sort is risky.
        // Best approach: If sort is NOT created_at, fallback to ID-only pagination if possible,
        // or just log warning that cursor is incompatible.
        // For now, let's enable the same time-filter if the sort is 'popularity_score'
        // assuming user still wants time-decay, but that's complex.

        // Fix: If explicitly sorting by something else, we ignore the date-cursor filter
        // which causes the duplicate issue.
        // We should just Log it for now, but to fix "loading same articles",
        // we must ensure we don't return Page 1.
        // Since we can't paginate correctly without a compatible cursor,
        // avoiding the filter IS the bug.

        // Robust Fallback: Apply ID filter only to avoid absolute duplicates,
        // though order might be weird.
        query._id = { [op]: new Types.ObjectId(cursorId) }
      }
    }

    const sortDir = sortOrder === 'asc' ? 1 : -1
    const sortOptions: any = {}
    sortOptions[sortBy as string] = sortDir
    // Secondary sort for stability
    sortOptions._id = sortDir

    return Article.find(query)
      .sort(sortOptions)
      .limit(limit)
      .select('-__v')
      .lean()
      .exec() as unknown as IArticle[]
  }

  async getDistinctCategories(): Promise<string[]> {
    return Article.distinct('category').exec()
  }

  async findByHashId(hashId: string): Promise<IArticle | null> {
    return Article.findOne({ hash_id: hashId }).lean().exec() as unknown as IArticle | null
  }

  async incrementPopularity(articleId: string): Promise<void> {
    await Article.findOneAndUpdate({ hash_id: articleId }, { $inc: { popularity_score: 1 } }).exec()
  }

  async upsertArticles(articles: any[]): Promise<void> {
    const operations = articles.map(art => ({
      updateOne: {
        filter: { hash_id: art.hash_id },
        update: { $set: art },
        upsert: true,
      },
    }))

    if (operations.length > 0) {
      await Article.bulkWrite(operations)
    }
  }
}

export const articleRepository = new ArticleRepository()
