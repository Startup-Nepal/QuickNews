'use client'

import React, { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import {
  User,
  Settings,
  Bookmark,
  Users,
  Heart,
  Trash2,
  ExternalLink,
  MessageSquare,
  MapPin,
  Calendar,
  Loader2,
  ChevronRight,
} from 'lucide-react'
import axios from 'axios'
import Link from 'next/link'
import { Header } from '@/components/organisms/Header'

const USER_API_URL = 'http://localhost:3002/api/v1/user'

const EditProfileForm = ({
  initialBio,
  initialLocation,
  onSuccess,
}: {
  initialBio: string
  initialLocation: string
  onSuccess: () => void
}) => {
  const [bio, setBio] = useState(initialBio)
  const [location, setLocation] = useState(initialLocation)
  const [isUpdating, setIsUpdating] = useState(false)

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsUpdating(true)
    try {
      const { data } = await axios.put(
        `${USER_API_URL}/profile`,
        {
          bio,
          userLocation: location,
        },
        { withCredentials: true }
      )

      if (data.success) {
        alert('Profile updated successfully!')
        onSuccess()
      }
    } catch (err) {
      console.error('Update failed:', err)
      alert('Failed to update profile')
    } finally {
      setIsUpdating(false)
    }
  }

  return (
    <form onSubmit={handleUpdate} className="space-y-8 max-w-2xl">
      <div className="space-y-4">
        <div>
          <label className="text-[10px] font-black text-rose-900/40 uppercase tracking-[0.2em] mb-3 block">
            Your Bio
          </label>
          <textarea
            value={bio}
            onChange={e => setBio(e.target.value)}
            disabled={isUpdating}
            maxLength={300}
            placeholder="No bio added yet. Tell the world who you are..."
            className="w-full bg-[#0c0202] border border-rose-900/10 rounded-3xl p-6 text-sm text-rose-100 placeholder-rose-900/20 focus:outline-none focus:ring-1 focus:ring-rose-500/30 transition-all min-h-[150px] resize-none"
          />
          <div className="flex justify-end mt-2">
            <span
              className={`text-[10px] font-bold ${bio.length >= 300 ? 'text-rose-500' : 'text-rose-900/30'}`}
            >
              {bio.length}/300
            </span>
          </div>
        </div>

        <div>
          <label className="text-[10px] font-black text-rose-900/40 uppercase tracking-[0.2em] mb-3 block">
            Location
          </label>
          <div className="relative group">
            <MapPin className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-rose-900/30 group-focus-within:text-rose-500 transition-colors" />
            <input
              type="text"
              value={location}
              onChange={e => setLocation(e.target.value)}
              disabled={isUpdating}
              placeholder="e.g. Kathmandu, Nepal"
              className="w-full bg-[#0c0202] border border-rose-900/10 rounded-2xl py-4 pl-16 pr-6 text-sm text-rose-100 placeholder-rose-900/20 focus:outline-none focus:ring-1 focus:ring-rose-500/30 transition-all"
            />
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={isUpdating}
        className="bg-rose-600 hover:bg-rose-500 text-white font-black py-4 px-10 rounded-2xl transition-all shadow-xl shadow-rose-600/20 disabled:opacity-50 flex items-center gap-3 uppercase text-xs tracking-widest"
      >
        {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Changes'}
      </button>
    </form>
  )
}

const ProfilePageContent = () => {
  const { user, loading, logout } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const activeTab = searchParams.get('tab') || 'profile'

  const [localUser, setLocalUser] = useState<any>(null)
  const [isDataLoading, setIsDataLoading] = useState(true)
  const [isRemoving, setIsRemoving] = useState<string | null>(null)

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
    } else if (user) {
      fetchFullProfile()
    }
  }, [user, loading])

  const fetchFullProfile = async () => {
    try {
      setIsDataLoading(true)
      const { data } = await axios.get(`${USER_API_URL}/me`, { withCredentials: true })
      if (data.success) {
        setLocalUser(data.data)
      }
    } catch (err) {
      console.error('Error fetching profile:', err)
    } finally {
      setIsDataLoading(false)
    }
  }

  const handleRemoveSaved = async (articleId: string) => {
    setIsRemoving(articleId)
    try {
      // Optimistic update
      setLocalUser((prev: any) => ({
        ...prev,
        savedArticles: prev.savedArticles.filter((a: any) => a.articleId !== articleId),
      }))

      const { data } = await axios.delete(`${USER_API_URL}/saved/${articleId}`, {
        withCredentials: true,
      })
      if (!data.success) {
        // Rollback if failed
        fetchFullProfile()
      }
    } catch (err) {
      console.error('Error removing saved article:', err)
      fetchFullProfile()
    } finally {
      setIsRemoving(null)
    }
  }

  if (loading || isDataLoading) {
    return (
      <div className="min-h-screen bg-[#0c0202] flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-rose-500 animate-spin" />
      </div>
    )
  }

  const tabs = [
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'saved', label: 'Saved', icon: Bookmark },
    { id: 'following', label: 'Following', icon: Users },
    { id: 'followers', label: 'Followers', icon: Heart },
    { id: 'edit', label: 'Edit Profile', icon: Settings },
  ]

  return (
    <div className="min-h-screen bg-[#0c0202] text-rose-100 flex flex-col">
      <Header />

      <main className="container mx-auto px-4 py-12 flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-3 space-y-2">
            <div className="bg-[#1a0a0a] border border-rose-900/20 rounded-3xl p-6 mb-8 text-center lg:text-left">
              <div className="w-20 h-20 bg-rose-500 rounded-full mx-auto lg:mx-0 flex items-center justify-center text-3xl font-black text-white italic mb-4">
                {localUser?.username?.charAt(0)}
              </div>
              <h1 className="text-xl font-bold truncate">{localUser?.username}</h1>
              <p className="text-rose-900/60 text-sm font-medium">
                @{localUser?.username?.toLowerCase()}
              </p>
            </div>

            <nav className="space-y-1">
              {tabs.map(tab => (
                <Link
                  key={tab.id}
                  href={`/profile?tab=${tab.id}`}
                  className={`flex items-center justify-between px-6 py-4 rounded-2xl transition-all font-bold text-sm ${
                    activeTab === tab.id
                      ? 'bg-rose-500 text-white shadow-xl shadow-rose-600/20 translate-x-1'
                      : 'text-rose-100/40 hover:text-rose-100 hover:bg-rose-500/10'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <tab.icon
                      className={`w-5 h-5 ${activeTab === tab.id ? 'text-white' : 'text-rose-500/50'}`}
                    />
                    {tab.label}
                  </div>
                  {activeTab !== tab.id && <ChevronRight className="w-4 h-4 text-rose-900/30" />}
                </Link>
              ))}
            </nav>
          </aside>

          {/* Main Content Area */}
          <div className="lg:col-span-9">
            <div className="bg-[#1a0a0a] border border-rose-900/20 rounded-[3rem] p-8 lg:p-12 shadow-2xl relative overflow-hidden min-h-[600px]">
              {/* Background Glow */}
              <div className="absolute -top-24 -right-24 w-96 h-96 bg-rose-600/5 rounded-full blur-[100px] pointer-events-none" />
              <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-rose-600/5 rounded-full blur-[100px] pointer-events-none" />

              {/* Tab: Profile */}
              {activeTab === 'profile' && (
                <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <header>
                    <h2 className="text-4xl font-black tracking-tighter uppercase italic text-rose-500 mb-2">
                      My Profile
                    </h2>
                    <p className="text-rose-100/40 font-bold uppercase tracking-widest text-xs">
                      User Overview & Stats
                    </p>
                  </header>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="bg-[#0c0202] border border-rose-900/10 rounded-3xl p-8 space-y-6">
                      <div className="flex items-center gap-4">
                        <div className="p-3 bg-rose-500/10 rounded-2xl">
                          <MessageSquare className="w-6 h-6 text-rose-500" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-rose-900/40 uppercase tracking-widest">
                            Bio
                          </p>
                          <p className="text-rose-100 font-medium">
                            {localUser?.bio || 'No bio added yet'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="p-3 bg-rose-500/10 rounded-2xl">
                          <MapPin className="w-6 h-6 text-rose-500" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-rose-900/40 uppercase tracking-widest">
                            Location
                          </p>
                          <p className="text-rose-100 font-medium">
                            {localUser?.userLocation || 'Global'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="p-3 bg-rose-500/10 rounded-2xl">
                          <Calendar className="w-6 h-6 text-rose-500" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-rose-900/40 uppercase tracking-widest">
                            Member Since
                          </p>
                          <p className="text-rose-100 font-medium">
                            {new Date(localUser?.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-rose-500/5 border border-rose-500/10 rounded-3xl p-8 text-center flex flex-col justify-center gap-2">
                        <span className="text-4xl font-black italic text-rose-500">
                          {localUser?.followers?.length || 0}
                        </span>
                        <span className="text-xs font-bold uppercase tracking-widest text-rose-100/40">
                          Followers
                        </span>
                      </div>
                      <div className="bg-rose-500/5 border border-rose-500/10 rounded-3xl p-8 text-center flex flex-col justify-center gap-2">
                        <span className="text-4xl font-black italic text-rose-500">
                          {/* Total Following: Global Auth user sources + Local detail fetched following */}
                          {(user?.followedSources?.length || 0) +
                            (localUser?.following?.length || 0)}
                        </span>
                        <span className="text-xs font-bold uppercase tracking-widest text-rose-100/40">
                          Following
                        </span>
                      </div>
                      <div className="bg-rose-500 border border-rose-500 rounded-3xl p-8 text-center flex flex-col justify-center gap-2 col-span-2 shadow-2xl shadow-rose-600/30">
                        <span className="text-4xl font-black italic text-white flex items-center justify-center gap-3">
                          <Bookmark className="w-8 h-8 opacity-40 shrink-0" />
                          {localUser?.savedArticles?.length || 0}
                        </span>
                        <span className="text-xs font-bold uppercase tracking-widest text-white/60">
                          Saved Stories
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab: Saved Articles */}
              {activeTab === 'saved' && (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <header>
                    <h2 className="text-4xl font-black tracking-tighter uppercase italic text-rose-500 mb-2 border-b border-rose-900/10 pb-4">
                      Saved Stories
                    </h2>
                    <p className="text-rose-100/40 font-bold uppercase tracking-widest text-xs mt-4">
                      Your Curated Collection
                    </p>
                  </header>

                  {!localUser?.savedArticles || localUser.savedArticles.length === 0 ? (
                    <div className="text-center py-20 space-y-6">
                      <div className="w-24 h-24 bg-rose-900/10 rounded-full flex items-center justify-center mx-auto">
                        <Bookmark className="w-10 h-10 text-rose-900/30" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-rose-100">No saved stories yet</h3>
                        <p className="text-rose-900/60 mt-2">
                          Articles you save will appear here for quick access.
                        </p>
                      </div>
                      <Link
                        href="/read"
                        className="inline-block bg-rose-600 hover:bg-rose-500 text-white font-bold py-3 px-8 rounded-2xl transition-all"
                      >
                        Explore News
                      </Link>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-4">
                      {localUser.savedArticles.map((article: any) => (
                        <div
                          key={article.articleId}
                          className="bg-[#0c0202] border border-rose-900/10 rounded-3xl p-5 hover:border-rose-500/30 transition-all group flex items-start gap-5"
                        >
                          {article.imageUrl && article.imageUrl.trim() !== '' && (
                            <img
                              src={article.imageUrl}
                              alt=""
                              className="w-24 h-24 rounded-2xl object-cover hidden sm:block opacity-80 group-hover:opacity-100 transition-opacity"
                            />
                          )}
                          <div className="flex-1 min-w-0 py-1">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="px-2 py-0.5 bg-rose-500/10 text-[10px] font-black uppercase tracking-tighter text-rose-500 rounded-md italic">
                                {article.source}
                              </span>
                              <span className="text-[10px] text-rose-900/40 font-bold uppercase">
                                {article.publishedAt
                                  ? new Date(article.publishedAt).toLocaleDateString()
                                  : 'Recently'}
                              </span>
                            </div>
                            <h3 className="text-lg font-bold truncate group-hover:text-rose-500 transition-colors mb-4">
                              {article.title}
                            </h3>
                            <div className="flex items-center gap-4">
                              <a
                                href={article.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs font-bold text-rose-100/60 hover:text-white flex items-center gap-1.5 transition-colors"
                              >
                                <ExternalLink className="w-3.5 h-3.5" /> Read Full
                              </a>
                              <button
                                onClick={() => handleRemoveSaved(article.articleId)}
                                disabled={isRemoving === article.articleId}
                                className="text-xs font-bold text-rose-900/40 hover:text-rose-500 flex items-center gap-1.5 transition-colors"
                              >
                                {isRemoving === article.articleId ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Trash2 className="w-3.5 h-3.5" />
                                )}
                                Remove
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Tab: Edit Profile */}
              {activeTab === 'edit' && (
                <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <header>
                    <h2 className="text-4xl font-black tracking-tighter uppercase italic text-rose-500 mb-2">
                      Edit Profile
                    </h2>
                    <p className="text-rose-100/40 font-bold uppercase tracking-widest text-xs">
                      Update your identity & bio
                    </p>
                  </header>

                  <EditProfileForm
                    initialBio={localUser?.bio || ''}
                    initialLocation={localUser?.userLocation || ''}
                    onSuccess={fetchFullProfile}
                  />
                </div>
              )}

              {/* Other tabs placeholders for scalability */}
              {['following', 'followers'].includes(activeTab) && (
                <div className="flex items-center justify-center py-40">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                      <Settings className="w-8 h-8 text-rose-500 animate-pulse" />
                    </div>
                    <h3 className="text-2xl font-black italic uppercase tracking-tighter text-rose-500">
                      {activeTab.replace('_', ' ')} Coming Soon
                    </h3>
                    <p className="text-rose-900/60 mt-2 font-medium">
                      We're building the most premium social experience for news.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

const ProfilePage = () => {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0c0202] flex items-center justify-center">
          <Loader2 className="w-10 h-10 text-rose-500 animate-spin" />
        </div>
      }
    >
      <ProfilePageContent />
    </Suspense>
  )
}

export default ProfilePage
