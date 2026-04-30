'use client'

import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Edit3, MessageCircle } from 'lucide-react'
import { useAppStore, type ChatInfo, type ProfileInfo } from '@/lib/store'

// ─── Avatar gradient by name (same style as DiscoverView) ─────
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

// ─── Position badge config ─────────────────────────────────────
const POSITION_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  top: { bg: 'bg-blue-500/15', text: 'text-blue-600 dark:text-blue-400', border: 'border-blue-500/25' },
  bottom: { bg: 'bg-rose-500/15', text: 'text-rose-600 dark:text-rose-400', border: 'border-rose-500/25' },
  versatile: { bg: 'bg-purple-500/15', text: 'text-purple-600 dark:text-purple-400', border: 'border-purple-500/25' },
  side: { bg: 'bg-amber-500/15', text: 'text-amber-600 dark:text-amber-400', border: 'border-amber-500/25' },
}

// ─── Time formatting ───────────────────────────────────────────
function formatTimeAgo(dateStr: string): string {
  const now = Date.now()
  const then = new Date(dateStr).getTime()
  const diff = Math.max(0, now - then)
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 1) return 'now'
  if (minutes < 60) return `${minutes}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days < 7) return `${days}d ago`
  return new Date(dateStr).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

// ─── Online detection ──────────────────────────────────────────
function isRecentlyActive(lastActive: string): boolean {
  const diff = Date.now() - new Date(lastActive).getTime()
  return diff < 10 * 60 * 1000 // within 10 min
}

// ─── Chat item component ───────────────────────────────────────
function ChatItem({
  chat,
  onTap,
}: {
  chat: ChatInfo
  onTap: (chatId: string, user: ProfileInfo) => void
}) {
  const { otherUser } = chat
  const avatarGradient = getAvatarGradient(otherUser.firstName || 'G')
  const posColors = POSITION_COLORS[otherUser.position || ''] || POSITION_COLORS.versatile
  const isOnline = isRecentlyActive(otherUser.lastActive)
  const initial = (otherUser.firstName || 'G')[0].toUpperCase()

  return (
    <motion.button
      onClick={() => onTap(chat.id, otherUser)}
      whileTap={{ scale: 0.98 }}
      className="w-full flex items-center gap-3.5 px-4 py-3.5 hover:bg-secondary/50 transition-colors rounded-2xl text-left"
    >
      {/* Avatar */}
      <div className="relative flex-shrink-0">
        <div
          className={`w-13 h-13 rounded-2xl bg-gradient-to-br ${avatarGradient} flex items-center justify-center shadow-md`}
          style={{
            boxShadow: '0 4px 12px rgba(0,0,0,0.10), inset 0 1px 0 rgba(255,255,255,0.25)',
          }}
        >
          <span className="text-xl font-extrabold text-white/95 select-none drop-shadow-sm">
            {initial}
          </span>
        </div>

        {/* Online indicator */}
        {isOnline && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-emerald-500 border-[2.5px] border-background shadow-sm"
          />
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="font-bold text-foreground text-[15px] truncate">
            {otherUser.firstName}
          </span>
          {/* Position badge */}
          <span className={`inline-flex items-center px-1.5 py-[1px] rounded-full text-[10px] font-bold border ${posColors.bg} ${posColors.text} ${posColors.border}`}>
            {otherUser.position?.charAt(0).toUpperCase()}{otherUser.position?.slice(1)}
          </span>
        </div>

        <p className="text-sm text-muted-foreground/70 truncate leading-snug">
          {chat.lastMessage || 'No messages yet'}
        </p>
      </div>

      {/* Right side: time + unread */}
      <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
        <span className="text-[11px] font-medium text-muted-foreground/60 whitespace-nowrap">
          {chat.lastMessageTime ? formatTimeAgo(chat.lastMessageTime) : ''}
        </span>

        {chat.unread > 0 && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 18 }}
            className="min-w-[20px] h-5 px-1.5 rounded-full bg-red-500 flex items-center justify-center shadow-sm"
          >
            <span className="text-[10px] font-bold text-white leading-none">
              {chat.unread > 99 ? '99+' : chat.unread}
            </span>
          </motion.div>
        )}
      </div>
    </motion.button>
  )
}

// ─── Main ChatsView ────────────────────────────────────────────
export function ChatsView() {
  const { chatList, setChatList, setActiveChat } = useAppStore()
  const [searchQuery, setSearchQuery] = useState('')

  // Fetch chats from API
  useEffect(() => {
    if (chatList.length > 0 || !useAppStore.getState().currentUser) return
    async function fetchChats() {
      try {
        const userId = useAppStore.getState().currentUser?.id
        if (!userId) return
        const res = await fetch(`/api/chat?userId=${userId}`)
        if (res.ok) {
          const data = await res.json()
          setChatList(data)
        }
      } catch { /* offline */ }
    }
    fetchChats()
  }, [chatList.length, setChatList])

  // Filter by search
  const filteredChats = useMemo(() => {
    if (!searchQuery.trim()) return chatList
    const q = searchQuery.toLowerCase()
    return chatList.filter((c) =>
      (c.otherUser.firstName || '').toLowerCase().includes(q) ||
      (c.otherUser.username || '').toLowerCase().includes(q)
    )
  }, [chatList, searchQuery])

  const handleOpenChat = (chatId: string, user: ProfileInfo) => {
    setActiveChat(chatId, user)
  }

  const isEmpty = filteredChats.length === 0

  return (
    <div className="flex flex-col h-full">
      {/* ── Header ── */}
      <div className="flex-shrink-0 px-4 pt-3 pb-1">
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-2xl font-extrabold text-foreground tracking-tight">Chats</h1>
          <motion.button
            whileTap={{ scale: 0.9 }}
            className="w-10 h-10 rounded-xl flex items-center justify-center bg-secondary/60 hover:bg-secondary transition-colors"
            aria-label="New chat"
          >
            <Edit3 className="w-[18px] h-[18px] text-muted-foreground" strokeWidth={2.2} />
          </motion.button>
        </div>

        {/* Search bar */}
        <div className="relative mb-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/50" strokeWidth={2.2} />
          <input
            type="text"
            placeholder="Search chats..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-10 pr-4 rounded-xl bg-secondary/70 text-sm font-medium text-foreground placeholder:text-muted-foreground/50 outline-none focus:ring-2 focus:ring-coral/30 transition-shadow"
          />
        </div>
      </div>

      {/* ── Chat list ── */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <AnimatePresence>
          {isEmpty ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="flex flex-col items-center justify-center px-6 py-16 text-center"
            >
              {/* Empty state icon with bounce animation */}
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
              >
                <div
                  className="w-20 h-20 rounded-3xl flex items-center justify-center mb-5 shadow-lg"
                  style={{
                    background: 'linear-gradient(135deg, #FF6B6B 0%, #FFD93D 100%)',
                    boxShadow: '0 8px 28px rgba(255,107,107,0.25)',
                  }}
                >
                  <MessageCircle className="w-9 h-9 text-white" strokeWidth={1.8} />
                </div>
              </motion.div>
              <h3 className="text-lg font-bold text-foreground mb-1.5">No conversations yet</h3>
              <p className="text-sm text-muted-foreground/60 leading-relaxed max-w-[260px]">
                Start exploring to find your match!
              </p>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  const store = useAppStore.getState()
                  store.setCurrentView('discover')
                }}
                className="mt-4 px-6 py-2.5 rounded-full text-sm font-bold text-white inline-flex items-center gap-2"
                style={{
                  background: 'linear-gradient(135deg, #FF6B6B 0%, #EE5A5A 100%)',
                  boxShadow: '0 4px 16px rgba(255,107,107,0.3)',
                }}
              >
                Start Exploring
              </motion.button>
              <a
                href="https://t.me/+QAQB2vigDAlhOGFk"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 text-xs font-semibold text-teal dark:text-cyan-400 hover:underline inline-flex items-center gap-1"
              >
                Need help? Join our Support Channel
              </a>
            </motion.div>
          ) : (
            <motion.div
              key="list"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="px-1 py-1"
            >
              {filteredChats.map((chat, i) => (
                <motion.div
                  key={chat.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05, type: 'spring', stiffness: 260, damping: 22 }}
                >
                  <ChatItem chat={chat} onTap={handleOpenChat} />
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
