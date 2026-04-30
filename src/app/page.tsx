'use client'

import { useEffect, useRef, useSyncExternalStore } from 'react'
import { useAppStore } from '@/lib/store'
import { WelcomeScreen } from '@/components/gyconnect/WelcomeScreen'
import { ProfileSetup } from '@/components/gyconnect/ProfileSetup'
import { MainApp } from '@/components/gyconnect/MainApp'
import { AdminPanel } from '@/components/gyconnect/AdminPanel'
import type { ProfileInfo, SubscriptionPlan } from '@/lib/types'

const emptySubscribe = () => () => {}
function useHydrated() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )
}

export default function GYconnectPage() {
  const { currentUser, currentView, isAdmin, setCurrentUser, setIsAdmin, setCurrentView } = useAppStore()
  const mounted = useHydrated()
  const initRef = useRef(false)

  // Real Telegram auth + profile loading
  useEffect(() => {
    if (initRef.current) return
    initRef.current = true

    async function initApp() {
      // 1. Initialize Telegram WebApp
      let tgUserId: string | null = null
      let tgUsername: string | undefined
      let tgFirstName: string | undefined

      if (typeof window !== 'undefined') {
        const tg = (window as any).Telegram?.WebApp
        if (tg) {
          tg.ready()
          tg.expand()
          // Apply Telegram theme
          if (tg.colorScheme === 'dark') {
            document.documentElement.classList.add('dark')
          }
          // Get user data from Telegram
          const tgUser = tg.initDataUnsafe?.user
          if (tgUser) {
            tgUserId = String(tgUser.id)
            tgUsername = tgUser.username
            tgFirstName = tgUser.first_name
          }
        }
      }

      // 2. If no Telegram context, use demo mode for development
      if (!tgUserId) {
        // Check localStorage for saved demo user
        const savedTgId = localStorage.getItem('gyconnect_tg_id')
        if (savedTgId) {
          tgUserId = savedTgId
        } else {
          // Create a demo telegram ID for testing
          tgUserId = 'demo-' + Math.random().toString(36).substring(2, 8)
          localStorage.setItem('gyconnect_tg_id', tgUserId)
        }
        tgUsername = tgUsername || 'demo_user'
        tgFirstName = tgFirstName || 'You'
      }

      // 3. Authenticate with our backend
      try {
        const res = await fetch('/api/auth', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            telegramId: tgUserId,
            username: tgUsername,
            firstName: tgFirstName,
          }),
        })

        if (res.ok) {
          const data = await res.json()
          const profile: ProfileInfo = {
            id: data.id,
            telegramId: data.telegramId,
            username: data.username,
            firstName: data.firstName,
            age: data.age,
            countryCode: data.countryCode,
            cityId: data.cityId,
            cityName: data.cityName,
            countryName: data.countryName,
            position: data.position,
            lookingFor: data.lookingFor,
            vibes: data.vibes || [],
            bio: data.bio,
            moodStatus: data.moodStatus,
            profileTags: data.profileTags || [],
            isProfileComplete: data.isProfileComplete || false,
            isBanned: data.isBanned || false,
            subscriptionPlan: (data.subscriptionPlan || 'free') as SubscriptionPlan,
            subscriptionExpiry: data.subscriptionExpiry,
            profileViews: data.profileViews || 0,
            streak: data.streak || 0,
            lastActive: data.lastActive || new Date().toISOString(),
            createdAt: data.createdAt || new Date().toISOString(),
          }
          setCurrentUser(profile)
          setIsAdmin(data.isAdmin || false)

          if (profile.isBanned) {
            return
          }

          if (profile.isProfileComplete) {
            setCurrentView('discover')
          } else {
            setCurrentView('setup')
          }
        } else {
          // API failed (Supabase tables might not exist yet) - create local demo user
          console.warn('Auth API failed, creating local demo user')
          createLocalDemoUser(tgUserId, tgUsername, tgFirstName)
        }
      } catch (error) {
        console.error('Auth error:', error)
        // Network error - create local demo user
        createLocalDemoUser(tgUserId, tgUsername, tgFirstName)
      }
    }

    function createLocalDemoUser(tgId: string, username?: string, firstName?: string) {
      const profile: ProfileInfo = {
        id: `local-${Date.now()}`,
        telegramId: tgId,
        username,
        firstName: firstName || 'You',
        age: undefined,
        countryCode: undefined,
        cityName: undefined,
        countryName: undefined,
        position: undefined,
        lookingFor: undefined,
        vibes: [],
        bio: undefined,
        isProfileComplete: false,
        isBanned: false,
        subscriptionPlan: 'free',
        profileViews: 0,
        streak: 0,
        lastActive: new Date().toISOString(),
        createdAt: new Date().toISOString(),
      }
      setCurrentUser(profile)
      // Admin check: compare against env-configured admin ID
      const adminId = process.env.NEXT_PUBLIC_ADMIN_TELEGRAM_ID || '8262090447'
      setIsAdmin(tgId === adminId)
      setCurrentView('setup')
    }

    initApp()
  }, [setCurrentUser, setIsAdmin, setCurrentView])

  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-coral to-gold flex items-center justify-center">
            <span className="text-2xl font-bold text-white">G</span>
          </div>
          <div className="shimmer h-2 w-24 rounded-full" />
        </div>
      </div>
    )
  }

  // Loading state while auth is in progress
  if (!currentUser && currentView === 'welcome') {
    // Will be handled by WelcomeScreen
  }

  // Render based on current view
  if (currentView === 'admin') {
    return <AdminPanel />
  }

  if (!currentUser || !currentUser.isProfileComplete) {
    if (currentView === 'setup') {
      return <ProfileSetup />
    }
    return <WelcomeScreen />
  }

  return <MainApp />
}
