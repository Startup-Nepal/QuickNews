import React from 'react'
import Link from 'next/link'
import { SocialLinks } from './SocialLinks'
import { FeedbackForm } from './FeedbackForm'

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear()

  return (
    <footer
      id="footer"
      className="bg-[#0c0202] border-t border-rose-900/20 pt-16 pb-12 transition-colors duration-500"
    >
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
          {/* Section 1: Brand & Mission */}
          <div className="text-center md:text-left">
            <h2 className="text-xl font-bold text-white mb-3">QuickNews</h2>
            <p className="text-gray-400 text-sm leading-relaxed max-w-sm mx-auto md:mx-0">
              Short, reliable news that respects your time. Get the latest updates in 60 words or
              less, curated for maximum impact.
            </p>
          </div>

          {/* Section 2: Social & Connectivity */}
          <div className="flex flex-col items-center md:items-start space-y-4">
            <h3 className="text-gray-100 font-semibold text-sm uppercase tracking-wider">
              Stay Connected
            </h3>
            <SocialLinks />
            <div className="pt-2">
              <p className="text-gray-500 text-xs">Email: contact@quicknews.ai</p>
              <p className="text-gray-500 text-xs">Location: Kathmandu, Nepal</p>
            </div>
            <p className="text-gray-500 text-xs italic">Join our community for daily snippets.</p>
          </div>

          {/* Section 3: Feedback Form */}
          <FeedbackForm />
        </div>

        {/* Divider */}
        <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <div className="text-gray-500 text-xs">
            © {currentYear} QuickNews. All rights reserved.
          </div>

          <nav className="flex space-x-6 text-xs text-gray-500">
            <Link href="/privacy" className="hover:text-gray-300 transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-gray-300 transition-colors">
              Terms of Service
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  )
}
