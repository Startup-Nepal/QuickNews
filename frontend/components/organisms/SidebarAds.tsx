'use client'

import React from 'react'
import { ExternalLink, Sparkles, Zap, ShieldCheck } from 'lucide-react'

export const SidebarAds: React.FC = () => {
  const ads = [
    {
      id: 1,
      title: 'QuickNews Premium',
      desc: 'Get ad-free experience and exclusive insights.',
      icon: Sparkles,
      color: 'text-rose-500',
      bg: 'bg-rose-500/10',
    },
    {
      id: 2,
      title: 'Crypto Pulse',
      desc: 'Real-time crypto news and market signals.',
      icon: Zap,
      color: 'text-amber-500',
      bg: 'bg-amber-500/10',
    },
    {
      id: 3,
      title: 'SafeSearch AI',
      desc: 'Browser safely with our AI-powered engine.',
      icon: ShieldCheck,
      color: 'text-emerald-500',
      bg: 'bg-emerald-500/10',
    },
  ]

  return (
    <div className="space-y-6">
      <div className="px-4">
        <h2 className="text-[10px] font-black text-rose-900/40 uppercase tracking-[0.2em] mb-6 px-1">
          Sponsored
        </h2>

        <div className="space-y-4">
          {ads.map(ad => (
            <div
              key={ad.id}
              className="group bg-[#1a0a0a] border border-rose-900/10 rounded-3xl p-5 hover:border-rose-500/30 transition-all cursor-pointer relative overflow-hidden"
            >
              {/* Decorative elements */}
              <div
                className={`absolute -right-4 -top-4 w-16 h-16 ${ad.bg} rounded-full blur-2xl opacity-50 group-hover:opacity-100 transition-opacity`}
              />

              <div className="relative z-10 flex flex-col gap-3">
                <div className={`w-10 h-10 ${ad.bg} rounded-2xl flex items-center justify-center`}>
                  <ad.icon className={`w-5 h-5 ${ad.color}`} />
                </div>

                <div>
                  <h3 className="text-sm font-black text-rose-100 group-hover:text-rose-500 transition-colors">
                    {ad.title}
                  </h3>
                  <p className="text-xs text-rose-100/40 mt-1 font-medium leading-relaxed">
                    {ad.desc}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 text-[10px] font-black text-rose-500/60 uppercase tracking-tighter pt-2 opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all">
                  Learn More <ExternalLink className="w-3 h-3" />
                </div>
              </div>
            </div>
          ))}

          {/* Main Visual Ad Placeholder */}
          <div className="bg-gradient-to-br from-rose-900/20 to-black border border-rose-900/20 rounded-3xl p-1 text-center group cursor-pointer overflow-hidden">
            <div className="bg-[#0c0202] rounded-[1.4rem] p-6 border border-white/5 space-y-4">
              <div className="aspect-square bg-rose-500/5 rounded-2xl flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(225,29,72,0.1),transparent)] animate-pulse" />
                <Sparkles className="w-12 h-12 text-rose-500/20" />
              </div>
              <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest italic text-center">
                Space Available
              </p>
              <h4 className="text-xs font-bold text-rose-100/60 leading-tight">
                Reach 1M+ active readers daily. Advertise here.
              </h4>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
