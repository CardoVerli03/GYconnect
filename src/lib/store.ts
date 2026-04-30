import { create } from 'zustand'
import type { SubscriptionPlan, MoodStatus } from './types'

export type AppView = 'discover' | 'matches' | 'chats' | 'groups' | 'profile' | 'admin' | 'setup' | 'welcome' | 'chat-detail' | 'group-detail' | 'payment' | 'upgrade'

export interface ChatInfo {
  id: string
  otherUser: ProfileInfo
  lastMessage?: string
  lastMessageTime?: string
  unread: number
}

export interface GroupInfo {
  id: string
  name: string
  description?: string
  memberCount: number
  isDefault: boolean
  countryCode: string
}

export interface MessageInfo {
  id: string
  content: string
  senderId: string
  createdAt: string
  isRead: boolean
  messageType?: 'text' | 'photo'
  photoUrl?: string
  photoExpiresAt?: string
  photoViewed?: boolean
}

export interface ProfileInfo {
  id: string
  telegramId: string
  username?: string
  firstName?: string
  age?: number
  countryCode?: string
  cityId?: string
  cityName?: string
  countryName?: string
  position?: string
  lookingFor?: string
  vibes?: string[]
  bio?: string
  moodStatus?: MoodStatus
  profileTags?: string[]
  isProfileComplete: boolean
  isBanned: boolean
  subscriptionPlan: SubscriptionPlan
  subscriptionExpiry?: string
  profileViews: number
  streak: number
  lastActive: string
  createdAt: string
}

interface AppState {
  // Auth
  currentUser: ProfileInfo | null
  isAdmin: boolean
  
  // Navigation
  currentView: AppView
  previousView: AppView | null
  
  // Setup
  setupStep: number
  
  // Discover
  discoverProfiles: ProfileInfo[]
  currentProfileIndex: number
  
  // Matches
  matches: ProfileInfo[]
  
  // Chats
  chatList: ChatInfo[]
  activeChatId: string | null
  activeChatMessages: MessageInfo[]
  activeChatUser: ProfileInfo | null
  isTyping: boolean
  
  // Groups
  groupList: GroupInfo[]
  activeGroupId: string | null
  activeGroupMessages: MessageInfo[]
  
  // Profile view
  viewingProfile: ProfileInfo | null
  
  // Payment
  selectedPlan: SubscriptionPlan | null
  
  // Photos
  photosSentToday: number
  photosResetAt: string | null

  // UI
  showUpgradeModal: boolean
  showMatchAnimation: boolean
  matchedWith: ProfileInfo | null
  isLoading: boolean
  
  // Actions
  setCurrentUser: (user: ProfileInfo | null) => void
  setIsAdmin: (isAdmin: boolean) => void
  setCurrentView: (view: AppView) => void
  goBack: () => void
  setSetupStep: (step: number) => void
  setDiscoverProfiles: (profiles: ProfileInfo[]) => void
  setCurrentProfileIndex: (index: number) => void
  nextProfile: () => void
  setMatches: (matches: ProfileInfo[]) => void
  addMatch: (match: ProfileInfo) => void
  setChatList: (chats: ChatInfo[]) => void
  setActiveChat: (chatId: string, user: ProfileInfo) => void
  setActiveChatMessages: (messages: MessageInfo[]) => void
  addMessage: (message: MessageInfo) => void
  setIsTyping: (typing: boolean) => void
  clearActiveChat: () => void
  setGroupList: (groups: GroupInfo[]) => void
  setActiveGroup: (groupId: string) => void
  setActiveGroupMessages: (messages: MessageInfo[]) => void
  clearActiveGroup: () => void
  setViewingProfile: (profile: ProfileInfo | null) => void
  setSelectedPlan: (plan: SubscriptionPlan | null) => void
  setShowUpgradeModal: (show: boolean) => void
  setShowMatchAnimation: (show: boolean, matchedWith?: ProfileInfo | null) => void
  setIsLoading: (loading: boolean) => void
  updateUserProfile: (updates: Partial<ProfileInfo>) => void
}

export const useAppStore = create<AppState>((set, get) => ({
  currentUser: null,
  isAdmin: false,
  currentView: 'welcome',
  previousView: null,
  setupStep: 0,
  discoverProfiles: [],
  currentProfileIndex: 0,
  matches: [],
  chatList: [],
  activeChatId: null,
  activeChatMessages: [],
  activeChatUser: null,
  isTyping: false,
  groupList: [],
  activeGroupId: null,
  activeGroupMessages: [],
  viewingProfile: null,
  selectedPlan: null,
  showUpgradeModal: false,
  photosSentToday: 0,
  photosResetAt: null,
  showMatchAnimation: false,
  matchedWith: null,
  isLoading: false,

  setCurrentUser: (user) => set({ currentUser: user }),
  setIsAdmin: (isAdmin) => set({ isAdmin }),
  
  setCurrentView: (view) => set((state) => ({ 
    currentView: view, 
    previousView: state.currentView 
  })),
  
  goBack: () => set((state) => ({
    currentView: state.previousView || 'discover',
    previousView: null,
  })),
  
  setSetupStep: (step) => set({ setupStep: step }),
  setDiscoverProfiles: (profiles) => set({ discoverProfiles: profiles }),
  setCurrentProfileIndex: (index) => set({ currentProfileIndex: index }),
  nextProfile: () => set((state) => ({ 
    currentProfileIndex: state.currentProfileIndex + 1 
  })),
  setMatches: (matches) => set({ matches }),
  addMatch: (match) => set((state) => ({ 
    matches: [...state.matches, match] 
  })),
  setChatList: (chats) => set({ chatList: chats }),
  setActiveChat: (chatId, user) => set({ 
    activeChatId: chatId, 
    activeChatUser: user,
    currentView: 'chat-detail',
  }),
  setActiveChatMessages: (messages) => set({ activeChatMessages: messages }),
  addMessage: (message) => set((state) => ({ 
    activeChatMessages: [...state.activeChatMessages, message] 
  })),
  setIsTyping: (typing) => set({ isTyping: typing }),
  clearActiveChat: () => set({ 
    activeChatId: null, 
    activeChatMessages: [], 
    activeChatUser: null,
  }),
  setGroupList: (groups) => set({ groupList: groups }),
  setActiveGroup: (groupId) => set({ 
    activeGroupId: groupId,
    currentView: 'group-detail',
  }),
  setActiveGroupMessages: (messages) => set({ activeGroupMessages: messages }),
  clearActiveGroup: () => set({ 
    activeGroupId: null, 
    activeGroupMessages: [], 
  }),
  setViewingProfile: (profile) => set({ viewingProfile: profile }),
  setSelectedPlan: (plan) => set({ selectedPlan: plan }),
  setShowUpgradeModal: (show) => set({ showUpgradeModal: show }),
  setShowMatchAnimation: (show, matchedWith = null) => set({ 
    showMatchAnimation: show, 
    matchedWith 
  }),
  setIsLoading: (loading) => set({ isLoading: loading }),
  updateUserProfile: (updates) => set((state) => ({
    currentUser: state.currentUser ? { ...state.currentUser, ...updates } : null,
  })),
}))
