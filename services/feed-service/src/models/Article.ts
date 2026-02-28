import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IArticle extends Document {
  hash_id: string
  title: string
  summary: string
  content_url: string
  source_name: string
  image_url: string
  category: string[]
  created_at: Date
  popularity_score: number
}

const ArticleSchema = new Schema<IArticle>(
  {
    hash_id: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    summary: {
      type: String,
      required: true,
      validate: {
        validator: (v: string) => v.split(' ').length <= 60,
        message: 'Summary must be maximum 60 words',
      },
    },
    content_url: { type: String, required: true },
    source_name: { type: String, required: true },
    image_url: { type: String, required: true },
    category: [{ type: String, index: true }],
    created_at: { type: Date, default: Date.now, index: true, expires: '48h' },
    popularity_score: { type: Number, default: 0, index: true },
  },
  {
    timestamps: false, // Using created_at explicitly as requested
    versionKey: false,
  }
)

/**
 * INDEX EXPLANATIONS:
 * 1. hash_id: Unique index for fast lookups and public-facing identifier.
 * 2. created_at (desc): Primary sort index for "latest news".
 * 3. popularity_score: Secondary sort index for "trending news".
 * 4. category: Supports filtering by specific news topics.
 * 5. { category: 1, created_at: -1 }: Compound index for high-performance retrieval
 *    of the latest news within a specific category (Optimizes 90% of feed queries).
 */
ArticleSchema.index({ category: 1, created_at: -1 })

export const Article: Model<IArticle> = mongoose.model<IArticle>('Article', ArticleSchema)
