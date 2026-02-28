'use client'

import React, { useState, useRef, useEffect } from 'react'
import {
  Settings,
  Type,
  Globe,
  Bell,
  Star,
  Trash2,
  ChevronRight,
  Check,
  AlertTriangle,
  Send,
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'

import { languages } from '@/lib/translations'

export const SettingsDropdown: React.FC = () => {
  const { user, updatePreferences, rateApp, deleteAccount, logout } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<'main' | 'text' | 'lang' | 'notif' | 'rate'>('main')
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [rating, setRating] = useState(0)
  const [feedback, setFeedback] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const dropdownRef = useRef<HTMLDivElement>(null)

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
        setActiveTab('main')
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  if (!user) return null

  const handleUpdateTextSize = (size: 'small' | 'medium' | 'large') => {
    updatePreferences({ textSize: size })
  }

  const handleUpdateLanguage = (lang: string) => {
    updatePreferences({ language: lang })
  }

  const handleNotificationToggle = (enabled: boolean, duration?: '1d' | '1w' | '1m') => {
    const expiry = duration ? new Date() : null
    if (duration === '1d') expiry?.setDate(expiry.getDate() + 1)
    if (duration === '1w') expiry?.setDate(expiry.getDate() + 7)
    if (duration === '1m') expiry?.setMonth(expiry.getMonth() + 1)

    updatePreferences({
      notificationsEnabled: enabled,
      notificationsExpiry: expiry?.toISOString() || null,
    })
  }

  const handleSubmitRating = async () => {
    if (rating === 0) return
    setIsSubmitting(true)
    try {
      await rateApp(rating, feedback)
      setActiveTab('main')
      alert('Thank you for rating!')
    } catch (err) {
      alert('Failed to submit rating')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteAccount = async () => {
    try {
      await deleteAccount()
      logout()
    } catch (err) {
      alert('Failed to delete account')
    }
  }

  const menuItems = [
    { id: 'text', label: 'Text Size', icon: Type, sub: user.preferences?.textSize || 'Medium' },
    {
      id: 'lang',
      label: 'Language',
      icon: Globe,
      sub:
        user.preferences?.language === 'ne'
          ? 'नेपाली'
          : user.preferences?.language === 'roman_ne'
            ? 'Roman Nepali'
            : 'English',
    },
    {
      id: 'notif',
      label: 'Notifications',
      icon: Bell,
      sub: user.preferences?.notificationsEnabled ? 'Enabled' : 'Paused',
    },
    { id: 'rate', label: 'Rate App', icon: Star, sub: 'Give feedback' },
  ]

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => {
          setIsOpen(!isOpen)
          setActiveTab('main')
        }}
        className="p-2.5 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-white/20 transition-all group"
        title="Settings"
      >
        <Settings className="w-5 h-5 text-white/70 group-hover:text-white transition-colors" />
      </button>

      {isOpen && (
        <div className="absolute right-[-140px] sm:right-0 mt-3 w-[280px] sm:w-72 bg-[#120505] border border-white/10 rounded-3xl shadow-[0_10px_50px_rgba(0,0,0,0.8)] py-4 z-[100] animate-in fade-in slide-in-from-top-2 duration-200">
          {/* Header */}
          <div className="px-6 py-2 border-b border-white/5 mb-2 flex items-center justify-between">
            <h3 className="text-xs font-black text-white/40 uppercase tracking-[0.2em]">
              {activeTab === 'main' ? 'Settings' : 'Back'}
            </h3>
            {activeTab !== 'main' && (
              <button
                onClick={() => setActiveTab('main')}
                className="text-[10px] font-bold text-white/40 hover:text-white transition-colors"
              >
                GO BACK
              </button>
            )}
          </div>

          <div className="px-2">
            {activeTab === 'main' && (
              <div className="space-y-1">
                {menuItems.map(item => (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id as any)}
                    className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-white/5 transition-all group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center group-hover:bg-white/10 transition-colors">
                        <item.icon className="w-5 h-5 text-white/60" />
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-bold text-white">{item.label}</p>
                        <p className="text-[10px] text-white/30 font-medium">{item.sub}</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-white/10 group-hover:text-white/40" />
                  </button>
                ))}

                <div className="pt-2 mt-2 border-t border-white/5">
                  <button
                    onClick={() => setShowDeleteConfirm(true)}
                    className="w-full flex items-center gap-4 p-3 rounded-2xl hover:bg-white/5 transition-all group"
                  >
                    <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center group-hover:bg-white/10 transition-colors">
                      <Trash2 className="w-5 h-5 text-white/40" />
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-bold text-white/60">Delete Account</p>
                      <p className="text-[10px] text-white/20">Permanent action</p>
                    </div>
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'text' && (
              <div className="p-2 space-y-2">
                {['small', 'medium', 'large'].map(size => (
                  <button
                    key={size}
                    onClick={() => handleUpdateTextSize(size as any)}
                    className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all ${
                      user.preferences?.textSize === size
                        ? 'bg-white border-white text-black'
                        : 'bg-white/5 border-transparent text-white hover:border-white/20'
                    }`}
                  >
                    <span className="font-bold capitalize">{size}</span>
                    {user.preferences?.textSize === size && <Check className="w-4 h-4" />}
                  </button>
                ))}
                <p className="px-4 py-2 text-[10px] text-white/30 font-medium leading-relaxed">
                  Adjust text size for better readability on mobile and desktop. Changes apply
                  instantly.
                </p>
              </div>
            )}

            {activeTab === 'lang' && (
              <div className="p-2 space-y-2">
                {languages.map(lang => (
                  <button
                    key={lang.id}
                    onClick={() => handleUpdateLanguage(lang.id)}
                    className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all ${
                      user.preferences?.language === lang.id
                        ? 'bg-white border-white text-black'
                        : 'bg-white/5 border-transparent text-white hover:border-white/20'
                    }`}
                  >
                    <span className="font-bold">{lang.name}</span>
                    {user.preferences?.language === lang.id && <Check className="w-4 h-4" />}
                  </button>
                ))}
              </div>
            )}

            {activeTab === 'notif' && (
              <div className="p-2 space-y-2">
                <button
                  onClick={() => handleNotificationToggle(true)}
                  className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all ${
                    user.preferences?.notificationsEnabled
                      ? 'bg-white border-white text-black'
                      : 'bg-white/5 border-transparent text-white hover:border-white/20'
                  }`}
                >
                  <span className="font-bold">Notifications ON</span>
                  {user.preferences?.notificationsEnabled && <Check className="w-4 h-4" />}
                </button>

                <button
                  onClick={() => handleNotificationToggle(false)}
                  className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all ${
                    !user.preferences?.notificationsEnabled
                      ? 'bg-white border-white text-black'
                      : 'bg-white/5 border-transparent text-white hover:border-white/20'
                  }`}
                >
                  <span className="font-bold">Notifications OFF</span>
                  {!user.preferences?.notificationsEnabled && <Check className="w-4 h-4" />}
                </button>

                <div className="pt-4 border-t border-white/5 px-2">
                  <p className="text-[10px] font-black text-white/20 uppercase tracking-widest mb-3">
                    Pause For
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {['1d', '1w', '1m'].map(d => (
                      <button
                        key={d}
                        onClick={() => handleNotificationToggle(false, d as any)}
                        className="py-2 bg-white/5 hover:bg-white/10 rounded-xl text-[10px] font-bold text-white transition-all uppercase"
                      >
                        {d.replace('d', ' Day').replace('w', ' Week').replace('m', ' Month')}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'rate' && (
              <div className="p-4 space-y-4">
                <div className="flex justify-center gap-2">
                  {[1, 2, 3, 4, 5].map(s => (
                    <button
                      key={s}
                      onClick={() => setRating(s)}
                      className="p-1 transition-all transform hover:scale-110"
                    >
                      <Star
                        className={`w-6 h-6 ${rating >= s ? 'fill-amber-500 text-amber-500' : 'text-white/20'}`}
                      />
                    </button>
                  ))}
                </div>
                <textarea
                  placeholder="Share your feedback..."
                  className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-sm text-white focus:outline-none focus:ring-1 focus:ring-white/20 min-h-[100px]"
                  value={feedback}
                  onChange={e => setFeedback(e.target.value)}
                />
                <button
                  onClick={handleSubmitRating}
                  disabled={isSubmitting || rating === 0}
                  className="w-full bg-white text-black py-3 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-white/90 transition-all disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  {isSubmitting ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setShowDeleteConfirm(false)}
          />
          <div className="relative bg-[#1a0a0a] border border-white/10 rounded-[2.5rem] p-10 max-w-lg w-full shadow-2xl animate-in zoom-in duration-300">
            <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center mx-auto mb-8">
              <AlertTriangle className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-3xl font-black text-white italic uppercase tracking-tighter text-center mb-4">
              Sensitive <span className="opacity-40">Action</span>
            </h2>
            <p className="text-white/60 text-center font-medium leading-relaxed mb-10">
              This will permanently delete your account and all associated data. This action is
              irreversible. All your sessions will be invalidated immediately.
            </p>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="py-4 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-bold transition-all uppercase tracking-widest text-xs"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAccount}
                className="py-4 bg-white text-black hover:bg-white/90 rounded-2xl font-bold transition-all uppercase tracking-widest text-xs shadow-xl shadow-white/5"
              >
                Delete Forever
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
