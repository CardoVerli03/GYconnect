export type Position = 'top' | 'bottom' | 'versatile' | 'side'

export type SubscriptionPlan = 'free' | 'silver' | 'gold' | 'diamond'

export type MoodStatus = 'social' | 'chilling' | 'ready_to_vibe' | 'lowkey' | 'deep_thoughts'

export type ReportReason = 'scam' | 'harassment' | 'fake' | 'spam' | 'underage' | 'other'

export type ChatChain = 'celo' | 'solana'

export interface Vibe {
  id: string
  name: string
  icon: string // lucide icon name
}

export interface ProfileTag {
  id: string
  name: string
}

export const POSITIONS: { value: Position; label: string }[] = [
  { value: 'top', label: 'Top' },
  { value: 'bottom', label: 'Bottom' },
  { value: 'versatile', label: 'Versatile' },
  { value: 'side', label: 'Side' },
]

export const VIBES: Vibe[] = [
  { id: 'music', name: 'Music', icon: 'Music' },
  { id: 'sports', name: 'Sports', icon: 'Dumbbell' },
  { id: 'food', name: 'Food', icon: 'UtensilsCrossed' },
  { id: 'movies', name: 'Movies', icon: 'Film' },
  { id: 'books', name: 'Books', icon: 'BookOpen' },
  { id: 'gaming', name: 'Gaming', icon: 'Gamepad2' },
  { id: 'dance', name: 'Dance', icon: 'PartyPopper' },
  { id: 'nature', name: 'Nature', icon: 'Trees' },
  { id: 'travel', name: 'Travel', icon: 'Plane' },
  { id: 'photography', name: 'Photography', icon: 'Camera' },
  { id: 'cooking', name: 'Cooking', icon: 'ChefHat' },
  { id: 'fashion', name: 'Fashion', icon: 'Shirt' },
  { id: 'fitness', name: 'Fitness', icon: 'HeartPulse' },
  { id: 'art', name: 'Art', icon: 'Palette' },
  { id: 'tech', name: 'Tech', icon: 'Laptop' },
  { id: 'meditation', name: 'Meditation', icon: 'Brain' },
]

export const MOOD_STATUSES: { value: MoodStatus; label: string; icon: string }[] = [
  { value: 'social', label: 'Feeling social', icon: 'Sparkles' },
  { value: 'chilling', label: 'Chilling', icon: 'Headphones' },
  { value: 'ready_to_vibe', label: 'Ready to vibe', icon: 'Flame' },
  { value: 'lowkey', label: 'Lowkey', icon: 'Moon' },
  { value: 'deep_thoughts', label: 'Deep thoughts', icon: 'Brain' },
]

export const PROFILE_TAGS: ProfileTag[] = [
  { id: 'night_owl', name: 'Night owl' },
  { id: 'early_bird', name: 'Early bird' },
  { id: 'foodie', name: 'Foodie' },
  { id: 'homebody', name: 'Homebody' },
  { id: 'adventurous', name: 'Adventurous' },
  { id: 'cozy_vibes', name: 'Cozy vibes' },
  { id: 'deep_talker', name: 'Deep talker' },
  { id: 'fun_light', name: 'Fun & light' },
  { id: 'hopeless_romantic', name: 'Hopeless romantic' },
  { id: 'straightforward', name: 'Straightforward' },
]

// Freemium mode: all features are currently FREE for launch.
// When ready to introduce payments, set FREEMIUM_MODE to false.
export const FREEMIUM_MODE = true

export const SUBSCRIPTION_PLANS: {
  id: SubscriptionPlan
  name: string
  price: number
  period: string
  chatsPerDay: number
  likesPerDay: number
  photosPerDay: number
  canReceivePhotos: boolean
  features: string[]
  icon: string
  color: string
}[] = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    period: '',
    chatsPerDay: -1, // unlimited in freemium
    likesPerDay: -1, // unlimited in freemium
    photosPerDay: 5,
    canReceivePhotos: true, // enabled in freemium
    features: ['Browse unlimited profiles', 'Community group chat', 'Unlimited chats', 'Unlimited likes', 'Send & receive photos', 'See who liked you', 'Read receipts', 'All features free!'],
    icon: 'User',
    color: 'from-zinc-400 to-zinc-500',
  },
  {
    id: 'silver',
    name: 'Silver',
    price: 1.5,
    period: 'week',
    chatsPerDay: 30,
    likesPerDay: 30,
    photosPerDay: 3,
    canReceivePhotos: true,
    features: ['30 chats per day', '30 likes per day', 'See who liked you', 'Read receipts', 'Send & receive photos', 'Silver badge'],
    icon: 'Coins',
    color: 'from-gray-300 to-gray-400',
  },
  {
    id: 'gold',
    name: 'Gold',
    price: 3,
    period: 'month',
    chatsPerDay: 60,
    likesPerDay: 60,
    photosPerDay: 4,
    canReceivePhotos: true,
    features: ['60 chats per day', '60 likes per day', 'Create groups', 'Change city', 'Advanced filters', 'Online status', 'Send & receive photos', 'Gold badge'],
    icon: 'Star',
    color: 'from-amber-400 to-amber-500',
  },
  {
    id: 'diamond',
    name: 'Diamond',
    price: 5,
    period: 'month',
    chatsPerDay: -1,
    likesPerDay: -1,
    photosPerDay: 5,
    canReceivePhotos: true,
    features: ['Unlimited chats', 'Unlimited likes', 'Super like', 'Profile boost', 'Invisible mode', 'Priority in feed', 'Send & receive photos', 'All features', 'Diamond badge'],
    icon: 'Diamond',
    color: 'from-cyan-400 to-blue-500',
  },
]

// Helper: check if a feature is available (in freemium mode, everything is unlocked)
export function isFeatureAvailable(_plan: SubscriptionPlan, _feature: string): boolean {
  if (FREEMIUM_MODE) return true
  // When payments are enabled, check plan-specific limits
  return false
}

// Helper: get effective plan limits (in freemium, return diamond-level limits)
export function getEffectiveLimits(plan: SubscriptionPlan) {
  if (FREEMIUM_MODE) {
    return { chatsPerDay: -1, likesPerDay: -1, photosPerDay: 5, canReceivePhotos: true }
  }
  const planConfig = SUBSCRIPTION_PLANS.find(p => p.id === plan)
  return {
    chatsPerDay: planConfig?.chatsPerDay ?? 10,
    likesPerDay: planConfig?.likesPerDay ?? 10,
    photosPerDay: planConfig?.photosPerDay ?? 2,
    canReceivePhotos: planConfig?.canReceivePhotos ?? false,
  }
}

export const ICEBREAKERS = [
  "What's your go-to song right now?",
  "If you could travel anywhere tomorrow, where?",
  "Pineapple on pizza — yes or no?",
  "What's your hidden talent?",
  "Beach day or movie night?",
  "If we could grab dinner anywhere, where would we go?",
  "What's the last thing that made you laugh?",
  "Morning person or night owl?",
  "If you could master any skill instantly, what would it be?",
  "What's your comfort food?",
]

export const DAILY_VIBE_QUESTIONS = [
  "Would you rather: beach day or movie night?",
  "What's your hidden talent?",
  "If you could have dinner with anyone, who?",
  "What song describes your mood today?",
  "What's the best thing that happened this week?",
  "If you could teleport anywhere right now, where?",
  "What's your guilty pleasure?",
  "Cats or dogs — pick one?",
  "What's your dream job?",
  "If you had one superpower, what would it be?",
]
