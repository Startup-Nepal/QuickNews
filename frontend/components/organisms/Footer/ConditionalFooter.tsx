'use client'

import React from 'react'
import { usePathname } from 'next/navigation'
import { Footer } from '@/components/organisms/Footer'

export const ConditionalFooter: React.FC = () => {
  const pathname = usePathname()

  // Routes where the footer should NOT be displayed
  const hideFooterRoutes = ['/login', '/register']

  if (hideFooterRoutes.includes(pathname)) {
    return null
  }

  return <Footer />
}
