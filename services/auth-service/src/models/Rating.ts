import mongoose, { Schema, Document } from 'mongoose'

export interface IRating extends Document {
  user: mongoose.Types.ObjectId
  rating: number
  feedback?: string
  createdAt: Date
}

const RatingSchema: Schema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    feedback: {
      type: String,
      maxlength: 500,
    },
  },
  { timestamps: true }
)

// Ensure one rating per user to prevent spam
RatingSchema.index({ user: 1 }, { unique: true })

export default mongoose.model<IRating>('Rating', RatingSchema)
