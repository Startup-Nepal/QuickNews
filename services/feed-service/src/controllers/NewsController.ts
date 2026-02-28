import { Request, Response } from 'express'
import { z } from 'zod'
import { newsService } from '../services/feedService'

const feedQuerySchema = z.object({
  category: z.string().optional().nullable(),
  limit: z.coerce.number().int().min(1).max(50).optional().default(10),
  cursor: z.string().optional().nullable(),
  search: z.string().optional(),
  timeRange: z.enum(['few-hours', 'yesterday', 'week', 'month']).optional(),
  sortBy: z.enum(['created_at', 'source_name']).optional().default('created_at'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
  sources: z
    .string()
    .optional()
    .transform(v => (v ? v.split(',') : undefined)),
  lang: z.enum(['en', 'ne', 'roman_ne']).optional().default('en'),
})

const impressionSchema = z.object({
  article_id: z.string(),
  user_id: z.string().default('guest'),
})

export class NewsController {
  async getFeed(req: Request, res: Response) {
    try {
      const validated = feedQuerySchema.parse(req.query)

      const feed = await newsService.getTopNews(
        validated.category || null,
        validated.limit,
        validated.cursor || null,
        validated.search,
        validated.timeRange,
        validated.sortBy,
        validated.sortOrder,
        validated.sources,
        validated.lang
      )

      return res.status(200).json({
        success: true,
        data: feed.articles,
        meta: {
          next_cursor: feed.next_cursor,
        },
      })
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          error: { code: 'BAD_REQUEST', message: 'Invalid query parameters' },
        })
      }
      return res.status(500).json({
        success: false,
        error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch news feed' },
      })
    }
  }

  async getCategories(req: Request, res: Response) {
    try {
      const categories = await newsService.getCategories()
      return res.status(200).json({
        success: true,
        data: categories,
        meta: { total: categories.length },
      })
    } catch (error) {
      return res.status(500).json({
        success: false,
        error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch categories' },
      })
    }
  }

  async trackImpression(req: Request, res: Response) {
    try {
      const validated = impressionSchema.parse(req.body)

      // Fire-and-forget: do not await
      newsService.trackImpression(validated.article_id, validated.user_id)

      // Immediate response
      return res.status(202).json({
        success: true,
        data: { status: 'recorded' },
      })
    } catch (error) {
      return res.status(400).json({
        success: false,
        error: { code: 'BAD_REQUEST', message: 'Invalid analytics data' },
      })
    }
  }

  async submitFeedback(req: Request, res: Response) {
    try {
      const feedbackSchema = z.object({
        message: z.string().min(1).max(500),
        email: z.string().email().optional().or(z.literal('')),
        source: z.string().default('footer'),
      })

      const validated = feedbackSchema.parse(req.body)

      // Fire-and-forget logic but we await here for the user to see a response
      // In high-scale, this would go to a queue
      const { Feedback } = await import('../models/Feedback')
      await Feedback.create(validated)

      return res.status(201).json({
        success: true,
        data: { message: 'Feedback received' },
      })
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          error: { code: 'VALIDATION_ERROR', message: error.errors[0].message },
        })
      }
      return res.status(500).json({
        success: false,
        error: { code: 'INTERNAL_ERROR', message: 'Failed to submit feedback' },
      })
    }
  }
}

export const newsController = new NewsController()
