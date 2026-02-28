import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IFeedback extends Document {
  message: string
  email?: string
  source: string
  created_at: Date
}

const FeedbackSchema = new Schema<IFeedback>(
  {
    message: { type: String, required: true, maxlength: 500 },
    email: { type: String, lowercase: true, trim: true },
    source: { type: String, default: 'footer' },
    created_at: { type: Date, default: Date.now },
  },
  {
    versionKey: false,
  }
)

export const Feedback: Model<IFeedback> = mongoose.model<IFeedback>('Feedback', FeedbackSchema)
