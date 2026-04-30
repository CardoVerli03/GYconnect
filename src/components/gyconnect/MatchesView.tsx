'use client'

import { useState, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Heart,
  MessageCircle,
  Crown,
  Star,
  Diamond,
  Coins,
  MapPin,
  Sparkles,
  Zap,
  Loader2,
} from 'lucide-react'
import { useAppStore, type ProfileInfo } from '@/lib/store'
import { SUBSCRIPTION_PLANS, FREEMIUM_MODE } from '@/lib/types'

// ─── Position colors ──────────────────────────────────────────
const POSITION_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  top: { bg: 'bg-blue-500/15', text: 'text-blue-600 dark:text-blue-400', border: 'border-blue-500/25' },
  bottom: { bg: 'bg-rose-500/15', text: 'text-rose-600 dark:text-rose-400', border: 'border-rose-500/25' },
  versatile: { bg: 'bg-purple-500/15', text: 'text-purple-600 dark:text-purple-400', border: 'border-purple-500/25' },
  side: { bg: 'bg-amber-500/15', text: 'text-amber-600 dark:text-amber-400', border: 'border-amber-500/25' },
}

const POSITION_LABELS: Record<string, string> = {
  top: 'Top',
  bottom: 'Bottom',
  versatile: 'Versatile',
  side: 'Side',
}

// ─── Subscription badge config ────────────────────────────────
const SUB_BADGE: Record<string, { icon: React.ComponentType<{ className?: string }>; color: string }> = {
  silver: { icon: Coins, color: 'text-gray-400 dark:text-gray-300' },
  gold: { icon: Star, color: 'text-amber-500 dark:text-amber-400' },
  diamond: { icon: Diamond, color: 'text-cyan-500 dark:text-cyan-400' },
}

// ─── Avatar gradient by name ──────────────────────────────────
const AVATAR_GRADIENTS = [
  'from-rose-400 via-pink-500 to-fuchsia-500',
  'from-violet-400 via-purple-500 to-indigo-500',
  'from-cyan-400 via-teal-500 to-emerald-500',
  'from-amber-400 via-orange-500 to-red-500',
  'from-lime-400 via-green-500 to-teal-500',
  'from-pink-400 via-rose-500 to-red-500',
  'from-sky-400 via-blue-500 to-indigo-500',
  'from-orange-400 via-amber-500 to-yellow-500',
]

function getAvatarGradient(name: string): string {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length]
}

// ─── Vibe match calculator ────────────────────────────────────
function calculateVibeMatch(myVibes: string[], theirVibes: string[]): number {
  if (!myVibes.length || !theirVibes.length) return 0
  const mySet = new Set(myVibes)
  const theirSet = new Set(theirVibes)
  const shared = new Set([...mySet].filter((v) => theirSet.has(v)))
  const total = new Set([...mySet, ...theirSet])
  return Math.round((shared.size / total.size) * 100)
}

// ─── Match card component ─────────────────────────────────────
function MatchCard({
  profile,
  vibeMatchPct,
  onOpenChat,
}: {
  profile: ProfileInfo
  vibeMatchPct: number
  onOpenChat: () => void
}) {
  const avatarGradient = getAvatarGradient(profile.firstName || 'G')
  const posColors = POSITION_COLORS[profile.position || ''] || POSITION_COLORS.versatile
  const subBadge = SUB_BADGE[profile.subscriptionPlan]
  const matchColor = vibeMatchPct >= 80 ? 'text-emerald-500' : vibeMatchPct >= 60 ? 'text-amber-500' : 'text-orange-500'

  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      onClick={onOpenChat}
      className="w-full rounded-2xl overflow-hidden border border-border/30 text-left"
      style={{
        background: 'oklch(1 0 0 / 90%)',
        boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
      }}
    >
      <div className="p-4">
        {/* Avatar + Info */}
        <div className="flex items-center gap-3">
          <div
            className={`relative flex-shrink-0 w-14 h-14 rounded-xl bg-gradient-to-br ${avatarGradient} flex items-center justify-center shadow-md`}
            style={{ boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
          >
            <span className="text-xl font-extrabold text-white/95 select-none">
              {(profile.firstName || 'G')[0].toUpperCase()}
            </span>
            {subBadge && (() => {
              const BadgeIcon = subBadge.icon
              return (
                <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-background flex items-center justify-center border border-border/40">
                  <BadgeIcon className={`w-3 h-3 ${subBadge.color}`} />
                </div>
              )
            })()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="text-sm font-bold text-foreground truncate">
                {profile.firstName}, {profile.age}
              </h3>
            </div>
            <div className="flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3 text-muted-foreground/50 flex-shrink-0" strokeWidth={2.2} />
              <span className="text-xs text-muted-foreground/60 truncate">
                {profile.cityName}, {profile.countryName}
              </span>
            </div>
            <div className="flex items-center gap-2 mt-1.5">
              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${posColors.bg} ${posColors.text} ${posColors.border}`}>
                {POSITION_LABELS[profile.position || ''] || profile.position}
              </span>
              <div className="flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-gold" strokeWidth={2.2} />
                <span className={`text-[10px] font-bold ${matchColor}`}>
                  {vibeMatchPct}% match
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.button>
  )
}

// ─── Liked You card (blurred only when NOT in freemium mode and user is free) ──
function LikedYouCard({
  profile,
  isBlurred,
  onLikeBack,
}: {
  profile: ProfileInfo
  isBlurred: boolean
  onLikeBack: () => void
}) {
  const avatarGradient = getAvatarGradient(profile.firstName || 'G')
  const posColors = POSITION_COLORS[profile.position || ''] || POSITION_COLORS.versatile

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
      className={`rounded-2xl overflow-hidden border border-border/30 relative ${
        isBlurred ? 'select-none' : ''
      }`}
      style={{
        background: 'oklch(1 0 0 / 90%)',
        boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
      }}
    >
      {/* Blur overlay for free users (only when not in freemium mode) */}
      {isBlurred && (
        <div
          className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 px-4"
          style={{
            backdropFilter: 'blur(12px) saturate(1.2)',
            WebkitBackdropFilter: 'blur(12px) saturate(1.2)',
            background: 'oklch(1 0 0 / 40%)',
          }}
        >
          <Crown className="w-6 h-6 text-gold" strokeWidth={2} />
          <p className="text-xs font-bold text-foreground text-center">
            Upgrade to see who liked you
          </p>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={onLikeBack}
            className="px-4 py-2 rounded-xl text-xs font-bold text-white"
            style={{
              background: 'linear-gradient(135deg, #FFD93D 0%, #F0C929 100%)',
              boxShadow: '0 4px 12px rgba(255,217,61,0.3)',
            }}
          >
            Upgrade Now
          </motion.button>
        </div>
      )}

      <div className="p-4">
        <div className="flex items-center gap-3">
          <div
            className={`relative flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br ${avatarGradient} flex items-center justify-center shadow-md`}
            style={{ boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
          >
            <span className="text-lg font-extrabold text-white/95 select-none">
              {(profile.firstName || 'G')[0].toUpperCase()}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-bold text-foreground truncate">
              {isBlurred ? '???' : `${profile.firstName}, ${profile.age}`}
            </h3>
            <div className="flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3 text-muted-foreground/50 flex-shrink-0" strokeWidth={2.2} />
              <span className="text-xs text-muted-foreground/60 truncate">
                {isBlurred ? 'Hidden city' : `${profile.cityName}, ${profile.countryName}`}
              </span>
            </div>
            {!isBlurred && (
              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border mt-1 ${posColors.bg} ${posColors.text} ${posColors.border}`}>
                {POSITION_LABELS[profile.position || ''] || profile.position}
              </span>
            )}
          </div>
          {!isBlurred && (
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={onLikeBack}
              className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center shadow-md"
              style={{
                background: 'linear-gradient(135deg, #FF6B6B 0%, #EE5A5A 100%)',
                boxShadow: '0 4px 12px rgba(255,107,107,0.3)',
              }}
              aria-label="Like back"
            >
              <Heart className="w-4.5 h-4.5 text-white fill-white" strokeWidth={0} />
            </motion.button>
          )}
        </div>
      </div>
    </motion.div>
  )
}

// ─── Main MatchesView Component ───────────────────────────────
export function MatchesView() {
  const { currentUser, setCurrentView, setActiveChat, setSelectedPlan, matches, setMatches, addMatch } = useAppStore()
  const [activeTab, setActiveTab] = useState<'matches' | 'liked-you'>('matches')
  const [likedBack, setLikedBack] = useState<Set<string>>(new Set())
  const [isLoading, setIsLoading] = useState(false)

  // In freemium mode, all features are unlocked
  const isFree = !FREEMIUM_MODE && (currentUser?.subscriptionPlan === 'free' || !currentUser)

  const myVibes = currentUser?.vibes || []

  // Fetch real matches from API when component mounts
  useEffect(() => {
    async function fetchMatches() {
      if (!currentUser?.id) return
      setIsLoading(true)
      try {
        const res = await fetch(`/api/match?userId=${currentUser.id}`)
        if (res.ok) {
          const data = await res.json()
          // Data is an array of { matchId, isSuperLike, createdAt, chatId, profile }
          const matchProfiles: ProfileInfo[] = data
            .filter((m: { profile: unknown }) => m.profile)
            .map((m: { profile: Record<string, unknown>; matchId: string; chatId: string | null }) => ({
              id: (m.profile as Record<string, unknown>).id as string,
              telegramId: ((m.profile as Record<string, unknown>).telegramId as string) || '',
              firstName: ((m.profile as Record<string, unknown>).firstName as string) || '',
              age: (m.profile as Record<string, unknown>).age as number | undefined,
              cityName: ((m.profile as Record<string, unknown>).cityName as string) || undefined,
              countryName: ((m.profile as Record<string, unknown>).countryName as string) || undefined,
              position: ((m.profile as Record<string, unknown>).position as string) || undefined,
              vibes: [],
              isProfileComplete: (m.profile as Record<string, unknown>).isProfileComplete as boolean,
              isBanned: (m.profile as Record<string, unknown>).isBanned as boolean,
              subscriptionPlan: ((m.profile as Record<string, unknown>).subscriptionPlan as string as 'free' | 'silver' | 'gold' | 'diamond') || 'free',
              profileViews: 0,
              streak: 0,
              lastActive: ((m.profile as Record<string, unknown>).lastActive as string) || new Date().toISOString(),
              createdAt: ((m.profile as Record<string, unknown>).createdAt as string) || '',
            }))
          if (matchProfiles.length > 0) {
            setMatches(matchProfiles)
          }
        }
      } catch (err) {
        console.error('Failed to fetch matches:', err)
      } finally {
        setIsLoading(false)
      }
    }
    fetchMatches()
  }, [currentUser?.id, setMatches])

  // Use store matches (real API data)
  const displayMatches = matches

  // Calculate vibe matches
  const matchesWithVibe = useMemo(() => {
    return displayMatches.map((p) => ({
      profile: p,
      vibeMatch: calculateVibeMatch(myVibes, p.vibes || []),
    }))
  }, [displayMatches, myVibes])

  // Handle opening chat
  const handleOpenChat = (profile: ProfileInfo) => {
    setActiveChat(`chat-${profile.id}`, profile)
  }

  // Handle like back
  const handleLikeBack = (profile: ProfileInfo) => {
    if (!FREEMIUM_MODE && isFree) {
      // Redirect to upgrade (only when NOT in freemium mode)
      setSelectedPlan('silver')
      setCurrentView('upgrade')
      return
    }
    // Create a match
    setLikedBack((prev) => new Set(prev).add(profile.id))
    addMatch(profile)
  }

  return (
    <div className="flex flex-col h-full">
      {/* ── Header ── */}
      <div className="flex-shrink-0 px-4 pt-3 pb-1">
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-2xl font-extrabold text-foreground tracking-tight">Matches</h1>
          <div className="flex items-center gap-1.5">
            {/* Only show Upgrade button when NOT in freemium mode and user is free */}
            {!FREEMIUM_MODE && isFree && (
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setSelectedPlan('silver')
                  setCurrentView('upgrade')
                }}
                className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-gold/10 border border-gold/20"
              >
                <Crown className="w-3 h-3 text-gold" strokeWidth={2.2} />
                <span className="text-[10px] font-bold text-gold-dark dark:text-gold">Upgrade</span>
              </motion.button>
            )}
          </div>
        </div>

        {/* ── Tabs ── */}
        <div className="flex gap-1 p-1 rounded-xl bg-secondary/60">
          {[
            { key: 'matches' as const, label: 'Matches', icon: Heart, count: matchesWithVibe.length },
            // Hide "Liked You" tab since there's no API endpoint for it yet
          ].map((tab) => {
            const isActive = activeTab === tab.key
            const TabIcon = tab.icon
            return (
              <motion.button
                key={tab.key}
                whileTap={{ scale: 0.97 }}
                onClick={() => setActiveTab(tab.key)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-bold transition-all duration-200 ${
                  isActive
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground/60 hover:text-muted-foreground'
                }`}
              >
                <TabIcon className="w-3.5 h-3.5" strokeWidth={2.2} />
                {tab.label}
                <span
                  className={`min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center ${
                    isActive
                      ? 'bg-coral text-white'
                      : 'bg-secondary text-muted-foreground/50'
                  }`}
                >
                  {tab.count}
                </span>
              </motion.button>
            )
          })}
        </div>
      </div>

      {/* ── Content ── */}
      <div className="flex-1 overflow-y-auto custom-scrollbar px-4 pb-4 mt-2">
        <AnimatePresence mode="wait">
          {activeTab === 'matches' && (
            <motion.div
              key="matches-tab"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            >
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-16">
                  <Loader2 className="w-8 h-8 text-coral animate-spin" strokeWidth={2} />
                  <p className="text-sm text-muted-foreground/60 mt-3">Loading matches...</p>
                </div>
              ) : matchesWithVibe.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col items-center justify-center text-center px-6 py-16"
                >
                  <div
                    className="w-20 h-20 rounded-3xl flex items-center justify-center mb-5"
                    style={{
                      background: 'linear-gradient(135deg, #FF6B6B 0%, #FFD93D 100%)',
                      boxShadow: '0 8px 24px rgba(255,107,107,0.2)',
                    }}
                  >
                    <Heart className="w-9 h-9 text-white" strokeWidth={1.8} />
                  </div>
                  <h3 className="text-lg font-bold text-foreground mb-1">No matches yet</h3>
                  <p className="text-sm text-muted-foreground/60 leading-relaxed max-w-[220px]">
                    Keep exploring! Your next match could be a swipe away.
                  </p>
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setCurrentView('discover')}
                    className="mt-5 px-6 py-2.5 rounded-full text-sm font-bold text-white"
                    style={{
                      background: 'linear-gradient(135deg, #FF6B6B 0%, #EE5A5A 100%)',
                      boxShadow: '0 4px 16px rgba(255,107,107,0.3)',
                    }}
                  >
                    Start Exploring
                  </motion.button>
                </motion.div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {matchesWithVibe.map(({ profile, vibeMatch }, index) => (
                    <motion.div
                      key={profile.id}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 22, delay: index * 0.06 }}
                    >
                      <MatchCard
                        profile={profile}
                        vibeMatchPct={vibeMatch}
                        onOpenChat={() => handleOpenChat(profile)}
                      />
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
