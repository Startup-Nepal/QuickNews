import passport from 'passport'
import { Strategy as GoogleStrategy } from 'passport-google-oauth20'
import User from '../models/User'

const clientID = process.env.GOOGLE_CLIENT_ID
const clientSecret = process.env.GOOGLE_CLIENT_SECRET
const callbackURL = process.env.CALLBACK_URL || 'http://localhost:3002/api/v1/auth/google/callback'

console.log('--- Google Strategy Config ---')
console.log('Client ID:', clientID)
console.log('Callback URL:', callbackURL)

passport.use(
  new GoogleStrategy(
    {
      clientID: clientID || 'dummy',
      clientSecret: clientSecret || 'dummy',
      callbackURL: callbackURL,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        let user = await User.findOne({ googleId: profile.id })

        if (!user) {
          // Check if user with this email already exists
          const email = profile.emails?.[0].value
          if (email) {
            user = await User.findOne({ email })
          }

          if (user) {
            // Link google id to existing account
            user.googleId = profile.id
            if (!user.avatar) user.avatar = profile.photos?.[0].value
            await user.save()
          } else {
            // Create new user
            user = await User.create({
              username:
                profile.displayName.replace(/\s+/g, '').toLowerCase() +
                Math.floor(Math.random() * 1000),
              email: email,
              googleId: profile.id,
              avatar: profile.photos?.[0].value,
              role: 'user',
            })
          }
        }

        return done(null, user)
      } catch (err) {
        return done(err as Error, undefined)
      }
    }
  )
)

passport.serializeUser((user: any, done) => {
  done(null, user.id)
})

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id)
    done(null, user)
  } catch (err) {
    done(err, null)
  }
})
