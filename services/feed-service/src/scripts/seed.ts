import crypto from 'crypto'
import mongoose from 'mongoose'
import dotenv from 'dotenv'
import { Article } from '../models/Article'

dotenv.config()

const generateHashId = (url: string) => crypto.createHash('md5').update(url).digest('hex')

const sampleArticles = [
  {
    title: 'Nepal Rastra Bank Announces New Digital Currency Pilot Program',
    url: 'https://www.nrb.org.np/',
    source_name: 'The Kathmandu Post',
    image_url: 'https://images.unsplash.com/photo-1544256718-3bcf237f3974?w=800',
    category: ['nepal', 'finance', 'technology'],
    popularity_score: 92.5,
    created_at: new Date('2026-02-07T10:30:00Z'),
  },
  {
    title: 'Kathmandu Valley to Implement Smart Traffic Management System',
    url: 'https://kathmandupost.com/',
    source_name: 'My Republica',
    image_url: 'https://images.unsplash.com/photo-1582650625119-3a31f8fa2699?w=800',
    category: ['nepal', 'technology', 'infrastructure'],
    popularity_score: 85.3,
    created_at: new Date('2026-02-07T09:15:00Z'),
  },
  {
    title: 'Nepal Telecom Expands 5G Coverage to Pokhara and Butwal',
    url: 'https://ntc.net.np/',
    source_name: 'Online Khabar',
    image_url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800',
    category: ['nepal', 'technology', 'telecom'],
    popularity_score: 88.7,
    created_at: new Date('2026-02-07T08:00:00Z'),
  },
  {
    title: 'Sandeep Lamichhane Leads Nepal to Victory Against Netherlands',
    url: 'https://cricketnepal.org/',
    source_name: 'The Himalayan Times',
    image_url: 'https://images.unsplash.com/photo-1531415074968-036ba1b565da?w=800',
    category: ['nepal', 'sports', 'cricket'],
    popularity_score: 95.2,
    created_at: new Date('2026-02-07T07:30:00Z'),
  },
  {
    title: 'Nepal Summit 2026: Focus on Sustainable Tourism in Himalayas',
    url: 'https://nepalnews.com/',
    source_name: 'Nepal News',
    image_url: 'https://images.unsplash.com/photo-1544735724-44c12ffba0b2?w=800',
    category: ['nepal', 'business', 'environment'],
    popularity_score: 79.4,
    created_at: new Date('2026-02-07T06:45:00Z'),
  },
  {
    title: 'New Startup Hub Launched in Lalitpur to Foster Innovation',
    url: 'https://setopati.com/',
    source_name: 'Setopati',
    image_url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800',
    category: ['nepal', 'business', 'technology'],
    popularity_score: 82.8,
    created_at: new Date('2026-02-06T15:20:00Z'),
  },
  {
    title: 'NEPSE Hits All-Time High Amidst Market Optimism',
    url: 'https://nepalstock.com.np/',
    source_name: 'Ratopati',
    image_url: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800',
    category: ['nepal', 'finance', 'business'],
    popularity_score: 91.3,
    created_at: new Date('2026-02-06T11:10:00Z'),
  },
  {
    title: 'Gautam Buddha International Airport to Start Full Operations',
    url: 'https://annapurnapost.com/',
    source_name: 'Annapurna Post',
    image_url: 'https://images.unsplash.com/photo-1436491865332-7a61a109c0f3?w=800',
    category: ['nepal', 'infrastructure', 'travel'],
    popularity_score: 84.6,
    created_at: new Date('2026-02-06T08:00:00Z'),
  },
].map(art => ({
  ...art,
  hash_id: generateHashId(art.url),
  content_url: art.url, // Ensure consistency
  summary:
    'Sample summary for seed article to pass the word count validation check which requires at least some text.',
}))

async function seed() {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/news'
    await mongoose.connect(mongoUri)
    console.log('✅ Connected to MongoDB')

    await Article.deleteMany({})
    console.log('🗑️  Cleared existing articles')

    await Article.insertMany(sampleArticles)
    console.log(`✅ Inserted ${sampleArticles.length} articles`)

    const categories = await Article.aggregate([
      { $unwind: '$category' },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ])

    console.log('\n📊 Category Summary:')
    categories.forEach(cat => {
      console.log(`   ${cat._id}: ${cat.count} articles`)
    })

    process.exit(0)
  } catch (error) {
    console.error('❌ Seed error:', error)
    process.exit(1)
  }
}

seed()
