'use client'

import { useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, Search, Heart, MessageCircle, Users, UserCircle, CreditCard } from 'lucide-react'
import { useAppStore } from '@/lib/store'
import { BottomNav } from '@/components/gyconnect/BottomNav'
import { WelcomeScreen } from '@/components/gyconnect/WelcomeScreen'
import { ProfileSetup } from '@/components/gyconnect/ProfileSetup'
import { DiscoverView } from '@/components/gyconnect/DiscoverView'
import { ChatsView } from '@/components/gyconnect/ChatsView'
import { ChatDetail } from '@/components/gyconnect/ChatDetail'
import { GroupsView } from '@/components/gyconnect/GroupsView'
import { ProfileView } from '@/components/gyconnect/ProfileView'
import { MatchesView } from '@/components/gyconnect/MatchesView'
import { PaymentFlow } from '@/components/gyconnect/PaymentFlow'

// ─── View config for placeholders ─────────────────────────────
const viewConfig: Record<string, { label: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }> = {
  discover: { label: 'Discover', icon: Search },
  matches: { label: 'Matches', icon: Heart },
  chats: { label: 'Chats', icon: MessageCircle },
  groups: { label: 'Groups', icon: Users },
  profile: { label: 'Profile', icon: UserCircle },
  upgrade: { label: 'Upgrade', icon: CreditCard },
}

// ─── Placeholder view with shimmer ────────────────────────────
function PlaceholderView({ name, Icon }: { name: string; Icon?: React.ComponentType<{ className?: string; strokeWidth?: number }> }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
        className="flex flex-col items-center gap-4"
      >
        {/* Icon circle */}
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center mb-1"
          style={{
            background: 'linear-gradient(135deg, #FF6B6B 0%, #FFD93D 100%)',
          }}
        >
          {Icon ? (
            <Icon className="w-7 h-7 text-white" strokeWidth={2.2} />
          ) : (
            <span className="text-2xl font-extrabold text-white select-none">G</span>
          )}
        </div>

        {/* Title */}
        <h2 className="text-2xl font-bold text-foreground tracking-tight">
          {name}
        </h2>

        {/* Shimmer lines */}
        <div className="w-full max-w-xs space-y-3 mt-2">
          <div className="shimmer h-3.5 w-full rounded-full" />
          <div className="shimmer h-3.5 w-4/5 rounded-full" />
          <div className="shimmer h-3.5 w-3/5 rounded-full" />
        </div>

        {/* Subtitle */}
        <p className="text-sm text-muted-foreground/60 font-medium mt-3">
          Coming soon
        </p>
      </motion.div>
    </div>
  )
}

// ─── Animation variants ───────────────────────────────────────
const pageVariants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
}

const detailVariants = {
  initial: { opacity: 0, x: 40 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: 40 },
}

const pageTransition = {
  type: 'spring' as const,
  stiffness: 260,
  damping: 26,
}

// ─── Main App ─────────────────────────────────────────────────
export function MainApp() {
  const { currentView, goBack, activeChatUser, activeGroupId, groupList } = useAppStore()

  // Detail views hide the bottom nav
  // chat-detail has its own header, group-detail uses the MainApp header
  const isDetailView = currentView === 'chat-detail' || currentView === 'group-detail' || currentView === 'upgrade' || currentView === 'payment'
  const needsMainAppHeader = isDetailView && currentView !== 'chat-detail' && currentView !== 'upgrade' && currentView !== 'payment'

  // Build detail header title
  const detailTitle = useMemo(() => {
    if (currentView === 'chat-detail' && activeChatUser) {
      return activeChatUser.firstName || activeChatUser.username || 'Chat'
    }
    if (currentView === 'group-detail' && activeGroupId) {
      const group = groupList.find((g) => g.id === activeGroupId)
      return group?.name || 'Group'
    }
    return currentView === 'chat-detail' ? 'Chat' : 'Group'
  }, [currentView, activeChatUser, activeGroupId, groupList])

  // Determine the active view component
  const viewContent = useMemo(() => {
    switch (currentView) {
      case 'discover':
        return <DiscoverView />
      case 'matches':
        return <MatchesView />
      case 'chats':
        return <ChatsView />
      case 'groups':
        return <GroupsView />
      case 'profile':
        return <ProfileView />
      case 'chat-detail':
        return <ChatDetail />
      case 'group-detail':
        return <PlaceholderView name="Group" Icon={Users} />
      case 'upgrade':
      case 'payment':
        return <PaymentFlow />
      case 'welcome':
        return <WelcomeScreen />
      case 'setup':
        return <ProfileSetup />
      default: {
        const config = viewConfig[currentView]
        return <PlaceholderView name={currentView} Icon={config?.icon} />
      }
    }
  }, [currentView])

  return (
    <div className="flex flex-col bg-background" style={{ minHeight: '100dvh' }}>
      {/* Back button header for detail views */}
      <AnimatePresence>
        {needsMainAppHeader && (
          <motion.header
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className="sticky top-0 z-40 glass border-b border-border/30"
            style={{
              backdropFilter: 'blur(20px) saturate(1.6)',
              WebkitBackdropFilter: 'blur(20px) saturate(1.6)',
            }}
          >
            <div className="flex items-center gap-3 h-14 px-4 max-w-lg mx-auto">
              <motion.button
                onClick={goBack}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.9 }}
                className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-muted/60 transition-colors"
                aria-label="Go back"
              >
                <ArrowLeft className="w-5 h-5 text-foreground" strokeWidth={2.2} />
              </motion.button>
              <h2 className="text-base font-semibold text-foreground flex-1 truncate">
                {detailTitle}
              </h2>
            </div>
          </motion.header>
        )}
      </AnimatePresence>

      {/* Content area */}
      <div
        className="flex-1 flex flex-col overflow-hidden"
        style={{
          height: needsMainAppHeader
            ? 'calc(100dvh - 56px)'
            : isDetailView
            ? '100dvh'
            : 'calc(100dvh - 64px - env(safe-area-inset-bottom, 0px))',
        }}
      >
        {viewContent}
      </div>

      {/* Bottom nav — hidden on detail views */}
      {!isDetailView && <BottomNav />}
    </div>
  )
}
