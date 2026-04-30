'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Shield, MapPin, Heart, ArrowRight, ChevronUp } from 'lucide-react'
import { useAppStore } from '@/lib/store'
import type { ProfileInfo } from '@/lib/store'

const demoUser: ProfileInfo = {
  id: 'demo-1',
  telegramId: 'demo_user',
  username: 'demo_user',
  firstName: 'Demo',
  age: 25,
  countryCode: 'KE',
  cityId: 'demo-nairobi',
  cityName: 'Nairobi',
  countryName: 'Kenya',
  position: 'versatile',
  lookingFor: 'top',
  vibes: ['music', 'food', 'travel'],
  bio: 'Just exploring GYconnect!',
  moodStatus: 'social',
  profileTags: ['night_owl', 'foodie'],
  isProfileComplete: true,
  isBanned: false,
  subscriptionPlan: 'free',
  profileViews: 12,
  streak: 3,
  lastActive: new Date().toISOString(),
  createdAt: new Date().toISOString(),
}

const features = [
  {
    icon: Shield,
    title: 'Privacy First',
    description: 'Text-only profiles, auto-deleting messages',
    gradient: 'from-coral to-coral-dark',
    iconBg: 'bg-coral/10',
    iconColor: 'text-coral',
    borderGradient: 'from-coral/30 via-coral/5 to-coral/30',
  },
  {
    icon: MapPin,
    title: 'Local Connections',
    description: 'Find people in your country only',
    gradient: 'from-teal to-teal/80',
    iconBg: 'bg-teal/10',
    iconColor: 'text-teal',
    borderGradient: 'from-teal/30 via-teal/5 to-teal/30',
  },
  {
    icon: Heart,
    title: 'Genuine Vibes',
    description: 'Match with people who share your energy',
    gradient: 'from-gold to-gold-dark',
    iconBg: 'bg-gold/10',
    iconColor: 'text-gold-dark',
    borderGradient: 'from-gold/30 via-gold/5 to-gold/30',
  },
]

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.2,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 200,
      damping: 20,
    },
  },
}

const logoVariants = {
  hidden: { scale: 0, rotate: -180 },
  visible: {
    scale: 1,
    rotate: 0,
    transition: {
      type: 'spring',
      stiffness: 180,
      damping: 12,
      delay: 0.1,
    },
  },
}

const buttonVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 200,
      damping: 18,
      delay: 0.8,
    },
  },
}

export function WelcomeScreen() {
  const { setCurrentUser, setIsAdmin, setCurrentView } = useAppStore()
  const [communityCount, setCommunityCount] = useState(0)

  // Animate community count on mount
  useEffect(() => {
    const target = 2480 + Math.floor(Math.random() * 300)
    const duration = 2000
    const start = Date.now()
    const timer = setInterval(() => {
      const elapsed = Date.now() - start
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3) // ease-out cubic
      setCommunityCount(Math.floor(eased * target))
      if (progress >= 1) clearInterval(timer)
    }, 30)
    return () => clearInterval(timer)
  }, [])

  const handleGetStarted = () => {
    setCurrentView('setup')
  }

  const handleDemoMode = () => {
    setCurrentUser(demoUser)
    setIsAdmin(false)
    setCurrentView('discover')
  }

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#FFF8F0] via-white to-[#FFF0F0]" />
      <div className="absolute top-0 right-0 w-80 h-80 bg-coral/8 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-72 h-72 bg-teal/8 rounded-full blur-3xl" />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-gold/6 rounded-full blur-3xl" />

      {/* Content */}
      <motion.div
        className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 py-12"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Logo with pulsing glow */}
        <motion.div variants={logoVariants} className="mb-6">
          <div className="relative">
            {/* Pulsing glow effect behind logo */}
            <motion.div
              animate={{
                scale: [1, 1.3, 1],
                opacity: [0.3, 0.6, 0.3],
              }}
              transition={{
                duration: 2.5,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="absolute inset-0 rounded-2xl"
              style={{
                background: 'linear-gradient(135deg, #FF6B6B 0%, #FFD93D 50%, #2DD4BF 100%)',
                filter: 'blur(20px)',
              }}
            />
            {/* Outer glow ring */}
            <div className="absolute -inset-3 bg-gradient-to-br from-coral/20 to-gold/20 rounded-3xl blur-xl" />
            {/* Logo container */}
            <div
              className="relative w-20 h-20 rounded-2xl flex items-center justify-center shadow-lg"
              style={{
                background: 'linear-gradient(135deg, #FF6B6B 0%, #FFD93D 100%)',
              }}
            >
              <span className="text-3xl font-extrabold text-white select-none" style={{ fontFamily: 'system-ui' }}>
                G
              </span>
            </div>
          </div>
        </motion.div>

        {/* App Name */}
        <motion.h1
          variants={itemVariants}
          className="text-4xl font-extrabold tracking-tight mb-2"
          style={{
            background: 'linear-gradient(135deg, #FF6B6B 0%, #FFD93D 50%, #2DD4BF 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          GYconnect
        </motion.h1>

        {/* Tagline */}
        <motion.p
          variants={itemVariants}
          className="text-muted-foreground text-base font-medium mb-3 text-center"
        >
          Your safe space to connect
        </motion.p>

        {/* Community Stats */}
        <motion.div
          variants={itemVariants}
          className="flex items-center gap-2 mb-8"
        >
          <div className="flex -space-x-2">
            {['from-rose-400 to-pink-500', 'from-amber-400 to-orange-500', 'from-teal-400 to-emerald-500'].map((g, i) => (
              <div
                key={i}
                className={`w-6 h-6 rounded-full bg-gradient-to-br ${g} border-2 border-white flex items-center justify-center`}
              >
                <span className="text-[8px] font-bold text-white">{['R', 'A', 'T'][i]}</span>
              </div>
            ))}
          </div>
          <span className="text-sm font-semibold text-foreground/80">
            Join <span className="text-coral font-extrabold">{communityCount.toLocaleString()}+</span> members
          </span>
        </motion.div>

        {/* Feature Cards with gradient border on hover */}
        <div className="w-full max-w-sm space-y-3 mb-10">
          {features.map((feature, index) => {
            const Icon = feature.icon
            return (
              <motion.div
                key={feature.title}
                variants={itemVariants}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="group relative rounded-2xl cursor-default"
              >
                {/* Gradient border on hover - absolute behind the card */}
                <div
                  className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 p-[1.5px]"
                  style={{
                    background: `linear-gradient(135deg, var(--tw-gradient-stops))`,
                  }}
                >
                  <div
                    className="w-full h-full rounded-2xl"
                    style={{
                      background: `linear-gradient(135deg, ${feature.borderGradient.split(' ')[0].replace('from-', '').replace('/30', '/40')} 0%, transparent 50%, ${feature.borderGradient.split(' ')[2]?.replace('to-', '').replace('/30', '/40') || 'transparent'} 100%)`,
                    }}
                  />
                </div>

                {/* Card content */}
                <div className="relative glass rounded-2xl p-4 flex items-center gap-4 transition-shadow hover:shadow-md">
                  {/* Icon */}
                  <div className={`flex-shrink-0 w-11 h-11 rounded-xl ${feature.iconBg} flex items-center justify-center`}>
                    <Icon className={`w-5 h-5 ${feature.iconColor}`} strokeWidth={2.2} />
                  </div>
                  {/* Text */}
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-foreground leading-tight">
                      {feature.title}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* Get Started Button */}
        <motion.div variants={buttonVariants} className="w-full max-w-sm">
          <motion.button
            whileHover={{ scale: 1.02, boxShadow: '0 8px 30px rgba(255, 107, 107, 0.35)' }}
            whileTap={{ scale: 0.97 }}
            onClick={handleGetStarted}
            className="w-full h-14 rounded-2xl text-white font-semibold text-base flex items-center justify-center gap-2 shadow-lg transition-all"
            style={{
              background: 'linear-gradient(135deg, #FF6B6B 0%, #EE5A5A 50%, #FF6B6B 100%)',
              boxShadow: '0 4px 20px rgba(255, 107, 107, 0.3)',
            }}
          >
            Get Started
            <ArrowRight className="w-5 h-5" />
          </motion.button>

          {/* Already have an account? Sign in */}
          <div className="flex items-center justify-center gap-1 mt-4">
            <span className="text-sm text-muted-foreground/70">Already have an account?</span>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleGetStarted}
              className="text-sm font-semibold text-coral hover:text-coral-dark transition-colors"
            >
              Sign in
            </motion.button>
          </div>

          {/* Demo Mode Link */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleDemoMode}
            className="w-full mt-2 py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors text-center"
          >
            Try Demo Mode
          </motion.button>
        </motion.div>
      </motion.div>

      {/* Swipe up indicator */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.5, duration: 0.6 }}
        className="relative z-10 flex flex-col items-center pb-4 pt-2"
      >
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          className="flex flex-col items-center gap-1"
        >
          <ChevronUp className="w-4 h-4 text-muted-foreground/40" strokeWidth={2.5} />
          <span className="text-[10px] font-medium text-muted-foreground/40 uppercase tracking-widest">Swipe up</span>
        </motion.div>
      </motion.div>

      {/* Bottom Terms */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.6 }}
        className="relative z-10 pb-6 pt-1 px-6 text-center"
      >
        <p className="text-xs text-muted-foreground/70 leading-relaxed">
          By continuing, you agree to our{' '}
          <span className="text-muted-foreground font-medium underline underline-offset-2 decoration-muted-foreground/30">
            Terms of Service
          </span>
        </p>
      </motion.div>
    </div>
  )
}
