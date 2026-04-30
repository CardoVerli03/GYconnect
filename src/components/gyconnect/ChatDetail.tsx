'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, Send, ShieldCheck, Sparkles, MoreVertical, Flag, Ban, ExternalLink, X, Camera, Clock, Lock } from 'lucide-react'
import { useAppStore, type MessageInfo } from '@/lib/store'
import { ICEBREAKERS, FREEMIUM_MODE, type ReportReason } from '@/lib/types'

// ─── Position badge config ─────────────────────────────────────
const POSITION_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  top: { bg: 'bg-blue-500/15', text: 'text-blue-600 dark:text-blue-400', border: 'border-blue-500/25' },
  bottom: { bg: 'bg-rose-500/15', text: 'text-rose-600 dark:text-rose-400', border: 'border-rose-500/25' },
  versatile: { bg: 'bg-purple-500/15', text: 'text-purple-600 dark:text-purple-400', border: 'border-purple-500/25' },
  side: { bg: 'bg-amber-500/15', text: 'text-amber-600 dark:text-amber-400', border: 'border-amber-500/25' },
}

// ─── Avatar gradient by name (same as DiscoverView) ────────────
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

// ─── Online detection ──────────────────────────────────────────
function isRecentlyActive(lastActive: string): boolean {
  const diff = Date.now() - new Date(lastActive).getTime()
  return diff < 10 * 60 * 1000
}

// ─── Time formatting ───────────────────────────────────────────
function formatMessageTime(dateStr: string): string {
  return new Date(dateStr).toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
}

// ─── Message bubble component ──────────────────────────────────
function MessageBubble({
  message,
  isMine,
  showTail,
}: {
  message: MessageInfo
  isMine: boolean
  showTail: boolean
}) {
  // Slide-in animation direction
  const slideDirection = isMine ? 1 : -1

  return (
    <motion.div
      initial={{ opacity: 0, x: 30 * slideDirection, y: 6 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{ type: 'spring', stiffness: 280, damping: 24 }}
      className={`flex ${isMine ? 'justify-end' : 'justify-start'} ${showTail ? 'mb-3' : 'mb-0.5'}`}
    >
      <div
        className="relative"
      >
        <div
          className={`max-w-[78%] px-3.5 py-2.5 ${
            isMine
              ? 'rounded-2xl rounded-br-md text-white'
              : 'rounded-2xl rounded-bl-md text-foreground'
          }`}
          style={
            isMine
              ? {
                  background: 'linear-gradient(135deg, #FF6B6B 0%, #EE5A5A 100%)',
                  boxShadow: '0 2px 12px rgba(255,107,107,0.25)',
                }
              : {
                  background: 'oklch(0.94 0.008 80)',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
                }
          }
        >
          <p className="text-[14.5px] leading-relaxed font-medium break-words whitespace-pre-wrap">
            {message.content}
          </p>

          {/* Time + read receipt */}
          <div className={`flex items-center gap-1 mt-1 ${isMine ? 'justify-end' : 'justify-start'}`}>
            <span
              className={`text-[10px] font-medium ${
                isMine ? 'text-white/60' : 'text-muted-foreground/50'
              }`}
            >
              {formatMessageTime(message.createdAt)}
            </span>
            {isMine && (
              <span className={`text-[10px] ${message.isRead ? 'text-white/80' : 'text-white/40'}`}>
                ✓✓
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}

// ─── Typing indicator ──────────────────────────────────────────
function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      className="flex justify-start mb-2"
    >
      <div
        className="flex items-center gap-1.5 px-4 py-3 rounded-2xl rounded-bl-md"
        style={{
          background: 'oklch(0.94 0.008 80)',
          boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
        }}
      >
        <span className="typing-dot w-2 h-2 rounded-full bg-muted-foreground/40" />
        <span className="typing-dot w-2 h-2 rounded-full bg-muted-foreground/40" />
        <span className="typing-dot w-2 h-2 rounded-full bg-muted-foreground/40" />
      </div>
    </motion.div>
  )
}

// ─── Main ChatDetail ───────────────────────────────────────────
export function ChatDetail() {
  const {
    activeChatId,
    activeChatUser,
    activeChatMessages,
    isTyping,
    currentUser,
    setActiveChatMessages,
    addMessage,
    goBack,
  } = useAppStore()

  const [inputText, setInputText] = useState('')
  const [showMenu, setShowMenu] = useState(false)
  const [showReportDialog, setShowReportDialog] = useState(false)
  const [reportReason, setReportReason] = useState<ReportReason | ''>('')
  const [reportDescription, setReportDescription] = useState('')
  const [reportSubmitting, setReportSubmitting] = useState(false)
  const [reportSubmitted, setReportSubmitted] = useState(false)
  const [showBlockConfirm, setShowBlockConfirm] = useState(false)
  const [blockSubmitting, setBlockSubmitting] = useState(false)
  const [blocked, setBlocked] = useState(false)
  const [showPhotoDialog, setShowPhotoDialog] = useState(false)

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const myId = currentUser?.id || 'demo-1'

  // Load messages from API on mount
  useEffect(() => {
    if (!activeChatUser || !activeChatId) return
    async function loadMessages() {
      try {
        const res = await fetch(`/api/chat/messages?chatId=${activeChatId}&userId=${currentUser?.id || 'demo-1'}`)
        if (res.ok) {
          const data = await res.json()
          setActiveChatMessages(data)
        }
      } catch { /* offline */ }
    }
    loadMessages()
  }, [activeChatUser, activeChatId, setActiveChatMessages, currentUser?.id])

  // Auto-scroll on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [activeChatMessages, isTyping])

  // Close menu on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false)
      }
    }
    if (showMenu) document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [showMenu])

  // Report submit handler
  const handleReportSubmit = async () => {
    if (!reportReason) return
    setReportSubmitting(true)
    try {
      await fetch('/api/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reporterId: myId,
          reportedId: activeChatUser?.id,
          reason: reportReason,
          description: reportDescription.trim() || null,
        }),
      })
      setReportSubmitted(true)
    } catch {
      setReportSubmitted(true)
    } finally {
      setReportSubmitting(false)
    }
  }

  // Block submit handler
  const handleBlockSubmit = async () => {
    setBlockSubmitting(true)
    try {
      await fetch('/api/block', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ blockerId: myId, blockedId: activeChatUser?.id }),
      })
      setBlocked(true)
    } catch {
      setBlocked(true)
    } finally {
      setBlockSubmitting(false)
    }
  }

  // Send message - now calls real API
  const handleSend = useCallback(async () => {
    const text = inputText.trim()
    if (!text || !activeChatId) return

    const newMsg: MessageInfo = {
      id: `msg-${Date.now()}`,
      content: text,
      senderId: myId,
      createdAt: new Date().toISOString(),
      isRead: false,
    }

    addMessage(newMsg)
    setInputText('')

    // Send to API
    try {
      await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chatId: activeChatId,
          senderId: myId,
          content: text,
          messageType: 'text',
        }),
      })
    } catch { /* offline ok */ }
  }, [inputText, myId, addMessage, activeChatId])

  // Determine if consecutive messages from same sender
  const messages = activeChatMessages
  const isEmpty = messages.length === 0

  const isOnline = activeChatUser ? isRecentlyActive(activeChatUser.lastActive) : false
  const posColors = POSITION_COLORS[activeChatUser?.position || ''] || POSITION_COLORS.versatile
  const avatarGradient = getAvatarGradient(activeChatUser?.firstName || 'G')

  return (
    <div className="flex flex-col h-full bg-background">
      {/* ── Header ── */}
      <div
        className="flex-shrink-0 glass border-b border-border/30"
        style={{
          backdropFilter: 'blur(20px) saturate(1.6)',
          WebkitBackdropFilter: 'blur(20px) saturate(1.6)',
        }}
      >
        <div className="flex items-center gap-3 h-14 px-2">
          {/* Back button */}
          <motion.button
            onClick={goBack}
            whileTap={{ scale: 0.9 }}
            className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-muted/60 transition-colors"
            aria-label="Go back"
          >
            <ArrowLeft className="w-5 h-5 text-foreground" strokeWidth={2.2} />
          </motion.button>

          {/* Mini avatar */}
          <div className="relative flex-shrink-0">
            <div
              className={`w-9 h-9 rounded-xl bg-gradient-to-br ${avatarGradient} flex items-center justify-center shadow-sm`}
            >
              <span className="text-sm font-extrabold text-white/95 select-none">
                {(activeChatUser?.firstName || 'G')[0].toUpperCase()}
              </span>
            </div>
            {isOnline && (
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-background" />
            )}
          </div>

          {/* Name + position + status */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-bold text-foreground text-[15px] truncate">
                {activeChatUser?.firstName || 'Chat'}
              </span>
              <span className={`inline-flex items-center px-1.5 py-[1px] rounded-full text-[10px] font-bold border ${posColors.bg} ${posColors.text} ${posColors.border}`}>
                {activeChatUser?.position?.charAt(0).toUpperCase()}{activeChatUser?.position?.slice(1)}
              </span>
            </div>
            <p className="text-[11px] font-medium text-muted-foreground/60">
              {blocked ? 'Blocked' : isOnline ? 'Online' : 'Last seen recently'}
            </p>
          </div>

          {/* Three dots menu */}
          <div className="relative" ref={menuRef}>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setShowMenu(!showMenu)}
              className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-muted/60 transition-colors"
              aria-label="Chat options"
            >
              <MoreVertical className="w-5 h-5 text-muted-foreground" strokeWidth={2.2} />
            </motion.button>

            <AnimatePresence>
              {showMenu && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -4 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-10 z-50 w-52 rounded-xl border border-border/30 shadow-lg overflow-hidden"
                  style={{ background: 'oklch(1 0 0)' }}
                >
                  <button
                    onClick={() => { setShowMenu(false); setShowReportDialog(true) }}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-secondary/60 transition-colors"
                  >
                    <Flag className="w-4 h-4 text-orange-500" strokeWidth={2} />
                    <span className="text-sm font-medium text-foreground">Report User</span>
                  </button>
                  <button
                    onClick={() => { setShowMenu(false); setShowBlockConfirm(true) }}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-secondary/60 transition-colors"
                  >
                    <Ban className="w-4 h-4 text-red-500" strokeWidth={2} />
                    <span className="text-sm font-medium text-foreground">Block User</span>
                  </button>
                  <a
                    href="https://t.me/+QAQB2vigDAlhOGFk"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setShowMenu(false)}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-secondary/60 transition-colors"
                  >
                    <ExternalLink className="w-4 h-4 text-sky-500" strokeWidth={2} />
                    <span className="text-sm font-medium text-foreground">Join Support Channel</span>
                  </a>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* ── Auto-delete notice ── */}
      <div className="flex-shrink-0 flex items-center justify-center py-2 px-4">
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary/60">
          <ShieldCheck className="w-3 h-3 text-muted-foreground/50" strokeWidth={2} />
          <span className="text-[11px] font-medium text-muted-foreground/50">
            Messages auto-delete after 7 days
          </span>
        </div>
      </div>

      {/* ── Messages area ── */}
      <div className="flex-1 overflow-y-auto custom-scrollbar px-4 py-2">
        {isEmpty ? (
          /* Icebreaker suggestions */
          <div className="flex flex-col items-center justify-center h-full gap-4 px-2 pb-8">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-2"
            >
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg"
                style={{
                  background: `linear-gradient(135deg, #FF6B6B 0%, #FFD93D 100%)`,
                }}
              >
                <Sparkles className="w-7 h-7 text-white" strokeWidth={1.8} />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-1">Start the conversation</h3>
              <p className="text-sm text-muted-foreground/60">Pick an icebreaker or write your own</p>
            </motion.div>

            <div className="flex flex-col gap-2 w-full max-w-sm">
              {ICEBREAKERS.slice(0, 5).map((q, i) => (
                <motion.button
                  key={i}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + i * 0.06 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    setInputText(q)
                    inputRef.current?.focus()
                  }}
                  className="w-full text-left px-4 py-3 rounded-2xl bg-secondary/60 hover:bg-secondary transition-colors text-sm font-medium text-foreground/80 border border-border/30"
                >
                  {q}
                </motion.button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg, i) => {
              const isMine = msg.senderId === myId
              const prevMsg = messages[i - 1]
              const showTail = !prevMsg || prevMsg.senderId !== msg.senderId

              return (
                <MessageBubble
                  key={msg.id}
                  message={msg}
                  isMine={isMine}
                  showTail={showTail}
                />
              )
            })}

            {/* Typing indicator */}
            <AnimatePresence>
              {isTyping && <TypingIndicator />}
            </AnimatePresence>

            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* ── Message input bar ── */}
      <div
        className="flex-shrink-0 border-t border-border/30 px-3 py-2.5"
        style={{ paddingBottom: 'calc(0.625rem + env(safe-area-inset-bottom, 0px))' }}
      >
        <div className="flex items-center gap-2.5">
          {/* Photo button */}
          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={() => setShowPhotoDialog(true)}
            className="w-11 h-11 rounded-2xl flex items-center justify-center transition-colors"
            style={{ background: 'oklch(0.94 0.01 280 / 80%)' }}
            aria-label="Send photo"
          >
            <Camera className="w-[18px] h-[18px] text-teal" strokeWidth={2.2} />
          </motion.button>

          <input
            ref={inputRef}
            type="text"
            placeholder="Type a message..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleSend()
              }
            }}
            className="flex-1 h-11 px-4 rounded-2xl bg-secondary/70 text-sm font-medium text-foreground placeholder:text-muted-foreground/50 outline-none focus:ring-2 focus:ring-coral/30 transition-shadow"
          />

          {/* Send button */}
          <motion.button
            onClick={handleSend}
            whileTap={{ scale: 0.85 }}
            whileHover={{ scale: 1.05 }}
            disabled={!inputText.trim()}
            className="w-11 h-11 rounded-2xl flex items-center justify-center shadow-md transition-all disabled:opacity-40 disabled:shadow-none"
            style={{
              background: inputText.trim()
                ? 'linear-gradient(135deg, #FF6B6B 0%, #EE5A5A 100%)'
                : 'oklch(0.92 0.01 80)',
              boxShadow: inputText.trim()
                ? '0 4px 16px rgba(255,107,107,0.35)'
                : 'none',
            }}
            aria-label="Send message"
          >
            <Send
              className="w-[18px] h-[18px] text-white"
              strokeWidth={2.2}
            />
          </motion.button>
        </div>
      </div>

      {/* ── Report Dialog ── */}
      <AnimatePresence>
        {showReportDialog && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center px-4"
            style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
            onClick={() => { setShowReportDialog(false); setReportReason(''); setReportDescription(''); setReportSubmitted(false) }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-2xl p-5 border border-border/30"
              style={{ background: 'oklch(1 0 0)', boxShadow: '0 24px 48px rgba(0,0,0,0.15)' }}
            >
              {reportSubmitted ? (
                <div className="flex flex-col items-center text-center py-4">
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4" style={{ background: 'oklch(0.93 0.03 160 / 80%)' }}>
                    <Sparkles className="w-7 h-7 text-emerald-600" strokeWidth={2} />
                  </div>
                  <h3 className="text-lg font-bold text-foreground mb-1.5">Report Submitted</h3>
                  <p className="text-sm text-muted-foreground/70">Thank you. We&apos;ll review your report.</p>
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => { setShowReportDialog(false); setReportReason(''); setReportDescription(''); setReportSubmitted(false) }}
                    className="mt-5 px-6 py-2.5 rounded-xl text-sm font-bold text-white"
                    style={{ background: 'linear-gradient(135deg, #2DD4BF 0%, #06B6D4 100%)' }}
                  >
                    Done
                  </motion.button>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-bold text-foreground">Report {activeChatUser?.firstName || 'User'}</h3>
                    <button onClick={() => setShowReportDialog(false)} className="w-8 h-8 rounded-lg flex items-center justify-center bg-secondary/60 hover:bg-secondary transition-colors">
                      <X className="w-4 h-4 text-muted-foreground" strokeWidth={2} />
                    </button>
                  </div>
                  <div className="space-y-2 mb-4">
                    {(['scam', 'harassment', 'fake', 'spam', 'underage', 'other'] as ReportReason[]).map((r) => (
                      <button
                        key={r}
                        onClick={() => setReportReason(r)}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all border ${reportReason === r ? 'bg-red-500/10 border-red-500/20' : 'hover:bg-secondary/60 border-transparent'}`}
                      >
                        <span className={`flex-1 text-left text-sm font-semibold ${reportReason === r ? 'text-red-600' : 'text-foreground'}`}>
                          {r === 'scam' ? 'Scam / Fraud' : r === 'harassment' ? 'Harassment' : r === 'fake' ? 'Fake Profile' : r === 'spam' ? 'Spam' : r === 'underage' ? 'Underage User' : 'Other'}
                        </span>
                        {reportReason === r && <div className="w-5 h-5 rounded-full bg-red-500 flex items-center justify-center"><span className="text-white text-[10px] font-bold">✓</span></div>}
                      </button>
                    ))}
                  </div>
                  <textarea value={reportDescription} onChange={(e) => setReportDescription(e.target.value)} placeholder="Add details (optional)..." rows={3} className="w-full px-4 py-3 rounded-xl bg-secondary/70 text-sm font-medium text-foreground placeholder:text-muted-foreground/50 outline-none focus:ring-2 focus:ring-red-500/30 transition-shadow resize-none mb-4" />
                  <div className="flex gap-3">
                    <motion.button whileTap={{ scale: 0.95 }} onClick={() => setShowReportDialog(false)} className="flex-1 py-2.5 rounded-xl border border-border/60 text-sm font-bold text-foreground bg-secondary/40">Cancel</motion.button>
                    <motion.button whileTap={{ scale: 0.95 }} onClick={handleReportSubmit} disabled={!reportReason || reportSubmitting} className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-40" style={{ background: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)' }}>
                      {reportSubmitting ? 'Reporting...' : 'Report'}
                    </motion.button>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Block Confirm Dialog ── */}
      <AnimatePresence>
        {showBlockConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center px-4"
            style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
            onClick={() => setShowBlockConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-2xl p-6 border border-border/30"
              style={{ background: 'oklch(1 0 0)', boxShadow: '0 24px 48px rgba(0,0,0,0.15)' }}
            >
              <div className="flex flex-col items-center text-center">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4" style={{ background: 'oklch(0.96 0.04 25)' }}>
                  <Ban className="w-7 h-7 text-red-500" strokeWidth={2} />
                </div>
                <h3 className="text-lg font-bold text-foreground mb-1.5">Block {activeChatUser?.firstName || 'User'}?</h3>
                <p className="text-sm text-muted-foreground/70 leading-relaxed">
                  They won&apos;t be able to message you or see your profile. You can unblock later.
                </p>
                <div className="flex items-center gap-3 w-full mt-6">
                  <motion.button whileTap={{ scale: 0.95 }} onClick={() => setShowBlockConfirm(false)} className="flex-1 py-2.5 rounded-xl border border-border/60 text-sm font-bold text-foreground bg-secondary/40">Cancel</motion.button>
                  <motion.button whileTap={{ scale: 0.95 }} onClick={handleBlockSubmit} disabled={blockSubmitting} className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-40" style={{ background: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)' }}>
                    {blockSubmitting ? 'Blocking...' : blocked ? 'Blocked' : 'Block'}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Photo Send Dialog ── */}
      <AnimatePresence>
        {showPhotoDialog && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center"
            style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
            onClick={() => setShowPhotoDialog(false)}
          >
            <motion.div
              initial={{ y: 300, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 300, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-t-3xl sm:rounded-2xl p-5 border border-border/30"
              style={{ background: 'oklch(1 0 0)', boxShadow: '0 -8px 48px rgba(0,0,0,0.15)' }}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ background: 'linear-gradient(135deg, #2DD4BF 0%, #06B6D4 100%)' }}
                  >
                    <Camera className="w-4 h-4 text-white" strokeWidth={2.2} />
                  </div>
                  <h3 className="text-lg font-bold text-foreground">Send Photo</h3>
                </div>
                <button
                  onClick={() => setShowPhotoDialog(false)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center bg-secondary/60 hover:bg-secondary transition-colors"
                >
                  <X className="w-4 h-4 text-muted-foreground" strokeWidth={2} />
                </button>
              </div>

              {/* Ephemeral info */}
              <div
                className="rounded-2xl p-4 mb-4"
                style={{
                  background: 'linear-gradient(135deg, oklch(0.98 0.015 160) 0%, oklch(0.96 0.02 280) 100%)',
                }}
              >
                <div className="flex items-center gap-2.5 mb-3">
                  <Lock className="w-4 h-4 text-teal" strokeWidth={2.2} />
                  <span className="text-sm font-bold text-foreground">Ephemeral Photos</span>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2.5">
                    <Clock className="w-3.5 h-3.5 text-muted-foreground/60" strokeWidth={2} />
                    <span className="text-xs text-muted-foreground/80">Viewable for <strong className="text-foreground">10 seconds</strong></span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-muted-foreground/60" strokeWidth={2} />
                    <span className="text-xs text-muted-foreground/80">Expires after <strong className="text-foreground">30 minutes</strong></span>
                  </div>
                </div>
              </div>

              {/* Coming Soon badge */}
              <div className="flex items-center justify-center gap-2 py-3 mb-4 rounded-xl border border-dashed border-border/50" style={{ background: 'oklch(0.98 0.005 80)' }}>
                <span
                  className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold text-white"
                  style={{ background: 'linear-gradient(135deg, #FFD93D 0%, #F0C929 100%)' }}
                >
                  Coming Soon
                </span>
                <span className="text-sm font-medium text-muted-foreground/70">
                  Photo upload requires cloud storage
                </span>
              </div>

              {/* Freemium photo counter */}
              {FREEMIUM_MODE && (
                <div
                  className="flex items-center justify-between px-4 py-3 rounded-xl mb-4"
                  style={{ background: 'oklch(0.97 0.015 160 / 50%)' }}
                >
                  <span className="text-xs font-semibold text-foreground/80">Photos remaining today</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-teal">5</span>
                    <span className="text-xs text-muted-foreground/60">/ 5</span>
                  </div>
                </div>
              )}

              {/* Close button */}
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowPhotoDialog(false)}
                className="w-full py-2.5 rounded-xl text-sm font-bold text-white"
                style={{
                  background: 'linear-gradient(135deg, #2DD4BF 0%, #06B6D4 100%)',
                  boxShadow: '0 4px 12px rgba(45,212,191,0.3)',
                }}
              >
                Got it
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  )
}
