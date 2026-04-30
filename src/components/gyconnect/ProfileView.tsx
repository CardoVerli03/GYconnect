'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Music,
  Dumbbell,
  UtensilsCrossed,
  Film,
  BookOpen,
  Gamepad2,
  PartyPopper,
  Trees,
  Plane,
  Camera,
  ChefHat,
  Shirt,
  HeartPulse,
  Palette,
  Laptop,
  Brain,
  Sparkles,
  Headphones,
  Flame,
  Moon,
  MapPin,
  Eye,
  Star,
  Diamond,
  Coins,
  User,
  Crown,
  Edit3,
  Smile,
  Shield,
  Ban,
  AlertTriangle,
  Trash2,
  LogOut,
  ChevronRight,
  Zap,
  X,
  Check,
  PartyPopper as Confetti,
  Share2,
  ExternalLink,
  MessageSquare,
} from 'lucide-react'
import { useAppStore, type ProfileInfo } from '@/lib/store'
import { SUBSCRIPTION_PLANS, MOOD_STATUSES, PROFILE_TAGS, FREEMIUM_MODE, type SubscriptionPlan, type MoodStatus } from '@/lib/types'

// ─── Vibe → Lucide icon component map ─────────────────────────
const VIBE_ICON_MAP: Record<string, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  music: Music,
  sports: Dumbbell,
  food: UtensilsCrossed,
  movies: Film,
  books: BookOpen,
  gaming: Gamepad2,
  dance: PartyPopper,
  nature: Trees,
  travel: Plane,
  photography: Camera,
  cooking: ChefHat,
  fashion: Shirt,
  fitness: HeartPulse,
  art: Palette,
  tech: Laptop,
  meditation: Brain,
}

const VIBE_LABEL_MAP: Record<string, string> = {
  music: 'Music',
  sports: 'Sports',
  food: 'Food',
  movies: 'Movies',
  books: 'Books',
  gaming: 'Gaming',
  dance: 'Dance',
  nature: 'Nature',
  travel: 'Travel',
  photography: 'Photography',
  cooking: 'Cooking',
  fashion: 'Fashion',
  fitness: 'Fitness',
  art: 'Art',
  tech: 'Tech',
  meditation: 'Meditation',
}

const MOOD_ICON_MAP: Record<string, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  social: Sparkles,
  chilling: Headphones,
  ready_to_vibe: Flame,
  lowkey: Moon,
  deep_thoughts: Brain,
}

const MOOD_LABEL_MAP: Record<string, string> = {
  social: 'Feeling social',
  chilling: 'Chilling',
  ready_to_vibe: 'Ready to vibe',
  lowkey: 'Lowkey',
  deep_thoughts: 'Deep thoughts',
}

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
const SUB_BADGE_CONFIG: Record<string, { icon: React.ComponentType<{ className?: string }>; color: string; label: string; gradient: string }> = {
  free: { icon: User, color: 'text-zinc-500 dark:text-zinc-400', label: 'Free', gradient: 'from-zinc-400 to-zinc-500' },
  silver: { icon: Coins, color: 'text-gray-400 dark:text-gray-300', label: 'Silver', gradient: 'from-gray-300 to-gray-400' },
  gold: { icon: Star, color: 'text-amber-500 dark:text-amber-400', label: 'Gold', gradient: 'from-amber-400 to-amber-500' },
  diamond: { icon: Diamond, color: 'text-cyan-500 dark:text-cyan-400', label: 'Diamond', gradient: 'from-cyan-400 to-blue-500' },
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

// ─── Country flag helper ──────────────────────────────────────
function getCountryFlag(code: string): string {
  if (!code || code.length !== 2) return '🌍'
  const base = 0x1f1e6
  const chars = code.toUpperCase().split('')
  return String.fromCodePoint(base + chars[0].charCodeAt(0) - 65, base + chars[1].charCodeAt(0) - 65)
}

// ─── Profile completion calculator ────────────────────────────
function calculateCompletion(profile: ProfileInfo): { completed: number; total: number } {
  const total = 7
  let completed = 0
  if (profile.firstName) completed++
  if (profile.age) completed++
  if (profile.cityName) completed++
  if (profile.position) completed++
  if (profile.bio) completed++
  if (profile.vibes && profile.vibes.length > 0) completed++
  if (profile.profileTags && profile.profileTags.length > 0) completed++
  return { completed, total }
}

// ─── Setting row component ────────────────────────────────────
function SettingRow({
  icon: Icon,
  label,
  onClick,
  danger = false,
  iconColor,
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>
  label: string
  onClick: () => void
  danger?: boolean
  iconColor?: string
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-colors ${
        danger
          ? 'hover:bg-red-500/8 dark:hover:bg-red-500/10'
          : 'hover:bg-secondary/60'
      }`}
    >
      <div
        className={`w-9 h-9 rounded-xl flex items-center justify-center ${
          danger ? 'bg-red-500/12' : 'bg-secondary/80'
        }`}
      >
        <Icon
          className={`w-4.5 h-4.5 ${
            danger
              ? 'text-red-500 dark:text-red-400'
              : iconColor || 'text-muted-foreground'
          }`}
          strokeWidth={2.2}
        />
      </div>
      <span
        className={`flex-1 text-left text-sm font-semibold ${
          danger ? 'text-red-600 dark:text-red-400' : 'text-foreground'
        }`}
      >
        {label}
      </span>
      <ChevronRight
        className={`w-4 h-4 ${
          danger ? 'text-red-400 dark:text-red-500' : 'text-muted-foreground/40'
        }`}
        strokeWidth={2.2}
      />
    </button>
  )
}

// ─── Delete confirmation dialog ───────────────────────────────
function DeleteConfirmDialog({
  open,
  onClose,
  onConfirm,
}: {
  open: boolean
  onClose: () => void
  onConfirm: () => void
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center px-6"
          style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl p-6 border border-border/30"
            style={{
              background: 'oklch(1 0 0)',
              boxShadow: '0 24px 48px rgba(0,0,0,0.15)',
            }}
          >
            <div className="flex flex-col items-center text-center">
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
                style={{ background: 'oklch(0.96 0.04 25)' }}
              >
                <AlertTriangle className="w-7 h-7 text-red-500" strokeWidth={2} />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-1.5">Delete Profile?</h3>
              <p className="text-sm text-muted-foreground/70 leading-relaxed mb-6">
                This action is permanent and cannot be undone. All your data, matches, and messages will be lost.
              </p>
              <div className="flex items-center gap-3 w-full">
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={onClose}
                  className="flex-1 py-2.5 rounded-xl border border-border/60 text-sm font-bold text-foreground bg-secondary/40 hover:bg-secondary/60 transition-colors"
                >
                  Cancel
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={onConfirm}
                  className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white"
                  style={{
                    background: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)',
                    boxShadow: '0 4px 12px rgba(239,68,68,0.3)',
                  }}
                >
                  Delete
                </motion.button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// ─── Mood Selector Dialog ─────────────────────────────────────
function MoodSelectorDialog({
  open,
  onClose,
  currentMood,
  onSelect,
}: {
  open: boolean
  onClose: () => void
  currentMood: string
  onSelect: (mood: MoodStatus) => void
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center px-4 pb-4 sm:pb-0"
          style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl p-5 border border-border/30"
            style={{
              background: 'oklch(1 0 0)',
              boxShadow: '0 20px 48px rgba(0,0,0,0.15)',
            }}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-foreground">Change Mood</h3>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-lg flex items-center justify-center bg-secondary/60 hover:bg-secondary transition-colors"
              >
                <X className="w-4 h-4 text-muted-foreground" strokeWidth={2} />
              </button>
            </div>
            <div className="space-y-1.5">
              {MOOD_STATUSES.map((mood) => {
                const MoodIcon = MOOD_ICON_MAP[mood.value] || Sparkles
                const isSelected = currentMood === mood.value
                return (
                  <button
                    key={mood.value}
                    onClick={() => {
                      onSelect(mood.value)
                      onClose()
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                      isSelected
                        ? 'bg-coral/10 border border-coral/20'
                        : 'hover:bg-secondary/60 border border-transparent'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                        isSelected ? 'bg-coral/15' : 'bg-secondary/80'
                      }`}
                    >
                      <MoodIcon
                        className={`w-4.5 h-4.5 ${isSelected ? 'text-coral' : 'text-muted-foreground'}`}
                        strokeWidth={2.2}
                      />
                    </div>
                    <span className={`flex-1 text-left text-sm font-semibold ${
                      isSelected ? 'text-coral' : 'text-foreground'
                    }`}>
                      {mood.label}
                    </span>
                    {isSelected && (
                      <Check className="w-4 h-4 text-coral" strokeWidth={2.5} />
                    )}
                  </button>
                )
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// ─── Main ProfileView ─────────────────────────────────────────
export function ProfileView() {
  const { currentUser, setCurrentView, setCurrentUser, updateUserProfile } = useAppStore()
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [showMoodDialog, setShowMoodDialog] = useState(false)

  // Fallback demo user if no currentUser
  const profile: ProfileInfo = currentUser || {
    id: 'demo',
    telegramId: 'demo_tg',
    firstName: 'Demo',
    age: 25,
    cityName: 'Nairobi',
    countryName: 'Kenya',
    countryCode: 'KE',
    position: 'versatile',
    lookingFor: 'versatile',
    vibes: ['music', 'food', 'travel', 'fitness'],
    bio: 'Just a chill guy looking for genuine vibes in the city',
    moodStatus: 'social',
    profileTags: ['night_owl', 'foodie', 'adventurous'],
    isProfileComplete: true,
    isBanned: false,
    subscriptionPlan: 'free',
    profileViews: 24,
    streak: 7,
    lastActive: new Date().toISOString(),
    createdAt: '2024-01-01',
  }

  const completion = calculateCompletion(profile)
  const completionPct = Math.round((completion.completed / completion.total) * 100)
  const avatarGradient = getAvatarGradient(profile.firstName || 'G')
  const posColors = POSITION_COLORS[profile.position || ''] || POSITION_COLORS.versatile
  const lookingColors = POSITION_COLORS[profile.lookingFor || ''] || POSITION_COLORS.versatile
  const MoodIcon = MOOD_ICON_MAP[profile.moodStatus || ''] || Sparkles
  const moodLabel = MOOD_LABEL_MAP[profile.moodStatus || ''] || 'Feeling social'
  const subConfig = SUB_BADGE_CONFIG[profile.subscriptionPlan || 'free'] || SUB_BADGE_CONFIG.free
  const SubIcon = subConfig.icon
  const countryFlag = getCountryFlag(profile.countryCode || 'KE')

  const isPremium = profile.subscriptionPlan !== 'free'

  // Check if user is recently active (online)
  const isOnline = (() => {
    if (!profile.lastActive) return false
    const diff = Date.now() - new Date(profile.lastActive).getTime()
    return diff < 10 * 60 * 1000 // within 10 minutes
  })()

  // Profile tag label helper
  const getTagLabel = (tagId: string): string => {
    const found = PROFILE_TAGS.find((t) => t.id === tagId)
    return found ? found.name : tagId
  }

  // Profile completion suggestions
  const getMissingItems = (): string[] => {
    const missing: string[] = []
    if (!profile.bio) missing.push('Add a bio')
    if (!profile.position) missing.push('Set your position')
    if (!profile.vibes || profile.vibes.length === 0) missing.push('Pick your vibes')
    if (!profile.profileTags || profile.profileTags.length === 0) missing.push('Choose profile tags')
    if (!profile.cityName) missing.push('Set your city')
    if (!profile.lookingFor) missing.push('Set what you\'re looking for')
    if (!profile.age) missing.push('Add your age')
    return missing
  }
  const missingItems = getMissingItems()

  // Handle mood change
  const handleMoodChange = (mood: MoodStatus) => {
    updateUserProfile({ moodStatus: mood })
  }

  return (
    <div className="flex flex-col h-full relative">
      {/* ── Header ── */}
      <div className="flex-shrink-0 px-4 pt-3 pb-1">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-extrabold text-foreground tracking-tight">Profile</h1>
          <div className="flex items-center gap-2">
            {/* Hide Upgrade button in freemium mode */}
            {!FREEMIUM_MODE && (
              <button
                onClick={() => setCurrentView('upgrade')}
                className="px-3 py-1.5 rounded-full text-xs font-bold text-white"
                style={{ background: 'linear-gradient(135deg, #FF6B6B 0%, #FFD93D 100%)' }}
              >
                Upgrade
              </button>
            )}
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-secondary/80">
              <span className="text-sm leading-none">{countryFlag}</span>
              <span className="text-xs font-semibold text-muted-foreground">
                {profile.cityName}, {profile.countryName}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Scrollable content ── */}
      <div className="flex-1 overflow-y-auto custom-scrollbar px-4 pb-6">
        {/* ── Profile Card with Gradient Header ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          className="mt-3 rounded-2xl overflow-hidden border border-border/30"
          style={{
            boxShadow: '0 4px 20px rgba(0,0,0,0.06), inset 0 1px 0 rgba(255,255,255,0.8)',
          }}
        >
          {/* Gradient header with watermark initial */}
          <div
            className="relative h-28 overflow-hidden"
            style={{
              background: `linear-gradient(135deg, #FF6B6B 0%, #FF8E53 30%, #FFD93D 60%, #2DD4BF 100%)`,
            }}
          >
            {/* Large watermark initial */}
            <span
              className="absolute -right-4 -bottom-4 text-[120px] font-black text-white/10 select-none leading-none"
              style={{ fontFamily: 'system-ui' }}
            >
              {(profile.firstName || 'G')[0].toUpperCase()}
            </span>
            {/* Decorative circles */}
            <div className="absolute top-3 left-6 w-16 h-16 rounded-full bg-white/8" />
            <div className="absolute top-10 right-16 w-8 h-8 rounded-full bg-white/6" />
          </div>

          {/* Avatar overlapping the gradient header */}
          <div className="relative px-5 -mt-10">
            <div className="flex items-start gap-4">
              {/* Avatar */}
              <div
                className={`relative flex-shrink-0 w-[72px] h-[72px] rounded-2xl bg-gradient-to-br ${avatarGradient} flex items-center justify-center shadow-lg border-3 border-background`}
                style={{ boxShadow: '0 4px 16px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.3)' }}
              >
                <span className="text-3xl font-extrabold text-white/95 select-none drop-shadow-sm">
                  {(profile.firstName || 'G')[0].toUpperCase()}
                </span>
                {/* Streak fire badge with pulse animation */}
                {profile.streak > 0 && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 15, delay: 0.3 }}
                    className="absolute -top-1.5 -right-1.5 flex items-center justify-center w-7 h-7 rounded-full bg-gradient-to-br from-orange-400 to-red-500 shadow-md"
                  >
                    <motion.div
                      animate={{ scale: [1, 1.15, 1] }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      <Flame className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
                    </motion.div>
                  </motion.div>
                )}
              </div>

              {/* Name, age, location */}
              <div className="flex-1 min-w-0 pt-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xl font-bold text-foreground tracking-tight leading-tight">
                    {profile.firstName}, {profile.age}
                  </h2>
                  {/* Online indicator */}
                  {isOnline && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/25"
                    >
                      <motion.div
                        animate={{ opacity: [1, 0.5, 1] }}
                        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                        className="w-1.5 h-1.5 rounded-full bg-emerald-500"
                      />
                      <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">Online</span>
                    </motion.div>
                  )}
                  {/* Subscription badge - hide in freemium */}
                  {!FREEMIUM_MODE && profile.subscriptionPlan !== 'free' && (
                    <motion.div
                      initial={{ scale: 0, rotate: -30 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 15, delay: 0.2 }}
                      className={`flex items-center gap-0.5 px-1.5 py-0.5 rounded-full ${subConfig.color}`}
                      style={{ background: 'oklch(0.96 0.01 80 / 80%)' }}
                    >
                      <SubIcon className="w-3 h-3" />
                    </motion.div>
                  )}
                </div>
                <div className="flex items-center gap-1.5 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-muted-foreground/70 flex-shrink-0" strokeWidth={2.2} />
                  <span className="text-sm text-muted-foreground font-medium truncate">
                    {profile.cityName}, {profile.countryName}
                  </span>
                  <span className="text-base leading-none">{countryFlag}</span>
                </div>
                {/* Profile views */}
                <div className="flex items-center gap-1.5 mt-1.5">
                  <Eye className="w-3 h-3 text-muted-foreground/50" strokeWidth={2} />
                  <span className="text-xs text-muted-foreground/60 font-medium">{profile.profileViews} views</span>
                </div>
              </div>
            </div>
          </div>

            {/* Position & Looking For */}
            <div className="flex items-center gap-3 mt-4 px-5">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider">Position</span>
                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${posColors.bg} ${posColors.text} ${posColors.border}`}>
                  {POSITION_LABELS[profile.position || ''] || profile.position}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider">Looking for</span>
                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${lookingColors.bg} ${lookingColors.text} ${lookingColors.border}`}>
                  {POSITION_LABELS[profile.lookingFor || ''] || profile.lookingFor}
                </span>
              </div>
            </div>

            {/* Vibes */}
            {profile.vibes && profile.vibes.length > 0 && (
              <div className="mt-4 px-5">
                <div className="flex flex-wrap gap-2">
                  {profile.vibes.map((vibe) => {
                    const VibeIcon = VIBE_ICON_MAP[vibe]
                    const vibeLabel = VIBE_LABEL_MAP[vibe] || vibe
                    return (
                      <motion.span
                        key={vibe}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-semibold border"
                        style={{
                          background: 'oklch(0.97 0.005 80)',
                          borderColor: 'oklch(0.90 0.01 80)',
                          color: 'oklch(0.4 0.02 280)',
                        }}
                      >
                        {VibeIcon && <VibeIcon className="w-3.5 h-3.5 text-coral" strokeWidth={2.2} />}
                        {vibeLabel}
                      </motion.span>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Mood */}
            {profile.moodStatus && (
              <div className="mt-3.5 flex items-center gap-2 px-5">
                <div
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full"
                  style={{ background: 'linear-gradient(135deg, oklch(0.96 0.01 80) 0%, oklch(0.94 0.015 280) 100%)' }}
                >
                  <MoodIcon className="w-3.5 h-3.5 text-gold" strokeWidth={2.2} />
                  <span className="text-xs font-semibold text-foreground/80">{moodLabel}</span>
                </div>
              </div>
            )}

            {/* Bio */}
            {profile.bio && (
              <div className="mt-4 px-5">
                <p className="text-sm text-muted-foreground/80 leading-relaxed italic font-medium">
                  &ldquo;{profile.bio}&rdquo;
                </p>
              </div>
            )}

            {/* Tags */}
            {profile.profileTags && profile.profileTags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5 px-5">
                {profile.profileTags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold border"
                    style={{
                      background: 'oklch(0.97 0.008 80)',
                      borderColor: 'oklch(0.91 0.012 80)',
                      color: 'oklch(0.5 0.02 280)',
                    }}
                  >
                    {getTagLabel(tag)}
                  </span>
                ))}
              </div>
            )}
          {/* Bottom padding */}
          <div className="pb-4" />
        </motion.div>

        {/* ── Quick Actions ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 22, delay: 0.02 }}
          className="mt-4"
        >
          <div className="flex items-center gap-2 mb-3">
            <Zap className="w-4 h-4 text-coral" strokeWidth={2.2} />
            <h2 className="text-sm font-bold text-foreground/80 uppercase tracking-wider">Quick Actions</h2>
            <div className="flex-1 h-px bg-border/50" />
          </div>
          <div className="flex gap-3 overflow-x-auto pb-1 -mx-1 px-1 custom-scrollbar">
            {/* Share Profile */}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => window.open('https://t.me/share/url?url=https://t.me/+QAQB2vigDAlhOGFk&text=Join%20GYconnect%20-%20Your%20Safe%20Space%20to%20Connect', '_blank')}
              className="flex-shrink-0 flex flex-col items-center gap-2 px-5 py-3.5 rounded-2xl border border-border/30 transition-colors hover:bg-secondary/40"
              style={{
                background: 'oklch(1 0 0 / 90%)',
                boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
              }}
            >
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #FF6B6B 0%, #FFD93D 100%)' }}>
                <Share2 className="w-5 h-5 text-white" strokeWidth={2} />
              </div>
              <span className="text-xs font-bold text-foreground">Share Profile</span>
            </motion.button>

            {/* Edit Bio */}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setCurrentView('setup')}
              className="flex-shrink-0 flex flex-col items-center gap-2 px-5 py-3.5 rounded-2xl border border-border/30 transition-colors hover:bg-secondary/40"
              style={{
                background: 'oklch(1 0 0 / 90%)',
                boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
              }}
            >
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #FFD93D 0%, #FF8E53 100%)' }}>
                <Edit3 className="w-5 h-5 text-white" strokeWidth={2} />
              </div>
              <span className="text-xs font-bold text-foreground">Edit Bio</span>
            </motion.button>

            {/* Change Mood */}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowMoodDialog(true)}
              className="flex-shrink-0 flex flex-col items-center gap-2 px-5 py-3.5 rounded-2xl border border-border/30 transition-colors hover:bg-secondary/40"
              style={{
                background: 'oklch(1 0 0 / 90%)',
                boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
              }}
            >
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #2DD4BF 0%, #06B6D4 100%)' }}>
                <Smile className="w-5 h-5 text-white" strokeWidth={2} />
              </div>
              <span className="text-xs font-bold text-foreground">Change Mood</span>
            </motion.button>

            {/* Support Channel */}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => window.open('https://t.me/+QAQB2vigDAlhOGFk', '_blank')}
              className="flex-shrink-0 flex flex-col items-center gap-2 px-5 py-3.5 rounded-2xl border border-border/30 transition-colors hover:bg-secondary/40"
              style={{
                background: 'oklch(1 0 0 / 90%)',
                boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
              }}
            >
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #229ED9 0%, #1A8BC4 100%)' }}>
                <MessageSquare className="w-5 h-5 text-white" strokeWidth={2} />
              </div>
              <span className="text-xs font-bold text-foreground">Support</span>
            </motion.button>
          </div>
        </motion.div>

        {/* ── Profile Completion ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 22, delay: 0.05 }}
          className="mt-4 rounded-2xl p-4 border border-border/30"
          style={{
            background: 'oklch(1 0 0 / 90%)',
            boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
          }}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-foreground/70 uppercase tracking-wider">
              Profile Completion
            </span>
            <span className="text-sm font-extrabold text-foreground">
              {completion.completed}/{completion.total} complete
            </span>
          </div>
          <div
            className="relative w-full h-2.5 rounded-full overflow-hidden"
            style={{ background: 'oklch(0.92 0.01 80)' }}
          >
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${completionPct}%` }}
              transition={{ duration: 1, ease: [0.25, 0.46, 0.45, 0.94], delay: 0.3 }}
              className={`absolute inset-y-0 left-0 rounded-full ${
                completionPct === 100
                  ? 'bg-gradient-to-r from-emerald-400 to-teal-500'
                  : 'bg-gradient-to-r from-coral to-coral-dark'
              }`}
              style={{
                boxShadow: completionPct === 100 ? '0 0 12px rgba(45,212,191,0.4)' : 'none',
              }}
            />
          </div>
          {completionPct < 100 && missingItems.length > 0 && (
            <div className="mt-2.5 space-y-1.5">
              <p className="text-[11px] text-muted-foreground/50 font-medium">
                Complete your profile to get more matches:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {missingItems.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-coral/8 text-coral/70 border border-coral/15"
                  >
                    <span className="w-1 h-1 rounded-full bg-coral/50" />
                    {item}
                  </span>
                ))}
              </div>
            </div>
          )}
          {completionPct === 100 && (
            <div className="flex items-center gap-1.5 mt-2">
              <Check className="w-3.5 h-3.5 text-emerald-500" strokeWidth={2.5} />
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">Profile complete! You\'re all set 🎉</span>
            </div>
          )}
        </motion.div>

        {/* ── Profile Views Stat ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 22, delay: 0.1 }}
          className="mt-3 rounded-2xl p-4 border border-border/30"
          style={{
            background: 'oklch(1 0 0 / 90%)',
            boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
          }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: 'oklch(0.96 0.02 280 / 80%)' }}
            >
              <Eye className="w-5 h-5 text-foreground/50" strokeWidth={2} />
            </div>
            <div>
              <p className="text-sm font-bold text-foreground">
                Your profile was viewed {profile.profileViews} times this week
              </p>
              <p className="text-xs text-muted-foreground/50 mt-0.5">
                {profile.profileViews > 20 ? '🔥 You\'re popular!' : 'Keep your profile active for more views'}
              </p>
            </div>
          </div>
        </motion.div>

        {/* ── Activity Streak ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 22, delay: 0.15 }}
          className="mt-3 rounded-2xl p-4 border border-border/30"
          style={{
            background: 'oklch(1 0 0 / 90%)',
            boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
          }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{
                background: profile.streak > 0
                  ? 'linear-gradient(135deg, #FF6B6B 0%, #FFD93D 100%)'
                  : 'oklch(0.96 0.005 80)',
              }}
            >
              <Flame
                className={`w-5 h-5 ${profile.streak > 0 ? 'text-white' : 'text-muted-foreground/40'}`}
                strokeWidth={2}
              />
            </div>
            <div>
              <p className="text-sm font-bold text-foreground">
                {profile.streak > 0 ? `${profile.streak}-day streak! 🔥` : 'No active streak'}
              </p>
              <p className="text-xs text-muted-foreground/50 mt-0.5">
                {profile.streak > 0
                  ? 'Keep it going — stay active daily!'
                  : 'Log in daily to build your streak'}
              </p>
            </div>
          </div>
        </motion.div>

        {/* ── Subscription Status ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 22, delay: 0.2 }}
          className="mt-4"
        >
          <div className="flex items-center gap-2 mb-3">
            <Crown className="w-4 h-4 text-gold" strokeWidth={2.2} />
            <h2 className="text-sm font-bold text-foreground/80 uppercase tracking-wider">Subscription</h2>
            <div className="flex-1 h-px bg-border/50" />
          </div>

          {/* Gradient border wrapper for subscription card */}
          <div
            className="rounded-2xl p-[1.5px]"
            style={{
              background: FREEMIUM_MODE
                ? 'linear-gradient(135deg, #2DD4BF 0%, #06B6D4 50%, #2DD4BF 100%)'
                : 'linear-gradient(135deg, #FF6B6B 0%, #FFD93D 50%, #2DD4BF 100%)',
            }}
          >
          <div
            className="rounded-2xl p-4"
            style={{
              background: 'oklch(1 0 0 / 95%)',
            }}
          >
            {FREEMIUM_MODE ? (
              /* ── Freemium mode: All features free ── */
              <>
                <div className="flex items-center gap-3 mb-3">
                  <div
                    className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal to-emerald-500 flex items-center justify-center shadow-md"
                  >
                    <Zap className="w-6 h-6 text-white" strokeWidth={1.8} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-foreground text-base">All Features Free</span>
                      <span
                        className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-bold"
                        style={{
                          background: 'oklch(0.93 0.03 160 / 80%)',
                          color: 'oklch(0.45 0.1 160)',
                        }}
                      >
                        Active
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground/60 mt-0.5">
                      All features unlocked — Free for now! 🎉
                    </p>
                  </div>
                </div>
                <div
                  className="flex items-center gap-2 py-2.5 px-4 rounded-xl justify-center"
                  style={{
                    background: 'linear-gradient(135deg, rgba(45,212,191,0.1) 0%, rgba(6,182,212,0.1) 100%)',
                    border: '1px solid oklch(0.85 0.06 190 / 40%)',
                  }}
                >
                  <Sparkles className="w-4 h-4 text-teal dark:text-cyan-400" strokeWidth={2.2} />
                  <span className="text-sm font-bold text-teal dark:text-cyan-400">Unlimited chats, likes & all features</span>
                </div>
              </>
            ) : (
              /* ── Normal subscription UI (when not freemium) ── */
              <>
                <div className="flex items-center gap-3 mb-3">
                  <div
                    className={`w-12 h-12 rounded-xl bg-gradient-to-br ${subConfig.gradient} flex items-center justify-center shadow-md`}
                  >
                    <SubIcon className="w-6 h-6 text-white" strokeWidth={1.8} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-foreground text-base">{subConfig.label} Plan</span>
                      {isPremium && (
                        <span
                          className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-bold"
                          style={{
                            background: 'oklch(0.96 0.02 80)',
                            color: subConfig.color,
                          }}
                        >
                          Active
                        </span>
                      )}
                    </div>
                    {isPremium && profile.subscriptionExpiry ? (
                      <p className="text-xs text-muted-foreground/60 mt-0.5">
                        Expires {new Date(profile.subscriptionExpiry).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
                      </p>
                    ) : !isPremium ? (
                      <p className="text-xs text-muted-foreground/60 mt-0.5">
                        {SUBSCRIPTION_PLANS.find((p) => p.id === 'free')?.chatsPerDay === -1 ? 'Unlimited' : SUBSCRIPTION_PLANS.find((p) => p.id === 'free')?.chatsPerDay} chats/day
                      </p>
                    ) : null}
                  </div>
                </div>

                {/* Upgrade button — only when not freemium */}
                {profile.subscriptionPlan !== 'diamond' && (
                  <button
                    onClick={() => setCurrentView('upgrade')}
                    className="w-full py-2.5 rounded-xl text-sm font-bold text-white active:scale-[0.96] transition-transform"
                    style={{
                      background: 'linear-gradient(135deg, #FF6B6B 0%, #EE5A5A 50%, #FFD93D 100%)',
                      boxShadow: '0 4px 16px rgba(255,107,107,0.3)',
                    }}
                  >
                    {isPremium ? 'Upgrade to Diamond' : 'Upgrade Plan'}
                  </button>
                )}

                {/* Diamond user — all features unlocked */}
                {profile.subscriptionPlan === 'diamond' && (
                  <div
                    className="flex items-center gap-2 py-2.5 px-4 rounded-xl text-center justify-center"
                    style={{
                      background: 'linear-gradient(135deg, rgba(45,212,191,0.1) 0%, rgba(6,182,212,0.1) 100%)',
                      border: '1px solid oklch(0.85 0.06 190 / 40%)',
                    }}
                  >
                    <Zap className="w-4 h-4 text-teal dark:text-cyan-400" strokeWidth={2.2} />
                    <span className="text-sm font-bold text-teal dark:text-cyan-400">All features unlocked</span>
                  </div>
                )}
              </>
            )}
          </div>
          </div>
        </motion.div>

        {/* ── Settings Section ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 22, delay: 0.25 }}
          className="mt-4"
        >
          <div className="flex items-center gap-2 mb-3">
            <Shield className="w-4 h-4 text-muted-foreground/60" strokeWidth={2.2} />
            <h2 className="text-sm font-bold text-foreground/80 uppercase tracking-wider">Settings</h2>
            <div className="flex-1 h-px bg-border/50" />
          </div>

          <div
            className="rounded-2xl border border-border/30 overflow-hidden"
            style={{
              background: 'oklch(1 0 0 / 90%)',
              boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
            }}
          >
            <SettingRow icon={Edit3} label="Edit Profile" onClick={() => setCurrentView('setup')} iconColor="text-coral" />
            <SettingRow icon={Smile} label="Change Mood" onClick={() => setShowMoodDialog(true)} iconColor="text-gold" />
            <SettingRow icon={Share2} label="Invite Friends" onClick={() => {
              window.open('https://t.me/share/url?url=https://t.me/+QAQB2vigDAlhOGFk&text=Join%20GYconnect%20-%20Your%20Safe%20Space%20to%20Connect%20%F0%9F%8C%88', '_blank')
            }} iconColor="text-teal" />
            <SettingRow icon={Shield} label="Privacy Settings" onClick={() => {}} />
            <SettingRow icon={Ban} label="Block List" onClick={() => {}} />
            <SettingRow icon={AlertTriangle} label="Report a Problem" onClick={() => {}} />
            <SettingRow icon={ExternalLink} label="Support Channel" onClick={() => window.open('https://t.me/+QAQB2vigDAlhOGFk', '_blank')} iconColor="text-teal" />
          </div>
        </motion.div>

        {/* ── Danger Zone ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 22, delay: 0.3 }}
          className="mt-6 mb-4"
        >
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="w-4 h-4 text-red-400" strokeWidth={2.2} />
            <h2 className="text-sm font-bold text-red-500/80 uppercase tracking-wider">Danger Zone</h2>
            <div className="flex-1 h-px bg-red-200/50 dark:bg-red-500/20" />
          </div>

          <div
            className="rounded-2xl border border-red-200/40 dark:border-red-500/15 overflow-hidden"
            style={{
              background: 'oklch(1 0 0 / 90%)',
            }}
          >
            <SettingRow icon={Trash2} label="Delete Profile" onClick={() => setShowDeleteDialog(true)} danger />
            <SettingRow icon={LogOut} label="Log Out" onClick={() => setCurrentUser(null)} danger />
          </div>
        </motion.div>
      </div>

      {/* Delete confirmation dialog */}
      <DeleteConfirmDialog
        open={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={() => {
          setCurrentUser(null)
          setShowDeleteDialog(false)
        }}
      />

      {/* Mood selector dialog */}
      <MoodSelectorDialog
        open={showMoodDialog}
        onClose={() => setShowMoodDialog(false)}
        currentMood={profile.moodStatus || 'social'}
        onSelect={handleMoodChange}
      />
    </div>
  )
}
