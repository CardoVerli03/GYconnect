'use client'

import { useEffect, useMemo, useCallback, useState } from 'react'
import { motion, AnimatePresence, type PanInfo } from 'framer-motion'
import {
  X,
  Heart,
  Zap,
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
  Eye,
  SlidersHorizontal,
  Star,
  Diamond,
  Coins,
  MapPin,
  Crown,
  Map,
  Flag,
  ChevronDown,
  ChevronUp,
  MessageCircle,
  RotateCcw,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react'
import { useAppStore, type ProfileInfo } from '@/lib/store'
import { FREEMIUM_MODE, MOOD_STATUSES, SUBSCRIPTION_PLANS, type SubscriptionPlan, type ReportReason, DAILY_VIBE_QUESTIONS } from '@/lib/types'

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
const SUB_BADGE: Record<string, { icon: React.ComponentType<{ className?: string }>; color: string; label: string }> = {
  silver: { icon: Coins, color: 'text-gray-400 dark:text-gray-300', label: 'Silver' },
  gold: { icon: Star, color: 'text-amber-500 dark:text-amber-400', label: 'Gold' },
  diamond: { icon: Diamond, color: 'text-cyan-500 dark:text-cyan-400', label: 'Diamond' },
}

// ─── Country flag helper ──────────────────────────────────────
function getCountryFlag(code: string): string {
  if (!code || code.length !== 2) return '🌍'
  const base = 0x1f1e6
  const chars = code.toUpperCase().split('')
  return String.fromCodePoint(base + chars[0].charCodeAt(0) - 65, base + chars[1].charCodeAt(0) - 65)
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

// ─── Match meter color based on percentage ────────────────────
function getMatchColor(pct: number): string {
  if (pct >= 80) return 'from-emerald-400 to-teal-500'
  if (pct >= 60) return 'from-amber-400 to-orange-500'
  if (pct >= 40) return 'from-orange-400 to-rose-500'
  return 'from-rose-400 to-pink-500'
}

// ─── Card direction for swipe animation ───────────────────────
type SwipeDirection = 'left' | 'right' | 'up' | null

// ─── Report reasons config ────────────────────────────────────
const REPORT_REASONS: { value: ReportReason; label: string }[] = [
  { value: 'scam', label: 'Scam / Fraud' },
  { value: 'harassment', label: 'Harassment' },
  { value: 'fake', label: 'Fake Profile' },
  { value: 'spam', label: 'Spam' },
  { value: 'underage', label: 'Underage User' },
  { value: 'other', label: 'Other' },
]

// ─── Report Dialog component ────────────────────────────────────
function ReportDialog({
  open,
  onClose,
  reportedName,
  reporterId,
  reportedId,
}: {
  open: boolean
  onClose: () => void
  reportedName: string
  reporterId: string
  reportedId: string
}) {
  const [reason, setReason] = useState<ReportReason | ''>('')
  const [description, setDescription] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async () => {
    if (!reason) return
    setSubmitting(true)
    try {
      await fetch('/api/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reporterId,
          reportedId,
          reason,
          description: description.trim() || null,
        }),
      })
      setSubmitted(true)
    } catch {
      // Offline — still show success for UX
      setSubmitted(true)
    } finally {
      setSubmitting(false)
    }
  }

  const handleClose = () => {
    setReason('')
    setDescription('')
    setSubmitted(false)
    onClose()
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center px-4"
          style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
          onClick={handleClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl p-5 border border-border/30"
            style={{
              background: 'oklch(1 0 0)',
              boxShadow: '0 24px 48px rgba(0,0,0,0.15)',
            }}
          >
            {submitted ? (
              <div className="flex flex-col items-center text-center py-4">
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
                  style={{ background: 'oklch(0.93 0.03 160 / 80%)' }}
                >
                  <Sparkles className="w-7 h-7 text-emerald-600" strokeWidth={2} />
                </div>
                <h3 className="text-lg font-bold text-foreground mb-1.5">Report Submitted</h3>
                <p className="text-sm text-muted-foreground/70 leading-relaxed">
                  Thank you. We&apos;ll review your report and take action if necessary.
                </p>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={handleClose}
                  className="mt-5 px-6 py-2.5 rounded-xl text-sm font-bold text-white"
                  style={{
                    background: 'linear-gradient(135deg, #2DD4BF 0%, #06B6D4 100%)',
                    boxShadow: '0 4px 12px rgba(45,212,191,0.3)',
                  }}
                >
                  Done
                </motion.button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-bold text-foreground">Report {reportedName}</h3>
                  <button
                    onClick={handleClose}
                    className="w-8 h-8 rounded-lg flex items-center justify-center bg-secondary/60 hover:bg-secondary transition-colors"
                  >
                    <X className="w-4 h-4 text-muted-foreground" strokeWidth={2} />
                  </button>
                </div>

                <div className="space-y-2 mb-4">
                  {REPORT_REASONS.map((r) => (
                    <button
                      key={r.value}
                      onClick={() => setReason(r.value)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all border ${
                        reason === r.value
                          ? 'bg-coral/10 border-coral/20'
                          : 'hover:bg-secondary/60 border-transparent'
                      }`}
                    >
                      <span className={`flex-1 text-left text-sm font-semibold ${
                        reason === r.value ? 'text-coral' : 'text-foreground'
                      }`}>
                        {r.label}
                      </span>
                      {reason === r.value && (
                        <div className="w-5 h-5 rounded-full bg-coral flex items-center justify-center">
                          <span className="text-white text-[10px] font-bold">✓</span>
                        </div>
                      )}
                    </button>
                  ))}
                </div>

                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Add details (optional)..."
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl bg-secondary/70 text-sm font-medium text-foreground placeholder:text-muted-foreground/50 outline-none focus:ring-2 focus:ring-coral/30 transition-shadow resize-none mb-4"
                />

                <div className="flex gap-3">
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={handleClose}
                    className="flex-1 py-2.5 rounded-xl border border-border/60 text-sm font-bold text-foreground bg-secondary/40 hover:bg-secondary/60 transition-colors"
                  >
                    Cancel
                  </motion.button>
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={handleSubmit}
                    disabled={!reason || submitting}
                    className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-40 transition-opacity"
                    style={{
                      background: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)',
                      boxShadow: reason ? '0 4px 12px rgba(239,68,68,0.3)' : 'none',
                    }}
                  >
                    {submitting ? 'Reporting...' : 'Report'}
                  </motion.button>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// ─── Filter state type ──────────────────────────────────────────
interface FilterState {
  positions: string[]
  ageMin: number
  ageMax: number
  onlineNow: boolean
  hasBio: boolean
}

const DEFAULT_FILTERS: FilterState = {
  positions: [],
  ageMin: 18,
  ageMax: 60,
  onlineNow: false,
  hasBio: false,
}

const FILTER_POSITIONS: { value: string; label: string }[] = [
  { value: 'top', label: 'Top' },
  { value: 'bottom', label: 'Bottom' },
  { value: 'versatile', label: 'Versatile' },
  { value: 'side', label: 'Side' },
]

// ─── Filter Dialog component ────────────────────────────────────
function FilterDialog({
  open,
  onClose,
  filters,
  onApply,
}: {
  open: boolean
  onClose: () => void
  filters: FilterState
  onApply: (filters: FilterState) => void
}) {
  const [local, setLocal] = useState<FilterState>(filters)
  const [prevOpen, setPrevOpen] = useState(false)

  // Sync local state when dialog opens (using state comparison, not effect)
  if (open && !prevOpen) {
    setLocal(filters)
    setPrevOpen(true)
  }
  if (!open && prevOpen) {
    setPrevOpen(false)
  }

  const activeCount = useMemo(() => {
    let count = 0
    if (local.positions.length > 0) count++
    if (local.ageMin > 18 || local.ageMax < 60) count++
    if (local.onlineNow) count++
    if (local.hasBio) count++
    return count
  }, [local])

  const togglePosition = (pos: string) => {
    setLocal((prev) => ({
      ...prev,
      positions: prev.positions.includes(pos)
        ? prev.positions.filter((p) => p !== pos)
        : [...prev.positions, pos],
    }))
  }

  const handleReset = () => {
    setLocal(DEFAULT_FILTERS)
  }

  const handleApply = () => {
    onApply(local)
    onClose()
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center"
          style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 300, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 300, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-t-3xl sm:rounded-2xl p-5 border border-border/30 max-h-[85vh] overflow-y-auto custom-scrollbar"
            style={{
              background: 'oklch(1 0 0)',
              boxShadow: '0 -8px 48px rgba(0,0,0,0.15)',
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #FF6B6B 0%, #FFD93D 100%)' }}
                >
                  <SlidersHorizontal className="w-4 h-4 text-white" strokeWidth={2.2} />
                </div>
                <h3 className="text-lg font-bold text-foreground">Filters</h3>
                {activeCount > 0 && (
                  <span
                    className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[10px] font-bold text-white"
                    style={{ background: 'linear-gradient(135deg, #FF6B6B 0%, #EE5A5A 100%)' }}
                  >
                    {activeCount}
                  </span>
                )}
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-lg flex items-center justify-center bg-secondary/60 hover:bg-secondary transition-colors"
              >
                <X className="w-4 h-4 text-muted-foreground" strokeWidth={2} />
              </button>
            </div>

            {/* Position multi-select */}
            <div className="mb-5">
              <label className="text-xs font-bold text-foreground/70 uppercase tracking-wider mb-2.5 block">
                Position
              </label>
              <div className="flex flex-wrap gap-2">
                {FILTER_POSITIONS.map((pos) => {
                  const isSelected = local.positions.includes(pos.value)
                  const posColor = POSITION_COLORS[pos.value] || POSITION_COLORS.versatile
                  return (
                    <motion.button
                      key={pos.value}
                      whileTap={{ scale: 0.93 }}
                      onClick={() => togglePosition(pos.value)}
                      className={`inline-flex items-center px-3.5 py-2 rounded-xl text-sm font-semibold border transition-all ${
                        isSelected
                          ? `${posColor.bg} ${posColor.text} ${posColor.border}`
                          : 'border-border/30 text-muted-foreground hover:border-border/60'
                      }`}
                    >
                      {pos.label}
                    </motion.button>
                  )
                })}
              </div>
            </div>

            {/* Age Range */}
            <div className="mb-5">
              <label className="text-xs font-bold text-foreground/70 uppercase tracking-wider mb-2.5 block">
                Age Range
              </label>
              <div className="flex items-center gap-3">
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-muted-foreground/60">Min</span>
                    <span className="text-sm font-bold text-foreground">{local.ageMin}</span>
                  </div>
                  <input
                    type="range"
                    min={18}
                    max={60}
                    value={local.ageMin}
                    onChange={(e) => {
                      const val = parseInt(e.target.value)
                      setLocal((prev) => ({ ...prev, ageMin: Math.min(val, prev.ageMax) }))
                    }}
                    className="w-full h-1.5 rounded-full appearance-none cursor-pointer accent-coral"
                    style={{ background: `linear-gradient(to right, #FF6B6B ${((local.ageMin - 18) / 42) * 100}%, oklch(0.90 0.01 80) ${((local.ageMin - 18) / 42) * 100}%)` }}
                  />
                </div>
                <span className="text-muted-foreground/40 mt-4">–</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-muted-foreground/60">Max</span>
                    <span className="text-sm font-bold text-foreground">{local.ageMax}</span>
                  </div>
                  <input
                    type="range"
                    min={18}
                    max={60}
                    value={local.ageMax}
                    onChange={(e) => {
                      const val = parseInt(e.target.value)
                      setLocal((prev) => ({ ...prev, ageMax: Math.max(val, prev.ageMin) }))
                    }}
                    className="w-full h-1.5 rounded-full appearance-none cursor-pointer accent-teal"
                    style={{ background: `linear-gradient(to right, #2DD4BF ${((local.ageMax - 18) / 42) * 100}%, oklch(0.90 0.01 80) ${((local.ageMax - 18) / 42) * 100}%)` }}
                  />
                </div>
              </div>
            </div>

            {/* Toggles */}
            <div className="space-y-3 mb-6">
              {/* Online Now toggle */}
              <button
                onClick={() => setLocal((prev) => ({ ...prev, onlineNow: !prev.onlineNow }))}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-border/30 hover:bg-secondary/30 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm" style={{ boxShadow: '0 0 6px rgba(16,185,129,0.5)' }} />
                  <span className="text-sm font-semibold text-foreground">Online Now</span>
                </div>
                {local.onlineNow ? (
                  <ToggleRight className="w-6 h-6 text-coral" strokeWidth={1.8} />
                ) : (
                  <ToggleLeft className="w-6 h-6 text-muted-foreground/40" strokeWidth={1.8} />
                )}
              </button>

              {/* Has Bio toggle */}
              <button
                onClick={() => setLocal((prev) => ({ ...prev, hasBio: !prev.hasBio }))}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-border/30 hover:bg-secondary/30 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <MessageCircle className="w-4 h-4 text-gold" strokeWidth={2.2} />
                  <span className="text-sm font-semibold text-foreground">Has Bio</span>
                </div>
                {local.hasBio ? (
                  <ToggleRight className="w-6 h-6 text-coral" strokeWidth={1.8} />
                ) : (
                  <ToggleLeft className="w-6 h-6 text-muted-foreground/40" strokeWidth={1.8} />
                )}
              </button>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={handleReset}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-border/60 text-sm font-bold text-muted-foreground bg-secondary/40 hover:bg-secondary/60 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" strokeWidth={2.2} />
                Reset
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={handleApply}
                className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white"
                style={{
                  background: 'linear-gradient(135deg, #FF6B6B 0%, #EE5A5A 100%)',
                  boxShadow: '0 4px 12px rgba(255,107,107,0.3)',
                }}
              >
                Apply Filters{activeCount > 0 ? ` (${activeCount})` : ''}
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// ─── DailyVibeCard component ────────────────────────────────────
function DailyVibeCard({ userId }: { userId: string }) {
  const [question, setQuestion] = useState('')
  const [userAnswer, setUserAnswer] = useState<string | null>(null)
  const [inputText, setInputText] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    if (!userId) return
    async function fetchVibe() {
      try {
        const res = await fetch(`/api/daily-vibe?userId=${userId}`)
        if (res.ok) {
          const data = await res.json()
          setQuestion(data.question)
          setUserAnswer(data.userAnswer)
        }
      } catch {
        // Use fallback from DAILY_VIBE_QUESTIONS
        const dayOfYear = Math.floor(
          (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
        )
        setQuestion(DAILY_VIBE_QUESTIONS[dayOfYear % DAILY_VIBE_QUESTIONS.length])
      }
    }
    fetchVibe()
  }, [userId])

  const handleSubmit = async () => {
    const answer = inputText.trim()
    if (!answer) return
    setSubmitting(true)
    try {
      await fetch('/api/daily-vibe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, answer }),
      })
      setUserAnswer(answer)
    } catch {
      setUserAnswer(answer)
    } finally {
      setSubmitting(false)
      setInputText('')
    }
  }

  if (dismissed) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
      className="rounded-2xl border border-border/30 overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, oklch(0.98 0.015 80) 0%, oklch(0.96 0.02 280) 100%)',
        boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
      }}
    >
      {/* Header bar */}
      <div
        onClick={() => setCollapsed(!collapsed)}
        className="w-full flex items-center gap-2 px-4 py-2.5 hover:bg-secondary/30 transition-colors cursor-pointer"
      >
        <MessageCircle className="w-4 h-4 text-coral" strokeWidth={2.2} />
        <span className="flex-1 text-left text-xs font-bold text-foreground/80 uppercase tracking-wider">
          Daily Vibe
        </span>
        {collapsed ? (
          <ChevronDown className="w-4 h-4 text-muted-foreground/50" strokeWidth={2} />
        ) : (
          <ChevronUp className="w-4 h-4 text-muted-foreground/50" strokeWidth={2} />
        )}
        <button
          onClick={(e) => {
            e.stopPropagation()
            setDismissed(true)
          }}
          className="w-6 h-6 rounded-lg flex items-center justify-center hover:bg-secondary/60 transition-colors"
        >
          <X className="w-3 h-3 text-muted-foreground/50" strokeWidth={2} />
        </button>
      </div>

      {/* Content */}
      <AnimatePresence>
        {!collapsed && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-3.5">
              <p className="text-sm font-semibold text-foreground/90 mb-2.5">{question}</p>
              {userAnswer ? (
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl" style={{ background: 'oklch(0.93 0.03 160 / 40%)' }}>
                  <span className="text-sm">✅</span>
                  <span className="text-sm font-medium text-emerald-700 dark:text-emerald-400">Answered today&apos;s vibe!</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Your answer..."
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && inputText.trim()) handleSubmit()
                    }}
                    className="flex-1 h-9 px-3 rounded-xl bg-secondary/70 text-sm font-medium text-foreground placeholder:text-muted-foreground/50 outline-none focus:ring-2 focus:ring-coral/30 transition-shadow"
                  />
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={handleSubmit}
                    disabled={!inputText.trim() || submitting}
                    className="h-9 px-3.5 rounded-xl text-xs font-bold text-white disabled:opacity-40 transition-opacity"
                    style={{
                      background: 'linear-gradient(135deg, #FF6B6B 0%, #EE5A5A 100%)',
                      boxShadow: inputText.trim() ? '0 2px 8px rgba(255,107,107,0.3)' : 'none',
                    }}
                  >
                    {submitting ? '...' : 'Send'}
                  </motion.button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

// ─── ProfileCard sub-component ────────────────────────────────
function ProfileCard({
  profile,
  vibeMatchPct,
  onSwipe,
  onReport,
}: {
  profile: ProfileInfo
  vibeMatchPct: number
  onSwipe: (dir: SwipeDirection) => void
  onReport: () => void
}) {
  const [dragDir, setDragDir] = useState<SwipeDirection>(null)
  const [exitDir, setExitDir] = useState<SwipeDirection>(null)

  const posColors = POSITION_COLORS[profile.position || ''] || POSITION_COLORS.versatile
  const lookingColors = POSITION_COLORS[profile.lookingFor || ''] || POSITION_COLORS.versatile
  const avatarGradient = getAvatarGradient(profile.firstName || 'G')
  const MoodIcon = MOOD_ICON_MAP[profile.moodStatus || ''] || Sparkles
  const moodLabel = MOOD_LABEL_MAP[profile.moodStatus || ''] || 'Feeling social'
  const matchColor = getMatchColor(vibeMatchPct)
  const subBadge = SUB_BADGE[profile.subscriptionPlan]

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const threshold = 80
    const xOff = info.offset.x
    const yOff = info.offset.y

    if (xOff > threshold) {
      setExitDir('right')
      onSwipe('right')
    } else if (xOff < -threshold) {
      setExitDir('left')
      onSwipe('left')
    } else if (yOff < -threshold) {
      setExitDir('up')
      onSwipe('up')
    }
  }

  const handleDrag = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const threshold = 30
    if (info.offset.x > threshold) setDragDir('right')
    else if (info.offset.x < -threshold) setDragDir('left')
    else if (info.offset.y < -threshold) setDragDir('up')
    else setDragDir(null)
  }

  const exitX = exitDir === 'right' ? 500 : exitDir === 'left' ? -500 : 0
  const exitY = exitDir === 'up' ? -500 : 0

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.92, y: 30 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, x: exitX, y: exitY, scale: 0.9, rotate: exitDir === 'right' ? 8 : exitDir === 'left' ? -8 : 0 }}
      transition={{ type: 'spring', stiffness: 280, damping: 25 }}
      drag={exitDir ? false : 'x'}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.7}
      onDragEnd={handleDragEnd}
      onDrag={handleDrag}
      className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing touch-none select-none"
    >
      {/* Swipe overlay hints */}
      <AnimatePresence>
        {dragDir === 'right' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-10 rounded-3xl pointer-events-none flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, rgba(255,107,107,0.15) 0%, rgba(255,107,107,0.05) 100%)' }}
          >
            <div className="border-3 border-coral rounded-2xl px-8 py-3 rotate-[-15deg]">
              <Heart className="w-14 h-14 text-coral fill-coral" />
            </div>
          </motion.div>
        )}
        {dragDir === 'left' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-10 rounded-3xl pointer-events-none flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, rgba(100,100,120,0.15) 0%, rgba(100,100,120,0.05) 100%)' }}
          >
            <div className="border-3 border-muted-foreground/40 rounded-2xl px-8 py-3 rotate-[15deg]">
              <X className="w-14 h-14 text-muted-foreground/60" strokeWidth={3} />
            </div>
          </motion.div>
        )}
        {dragDir === 'up' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-10 rounded-3xl pointer-events-none flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, rgba(255,217,61,0.15) 0%, rgba(255,217,61,0.05) 100%)' }}
          >
            <div className="border-3 border-gold rounded-2xl px-8 py-3 rotate-[0deg]">
              <Zap className="w-14 h-14 text-gold fill-gold" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Card body */}
      <div
        className="relative w-full h-full rounded-3xl overflow-hidden"
        style={{
          background: 'linear-gradient(165deg, oklch(1 0 0 / 95%) 0%, oklch(0.98 0.005 80 / 95%) 50%, oklch(0.96 0.01 280 / 95%) 100%)',
          boxShadow: '0 8px 32px rgba(0,0,0,0.08), 0 2px 8px rgba(0,0,0,0.04), inset 0 1px 0 rgba(255,255,255,0.8)',
        }}
      >
        {/* Decorative top accent gradient bar */}
        <div
          className="h-1.5 w-full"
          style={{
            background: `linear-gradient(90deg, #FF6B6B 0%, #FFD93D 50%, #2DD4BF 100%)`,
          }}
        />

        <div className="px-5 pt-4 pb-3 h-full overflow-y-auto custom-scrollbar">
          {/* ── Header row: avatar + name + meta ── */}
          <div className="flex items-start gap-4">
            {/* Stylized initial avatar */}
            <div
              className={`relative flex-shrink-0 w-[72px] h-[72px] rounded-2xl bg-gradient-to-br ${avatarGradient} flex items-center justify-center shadow-lg`}
              style={{
                boxShadow: '0 4px 16px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.3)',
              }}
            >
              <span className="text-3xl font-extrabold text-white/95 select-none drop-shadow-sm">
                {(profile.firstName || 'G')[0].toUpperCase()}
              </span>
              {/* Streak fire badge */}
              {profile.streak > 0 && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 15, delay: 0.3 }}
                  className="absolute -top-1.5 -right-1.5 flex items-center justify-center w-7 h-7 rounded-full bg-gradient-to-br from-orange-400 to-red-500 shadow-md"
                >
                  <Flame className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
                </motion.div>
              )}
            </div>

            {/* Name, age, location */}
            <div className="flex-1 min-w-0 pt-0.5">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-bold text-foreground tracking-tight leading-tight">
                  {profile.firstName}, {profile.age}
                </h2>
                {/* Subscription badge */}
                {subBadge && (() => {
                  const BadgeIcon = subBadge.icon
                  return (
                    <motion.div
                      initial={{ scale: 0, rotate: -30 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 15, delay: 0.2 }}
                      className={`flex items-center gap-0.5 px-1.5 py-0.5 rounded-full ${subBadge.color} bg-opacity-10`}
                      style={{ background: 'oklch(0.96 0.01 80 / 80%)' }}
                    >
                      <BadgeIcon className="w-3 h-3" />
                    </motion.div>
                  )
                })()}
                {/* Report flag button */}
                <motion.button
                  whileTap={{ scale: 0.85 }}
                  onClick={(e) => {
                    e.stopPropagation()
                    onReport()
                  }}
                  className="ml-auto w-7 h-7 rounded-lg flex items-center justify-center hover:bg-secondary/60 transition-colors"
                  aria-label="Report user"
                >
                  <Flag className="w-3.5 h-3.5 text-muted-foreground/40 hover:text-muted-foreground/70" strokeWidth={2.2} />
                </motion.button>
              </div>
              <div className="flex items-center gap-1.5 mt-1">
                <MapPin className="w-3.5 h-3.5 text-muted-foreground/70 flex-shrink-0" strokeWidth={2.2} />
                <span className="text-sm text-muted-foreground font-medium truncate">
                  {profile.cityName}, {profile.countryName}
                </span>
                <span className="text-base leading-none">{getCountryFlag(profile.countryCode || '')}</span>
              </div>
              {/* Profile views */}
              <div className="flex items-center gap-1.5 mt-1.5">
                <Eye className="w-3 h-3 text-muted-foreground/50" strokeWidth={2} />
                <span className="text-xs text-muted-foreground/60 font-medium">{profile.profileViews} views</span>
              </div>
            </div>
          </div>

          {/* ── Position & Looking For badges ── */}
          <div className="flex items-center gap-3 mt-4">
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

          {/* ── Vibes ── */}
          {profile.vibes && profile.vibes.length > 0 && (
            <div className="mt-4">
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

          {/* ── Mood ── */}
          {profile.moodStatus && (
            <div className="mt-3.5 flex items-center gap-2">
              <div
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full"
                style={{
                  background: 'linear-gradient(135deg, oklch(0.96 0.01 80) 0%, oklch(0.94 0.015 280) 100%)',
                }}
              >
                <MoodIcon className="w-3.5 h-3.5 text-gold" strokeWidth={2.2} />
                <span className="text-xs font-semibold text-foreground/80">{moodLabel}</span>
              </div>
            </div>
          )}

          {/* ── Bio ── */}
          {profile.bio && (
            <div className="mt-4">
              <p className="text-sm text-muted-foreground/80 leading-relaxed italic font-medium">
                &ldquo;{profile.bio}&rdquo;
              </p>
            </div>
          )}

          {/* ── Vibe Match Meter ── */}
          <div className="mt-5">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-foreground/70 uppercase tracking-wider">
                Vibe Match
              </span>
              <span className={`text-sm font-extrabold ${vibeMatchPct >= 80 ? 'text-emerald-500' : vibeMatchPct >= 60 ? 'text-amber-500' : vibeMatchPct >= 40 ? 'text-orange-500' : 'text-rose-500'}`}>
                {vibeMatchPct}%
              </span>
            </div>
            <div className="relative w-full h-2.5 rounded-full overflow-hidden" style={{ background: 'oklch(0.92 0.01 80)' }}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${vibeMatchPct}%` }}
                transition={{ duration: 1.2, ease: [0.25, 0.46, 0.45, 0.94], delay: 0.3 }}
                className={`absolute inset-y-0 left-0 rounded-full bg-gradient-to-r ${matchColor}`}
                style={{
                  boxShadow: vibeMatchPct >= 70 ? '0 0 12px rgba(45,212,191,0.4)' : 'none',
                }}
              />
              {/* Shimmer effect on the bar */}
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '200%' }}
                transition={{ duration: 2, ease: 'easeInOut', repeat: Infinity, repeatDelay: 3, delay: 1.5 }}
                className="absolute inset-y-0 w-1/3 rounded-full"
                style={{
                  background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)',
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

// ─── Main DiscoverView component ──────────────────────────────
export function DiscoverView() {
  const {
    currentUser,
    discoverProfiles,
    currentProfileIndex,
    setDiscoverProfiles,
    nextProfile,
    setShowUpgradeModal,
    setShowMatchAnimation,
    setCurrentProfileIndex,
  } = useAppStore()

  // Fetch real profiles from Supabase
  useEffect(() => {
    if (discoverProfiles.length > 0 || !currentUser) return
    async function fetchProfiles() {
      try {
        const res = await fetch(`/api/discover?countryCode=${currentUser!.countryCode}&userId=${currentUser!.id}`)
        if (res.ok) {
          const data = await res.json()
          if (Array.isArray(data) && data.length > 0) {
            setDiscoverProfiles(data)
          }
          // If empty array, show empty state (no demo data fallback)
        }
        // If API error, show empty state (no demo data fallback)
      } catch {
        // Network error — show empty state (no demo data fallback)
      }
    }
    fetchProfiles()
  }, [discoverProfiles.length, setDiscoverProfiles, currentUser])

  // Current profile & vibe match
  const currentProfile = discoverProfiles[currentProfileIndex] as ProfileInfo | undefined
  const myVibes = currentUser?.vibes || ['music', 'food', 'travel', 'fitness', 'gaming']
  const theirVibes = currentProfile?.vibes
  const vibeMatchPct = useMemo(() => {
    if (!theirVibes) return 0
    return calculateVibeMatch(myVibes, theirVibes)
  }, [myVibes, theirVibes])

  // Like tracking for free users (only relevant when FREEMIUM_MODE is false)
  const [likesUsed, setLikesUsed] = useState(2)
  const isFree = !FREEMIUM_MODE && (currentUser?.subscriptionPlan === 'free' || !currentUser)
  const likesPerDay = (() => {
    if (FREEMIUM_MODE) return Infinity
    if (!currentUser) return 10
    const plan = SUBSCRIPTION_PLANS.find((p) => p.id === currentUser.subscriptionPlan)
    return plan?.likesPerDay || 10
  })()
  const likesRemaining = isFree ? Math.max(0, likesPerDay - likesUsed) : Infinity

  // Country flag for header
  const countryFlag = getCountryFlag(currentUser?.countryCode || currentProfile?.countryCode || 'KE')
  const countryName = currentUser?.countryName || currentProfile?.countryName || 'Kenya'

  // Handle swipe/action - now calls real API
  const handleSwipe = useCallback(async (dir: SwipeDirection) => {
    if (dir === 'right') {
      // Like
      if (!FREEMIUM_MODE && isFree && likesRemaining <= 0) {
        setShowUpgradeModal(true)
        return
      }
      if (!FREEMIUM_MODE && isFree) setLikesUsed((prev) => prev + 1)

      // Call match API to record the like
      try {
        const res = await fetch('/api/match', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fromUserId: currentUser?.id,
            toUserId: currentProfile?.id,
            action: 'like',
          }),
        })
        if (res.ok) {
          const data = await res.json()
          if (data.isMatched) {
            setShowMatchAnimation(true, currentProfile || null)
          }
        }
      } catch {
        // Offline — silently skip
      }
      nextProfile()
    } else if (dir === 'left') {
      // Pass - still record it
      try {
        await fetch('/api/match', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fromUserId: currentUser?.id,
            toUserId: currentProfile?.id,
            action: 'pass',
          }),
        })
      } catch { /* offline ok */ }
      nextProfile()
    } else if (dir === 'up') {
      // Super Like - Diamond only (or all users in freemium mode)
      if (!FREEMIUM_MODE && currentUser?.subscriptionPlan !== 'diamond') {
        setShowUpgradeModal(true)
        return
      }
      try {
        const res = await fetch('/api/match', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fromUserId: currentUser?.id,
            toUserId: currentProfile?.id,
            action: 'super_like',
          }),
        })
        if (res.ok) {
          const data = await res.json()
          if (data.isMatched) {
            setShowMatchAnimation(true, currentProfile || null)
          }
        }
      } catch { /* offline ok */ }
      nextProfile()
    }
  }, [isFree, likesRemaining, currentProfile, nextProfile, setShowUpgradeModal, setShowMatchAnimation, currentUser])

  const handlePass = useCallback(() => handleSwipe('left'), [handleSwipe])
  const handleLike = useCallback(() => handleSwipe('right'), [handleSwipe])
  const handleSuperLike = useCallback(() => handleSwipe('up'), [handleSwipe])

  const isDiamond = FREEMIUM_MODE || currentUser?.subscriptionPlan === 'diamond'
  const canFilter = FREEMIUM_MODE || currentUser?.subscriptionPlan === 'gold' || currentUser?.subscriptionPlan === 'diamond'

  const isEmpty = !currentProfile || currentProfileIndex >= discoverProfiles.length

  // Report dialog state
  const [showReportDialog, setShowReportDialog] = useState(false)

  // Filter state
  const [showFilterDialog, setShowFilterDialog] = useState(false)
  const [activeFilters, setActiveFilters] = useState<FilterState>(DEFAULT_FILTERS)
  const activeFilterCount = useMemo(() => {
    let count = 0
    if (activeFilters.positions.length > 0) count++
    if (activeFilters.ageMin > 18 || activeFilters.ageMax < 60) count++
    if (activeFilters.onlineNow) count++
    if (activeFilters.hasBio) count++
    return count
  }, [activeFilters])

  return (
    <div className="flex flex-col h-full relative">
      {/* ── Header ── */}
      <div className="flex-shrink-0 px-4 pt-3 pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-foreground tracking-tight">Discover</h1>
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-secondary/80">
              <span className="text-sm leading-none">{countryFlag}</span>
              <span className="text-xs font-semibold text-muted-foreground">{countryName}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {canFilter && (
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => setShowFilterDialog(true)}
                className="relative w-9 h-9 rounded-xl flex items-center justify-center bg-secondary/60 hover:bg-secondary transition-colors"
                aria-label="Filter profiles"
              >
                <SlidersHorizontal className="w-4 h-4 text-muted-foreground" strokeWidth={2.2} />
                {activeFilterCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center text-[9px] font-bold text-white"
                    style={{ background: 'linear-gradient(135deg, #FF6B6B 0%, #EE5A5A 100%)' }}
                  >
                    {activeFilterCount}
                  </motion.span>
                )}
              </motion.button>
            )}
          </div>
        </div>

        {/* Likes counter for free users — hidden in freemium mode since all features are free */}
        {!FREEMIUM_MODE && isFree && (
          <div className="mt-2 flex items-center gap-2">
            <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: 'oklch(0.92 0.01 80)' }}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(likesRemaining / likesPerDay) * 100}%` }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className="h-full rounded-full bg-gradient-to-r from-coral to-coral-dark"
              />
            </div>
            <span className="text-xs font-bold text-muted-foreground/70 whitespace-nowrap">
              {likesRemaining}/{likesPerDay} likes today
            </span>
          </div>
        )}
      </div>

      {/* ── Daily Vibe Card ── */}
      {currentUser && (
        <div className="flex-shrink-0 px-4 pt-1 pb-1">
          <DailyVibeCard userId={currentUser.id} />
        </div>
      )}

      {/* ── Card Area ── */}
      <div className="flex-1 relative px-4 py-2 min-h-0">
        {isEmpty ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            className="h-full flex flex-col items-center justify-center text-center px-6 relative"
          >
            {/* Animated background gradient */}
            <motion.div
              animate={{
                background: [
                  'radial-gradient(circle at 30% 40%, rgba(255,107,107,0.08) 0%, transparent 50%)',
                  'radial-gradient(circle at 70% 60%, rgba(255,217,61,0.08) 0%, transparent 50%)',
                  'radial-gradient(circle at 50% 30%, rgba(45,212,191,0.08) 0%, transparent 50%)',
                  'radial-gradient(circle at 30% 40%, rgba(255,107,107,0.08) 0%, transparent 50%)',
                ],
              }}
              transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute inset-0 pointer-events-none"
            />

            {/* Empty state illustration */}
            <div
              className="w-24 h-24 rounded-3xl flex items-center justify-center mb-6 shadow-lg"
              style={{
                background: 'linear-gradient(135deg, #FF6B6B 0%, #FFD93D 100%)',
                boxShadow: '0 8px 32px rgba(255,107,107,0.25)',
              }}
            >
              <Map className="w-10 h-10 text-white" strokeWidth={1.8} />
            </div>
            <h3 className="text-xl font-bold text-foreground mb-2">Be the first in your area!</h3>
            <p className="text-sm text-muted-foreground/70 leading-relaxed max-w-[280px]">
              More people joining every day 🎉 Check back soon or invite friends to grow the community.
            </p>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setCurrentProfileIndex(0)}
              className="mt-6 px-6 py-2.5 rounded-full bg-gradient-to-r from-coral to-coral-dark text-white text-sm font-bold shadow-md"
              style={{ boxShadow: '0 4px 16px rgba(255,107,107,0.3)' }}
            >
              Start over
            </motion.button>
            <motion.a
              href="https://t.me/share/url?url=https://t.me/+QAQB2vigDAlhOGFk&text=Join%20GYconnect%20-%20Your%20Safe%20Space%20to%20Connect"
              target="_blank"
              rel="noopener noreferrer"
              whileTap={{ scale: 0.95 }}
              className="mt-3 px-6 py-2.5 rounded-full text-sm font-bold text-white inline-flex items-center gap-2"
              style={{
                background: 'linear-gradient(135deg, #229ED9 0%, #1A8BC4 100%)',
                boxShadow: '0 4px 16px rgba(34,158,217,0.3)',
              }}
            >
              <Sparkles className="w-4 h-4" strokeWidth={2} />
              Invite Friends
            </motion.a>
          </motion.div>
        ) : (
          <div className="relative w-full h-full">
            {/* Next card behind current (for depth) */}
            {currentProfileIndex + 1 < discoverProfiles.length && (
              <motion.div
                className="absolute inset-0 rounded-3xl"
                style={{
                  background: 'oklch(0.96 0.005 80)',
                  boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
                  transform: 'scale(0.95) translateY(8px)',
                }}
              />
            )}

            {/* Current profile card */}
            <AnimatePresence mode="wait">
              {currentProfile && (
                <ProfileCard
                  key={currentProfile.id}
                  profile={currentProfile}
                  vibeMatchPct={vibeMatchPct}
                  onSwipe={handleSwipe}
                  onReport={() => setShowReportDialog(true)}
                />
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* ── Action Buttons ── */}
      {!isEmpty && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 22, delay: 0.15 }}
          className="flex-shrink-0 flex items-center justify-center gap-5 px-4 pb-4 pt-2"
        >
          {/* Pass */}
          <motion.button
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.9 }}
            onClick={handlePass}
            className="w-14 h-14 rounded-full flex items-center justify-center shadow-md border-2 border-border/60 hover:border-rose-300 transition-colors"
            style={{ background: 'oklch(0.97 0.005 80)' }}
            aria-label="Pass"
          >
            <X className="w-6 h-6 text-muted-foreground/60" strokeWidth={2.8} />
          </motion.button>

          {/* Like - big and prominent */}
          <motion.button
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.88 }}
            onClick={handleLike}
            className="relative w-[68px] h-[68px] rounded-full flex items-center justify-center shadow-xl"
            style={{
              background: 'linear-gradient(135deg, #FF6B6B 0%, #EE5A5A 100%)',
              boxShadow: '0 6px 24px rgba(255,107,107,0.4), 0 2px 8px rgba(255,107,107,0.2)',
            }}
            aria-label="Like"
          >
            {/* Pulse ring */}
            <motion.div
              animate={{
                boxShadow: [
                  '0 0 0 0 rgba(255,107,107,0.3)',
                  '0 0 0 12px rgba(255,107,107,0)',
                ],
              }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
              className="absolute inset-0 rounded-full"
            />
            <Heart className="w-7 h-7 text-white fill-white" strokeWidth={0} />
          </motion.button>

          {/* Super Like - Diamond only */}
          {isDiamond ? (
            <motion.button
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleSuperLike}
              className="w-14 h-14 rounded-full flex items-center justify-center shadow-md border-2 border-gold/40 hover:border-gold/70 transition-colors"
              style={{
                background: 'linear-gradient(135deg, #FFF8E1 0%, #FFD93D 100%)',
                boxShadow: '0 4px 16px rgba(255,217,61,0.3)',
              }}
              aria-label="Super Like"
            >
              <Zap className="w-6 h-6 text-amber-700 fill-amber-700" strokeWidth={0} />
            </motion.button>
          ) : (
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowUpgradeModal(true)}
              className="w-14 h-14 rounded-full flex items-center justify-center border-2 border-dashed border-border/60"
              style={{ background: 'oklch(0.97 0.005 80)' }}
              aria-label="Super Like (upgrade required)"
            >
              <div className="relative">
                <Zap className="w-5 h-5 text-muted-foreground/30" strokeWidth={2} />
                <Crown className="w-3 h-3 text-gold absolute -top-1.5 -right-1.5" strokeWidth={2.5} />
              </div>
            </motion.button>
          )}
        </motion.div>
      )}

      {/* Report dialog */}
      <ReportDialog
        open={showReportDialog}
        onClose={() => setShowReportDialog(false)}
        reportedName={currentProfile?.firstName || 'User'}
        reporterId={currentUser?.id || ''}
        reportedId={currentProfile?.id || ''}
      />

      {/* Filter dialog */}
      <FilterDialog
        open={showFilterDialog}
        onClose={() => setShowFilterDialog(false)}
        filters={activeFilters}
        onApply={setActiveFilters}
      />
    </div>
  )
}
