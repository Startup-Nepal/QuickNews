import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from './providers'

import { ConditionalFooter } from '@/components/organisms/Footer'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'QuickNews - Stay Informed',
  description: 'Get the latest news in 60-word summaries',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen flex flex-col`}>
        <Providers>
          <div className="flex-1">{children}</div>
          <ConditionalFooter />
        </Providers>
      </body>
    </html>
  )
}
