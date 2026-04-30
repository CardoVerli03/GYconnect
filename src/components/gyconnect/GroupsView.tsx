'use client'

import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Users,
  Plus,
  Shield,
  Hash,
  Globe,
  Crown,
  LogIn,
  CheckCircle2,
  Loader2,
  Radio,
} from 'lucide-react'
import { useAppStore, type GroupInfo } from '@/lib/store'
import { FREEMIUM_MODE } from '@/lib/types'

// ─── Country flag helper ──────────────────────────────────────
function getCountryFlag(code: string): string {
  if (!code || code.length !== 2) return '🌍'
  const base = 0x1f1e6
  const chars = code.toUpperCase().split('')
  return String.fromCodePoint(base + chars[0].charCodeAt(0) - 65, base + chars[1].charCodeAt(0) - 65)
}

// ─── Group card component ─────────────────────────────────────
function GroupCard({
  group,
  isJoined,
  onJoin,
  onOpen,
  index,
}: {
  group: GroupInfo & { tags?: string[] }
  isJoined: boolean
  onJoin: (groupId: string) => void
  onOpen: (groupId: string) => void
  index: number
}) {
  const flag = getCountryFlag(group.countryCode || 'KE')

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, type: 'spring', stiffness: 260, damping: 22 }}
      className="w-full"
    >
      <motion.div
        onClick={() => (isJoined ? onOpen(group.id) : undefined)}
        whileTap={isJoined ? { scale: 0.98 } : undefined}
        className="w-full text-left rounded-2xl p-4 transition-all duration-200 border cursor-pointer"
        style={{
          background: 'oklch(1 0 0 / 95%)',
          boxShadow: '0 2px 12px rgba(0,0,0,0.04), inset 0 1px 0 rgba(255,255,255,0.8)',
          borderColor: isJoined
            ? 'oklch(0.85 0.06 160 / 60%)'
            : 'oklch(0.92 0.01 80 / 60%)',
        }}
      >
        {/* Top row: icon + name + badge + member count */}
        <div className="flex items-start gap-3">
          {/* Group icon */}
          <div
            className={`flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center shadow-sm ${
              group.isDefault
                ? 'bg-gradient-to-br from-teal to-emerald-500'
                : 'bg-gradient-to-br from-coral to-coral-dark'
            }`}
            style={{
              boxShadow: group.isDefault
                ? '0 4px 12px rgba(45,212,191,0.25)'
                : '0 4px 12px rgba(255,107,107,0.25)',
            }}
          >
            {group.isDefault ? (
              <Globe className="w-5.5 h-5.5 text-white" strokeWidth={2} />
            ) : (
              <Users className="w-5.5 h-5.5 text-white" strokeWidth={2} />
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <h3 className="font-bold text-foreground text-[15px] truncate leading-tight">
                {group.name}
              </h3>
              {group.isDefault && (
                <span
                  className="inline-flex items-center gap-0.5 px-1.5 py-[2px] rounded-full text-[10px] font-bold border"
                  style={{
                    background: 'oklch(0.96 0.02 160)',
                    borderColor: 'oklch(0.88 0.06 160)',
                    color: 'oklch(0.4 0.1 160)',
                  }}
                >
                  <Shield className="w-2.5 h-2.5" strokeWidth={2.5} />
                  Default
                </span>
              )}
            </div>
            <p className="text-sm text-muted-foreground/70 leading-snug line-clamp-2 mb-2">
              {group.description}
            </p>

            {/* Tags */}
            {group.tags && group.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-2">
                {group.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-0.5 px-2 py-[3px] rounded-full text-[10px] font-semibold border"
                    style={{
                      background: 'oklch(0.97 0.005 80)',
                      borderColor: 'oklch(0.90 0.01 80)',
                      color: 'oklch(0.45 0.02 280)',
                    }}
                  >
                    <Hash className="w-2.5 h-2.5 text-coral" strokeWidth={2.5} />
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {/* Bottom row: members + action */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-muted-foreground/50" strokeWidth={2.2} />
                <span className="text-xs font-semibold text-muted-foreground/60">
                  {group.memberCount} {group.memberCount === 1 ? 'member' : 'members'}
                </span>
                <span className="text-sm leading-none">{flag}</span>
              </div>

              {/* Join / Joined button */}
              {isJoined ? (
                <motion.div
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-full"
                  style={{
                    background: 'oklch(0.96 0.02 160)',
                  }}
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" strokeWidth={2.2} />
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">Joined</span>
                </motion.div>
              ) : (
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={(e) => {
                    e.stopPropagation()
                    onJoin(group.id)
                  }}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-full shadow-sm"
                  style={{
                    background: 'linear-gradient(135deg, #FF6B6B 0%, #EE5A5A 100%)',
                    boxShadow: '0 2px 8px rgba(255,107,107,0.3)',
                  }}
                >
                  <LogIn className="w-3.5 h-3.5 text-white" strokeWidth={2.2} />
                  <span className="text-xs font-bold text-white">Join</span>
                </motion.button>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

// ─── Main GroupsView ──────────────────────────────────────────
export function GroupsView() {
  const {
    currentUser,
    groupList,
    setGroupList,
    setActiveGroup,
  } = useAppStore()

  const [joinedGroups, setJoinedGroups] = useState<Set<string>>(new Set())
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  // Fetch real groups from API
  useEffect(() => {
    async function fetchGroups() {
      const userCountry = currentUser?.countryCode
      if (!userCountry) return
      setIsLoading(true)
      try {
        const res = await fetch(`/api/groups?countryCode=${userCountry}`)
        if (res.ok) {
          const data = await res.json()
          // Map API response to GroupInfo format
          const groups: (GroupInfo & { tags?: string[] })[] = data.map((g: Record<string, unknown>) => ({
            id: g.id as string,
            name: g.name as string,
            description: g.description as string | undefined,
            memberCount: g.memberCount as number,
            isDefault: g.isDefault as boolean,
            countryCode: g.countryCode as string,
            tags: g.tags as string[] | undefined,
          }))
          setGroupList(groups)
          // Auto-join default groups
          const defaultGroupIds = groups.filter(g => g.isDefault).map(g => g.id)
          if (defaultGroupIds.length > 0) {
            setJoinedGroups(prev => {
              const next = new Set(prev)
              defaultGroupIds.forEach(id => next.add(id))
              return next
            })
          }
        }
      } catch (err) {
        console.error('Failed to fetch groups:', err)
      } finally {
        setIsLoading(false)
      }
    }
    fetchGroups()
  }, [currentUser?.countryCode, setGroupList])

  // Determine user subscription tier
  const plan = currentUser?.subscriptionPlan || 'free'
  const isGoldPlus = FREEMIUM_MODE || plan === 'gold' || plan === 'diamond'

  // Filter groups by country
  const userCountry = currentUser?.countryCode || ''
  const countryGroups = useMemo(
    () => groupList.filter((g) => g.countryCode === userCountry),
    [groupList, userCountry]
  )

  // Search filtering
  const filteredGroups = useMemo(() => {
    if (!searchQuery.trim()) return countryGroups
    const q = searchQuery.toLowerCase()
    return countryGroups.filter(
      (g) =>
        g.name.toLowerCase().includes(q) ||
        (g.description || '').toLowerCase().includes(q)
    )
  }, [countryGroups, searchQuery])

  // Split into community & custom
  const communityGroups = filteredGroups.filter((g) => g.isDefault)
  const customGroups = filteredGroups.filter((g) => !g.isDefault)

  // Join handler
  const handleJoin = (groupId: string) => {
    setJoinedGroups((prev) => {
      const next = new Set(prev)
      next.add(groupId)
      return next
    })
  }

  // Open handler (for joined groups)
  const handleOpen = (groupId: string) => {
    setActiveGroup(groupId)
  }

  const countryFlag = getCountryFlag(userCountry)
  const countryName = currentUser?.countryName || ''

  // Static online count (placeholder until real-time data available)
  const onlineCount = 0

  return (
    <div className="flex flex-col h-full">
      {/* ── Header ── */}
      <div className="flex-shrink-0 px-4 pt-3 pb-1">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-foreground tracking-tight">Groups</h1>
            {userCountry && (
              <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-secondary/80">
                <span className="text-sm leading-none">{countryFlag}</span>
                <span className="text-xs font-semibold text-muted-foreground">{countryName}</span>
              </div>
            )}
          </div>

          {/* Create Group button – visible for all users in freemium mode, Gold+ otherwise */}
          {isGoldPlus ? (
            <motion.button
              whileTap={{ scale: 0.9 }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl shadow-sm"
              style={{
                background: 'linear-gradient(135deg, #FFD93D 0%, #F0C929 100%)',
                boxShadow: '0 2px 10px rgba(255,217,61,0.3)',
              }}
              aria-label="Create Group"
            >
              <Plus className="w-4 h-4 text-amber-800 dark:text-amber-900" strokeWidth={2.5} />
              <span className="text-xs font-bold text-amber-800 dark:text-amber-900">Create</span>
            </motion.button>
          ) : (
            <motion.button
              whileTap={{ scale: 0.9 }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-dashed border-border/60 bg-secondary/40"
              aria-label="Create Group (upgrade required)"
            >
              <div className="relative">
                <Plus className="w-4 h-4 text-muted-foreground/40" strokeWidth={2.2} />
                <Crown className="w-2.5 h-2.5 text-gold absolute -top-1.5 -right-1" strokeWidth={2.5} />
              </div>
              <span className="text-xs font-semibold text-muted-foreground/60">Create</span>
            </motion.button>
          )}
        </div>

        {/* Search bar */}
        <div className="relative mb-2">
          <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/50" strokeWidth={2.2} />
          <input
            type="text"
            placeholder="Search groups..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-10 pr-4 rounded-xl bg-secondary/70 text-sm font-medium text-foreground placeholder:text-muted-foreground/50 outline-none focus:ring-2 focus:ring-coral/30 transition-shadow"
          />
        </div>

        {/* Online indicator */}
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 mb-1"
        >
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full" style={{ background: 'oklch(0.96 0.01 160 / 50%)' }}>
            <Radio className="w-3 h-3 text-teal" strokeWidth={2.5} />
            <span className="text-[11px] font-semibold text-foreground/70">
              {onlineCount} online
            </span>
          </div>
        </motion.div>
      </div>

      {/* ── Group list ── */}
      <div className="flex-1 overflow-y-auto custom-scrollbar px-4 pb-4">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader2 className="w-8 h-8 text-coral animate-spin" strokeWidth={2} />
            <p className="text-sm text-muted-foreground/60 mt-3">Loading groups...</p>
          </div>
        ) : (
          <AnimatePresence>
            {filteredGroups.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-16 text-center"
              >
                <div
                  className="w-20 h-20 rounded-3xl flex items-center justify-center mb-5 shadow-lg"
                  style={{
                    background: 'linear-gradient(135deg, #FF6B6B 0%, #FFD93D 100%)',
                    boxShadow: '0 8px 28px rgba(255,107,107,0.25)',
                  }}
                >
                  <Users className="w-9 h-9 text-white" strokeWidth={1.8} />
                </div>
                <h3 className="text-lg font-bold text-foreground mb-1.5">No groups found</h3>
                <p className="text-sm text-muted-foreground/60 leading-relaxed max-w-[260px]">
                  {searchQuery
                    ? 'Try a different search term.'
                    : 'No groups available in your area yet. Be the first to create one!'}
                </p>
              </motion.div>
            ) : (
              <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                {/* Community section */}
                {communityGroups.length > 0 && (
                  <div className="mb-5">
                    <div className="flex items-center gap-2 mb-3">
                      <Globe className="w-4 h-4 text-teal" strokeWidth={2.2} />
                      <h2 className="text-sm font-bold text-foreground/80 uppercase tracking-wider">
                        Community
                      </h2>
                      <div className="flex-1 h-px bg-border/50" />
                    </div>
                    <div className="space-y-3">
                      {communityGroups.map((group, i) => (
                        <GroupCard
                          key={group.id}
                          group={group as GroupInfo & { tags?: string[] }}
                          isJoined={joinedGroups.has(group.id)}
                          onJoin={handleJoin}
                          onOpen={handleOpen}
                          index={i}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Custom Groups section */}
                {customGroups.length > 0 && (
                  <div className="mb-5">
                    <div className="flex items-center gap-2 mb-3">
                      <Users className="w-4 h-4 text-coral" strokeWidth={2.2} />
                      <h2 className="text-sm font-bold text-foreground/80 uppercase tracking-wider">
                        Custom Groups
                      </h2>
                      <div className="flex-1 h-px bg-border/50" />
                    </div>
                    <div className="space-y-3">
                      {customGroups.map((group, i) => (
                        <GroupCard
                          key={group.id}
                          group={group as GroupInfo & { tags?: string[] }}
                          isJoined={joinedGroups.has(group.id)}
                          onJoin={handleJoin}
                          onOpen={handleOpen}
                          index={communityGroups.length + i}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Create group prompt if can create */}
                {isGoldPlus && customGroups.length < 3 && (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="rounded-2xl p-5 border border-dashed border-border/60 text-center"
                    style={{ background: 'oklch(0.98 0.005 80 / 50%)' }}
                  >
                    <Plus className="w-6 h-6 text-muted-foreground/40 mx-auto mb-2" strokeWidth={2} />
                    <p className="text-sm font-semibold text-muted-foreground/70">
                      Create a custom group for your community
                    </p>
                    <p className="text-xs text-muted-foreground/50 mt-1">
                      Share interests, host discussions, and build connections
                    </p>
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </div>
  )
}
