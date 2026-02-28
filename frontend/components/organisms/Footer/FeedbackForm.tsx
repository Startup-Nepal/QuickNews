'use client'

import React, { useState } from 'react'
import axios from 'axios'
import { Send, Loader2, CheckCircle2 } from 'lucide-react'

export const FeedbackForm: React.FC = () => {
  const [message, setMessage] = useState('')
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!message.trim()) return

    setStatus('loading')
    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/v1/news/feedback`,
        {
          message,
          email: email || undefined,
          source: 'footer',
        }
      )
      setStatus('success')
      setMessage('')
      setEmail('')
      setTimeout(() => setStatus('idle'), 5000)
    } catch (err: any) {
      setStatus('error')
      setErrorMsg(err.response?.data?.error?.message || 'Failed to send feedback')
      setTimeout(() => setStatus('idle'), 5000)
    }
  }

  return (
    <div id="feedback" className="w-full max-w-xs mx-auto md:mx-0 scroll-mt-24">
      <h3 className="text-rose-100 font-semibold mb-3 text-sm uppercase tracking-wider">
        Feedback
      </h3>
      <form onSubmit={handleSubmit} className="space-y-3">
        <textarea
          value={message}
          onChange={e => setMessage(e.target.value)}
          placeholder="Suggestions or bug reports..."
          required
          maxLength={500}
          className="w-full px-3 py-2 bg-[#1a0a0a] border border-rose-900/20 rounded-lg text-sm text-rose-100 placeholder-rose-900/30 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all resize-none h-20"
        />
        <div className="flex gap-2">
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="Email (optional)"
            className="flex-1 px-3 py-2 bg-[#1a0a0a] border border-rose-900/20 rounded-lg text-sm text-rose-100 placeholder-rose-900/30 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all"
          />
          <button
            type="submit"
            disabled={status === 'loading' || !message.trim()}
            className="inline-flex items-center justify-center p-2 bg-rose-600 hover:bg-rose-500 disabled:bg-rose-950/50 text-white rounded-lg transition-colors min-w-[40px]"
            aria-label="Send Feedback"
          >
            {status === 'loading' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : status === 'success' ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </div>

        {status === 'success' && (
          <p className="text-green-400 text-xs animate-fade-in">
            Thank you! Your feedback has been received.
          </p>
        )}
        {status === 'error' && <p className="text-red-400 text-xs">{errorMsg}</p>}
      </form>
    </div>
  )
}
