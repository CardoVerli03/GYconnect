'use client'

import { useState, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft,
  Shield,
  Users,
  UserCheck,
  Crown,
  DollarSign,
  AlertTriangle,
  Search,
  Ban,
  Unlock,
  Eye,
  X,
  Send,
  Plus,
  Flag,
  CheckCircle2,
  XCircle,
  Clock,
  Globe,
  Loader2,
  MessageSquare,
  CreditCard,
  Star,
  Diamond,
  Coins,
  Gift,
  Zap,
  Inbox,
} from 'lucide-react'
import { useAppStore, type ProfileInfo } from '@/lib/store'
import { type SubscriptionPlan } from '@/lib/types'

// ─── Types for API data ───────────────────────────────────────
interface AdminReport {
  id: string
  reporterId: string
  reporterName: string
  reportedId: string
  reportedName: string
  reason: string
  details: string
  createdAt: string
  status: string
}

interface AdminPayment {
  id: string
  userId: string
  userName: string
  plan: string
  amount: number
  chain: string
  txid: string
  status: string
  createdAt: string
}

interface AdminCountry {
  code: string
  name: string
  userCount: number
  flag: string
}

// ─── Admin tabs ───────────────────────────────────────────────
type AdminTab = 'users' | 'reports' | 'countries' | 'broadcast' | 'payments' | 'promotions'

const ADMIN_TABS: { key: AdminTab; label: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }[] = [
  { key: 'users', label: 'Users', icon: Users },
  { key: 'reports', label: 'Reports', icon: AlertTriangle },
  { key: 'countries', label: 'Countries', icon: Globe },
  { key: 'broadcast', label: 'Broadcast', icon: MessageSquare },
  { key: 'payments', label: 'Payments', icon: CreditCard },
  { key: 'promotions', label: 'Promos', icon: Gift },
]

// ─── Reason badge colors ──────────────────────────────────────
const REASON_COLORS: Record<string, { bg: string; text: string }> = {
  scam: { bg: 'bg-red-500/10', text: 'text-red-600 dark:text-red-400' },
  harassment: { bg: 'bg-orange-500/10', text: 'text-orange-600 dark:text-orange-400' },
  fake: { bg: 'bg-purple-500/10', text: 'text-purple-600 dark:text-purple-400' },
  spam: { bg: 'bg-yellow-500/10', text: 'text-yellow-600 dark:text-yellow-400' },
  underage: { bg: 'bg-pink-500/10', text: 'text-pink-600 dark:text-pink-400' },
  other: { bg: 'bg-gray-500/10', text: 'text-gray-600 dark:text-gray-400' },
}

const PAYMENT_STATUS_COLORS: Record<string, { bg: string; text: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }> = {
  verified: { bg: 'bg-emerald-500/10', text: 'text-emerald-600 dark:text-emerald-400', icon: CheckCircle2 },
  pending: { bg: 'bg-amber-500/10', text: 'text-amber-600 dark:text-amber-400', icon: Clock },
  failed: { bg: 'bg-red-500/10', text: 'text-red-600 dark:text-red-400', icon: XCircle },
}

// ─── Empty state component ────────────────────────────────────
function EmptyState({ icon: Icon, title, subtitle }: { icon: React.ComponentType<{ className?: string; strokeWidth?: number }>; title: string; subtitle: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div
        className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
        style={{ background: 'oklch(0.96 0.005 260)' }}
      >
        <Icon className="w-8 h-8 text-muted-foreground/30" strokeWidth={1.5} />
      </div>
      <h3 className="text-base font-bold text-foreground">{title}</h3>
      <p className="text-sm text-muted-foreground/60 mt-1">{subtitle}</p>
    </div>
  )
}

// ─── Main AdminPanel Component ────────────────────────────────
export function AdminPanel() {
  const { currentUser, isAdmin, setCurrentView } = useAppStore()
  const [activeTab, setActiveTab] = useState<AdminTab>('users')
  const [searchQuery, setSearchQuery] = useState('')
  const [broadcastMessage, setBroadcastMessage] = useState('')
  const [broadcastSending, setBroadcastSending] = useState(false)
  const [broadcastSent, setBroadcastSent] = useState(false)
  const [newCountryName, setNewCountryName] = useState('')
  const [newCountryCode, setNewCountryCode] = useState('')
  const [addingCountry, setAddingCountry] = useState(false)

  // ── API-fetched data ──
  const [apiUsers, setApiUsers] = useState<ProfileInfo[]>([])
  const [apiReports, setApiReports] = useState<AdminReport[]>([])
  const [apiPayments, setApiPayments] = useState<AdminPayment[]>([])
  const [apiCountries, setApiCountries] = useState<AdminCountry[]>([])

  // ── Loading states ──
  const [usersLoading, setUsersLoading] = useState(true)
  const [reportsLoading, setReportsLoading] = useState(true)
  const [paymentsLoading, setPaymentsLoading] = useState(true)
  const [countriesLoading, setCountriesLoading] = useState(true)

  // ── Action states ──
  const [actionLoading, setActionLoading] = useState<Record<string, boolean>>({})

  // ── API-fetched stats ──
  const [apiStats, setApiStats] = useState<{
    totalUsers: number
    activeToday: number
    premiumUsers: number
    reportsPending: number
    revenue: number
  } | null>(null)

  // ── Grant Gold promo state ──
  const [grantGoldEnabled, setGrantGoldEnabled] = useState(false)
  const [promoUserCount, setPromoUserCount] = useState(0)
  const [showConfirmDialog, setShowConfirmDialog] = useState(false)
  const [isTogglingPromo, setIsTogglingPromo] = useState(false)
  const [promoLoading, setPromoLoading] = useState(true)

  const telegramId = currentUser?.telegramId || '8262090447'

  // ── Fetch section data when tab changes ──
  useEffect(() => {
    async function load() {
      // Fetch stats
      try {
        const res = await fetch(`/api/admin/stats?telegramId=${telegramId}`)
        if (res.ok) {
          const data = await res.json()
          setApiStats(data)
        }
      } catch {
        // fallback
      }

      // Fetch grant-gold status
      try {
        const res = await fetch(`/api/admin/grant-gold?telegramId=${telegramId}`)
        if (res.ok) {
          const data = await res.json()
          setGrantGoldEnabled(data.enabled)
          setPromoUserCount(data.promoCount)
        }
      } catch {
        // fallback
      }
      setPromoLoading(false)
    }
    load()
  }, [telegramId])

  // Fetch tab-specific data when tab changes
  useEffect(() => {
    async function fetchTabData() {
      switch (activeTab) {
        case 'users': {
          setUsersLoading(true)
          try {
            const res = await fetch(`/api/admin?section=users&telegramId=${telegramId}&search=${encodeURIComponent(searchQuery)}`)
            if (res.ok) {
              const data = await res.json()
              setApiUsers(Array.isArray(data) ? data : [])
            } else {
              setApiUsers([])
            }
          } catch {
            setApiUsers([])
          }
          setUsersLoading(false)
          break
        }
        case 'reports': {
          setReportsLoading(true)
          try {
            const res = await fetch(`/api/admin?section=reports&telegramId=${telegramId}`)
            if (res.ok) {
              const data = await res.json()
              // Map Supabase report format to AdminReport
              const mapped = (Array.isArray(data) ? data : []).map((r: Record<string, unknown>) => ({
                id: r.id as string,
                reporterId: (r.reporter as Record<string, unknown>)?.id as string ?? r.reporter_id as string ?? '',
                reporterName: (r.reporter as Record<string, unknown>)?.first_name as string ?? 'Unknown',
                reportedId: (r.reported as Record<string, unknown>)?.id as string ?? r.reported_id as string ?? '',
                reportedName: (r.reported as Record<string, unknown>)?.first_name as string ?? 'Unknown',
                reason: (r.reason as string) ?? 'other',
                details: (r.details as string) ?? '',
                createdAt: (r.created_at as string) ?? new Date().toISOString(),
                status: (r.status as string) ?? 'pending',
              }))
              setApiReports(mapped)
            } else {
              setApiReports([])
            }
          } catch {
            setApiReports([])
          }
          setReportsLoading(false)
          break
        }
        case 'payments': {
          setPaymentsLoading(true)
          try {
            const res = await fetch(`/api/admin?section=payments&telegramId=${telegramId}`)
            if (res.ok) {
              const data = await res.json()
              const mapped = (Array.isArray(data) ? data : []).map((p: Record<string, unknown>) => ({
                id: p.id as string,
                userId: (p.profile as Record<string, unknown>)?.id as string ?? p.user_id as string ?? '',
                userName: (p.profile as Record<string, unknown>)?.first_name as string ?? 'Unknown',
                plan: (p.plan as string) ?? 'free',
                amount: (p.amount as number) ?? 0,
                chain: (p.chain as string) ?? 'celo',
                txid: (p.txid as string) ?? '',
                status: (p.status as string) ?? 'pending',
                createdAt: (p.created_at as string) ?? new Date().toISOString(),
              }))
              setApiPayments(mapped)
            } else {
              setApiPayments([])
            }
          } catch {
            setApiPayments([])
          }
          setPaymentsLoading(false)
          break
        }
        case 'countries': {
          setCountriesLoading(true)
          try {
            const res = await fetch(`/api/admin?section=countries&telegramId=${telegramId}`)
            if (res.ok) {
              const data = await res.json()
              const mapped = (Array.isArray(data) ? data : []).map((c: Record<string, unknown>) => ({
                code: (c.code as string) ?? '',
                name: (c.name as string) ?? '',
                userCount: ((c.profile_count as number[])?.[0]?.count ?? c.profile_count as number ?? 0) as number,
                flag: (c.flag as string) ?? (c.code && (c.code as string).length === 2
                  ? String.fromCodePoint(
                      0x1f1e6 + (c.code as string).toUpperCase().charCodeAt(0) - 65,
                      0x1f1e6 + (c.code as string).toUpperCase().charCodeAt(1) - 65
                    )
                  : '🌍'),
              }))
              setApiCountries(mapped)
            } else {
              setApiCountries([])
            }
          } catch {
            setApiCountries([])
          }
          setCountriesLoading(false)
          break
        }
      }
    }
    fetchTabData()
  }, [activeTab, telegramId, searchQuery])

  // Handle grant gold toggle
  const handleGrantGoldToggle = async (enable: boolean) => {
    setIsTogglingPromo(true)
    try {
      const res = await fetch('/api/admin/grant-gold', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: enable, telegramId }),
      })
      if (res.ok) {
        const data = await res.json()
        setGrantGoldEnabled(enable)
        setPromoUserCount(data.promoCount ?? 0)
        // Refresh stats after toggle
        const statsRes = await fetch(`/api/admin/stats?telegramId=${telegramId}`)
        if (statsRes.ok) {
          const statsData = await statsRes.json()
          setApiStats(statsData)
        }
      }
    } catch {
      // Revert on error
      setGrantGoldEnabled(!enable)
    }
    setIsTogglingPromo(false)
    setShowConfirmDialog(false)
  }

  // Filtered users from API data
  const filteredUsers = useMemo(() => {
    if (!searchQuery.trim()) return apiUsers
    const q = searchQuery.toLowerCase()
    return apiUsers.filter(
      (u) =>
        u.firstName?.toLowerCase().includes(q) ||
        u.cityName?.toLowerCase().includes(q) ||
        u.countryName?.toLowerCase().includes(q) ||
        u.telegramId.includes(q)
    )
  }, [apiUsers, searchQuery])

  // Check admin access
  const hasAdminAccess =
    isAdmin ||
    currentUser?.telegramId === '8262090447' ||
    currentUser?.id === 'u4'

  if (!hasAdminAccess) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background px-6">
        <div
          className="w-20 h-20 rounded-3xl flex items-center justify-center mb-5"
          style={{ background: 'oklch(0.96 0.04 25)' }}
        >
          <Shield className="w-10 h-10 text-red-500" strokeWidth={1.8} />
        </div>
        <h2 className="text-xl font-bold text-foreground mb-1">Access Denied</h2>
        <p className="text-sm text-muted-foreground/60 text-center max-w-[260px]">
          You don&apos;t have permission to access the admin panel.
        </p>
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => setCurrentView('discover')}
          className="mt-6 px-6 py-2.5 rounded-xl text-sm font-bold text-white"
          style={{
            background: 'linear-gradient(135deg, #FF6B6B 0%, #EE5A5A 100%)',
            boxShadow: '0 4px 12px rgba(255,107,107,0.3)',
          }}
        >
          Go Back
        </motion.button>
      </div>
    )
  }

  // Stats (API-fetched with fallback to 0)
  const totalUsers = apiStats?.totalUsers ?? 0
  const activeToday = apiStats?.activeToday ?? 0
  const premiumUsers = apiStats?.premiumUsers ?? 0
  const revenue = apiStats ? `$${apiStats.revenue.toLocaleString()}` : '$0'
  const reportsPending = apiStats?.reportsPending ?? apiReports.filter((r) => r.status === 'pending').length

  // Handle ban/unban via API
  const handleToggleBan = async (userId: string, isCurrentlyBanned: boolean) => {
    const actionKey = `ban-${userId}`
    setActionLoading((prev) => ({ ...prev, [actionKey]: true }))
    try {
      const action = isCurrentlyBanned ? 'unban' : 'ban'
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, userId, telegramId }),
      })
      if (res.ok) {
        // Update local state optimistically
        setApiUsers((prev) =>
          prev.map((u) => u.id === userId ? { ...u, isBanned: !isCurrentlyBanned } : u)
        )
      }
    } catch {
      // Silently fail
    }
    setActionLoading((prev) => ({ ...prev, [actionKey]: false }))
  }

  // Handle dismiss report via API
  const handleDismissReport = async (reportId: string) => {
    const actionKey = `dismiss-${reportId}`
    setActionLoading((prev) => ({ ...prev, [actionKey]: true }))
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'dismiss_report', reportId, telegramId }),
      })
      if (res.ok) {
        setApiReports((prev) => prev.filter((r) => r.id !== reportId))
      }
    } catch {
      // Silently fail
    }
    setActionLoading((prev) => ({ ...prev, [actionKey]: false }))
  }

  // Handle ban from report via API
  const handleBanFromReport = async (reportId: string, userId: string) => {
    const actionKey = `banreport-${reportId}`
    setActionLoading((prev) => ({ ...prev, [actionKey]: true }))
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'ban', userId, telegramId }),
      })
      if (res.ok) {
        setApiReports((prev) => prev.filter((r) => r.id !== reportId))
      }
    } catch {
      // Silently fail
    }
    setActionLoading((prev) => ({ ...prev, [actionKey]: false }))
  }

  // Handle broadcast via API
  const handleBroadcast = async () => {
    if (!broadcastMessage.trim()) return
    setBroadcastSending(true)
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'broadcast', message: broadcastMessage, telegramId }),
      })
      if (res.ok) {
        setBroadcastSent(true)
        setTimeout(() => {
          setBroadcastSent(false)
          setBroadcastMessage('')
        }, 3000)
      }
    } catch {
      // Silently fail
    }
    setBroadcastSending(false)
  }

  // Handle add country via API
  const handleAddCountry = async () => {
    if (!newCountryName.trim() || !newCountryCode.trim()) return
    setAddingCountry(true)
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'add_country', code: newCountryCode.toUpperCase(), name: newCountryName, telegramId }),
      })
      if (res.ok) {
        const flag = newCountryCode.length === 2
          ? String.fromCodePoint(
              0x1f1e6 + newCountryCode.toUpperCase().charCodeAt(0) - 65,
              0x1f1e6 + newCountryCode.toUpperCase().charCodeAt(1) - 65
            )
          : '🌍'
        setApiCountries((prev) => [
          ...prev,
          { code: newCountryCode.toUpperCase(), name: newCountryName, userCount: 0, flag },
        ])
        setNewCountryName('')
        setNewCountryCode('')
      }
    } catch {
      // Silently fail
    }
    setAddingCountry(false)
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* ── Header ── */}
      <div
        className="sticky top-0 z-40 glass border-b border-border/30"
        style={{
          backdropFilter: 'blur(20px) saturate(1.6)',
          WebkitBackdropFilter: 'blur(20px) saturate(1.6)',
        }}
      >
        <div className="flex items-center gap-3 h-14 px-4 max-w-lg mx-auto">
          <motion.button
            onClick={() => setCurrentView('discover')}
            whileTap={{ scale: 0.9 }}
            className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-muted/60 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-foreground" strokeWidth={2.2} />
          </motion.button>
          <div className="flex-1 flex items-center gap-2">
            <Shield className="w-5 h-5 text-coral" strokeWidth={2.2} />
            <h2 className="text-base font-semibold text-foreground">Admin Panel</h2>
          </div>
        </div>
      </div>

      {/* ── Stats Cards ── */}
      <div className="px-4 pt-4 pb-2">
        <div className="grid grid-cols-2 gap-2.5">
          {[
            { label: 'Total Users', value: totalUsers.toLocaleString(), icon: Users, color: 'from-coral to-coral-dark', glow: 'rgba(255,107,107,0.2)' },
            { label: 'Active Today', value: activeToday.toLocaleString(), icon: UserCheck, color: 'from-emerald-400 to-emerald-500', glow: 'rgba(16,185,129,0.2)' },
            { label: 'Premium Users', value: premiumUsers.toLocaleString(), icon: Crown, color: 'from-gold to-gold-dark', glow: 'rgba(255,217,61,0.2)' },
            { label: 'Revenue', value: revenue, icon: DollarSign, color: 'from-teal to-emerald-500', glow: 'rgba(45,212,191,0.2)' },
            { label: 'Reports', value: reportsPending.toString(), icon: AlertTriangle, color: 'from-orange-400 to-red-500', glow: 'rgba(251,146,60,0.2)' },
          ].map((stat, i) => {
            const StatIcon = stat.icon
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 260, damping: 22, delay: i * 0.05 }}
                className={`rounded-xl p-3 border border-border/30 ${i === 4 ? 'col-span-2' : ''}`}
                style={{
                  background: 'oklch(1 0 0 / 90%)',
                  boxShadow: `0 2px 12px ${stat.glow}`,
                }}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-8 h-8 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-sm`}
                  >
                    <StatIcon className="w-4 h-4 text-white" strokeWidth={2} />
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold text-muted-foreground/50 uppercase tracking-wider">
                      {stat.label}
                    </p>
                    <p className="text-lg font-extrabold text-foreground leading-tight">
                      {stat.value}
                    </p>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* ── Tab Navigation ── */}
      <div className="px-4 pt-2 pb-1">
        <div className="flex gap-1 overflow-x-auto custom-scrollbar pb-1">
          {ADMIN_TABS.map((tab) => {
            const isActive = activeTab === tab.key
            const TabIcon = tab.icon
            return (
              <motion.button
                key={tab.key}
                whileTap={{ scale: 0.97 }}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-all duration-200 ${
                  isActive
                    ? 'bg-coral text-white shadow-sm'
                    : 'bg-secondary/60 text-muted-foreground hover:text-foreground'
                }`}
              >
                <TabIcon className="w-3.5 h-3.5" strokeWidth={2.2} />
                {tab.label}
              </motion.button>
            )
          })}
        </div>
      </div>

      {/* ── Tab Content ── */}
      <div className="flex-1 px-4 pb-6 pt-2 overflow-y-auto custom-scrollbar">
        <AnimatePresence mode="wait">
          {/* ─── Users Tab ─── */}
          {activeTab === 'users' && (
            <motion.div
              key="users"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            >
              {/* Search */}
              <div className="relative mb-3">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40" strokeWidth={2} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search users by name, city, or Telegram ID..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border/50 bg-secondary/30 text-sm text-foreground placeholder:text-muted-foreground/30 focus:outline-none focus:ring-2 focus:ring-coral/20 focus:border-coral/40 transition-all"
                />
              </div>

              {/* Loading */}
              {usersLoading ? (
                <div className="flex flex-col items-center justify-center py-16">
                  <Loader2 className="w-8 h-8 text-coral animate-spin mb-3" strokeWidth={2} />
                  <p className="text-sm text-muted-foreground/60">Loading users...</p>
                </div>
              ) : filteredUsers.length === 0 ? (
                <EmptyState icon={Users} title="No users found" subtitle="Users will appear here when they sign up" />
              ) : (
                /* Users list */
                <div className="space-y-2">
                  {filteredUsers.map((user, i) => {
                    const isBanned = user.isBanned
                    const banLoading = actionLoading[`ban-${user.id}`]
                    return (
                      <motion.div
                        key={user.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.03 }}
                        className={`rounded-xl p-3 border transition-all ${
                          isBanned
                            ? 'border-red-500/20 bg-red-500/5'
                            : 'border-border/30'
                        }`}
                        style={!isBanned ? {
                          background: 'oklch(1 0 0 / 90%)',
                          boxShadow: '0 1px 4px rgba(0,0,0,0.03)',
                        } : {}}
                      >
                        <div className="flex items-center gap-3">
                          {/* Avatar */}
                          <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-coral to-gold flex items-center justify-center">
                            <span className="text-sm font-bold text-white">
                              {(user.firstName || 'G')[0].toUpperCase()}
                            </span>
                          </div>

                          {/* Info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-sm font-bold text-foreground truncate">
                                {user.firstName}, {user.age}
                              </span>
                              {user.subscriptionPlan !== 'free' && (
                                <span className="text-[9px] font-bold px-1 py-0.5 rounded bg-secondary/80 text-muted-foreground">
                                  {user.subscriptionPlan.toUpperCase()}
                                </span>
                              )}
                              {isBanned && (
                                <span className="text-[9px] font-bold px-1 py-0.5 rounded bg-red-500/10 text-red-500">
                                  BANNED
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-muted-foreground/50 truncate">
                              {user.cityName}, {user.countryName} · {user.telegramId}
                            </p>
                          </div>

                          {/* Actions */}
                          <div className="flex items-center gap-1.5">
                            <motion.button
                              whileTap={{ scale: 0.9 }}
                              className="w-8 h-8 rounded-lg flex items-center justify-center bg-secondary/60 hover:bg-secondary transition-colors"
                              aria-label="View profile"
                            >
                              <Eye className="w-3.5 h-3.5 text-muted-foreground" strokeWidth={2} />
                            </motion.button>
                            <motion.button
                              whileTap={{ scale: 0.9 }}
                              onClick={() => handleToggleBan(user.id, isBanned)}
                              disabled={banLoading}
                              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors disabled:opacity-50 ${
                                isBanned
                                  ? 'bg-emerald-500/10 hover:bg-emerald-500/20'
                                  : 'bg-red-500/10 hover:bg-red-500/20'
                              }`}
                              aria-label={isBanned ? 'Unban user' : 'Ban user'}
                            >
                              {banLoading ? (
                                <Loader2 className="w-3.5 h-3.5 text-muted-foreground animate-spin" strokeWidth={2} />
                              ) : isBanned ? (
                                <Unlock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" strokeWidth={2} />
                              ) : (
                                <Ban className="w-3.5 h-3.5 text-red-500" strokeWidth={2} />
                              )}
                            </motion.button>
                          </div>
                        </div>
                      </motion.div>
                    )
                  })}
                </div>
              )}
            </motion.div>
          )}

          {/* ─── Reports Tab ─── */}
          {activeTab === 'reports' && (
            <motion.div
              key="reports"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            >
              {reportsLoading ? (
                <div className="flex flex-col items-center justify-center py-16">
                  <Loader2 className="w-8 h-8 text-orange-500 animate-spin mb-3" strokeWidth={2} />
                  <p className="text-sm text-muted-foreground/60">Loading reports...</p>
                </div>
              ) : apiReports.length === 0 ? (
                <EmptyState icon={CheckCircle2} title="All clear!" subtitle="No pending reports" />
              ) : (
                <div className="space-y-2.5">
                  {apiReports.map((report, i) => {
                    const reasonColors = REASON_COLORS[report.reason] || REASON_COLORS.other
                    const isLoading = actionLoading[`dismiss-${report.id}`] || actionLoading[`banreport-${report.id}`]
                    return (
                      <motion.div
                        key={report.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="rounded-xl p-4 border border-border/30"
                        style={{
                          background: 'oklch(1 0 0 / 90%)',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                        }}
                      >
                        {/* Header */}
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Flag className="w-4 h-4 text-orange-500" strokeWidth={2.2} />
                            <span className="text-sm font-bold text-foreground">
                              {report.reportedName}
                            </span>
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${reasonColors.bg} ${reasonColors.text}`}>
                              {report.reason.toUpperCase()}
                            </span>
                          </div>
                          <span className="text-[10px] text-muted-foreground/40">
                            {new Date(report.createdAt).toLocaleDateString()}
                          </span>
                        </div>

                        {/* Details */}
                        <p className="text-xs text-muted-foreground/70 leading-relaxed mb-3">
                          Reported by <span className="font-semibold text-foreground/70">{report.reporterName}</span>: &ldquo;{report.details}&rdquo;
                        </p>

                        {/* Actions */}
                        <div className="flex gap-2">
                          <motion.button
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleBanFromReport(report.id, report.reportedId)}
                            disabled={isLoading}
                            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold text-white bg-red-500 hover:bg-red-600 transition-colors disabled:opacity-50"
                          >
                            {actionLoading[`banreport-${report.id}`] ? (
                              <Loader2 className="w-3 h-3 animate-spin" strokeWidth={2.2} />
                            ) : (
                              <Ban className="w-3 h-3" strokeWidth={2.2} />
                            )}
                            Ban User
                          </motion.button>
                          <motion.button
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleDismissReport(report.id)}
                            disabled={isLoading}
                            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold text-muted-foreground bg-secondary/60 hover:bg-secondary transition-colors disabled:opacity-50"
                          >
                            {actionLoading[`dismiss-${report.id}`] ? (
                              <Loader2 className="w-3 h-3 animate-spin" strokeWidth={2.2} />
                            ) : (
                              <X className="w-3 h-3" strokeWidth={2.2} />
                            )}
                            Dismiss
                          </motion.button>
                        </div>
                      </motion.div>
                    )
                  })}
                </div>
              )}
            </motion.div>
          )}

          {/* ─── Countries Tab ─── */}
          {activeTab === 'countries' && (
            <motion.div
              key="countries"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            >
              {/* Add country form */}
              <div
                className="rounded-xl p-4 border border-border/30 mb-3"
                style={{
                  background: 'oklch(1 0 0 / 90%)',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                }}
              >
                <h4 className="text-xs font-bold text-muted-foreground/60 uppercase tracking-wider mb-3">
                  Add New Country
                </h4>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newCountryName}
                    onChange={(e) => setNewCountryName(e.target.value)}
                    placeholder="Country name"
                    className="flex-1 px-3 py-2 rounded-lg border border-border/50 bg-secondary/30 text-sm text-foreground placeholder:text-muted-foreground/30 focus:outline-none focus:ring-2 focus:ring-coral/20 focus:border-coral/40 transition-all"
                  />
                  <input
                    type="text"
                    value={newCountryCode}
                    onChange={(e) => setNewCountryCode(e.target.value.slice(0, 2))}
                    placeholder="Code"
                    maxLength={2}
                    className="w-16 px-3 py-2 rounded-lg border border-border/50 bg-secondary/30 text-sm text-foreground placeholder:text-muted-foreground/30 focus:outline-none focus:ring-2 focus:ring-coral/20 focus:border-coral/40 transition-all uppercase text-center"
                  />
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={handleAddCountry}
                    disabled={!newCountryName.trim() || !newCountryCode.trim() || addingCountry}
                    className="px-3 py-2 rounded-lg bg-coral text-white disabled:opacity-40"
                  >
                    {addingCountry ? (
                      <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2.2} />
                    ) : (
                      <Plus className="w-4 h-4" strokeWidth={2.2} />
                    )}
                  </motion.button>
                </div>
              </div>

              {/* Loading */}
              {countriesLoading ? (
                <div className="flex flex-col items-center justify-center py-16">
                  <Loader2 className="w-8 h-8 text-teal animate-spin mb-3" strokeWidth={2} />
                  <p className="text-sm text-muted-foreground/60">Loading countries...</p>
                </div>
              ) : apiCountries.length === 0 ? (
                <EmptyState icon={Globe} title="No countries" subtitle="Add a country to get started" />
              ) : (
                /* Countries list */
                <div className="space-y-2">
                  {apiCountries
                    .sort((a, b) => b.userCount - a.userCount)
                    .map((country, i) => (
                      <motion.div
                        key={country.code}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.03 }}
                        className="rounded-xl p-3 border border-border/30 flex items-center gap-3"
                        style={{
                          background: 'oklch(1 0 0 / 90%)',
                          boxShadow: '0 1px 4px rgba(0,0,0,0.03)',
                        }}
                      >
                        <span className="text-xl">{country.flag}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-foreground">{country.name}</p>
                          <p className="text-[11px] text-muted-foreground/50">{country.code}</p>
                        </div>
                        <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-secondary/60">
                          <Users className="w-3 h-3 text-muted-foreground/50" strokeWidth={2} />
                          <span className="text-xs font-bold text-foreground">{country.userCount}</span>
                        </div>
                      </motion.div>
                    ))}
                </div>
              )}
            </motion.div>
          )}

          {/* ─── Broadcast Tab ─── */}
          {activeTab === 'broadcast' && (
            <motion.div
              key="broadcast"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            >
              <div
                className="rounded-xl p-4 border border-border/30"
                style={{
                  background: 'oklch(1 0 0 / 90%)',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                }}
              >
                <h4 className="text-xs font-bold text-muted-foreground/60 uppercase tracking-wider mb-1">
                  Broadcast Message
                </h4>
                <p className="text-xs text-muted-foreground/50 mb-3">
                  Send a message to all {totalUsers.toLocaleString()} users
                </p>

                <textarea
                  value={broadcastMessage}
                  onChange={(e) => setBroadcastMessage(e.target.value)}
                  placeholder="Type your broadcast message here..."
                  rows={4}
                  className="w-full px-3 py-2.5 rounded-xl border border-border/50 bg-secondary/30 text-sm text-foreground placeholder:text-muted-foreground/30 focus:outline-none focus:ring-2 focus:ring-coral/20 focus:border-coral/40 transition-all resize-none"
                  disabled={broadcastSent || broadcastSending}
                />

                <div className="flex items-center justify-between mt-3">
                  <span className="text-[11px] text-muted-foreground/40">
                    {broadcastMessage.length} characters
                  </span>
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={handleBroadcast}
                    disabled={!broadcastMessage.trim() || broadcastSent || broadcastSending}
                    className={`flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-bold text-white transition-all ${
                      !broadcastMessage.trim() || broadcastSent || broadcastSending ? 'opacity-40 cursor-not-allowed' : ''
                    }`}
                    style={{
                      background: broadcastSent
                        ? 'linear-gradient(135deg, #10B981 0%, #059669 100%)'
                        : 'linear-gradient(135deg, #FF6B6B 0%, #EE5A5A 100%)',
                      boxShadow: broadcastSent
                        ? '0 4px 12px rgba(16,185,129,0.3)'
                        : '0 4px 12px rgba(255,107,107,0.3)',
                    }}
                  >
                    {broadcastSending ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2} />
                        Sending...
                      </>
                    ) : broadcastSent ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" strokeWidth={2} />
                        Sent!
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" strokeWidth={2} />
                        Send Broadcast
                      </>
                    )}
                  </motion.button>
                </div>

                {broadcastSent && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-3 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20"
                  >
                    <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      Broadcast sent to {totalUsers.toLocaleString()} users!
                    </p>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}

          {/* ─── Payments Tab ─── */}
          {activeTab === 'payments' && (
            <motion.div
              key="payments"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            >
              {paymentsLoading ? (
                <div className="flex flex-col items-center justify-center py-16">
                  <Loader2 className="w-8 h-8 text-amber-500 animate-spin mb-3" strokeWidth={2} />
                  <p className="text-sm text-muted-foreground/60">Loading payments...</p>
                </div>
              ) : apiPayments.length === 0 ? (
                <EmptyState icon={Inbox} title="No payments yet" subtitle="Payment transactions will appear here" />
              ) : (
                <div className="space-y-2.5">
                  {apiPayments.map((payment, i) => {
                    const statusConfig = PAYMENT_STATUS_COLORS[payment.status] || PAYMENT_STATUS_COLORS.pending
                    const StatusIcon = statusConfig.icon
                    const planIcons: Record<string, React.ComponentType<{ className?: string }>> = {
                      silver: Coins,
                      gold: Star,
                      diamond: Diamond,
                    }
                    const PlanIcon = planIcons[payment.plan]

                    return (
                      <motion.div
                        key={payment.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="rounded-xl p-4 border border-border/30"
                        style={{
                          background: 'oklch(1 0 0 / 90%)',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                        }}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            {PlanIcon && <PlanIcon className="w-4 h-4 text-amber-500" />}
                            <span className="text-sm font-bold text-foreground">
                              {payment.userName}
                            </span>
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-secondary/80 text-muted-foreground">
                              {payment.plan.toUpperCase()}
                            </span>
                          </div>
                          <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded ${statusConfig.bg} ${statusConfig.text}`}>
                            <StatusIcon className="w-3 h-3" strokeWidth={2.2} />
                            {payment.status.toUpperCase()}
                          </span>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div>
                              <p className="text-lg font-extrabold text-foreground">${payment.amount}</p>
                              <p className="text-[10px] text-muted-foreground/40">
                                {payment.chain === 'celo' ? '🔵 Celo' : '🟣 Solana'}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-[10px] text-muted-foreground/40 font-mono">
                              {payment.txid}
                            </p>
                            <p className="text-[10px] text-muted-foreground/30 mt-0.5">
                              {new Date(payment.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    )
                  })}
                </div>
              )}
            </motion.div>
          )}

          {/* ─── Promotions Tab ─── */}
          {activeTab === 'promotions' && (
            <motion.div
              key="promotions"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            >
              {/* Grant All Gold Card */}
              <div
                className="rounded-xl p-5 border border-border/30 mb-4 relative overflow-hidden"
                style={{
                  background: grantGoldEnabled
                    ? 'linear-gradient(135deg, rgba(255,217,61,0.08) 0%, rgba(255,107,107,0.05) 100%)'
                    : 'oklch(1 0 0 / 90%)',
                  boxShadow: grantGoldEnabled
                    ? '0 4px 20px rgba(255,217,61,0.15)'
                    : '0 2px 8px rgba(0,0,0,0.04)',
                }}
              >
                {/* Gold shimmer effect when enabled */}
                {grantGoldEnabled && (
                  <motion.div
                    className="absolute inset-0 opacity-20"
                    style={{
                      background: 'linear-gradient(135deg, transparent 30%, rgba(255,217,61,0.3) 50%, transparent 70%)',
                      backgroundSize: '200% 200%',
                    }}
                    animate={{
                      backgroundPosition: ['0% 0%', '100% 100%', '0% 0%'],
                    }}
                    transition={{
                      duration: 4,
                      repeat: Infinity,
                      ease: 'linear',
                    }}
                  />
                )}

                <div className="relative z-10">
                  {/* Header */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                          grantGoldEnabled
                            ? 'bg-gradient-to-br from-amber-400 to-amber-500'
                            : 'bg-gradient-to-br from-gray-300 to-gray-400'
                        } shadow-sm`}
                      >
                        <Crown className="w-5 h-5 text-white" strokeWidth={2.2} />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-foreground">Grant All Gold</h3>
                        <p className="text-[11px] text-muted-foreground/50">Give all users Gold access</p>
                      </div>
                    </div>

                    {/* Toggle Switch */}
                    <button
                      onClick={() => {
                        if (grantGoldEnabled) {
                          handleGrantGoldToggle(false)
                        } else {
                          setShowConfirmDialog(true)
                        }
                      }}
                      disabled={isTogglingPromo || promoLoading}
                      className="relative inline-flex h-7 w-12 items-center rounded-full transition-colors duration-300 focus:outline-none disabled:opacity-50"
                      style={{
                        background: grantGoldEnabled
                          ? 'linear-gradient(135deg, #FFD93D 0%, #FF6B6B 100%)'
                          : 'oklch(0.85 0.01 260)',
                      }}
                      aria-label={grantGoldEnabled ? 'Disable Grant All Gold' : 'Enable Grant All Gold'}
                    >
                      <motion.span
                        className="inline-block h-5 w-5 rounded-full bg-white shadow-md"
                        animate={{
                          x: grantGoldEnabled ? 24 : 4,
                        }}
                        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                      />
                    </button>
                  </div>

                  {/* Status Indicator */}
                  <div className="flex items-center gap-2 mb-3">
                    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      grantGoldEnabled
                        ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                        : 'bg-secondary/60 text-muted-foreground'
                    }`}>
                      {grantGoldEnabled ? (
                        <>
                          <Zap className="w-3 h-3" strokeWidth={2.2} />
                          ACTIVE
                        </>
                      ) : (
                        <>
                          <Clock className="w-3 h-3" strokeWidth={2} />
                          OFF
                        </>
                      )}
                    </div>
                    {isTogglingPromo && (
                      <Loader2 className="w-4 h-4 text-amber-500 animate-spin" strokeWidth={2} />
                    )}
                  </div>

                  {/* Description */}
                  <p className="text-xs text-muted-foreground/60 leading-relaxed">
                    {grantGoldEnabled
                      ? 'All free users currently have Gold access. They see "Gold (Promo)" on their profile. Turn off anytime to revert.'
                      : 'When enabled, all free-tier users will be upgraded to Gold access. They\'ll see "Gold (Promo)" on their profile. Can be turned off at any time.'}
                  </p>
                </div>
              </div>

              {/* Promo Stats Card */}
              <div
                className="rounded-xl p-4 border border-border/30 mb-4"
                style={{
                  background: 'oklch(1 0 0 / 90%)',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                }}
              >
                <h4 className="text-xs font-bold text-muted-foreground/60 uppercase tracking-wider mb-3">
                  Promo Stats
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/10">
                    <div className="flex items-center gap-1.5 mb-1">
                      <Crown className="w-3.5 h-3.5 text-amber-500" strokeWidth={2} />
                      <span className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                        On Promo
                      </span>
                    </div>
                    <p className="text-xl font-extrabold text-foreground">
                      {promoLoading ? (
                        <Loader2 className="w-5 h-5 text-muted-foreground/40 animate-spin inline" strokeWidth={2} />
                      ) : (
                        promoUserCount.toLocaleString()
                      )}
                    </p>
                    <p className="text-[10px] text-muted-foreground/40 mt-0.5">users on Gold promo</p>
                  </div>
                  <div className="p-3 rounded-lg bg-secondary/30 border border-border/30">
                    <div className="flex items-center gap-1.5 mb-1">
                      <Users className="w-3.5 h-3.5 text-muted-foreground/50" strokeWidth={2} />
                      <span className="text-[10px] font-semibold text-muted-foreground/50 uppercase tracking-wider">
                        Total Free
                      </span>
                    </div>
                    <p className="text-xl font-extrabold text-foreground">
                      {Math.max(totalUsers - premiumUsers, 0)}
                    </p>
                    <p className="text-[10px] text-muted-foreground/40 mt-0.5">eligible for promo</p>
                  </div>
                </div>
              </div>

              {/* Info Card */}
              <div
                className="rounded-xl p-4 border border-border/30"
                style={{
                  background: 'oklch(1 0 0 / 90%)',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                }}
              >
                <h4 className="text-xs font-bold text-muted-foreground/60 uppercase tracking-wider mb-2">
                  How It Works
                </h4>
                <div className="space-y-2.5">
                  {[
                    { step: '1', text: 'Enable the toggle to grant Gold access to all free-tier users' },
                    { step: '2', text: 'Users will see "Gold (Promo)" badge on their profile' },
                    { step: '3', text: 'All Gold features unlocked: 50 chats/day, 60 likes/day, groups, filters' },
                    { step: '4', text: 'Turn off anytime — users revert to their actual plan instantly' },
                  ].map((item) => (
                    <div key={item.step} className="flex items-start gap-2.5">
                      <div className="w-5 h-5 rounded-full bg-gradient-to-br from-amber-400 to-amber-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-[9px] font-bold text-white">{item.step}</span>
                      </div>
                      <p className="text-xs text-muted-foreground/60 leading-relaxed">{item.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Confirmation Dialog ── */}
      <AnimatePresence>
        {showConfirmDialog && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4"
            onClick={() => setShowConfirmDialog(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className="w-full max-w-sm rounded-2xl border border-border/30 p-6"
              style={{
                background: 'oklch(1 0 0 / 97%)',
                boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-col items-center text-center">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-500 flex items-center justify-center mb-4 shadow-lg">
                  <Crown className="w-7 h-7 text-white" strokeWidth={2} />
                </div>
                <h3 className="text-lg font-bold text-foreground mb-2">Grant Gold to All Users?</h3>
                <p className="text-sm text-muted-foreground/70 leading-relaxed mb-6">
                  This will grant Gold access to ALL users. They will see &ldquo;Gold (Promo)&rdquo; on their profile. Turn off anytime.
                </p>
                <div className="flex gap-3 w-full">
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowConfirmDialog(false)}
                    className="flex-1 py-2.5 rounded-xl text-sm font-bold text-muted-foreground bg-secondary/60 hover:bg-secondary transition-colors"
                  >
                    Cancel
                  </motion.button>
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleGrantGoldToggle(true)}
                    disabled={isTogglingPromo}
                    className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white transition-all disabled:opacity-50"
                    style={{
                      background: 'linear-gradient(135deg, #FFD93D 0%, #FF6B6B 100%)',
                      boxShadow: '0 4px 12px rgba(255,217,61,0.3)',
                    }}
                  >
                    {isTogglingPromo ? (
                      <Loader2 className="w-4 h-4 mx-auto animate-spin" strokeWidth={2} />
                    ) : (
                      'Confirm'
                    )}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
