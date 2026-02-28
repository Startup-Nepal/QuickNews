import mongoose, { Schema, Document } from 'mongoose'
import bcrypt from 'bcryptjs'

export interface ISavedArticle {
  articleId: string
  title: string
  source: string
  url: string
  imageUrl?: string
  publishedAt?: string
  savedAt: Date
}

export interface IUserPreferences {
  textSize: 'small' | 'medium' | 'large'
  language: string
  notificationsEnabled: boolean
  notificationsExpiry: Date | null
}

export interface IUser extends Document {
  username: string
  password?: string
  email?: string
  googleId?: string
  avatar?: string
  bio?: string
  preferredLanguage: 'en' | 'ne' | 'roman_ne'
  userLocation?: string
  role: 'user' | 'admin'
  followers: mongoose.Types.ObjectId[]
  following: mongoose.Types.ObjectId[]
  followedSources: string[]
  savedArticles: ISavedArticle[]
  preferences: IUserPreferences
  createdAt: Date
  comparePassword(password: string): Promise<boolean>
}

const SavedArticleSchema = new Schema({
  articleId: { type: String, required: true },
  title: { type: String, required: true },
  source: { type: String, required: true },
  url: { type: String, required: true },
  imageUrl: String,
  publishedAt: String,
  savedAt: { type: Date, default: Date.now },
})

const UserSchema: Schema = new Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 3,
      maxlength: 30,
    },
    password: {
      type: String,
      minlength: 8,
      select: false,
    },
    email: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      lowercase: true,
    },
    googleId: {
      type: String,
      unique: true,
      sparse: true,
    },
    avatar: String,
    bio: {
      type: String,
      maxlength: 300,
    },
    preferredLanguage: {
      type: String,
      enum: ['en', 'ne', 'roman_ne'],
      default: 'en',
    },
    userLocation: {
      type: String,
      maxlength: 50,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    followers: [
      {
        type: Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    following: [
      {
        type: Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    followedSources: {
      type: [String],
      default: [],
    },
    savedArticles: {
      type: [SavedArticleSchema],
      default: [],
    },
    preferences: {
      textSize: {
        type: String,
        enum: ['small', 'medium', 'large'],
        default: 'medium',
      },
      language: {
        type: String,
        default: 'en',
      },
      notificationsEnabled: {
        type: Boolean,
        default: true,
      },
      notificationsExpiry: {
        type: Date,
        default: null,
      },
    },
  },
  { timestamps: true }
)

// Hash password before saving
UserSchema.pre<IUser>('save', async function (next) {
  if (!this.isModified('password')) return next()

  try {
    const salt = await bcrypt.genSalt(10)
    this.password = await bcrypt.hash(this.password!, salt)
    next()
  } catch (err: any) {
    next(err)
  }
})

// Method to compare password
UserSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
  if (!this.password) return false
  return bcrypt.compare(candidatePassword, this.password)
}

export default mongoose.model<IUser>('User', UserSchema)
