'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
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
  ArrowLeft,
  ArrowRight,
  Check,
  MapPin,
  User,
  PenLine,
  Hash,
} from 'lucide-react'
import { useAppStore } from '@/lib/store'
import type { ProfileInfo } from '@/lib/store'
import { POSITIONS, VIBES, MOOD_STATUSES, PROFILE_TAGS } from '@/lib/types'
import type { Position, MoodStatus } from '@/lib/types'

// ─── Icon map for vibes ────────────────────────────────────────
const vibeIconMap: Record<string, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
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
}

const moodIconMap: Record<string, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  Sparkles,
  Headphones,
  Flame,
  Moon,
  Brain,
}

// ─── Fallback data ─────────────────────────────────────────────
const FALLBACK_COUNTRIES = [
  { code: 'TZ', name: 'Tanzania', flag: '🇹🇿' },
  { code: 'KE', name: 'Kenya', flag: '🇰🇪' },
  { code: 'ZA', name: 'South Africa', flag: '🇿🇦' },
  { code: 'NG', name: 'Nigeria', flag: '🇳🇬' },
  { code: 'IN', name: 'India', flag: '🇮🇳' },
  { code: 'PH', name: 'Philippines', flag: '🇵🇭' },
]

const FALLBACK_CITIES: Record<string, { id: string; name: string; countryCode: string }[]> = {
  TZ: [
    { id: 'tz-dar', name: 'Dar es Salaam', countryCode: 'TZ' },
    { id: 'tz-dodoma', name: 'Dodoma', countryCode: 'TZ' },
    { id: 'tz-arusha', name: 'Arusha', countryCode: 'TZ' },
    { id: 'tz-mwanza', name: 'Mwanza', countryCode: 'TZ' },
    { id: 'tz-zanzibar', name: 'Zanzibar', countryCode: 'TZ' },
    { id: 'tz-tanga', name: 'Tanga', countryCode: 'TZ' },
    { id: 'tz-mbeya', name: 'Mbeya', countryCode: 'TZ' },
  ],
  KE: [
    { id: 'ke-nairobi', name: 'Nairobi', countryCode: 'KE' },
    { id: 'ke-mombasa', name: 'Mombasa', countryCode: 'KE' },
    { id: 'ke-kisumu', name: 'Kisumu', countryCode: 'KE' },
    { id: 'ke-nakuru', name: 'Nakuru', countryCode: 'KE' },
    { id: 'ke-eldoret', name: 'Eldoret', countryCode: 'KE' },
    { id: 'ke-malindi', name: 'Malindi', countryCode: 'KE' },
    { id: 'ke-thika', name: 'Thika', countryCode: 'KE' },
  ],
  ZA: [
    { id: 'za-johannesburg', name: 'Johannesburg', countryCode: 'ZA' },
    { id: 'za-cape-town', name: 'Cape Town', countryCode: 'ZA' },
    { id: 'za-durban', name: 'Durban', countryCode: 'ZA' },
    { id: 'za-pretoria', name: 'Pretoria', countryCode: 'ZA' },
    { id: 'za-port-elizabeth', name: 'Port Elizabeth', countryCode: 'ZA' },
    { id: 'za-stellenbosch', name: 'Stellenbosch', countryCode: 'ZA' },
    { id: 'za-bloemfontein', name: 'Bloemfontein', countryCode: 'ZA' },
  ],
  NG: [
    { id: 'ng-lagos', name: 'Lagos', countryCode: 'NG' },
    { id: 'ng-abuja', name: 'Abuja', countryCode: 'NG' },
    { id: 'ng-port-harcourt', name: 'Port Harcourt', countryCode: 'NG' },
    { id: 'ng-ibadan', name: 'Ibadan', countryCode: 'NG' },
    { id: 'ng-benin-city', name: 'Benin City', countryCode: 'NG' },
    { id: 'ng-kano', name: 'Kano', countryCode: 'NG' },
    { id: 'ng-enugu', name: 'Enugu', countryCode: 'NG' },
  ],
  IN: [
    { id: 'in-mumbai', name: 'Mumbai', countryCode: 'IN' },
    { id: 'in-delhi', name: 'Delhi', countryCode: 'IN' },
    { id: 'in-bangalore', name: 'Bangalore', countryCode: 'IN' },
    { id: 'in-chennai', name: 'Chennai', countryCode: 'IN' },
    { id: 'in-hyderabad', name: 'Hyderabad', countryCode: 'IN' },
    { id: 'in-kolkata', name: 'Kolkata', countryCode: 'IN' },
    { id: 'in-pune', name: 'Pune', countryCode: 'IN' },
  ],
  PH: [
    { id: 'ph-manila', name: 'Manila', countryCode: 'PH' },
    { id: 'ph-cebu', name: 'Cebu City', countryCode: 'PH' },
    { id: 'ph-davao', name: 'Davao', countryCode: 'PH' },
    { id: 'ph-quezon', name: 'Quezon City', countryCode: 'PH' },
    { id: 'ph-baguio', name: 'Baguio', countryCode: 'PH' },
    { id: 'ph-iloilo', name: 'Iloilo City', countryCode: 'PH' },
    { id: 'ph-cagayan', name: 'Cagayan de Oro', countryCode: 'PH' },
  ],
}

// ─── Animation variants ────────────────────────────────────────
const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 300 : -300,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -300 : 300,
    opacity: 0,
  }),
}

const stepTransition = {
  type: 'spring' as const,
  stiffness: 300,
  damping: 30,
}

// ─── Step titles ───────────────────────────────────────────────
const STEP_TITLES = [
  "What's your name?",
  'Where are you?',
  'About You',
  'Your Vibes',
  'Express Yourself',
]

const STEP_SUBTITLES = [
  'Let us know how to call you',
  'Find connections near you',
  'Tell people what you’re looking for',
  'Pick what makes you, you',
  'Show the world your energy',
]

// ─── Component ─────────────────────────────────────────────────
export function ProfileSetup() {
  const { setCurrentUser, setCurrentView, setupStep, setSetupStep } = useAppStore()

  // Form state
  const [firstName, setFirstName] = useState('')
  const [username, setUsername] = useState('')
  const [age, setAge] = useState<number | ''>('')

  const [selectedCountry, setSelectedCountry] = useState<{
    code: string
    name: string
    flag: string
  } | null>(null)
  const [selectedCity, setSelectedCity] = useState<{
    id: string
    name: string
  } | null>(null)

  const [position, setPosition] = useState<Position | ''>('')
  const [lookingFor, setLookingFor] = useState<string[]>([])

  const [selectedVibes, setSelectedVibes] = useState<string[]>([])

  const [bio, setBio] = useState('')
  const [moodStatus, setMoodStatus] = useState<MoodStatus | ''>('')
  const [selectedTags, setSelectedTags] = useState<string[]>([])

  // API data
  const [countries, setCountries] = useState(FALLBACK_COUNTRIES)
  const [cities, setCities] = useState<{ id: string; name: string; countryCode: string }[]>([])

  // Direction for animation
  const [direction, setDirection] = useState(1)

  // Fetch countries on mount
  useEffect(() => {
    fetch('/api/countries')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setCountries(data)
      })
      .catch(() => {})
  }, [])

  // Handle country selection (resets city immediately)
  const handleCountrySelect = (country: { code: string; name: string; flag: string } | null) => {
    setSelectedCountry(country)
    setSelectedCity(null)
    if (!country) {
      setCities([])
    }
  }

  // Fetch cities when country changes
  useEffect(() => {
    if (!selectedCountry) return
    fetch(`/api/cities?country=${selectedCountry.code}`)
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setCities(data)
        } else {
          setCities(FALLBACK_CITIES[selectedCountry.code] || [])
        }
      })
      .catch(() => {
        setCities(FALLBACK_CITIES[selectedCountry.code] || [])
      })
  }, [selectedCountry])

  // Sync step from store
  const [currentStep, setCurrentStep] = useState(setupStep || 0)

  // ─── Validation ───────────────────────────────────────────────
  const canProceed = useCallback((): boolean => {
    switch (currentStep) {
      case 0:
        return firstName.trim().length >= 1 && age !== '' && Number(age) >= 18 && Number(age) <= 99
      case 1:
        return selectedCountry !== null && selectedCity !== null
      case 2:
        return position !== '' && lookingFor.length >= 1
      case 3:
        return selectedVibes.length >= 3
      case 4:
        return true // bio and mood are optional per step requirements
      default:
        return false
    }
  }, [currentStep, firstName, age, selectedCountry, selectedCity, position, lookingFor, selectedVibes])

  // ─── Navigation ───────────────────────────────────────────────
  const goNext = () => {
    if (currentStep < 4) {
      setDirection(1)
      const next = currentStep + 1
      setCurrentStep(next)
      setSetupStep(next)
    }
  }

  const goBack = () => {
    if (currentStep > 0) {
      setDirection(-1)
      const prev = currentStep - 1
      setCurrentStep(prev)
      setSetupStep(prev)
    }
  }

  // ─── Create Profile ───────────────────────────────────────────
  const handleCreateProfile = async () => {
    const countryData = countries.find((c) => c.code === selectedCountry?.code)
    const existingUser = useAppStore.getState().currentUser

    const profileUpdates = {
      firstName: firstName.trim(),
      age: Number(age),
      countryCode: selectedCountry?.code || '',
      cityId: selectedCity?.id || '',
      cityName: selectedCity?.name || '',
      countryName: countryData?.name || '',
      position: position || undefined,
      lookingFor: lookingFor.join(','),
      vibes: selectedVibes,
      bio: bio.trim() || undefined,
      moodStatus: (moodStatus || undefined) as string | undefined,
      profileTags: selectedTags,
    }

    // Save to Supabase via API
    if (existingUser?.id) {
      try {
        const res = await fetch('/api/profile', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: existingUser.id, ...profileUpdates }),
        })
        if (res.ok) {
          const data = await res.json()
          setCurrentUser({ ...existingUser, ...profileUpdates, isProfileComplete: true, subscriptionPlan: existingUser.subscriptionPlan || 'free' })
          setCurrentView('discover')
          return
        }
      } catch { /* continue with local profile */ }
    }

    // Fallback: set profile locally
    const profile: ProfileInfo = {
      id: existingUser?.id || `user-${Date.now()}`,
      telegramId: existingUser?.telegramId || `tg-${Date.now()}`,
      username: username.trim() || undefined,
      firstName: firstName.trim(),
      age: Number(age),
      countryCode: selectedCountry?.code || '',
      cityId: selectedCity?.id || '',
      cityName: selectedCity?.name || '',
      countryName: countryData?.name || '',
      position: position || undefined,
      lookingFor: lookingFor.join(','),
      vibes: selectedVibes,
      bio: bio.trim() || undefined,
      moodStatus: (moodStatus || undefined) as MoodStatus | undefined,
      profileTags: selectedTags,
      isProfileComplete: true,
      isBanned: false,
      subscriptionPlan: existingUser?.subscriptionPlan || 'free',
      profileViews: 0,
      streak: 0,
      lastActive: new Date().toISOString(),
      createdAt: existingUser?.createdAt || new Date().toISOString(),
    }

    setCurrentUser(profile)
    setCurrentView('discover')
  }

  // ─── Toggle helpers ───────────────────────────────────────────
  const toggleLookingFor = (value: string) => {
    setLookingFor((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    )
  }

  const toggleVibe = (id: string) => {
    setSelectedVibes((prev) =>
      prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id]
    )
  }

  const toggleTag = (id: string) => {
    setSelectedTags((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    )
  }

  // ─── Step content renderers ───────────────────────────────────
  const renderStep1 = () => (
    <div className="space-y-5">
      {/* First name */}
      <div className="space-y-2">
        <label className="text-sm font-semibold text-foreground/80 pl-1">First Name</label>
        <div className="relative">
          <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-muted-foreground/60" />
          <input
            type="text"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            placeholder="Your first name"
            className="w-full h-13 pl-12 pr-4 rounded-2xl bg-white/60 dark:bg-white/5 border border-border/50 focus:border-coral/50 focus:ring-2 focus:ring-coral/20 outline-none text-foreground placeholder:text-muted-foreground/50 transition-all text-sm font-medium"
            autoFocus
          />
        </div>
      </div>

      {/* Username */}
      <div className="space-y-2">
        <label className="text-sm font-semibold text-foreground/80 pl-1">
          Username <span className="text-muted-foreground/50 font-normal">(optional)</span>
        </label>
        <div className="relative">
          <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-muted-foreground/60" />
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value.replace(/[^a-zA-Z0-9_]/g, ''))}
            placeholder="pick_a_username"
            className="w-full h-13 pl-12 pr-4 rounded-2xl bg-white/60 dark:bg-white/5 border border-border/50 focus:border-teal/50 focus:ring-2 focus:ring-teal/20 outline-none text-foreground placeholder:text-muted-foreground/50 transition-all text-sm font-medium"
          />
        </div>
      </div>

      {/* Age */}
      <div className="space-y-2">
        <label className="text-sm font-semibold text-foreground/80 pl-1">Age</label>
        <div className="relative">
          <input
            type="number"
            min={18}
            max={99}
            value={age}
            onChange={(e) => {
              const v = e.target.value
              if (v === '') {
                setAge('')
              } else {
                const n = parseInt(v, 10)
                if (!isNaN(n)) setAge(Math.min(99, Math.max(0, n)) as number | '')
              }
            }}
            placeholder="18"
            className="w-full h-13 px-4 rounded-2xl bg-white/60 dark:bg-white/5 border border-border/50 focus:border-gold/50 focus:ring-2 focus:ring-gold/20 outline-none text-foreground placeholder:text-muted-foreground/50 transition-all text-sm font-medium"
          />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-muted-foreground/50 font-medium">
            18–99
          </span>
        </div>
        {age !== '' && (Number(age) < 18 || Number(age) > 99) && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xs text-coral font-medium pl-1"
          >
            You must be 18 or older
          </motion.p>
        )}
      </div>
    </div>
  )

  const renderStep2 = () => (
    <div className="space-y-5">
      {/* Country grid */}
      <div className="grid grid-cols-2 gap-3">
        {countries.map((country) => {
          const isSelected = selectedCountry?.code === country.code
          return (
            <motion.button
              key={country.code}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() =>
                handleCountrySelect(
                  isSelected ? null : { code: country.code, name: country.name, flag: country.flag }
                )
              }
              className={`relative flex items-center gap-3 p-4 rounded-2xl border transition-all text-left ${
                isSelected
                  ? 'border-coral/40 bg-coral/8 shadow-sm shadow-coral/10'
                  : 'border-border/40 bg-white/60 dark:bg-white/5 hover:border-border/70'
              }`}
            >
              <span className="text-2xl flex-shrink-0">{country.flag}</span>
              <span className="text-sm font-semibold text-foreground/90 truncate">{country.name}</span>
              {isSelected && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute top-2 right-2 w-5 h-5 rounded-full bg-coral flex items-center justify-center"
                >
                  <Check className="w-3 h-3 text-white" strokeWidth={3} />
                </motion.div>
              )}
            </motion.button>
          )
        })}
      </div>

      {/* City selection */}
      <AnimatePresence>
        {selectedCountry && cities.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-2 overflow-hidden"
          >
            <label className="text-sm font-semibold text-foreground/80 pl-1 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-teal" />
              Select your city
            </label>
            <div className="grid grid-cols-2 gap-2 max-h-52 overflow-y-auto custom-scrollbar pr-1">
              {cities.map((city) => {
                const isSelected = selectedCity?.id === city.id
                return (
                  <motion.button
                    key={city.id}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setSelectedCity(isSelected ? null : { id: city.id, name: city.name })}
                    className={`px-3.5 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                      isSelected
                        ? 'border-teal/40 bg-teal/10 text-teal'
                        : 'border-border/30 bg-white/50 dark:bg-white/5 text-foreground/80 hover:border-border/60'
                    }`}
                  >
                    {city.name}
                  </motion.button>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )

  const renderStep3 = () => (
    <div className="space-y-6">
      {/* Position */}
      <div className="space-y-3">
        <label className="text-sm font-semibold text-foreground/80 pl-1">Your Position</label>
        <div className="flex flex-wrap gap-2.5">
          {POSITIONS.map((pos) => {
            const isSelected = position === pos.value
            return (
              <motion.button
                key={pos.value}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setPosition(isSelected ? '' : pos.value)}
                className={`px-5 py-2.5 rounded-full text-sm font-semibold transition-all border ${
                  isSelected
                    ? 'border-coral/40 bg-gradient-to-r from-coral/15 to-coral/5 text-coral shadow-sm shadow-coral/10'
                    : 'border-border/40 bg-white/50 dark:bg-white/5 text-foreground/70 hover:border-border/70'
                }`}
              >
                {pos.label}
              </motion.button>
            )
          })}
        </div>
      </div>

      {/* Looking For */}
      <div className="space-y-3">
        <label className="text-sm font-semibold text-foreground/80 pl-1">
          Looking For <span className="text-muted-foreground/50 font-normal text-xs">(select multiple)</span>
        </label>
        <div className="flex flex-wrap gap-2.5">
          {POSITIONS.map((pos) => {
            const isSelected = lookingFor.includes(pos.value)
            return (
              <motion.button
                key={pos.value}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => toggleLookingFor(pos.value)}
                className={`px-5 py-2.5 rounded-full text-sm font-semibold transition-all border ${
                  isSelected
                    ? 'border-teal/40 bg-gradient-to-r from-teal/15 to-teal/5 text-teal shadow-sm shadow-teal/10'
                    : 'border-border/40 bg-white/50 dark:bg-white/5 text-foreground/70 hover:border-border/70'
                }`}
              >
                {pos.label}
              </motion.button>
            )
          })}
        </div>
      </div>
    </div>
  )

  const renderStep4 = () => (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-1">
        <label className="text-sm font-semibold text-foreground/80 pl-1">Pick at least 3</label>
        <span
          className={`text-xs font-semibold ${
            selectedVibes.length >= 3 ? 'text-teal' : 'text-muted-foreground/50'
          }`}
        >
          {selectedVibes.length} selected
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2.5">
        {VIBES.map((vibe) => {
          const isSelected = selectedVibes.includes(vibe.id)
          const IconComponent = vibeIconMap[vibe.icon]
          return (
            <motion.button
              key={vibe.id}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => toggleVibe(vibe.id)}
              className={`relative flex flex-col items-center gap-2 p-3.5 rounded-2xl border transition-all ${
                isSelected
                  ? 'border-gold/40 bg-gradient-to-b from-gold/12 to-gold/4 shadow-sm shadow-gold/10'
                  : 'border-border/30 bg-white/50 dark:bg-white/5 hover:border-border/60'
              }`}
            >
              {IconComponent && (
                <IconComponent
                  className={`w-5.5 h-5.5 ${isSelected ? 'text-gold-dark' : 'text-muted-foreground/60'}`}
                  strokeWidth={isSelected ? 2.2 : 1.8}
                />
              )}
              <span
                className={`text-xs font-semibold leading-tight ${
                  isSelected ? 'text-gold-dark' : 'text-foreground/60'
                }`}
              >
                {vibe.name}
              </span>
              {isSelected && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-gold flex items-center justify-center shadow-sm"
                >
                  <Check className="w-3 h-3 text-white" strokeWidth={3} />
                </motion.div>
              )}
            </motion.button>
          )
        })}
      </div>
    </div>
  )

  const renderStep5 = () => (
    <div className="space-y-5">
      {/* Bio */}
      <div className="space-y-2">
        <label className="text-sm font-semibold text-foreground/80 pl-1 flex items-center gap-1.5">
          <PenLine className="w-3.5 h-3.5 text-coral" />
          Bio
        </label>
        <div className="relative">
          <textarea
            value={bio}
            onChange={(e) => {
              if (e.target.value.length <= 200) setBio(e.target.value)
            }}
            placeholder="Tell people something about yourself..."
            rows={3}
            className="w-full px-4 py-3 rounded-2xl bg-white/60 dark:bg-white/5 border border-border/50 focus:border-coral/40 focus:ring-2 focus:ring-coral/15 outline-none text-foreground placeholder:text-muted-foreground/40 transition-all text-sm font-medium resize-none custom-scrollbar"
          />
          <span
            className={`absolute bottom-2.5 right-3.5 text-xs font-semibold ${
              bio.length > 180 ? 'text-coral' : 'text-muted-foreground/40'
            }`}
          >
            {bio.length}/200
          </span>
        </div>
      </div>

      {/* Mood status */}
      <div className="space-y-3">
        <label className="text-sm font-semibold text-foreground/80 pl-1">Mood Status</label>
        <div className="flex flex-wrap gap-2">
          {MOOD_STATUSES.map((mood) => {
            const isSelected = moodStatus === mood.value
            const IconComponent = moodIconMap[mood.icon]
            return (
              <motion.button
                key={mood.value}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setMoodStatus(isSelected ? '' : mood.value)}
                className={`flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-semibold transition-all border ${
                  isSelected
                    ? 'border-coral/40 bg-gradient-to-r from-coral/12 to-coral/4 text-coral shadow-sm shadow-coral/10'
                    : 'border-border/40 bg-white/50 dark:bg-white/5 text-foreground/70 hover:border-border/70'
                }`}
              >
                {IconComponent && (
                  <IconComponent className="w-3.5 h-3.5" strokeWidth={2.2} />
                )}
                {mood.label}
              </motion.button>
            )
          })}
        </div>
      </div>

      {/* Profile tags */}
      <div className="space-y-3">
        <label className="text-sm font-semibold text-foreground/80 pl-1">Profile Tags</label>
        <div className="flex flex-wrap gap-2">
          {PROFILE_TAGS.map((tag) => {
            const isSelected = selectedTags.includes(tag.id)
            return (
              <motion.button
                key={tag.id}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => toggleTag(tag.id)}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all border ${
                  isSelected
                    ? 'border-teal/40 bg-gradient-to-r from-teal/12 to-teal/4 text-teal shadow-sm shadow-teal/10'
                    : 'border-border/40 bg-white/50 dark:bg-white/5 text-foreground/60 hover:border-border/70'
                }`}
              >
                {tag.name}
              </motion.button>
            )
          })}
        </div>
      </div>
    </div>
  )

  const stepRenderers = [renderStep1, renderStep2, renderStep3, renderStep4, renderStep5]

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#FFF8F0] via-white to-[#FFF0F0] dark:from-[#0F0F1A] dark:via-[#12122A] dark:to-[#1A0F1A]" />
      <div className="absolute top-0 right-0 w-72 h-72 bg-coral/6 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-teal/6 rounded-full blur-3xl" />
      <div className="absolute top-1/4 right-1/4 w-80 h-80 bg-gold/4 rounded-full blur-3xl" />

      {/* Content */}
      <div className="relative z-10 flex-1 flex flex-col">
        {/* Header */}
        <div className="px-6 pt-6 pb-2">
          {/* Step indicator dots */}
          <div className="flex items-center justify-center gap-2.5 mb-6">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-2.5">
                <motion.div
                  animate={{
                    width: i === currentStep ? 28 : 8,
                    backgroundColor:
                      i <= currentStep
                        ? i === currentStep
                          ? '#FF6B6B'
                          : '#2DD4BF'
                        : 'rgba(0,0,0,0.1)',
                  }}
                  transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                  className="h-2 rounded-full"
                />
                {i < 4 && (
                  <div
                    className={`w-4 h-0.5 rounded-full transition-colors duration-300 ${
                      i < currentStep ? 'bg-teal/40' : 'bg-border/30'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>

          {/* Step title */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <h2 className="text-2xl font-extrabold text-foreground tracking-tight">
                {STEP_TITLES[currentStep]}
              </h2>
              <p className="text-sm text-muted-foreground/70 mt-1 font-medium">
                {STEP_SUBTITLES[currentStep]}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Step content */}
        <div className="flex-1 overflow-hidden px-6 py-4">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentStep}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={stepTransition}
              className="h-full"
            >
              {stepRenderers[currentStep]()}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation */}
        <div className="px-6 py-5 pb-8">
          <div className="flex items-center gap-3">
            {/* Back button */}
            {currentStep > 0 && (
              <motion.button
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={goBack}
                className="h-13 px-5 rounded-2xl border border-border/50 bg-white/60 dark:bg-white/5 text-foreground/80 font-semibold text-sm flex items-center gap-2 transition-all hover:border-border/80"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </motion.button>
            )}

            {/* Next / Create button */}
            {currentStep < 4 ? (
              <motion.button
                whileHover={canProceed() ? { scale: 1.02 } : {}}
                whileTap={canProceed() ? { scale: 0.97 } : {}}
                onClick={canProceed() ? goNext : undefined}
                disabled={!canProceed()}
                className="flex-1 h-13 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 transition-all"
                style={{
                  background: canProceed()
                    ? 'linear-gradient(135deg, #FF6B6B 0%, #EE5A5A 50%, #FF6B6B 100%)'
                    : undefined,
                  boxShadow: canProceed() ? '0 4px 20px rgba(255, 107, 107, 0.25)' : undefined,
                  color: canProceed() ? 'white' : undefined,
                  opacity: canProceed() ? 1 : 0.4,
                  cursor: canProceed() ? 'pointer' : 'not-allowed',
                }}
              >
                Next
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            ) : (
              <motion.button
                whileHover={{ scale: 1.02, boxShadow: '0 8px 30px rgba(255, 107, 107, 0.4)' }}
                whileTap={{ scale: 0.97 }}
                onClick={handleCreateProfile}
                className="flex-1 h-13 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 text-white shadow-lg transition-all"
                style={{
                  background: 'linear-gradient(135deg, #FF6B6B 0%, #FFD93D 50%, #2DD4BF 100%)',
                  boxShadow: '0 4px 20px rgba(255, 107, 107, 0.3)',
                }}
              >
                <Sparkles className="w-4.5 h-4.5" />
                Create Profile
              </motion.button>
            )}
          </div>

          {/* Step counter */}
          <p className="text-center text-xs text-muted-foreground/40 font-medium mt-3">
            Step {currentStep + 1} of 5
          </p>
        </div>
      </div>
    </div>
  )
}
