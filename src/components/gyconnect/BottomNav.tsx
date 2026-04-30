'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { Search, Heart, MessageCircle, Users, UserCircle, Crown } from 'lucide-react'
import { useAppStore, type AppView } from '@/lib/store'

interface TabConfig {
  view: AppView
  label: string
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>
}

const tabs: TabConfig[] = [
  { view: 'discover', label: 'Discover', icon: Search },
  { view: 'matches', label: 'Matches', icon: Heart },
  { view: 'chats', label: 'Chats', icon: MessageCircle },
  { view: 'groups', label: 'Groups', icon: Users },
  { view: 'profile', label: 'Profile', icon: UserCircle },
]

export function BottomNav() {
  const { currentView, setCurrentView, chatList, isAdmin } = useAppStore()

  // Calculate total unread messages
  const unreadCount = chatList.reduce((sum, chat) => sum + chat.unread, 0)

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      {/* Glass background */}
      <div
        className="glass border-t border-border/30"
        style={{
          backdropFilter: 'blur(24px) saturate(1.8)',
          WebkitBackdropFilter: 'blur(24px) saturate(1.8)',
        }}
      >
        <div className="flex items-center justify-around h-16 px-2 max-w-lg mx-auto relative">
          {tabs.map((tab) => {
            const isActive = currentView === tab.view
            const Icon = tab.icon
            const isChats = tab.view === 'chats'

            return (
              <motion.button
                key={tab.view}
                onClick={() => setCurrentView(tab.view)}
                className="relative flex flex-col items-center justify-center gap-0.5 flex-1 py-1.5"
                whileTap={{ scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              >
                {/* Icon */}
                <div className="relative">
                  <motion.div
                    animate={{
                      color: isActive ? '#FF6B6B' : 'oklch(0.55 0.02 280)',
                      scale: isActive ? 1.08 : 1,
                    }}
                    transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                  >
                    <Icon
                      className="w-[22px] h-[22px]"
                      strokeWidth={isActive ? 2.4 : 1.8}
                    />
                  </motion.div>

                  {/* Unread badge for Chats */}
                  <AnimatePresence>
                    {isChats && unreadCount > 0 && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                        className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 flex items-center justify-center shadow-sm"
                      >
                        <span className="text-[10px] font-bold text-white leading-none">
                          {unreadCount > 99 ? '99+' : unreadCount}
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Label */}
                <motion.span
                  animate={{
                    color: isActive ? '#FF6B6B' : 'oklch(0.55 0.02 280)',
                  }}
                  transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                  className="text-[10px] font-semibold leading-tight"
                >
                  {tab.label}
                </motion.span>

                {/* Active dot indicator */}
                {isActive && (
                  <motion.div
                    layoutId="bottomNavDot"
                    className="absolute -bottom-0.5 w-1 h-1 rounded-full"
                    style={{ backgroundColor: '#FF6B6B' }}
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
              </motion.button>
            )
          })}

          {/* Admin button */}
          {isAdmin && (
            <motion.button
              onClick={() => setCurrentView('admin')}
              className="absolute -top-3 right-4 w-8 h-8 rounded-full flex items-center justify-center shadow-md"
              style={{
                background: 'linear-gradient(135deg, #FFD93D 0%, #F0C929 100%)',
              }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            >
              <Crown className="w-4 h-4 text-white" strokeWidth={2.5} />
            </motion.button>
          )}
        </div>
      </div>
    </nav>
  )
}
