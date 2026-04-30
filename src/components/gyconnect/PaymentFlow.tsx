'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft,
  User,
  Coins,
  Star,
  Diamond,
  Check,
  Shield,
  Lock,
  ExternalLink,
  Copy,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ChevronRight,
  Zap,
} from 'lucide-react'
import { useAppStore } from '@/lib/store'
import { SUBSCRIPTION_PLANS, type SubscriptionPlan, type ChatChain } from '@/lib/types'

// ─── Plan icon map ────────────────────────────────────────────
const PLAN_ICON_MAP: Record<string, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  free: User,
  silver: Coins,
  gold: Star,
  diamond: Diamond,
}

// ─── Plan gradient map ────────────────────────────────────────
const PLAN_GRADIENT_MAP: Record<string, string> = {
  free: 'from-zinc-400 to-zinc-500',
  silver: 'from-gray-300 to-gray-400',
  gold: 'from-amber-400 to-amber-500',
  diamond: 'from-cyan-400 to-blue-500',
}

const PLAN_GLOW_MAP: Record<string, string> = {
  free: 'rgba(161,161,170,0.25)',
  silver: 'rgba(156,163,175,0.3)',
  gold: 'rgba(245,158,11,0.35)',
  diamond: 'rgba(6,182,212,0.35)',
}

// ─── Confetti particle ────────────────────────────────────────
interface ConfettiParticle {
  id: number
  x: number
  color: string
  delay: number
  size: number
  rotation: number
}

function ConfettiAnimation() {
  const [particles, setParticles] = useState<ConfettiParticle[]>([])

  useEffect(() => {
    const colors = ['#FF6B6B', '#FFD93D', '#2DD4BF', '#A78BFA', '#F472B6', '#34D399', '#FB923C']
    const newParticles: ConfettiParticle[] = Array.from({ length: 50 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      color: colors[Math.floor(Math.random() * colors.length)],
      delay: Math.random() * 0.8,
      size: 4 + Math.random() * 8,
      rotation: Math.random() * 360,
    }))
    setParticles(newParticles)
  }, [])

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-50">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          initial={{ y: -20, x: `${p.x}vw`, opacity: 1, rotate: 0 }}
          animate={{ y: '110vh', opacity: 0, rotate: p.rotation + 720 }}
          transition={{
            duration: 2 + Math.random() * 2,
            delay: p.delay,
            ease: [0.25, 0.46, 0.45, 0.94],
          }}
          className="absolute"
          style={{
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            borderRadius: Math.random() > 0.5 ? '50%' : '2px',
            left: `${p.x}%`,
          }}
        />
      ))}
    </div>
  )
}

// ─── Payment Flow Steps ───────────────────────────────────────
type PaymentStep = 'plans' | 'how-to-pay' | 'verify' | 'success' | 'error'

// ─── Main PaymentFlow Component ───────────────────────────────
export function PaymentFlow() {
  const { currentUser, selectedPlan, setSelectedPlan, setCurrentView, updateUserProfile } = useAppStore()
  const [step, setStep] = useState<PaymentStep>('plans')
  const [chain, setChain] = useState<ChatChain>('celo')
  const [txid, setTxid] = useState('')
  const [isVerifying, setIsVerifying] = useState(false)
  const [copied, setCopied] = useState(false)

  const currentPlan = currentUser?.subscriptionPlan || 'free'

  // Handle plan selection
  const handleSelectPlan = useCallback((planId: SubscriptionPlan) => {
    if (planId === currentPlan) return
    setSelectedPlan(planId)
    setStep('how-to-pay')
  }, [currentPlan, setSelectedPlan])

  // Handle payment verification - NOW CALLS REAL API
  const handleVerify = useCallback(async () => {
    if (!txid.trim() || !selectedPlan || !currentUser) return
    setIsVerifying(true)

    try {
      const res = await fetch('/api/payment/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          txId: txid.trim(),
          chain,
          plan: selectedPlan,
          userId: currentUser.id,
        }),
      })

      const data = await res.json()
      setIsVerifying(false)

      if (data.success) {
        // Update user's subscription in store
        const now = new Date()
        const expiry = new Date(now)
        if (selectedPlan === 'silver') {
          expiry.setDate(expiry.getDate() + 7)
        } else {
          expiry.setMonth(expiry.getMonth() + 1)
        }
        updateUserProfile({
          subscriptionPlan: selectedPlan,
          subscriptionExpiry: data.subscriptionExpiry || expiry.toISOString(),
        })
        setStep('success')
      } else {
        setStep('error')
      }
    } catch {
      setIsVerifying(false)
      setStep('error')
    }
  }, [txid, selectedPlan, chain, currentUser, updateUserProfile])

  // Auto-redirect after success
  useEffect(() => {
    if (step === 'success') {
      const timer = setTimeout(() => {
        setCurrentView('discover')
      }, 4000)
      return () => clearTimeout(timer)
    }
  }, [step, setCurrentView])

  // Copy TXID helper
  const handleCopyTxid = useCallback(() => {
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }, [])

  // Get selected plan details
  const selectedPlanDetails = SUBSCRIPTION_PLANS.find((p) => p.id === selectedPlan)
  const SelectedPlanIcon = selectedPlanDetails
    ? PLAN_ICON_MAP[selectedPlanDetails.id]
    : Star

  return (
    <div className="flex flex-col h-full relative overflow-hidden">
      {/* ── Header ── */}
      <div className="flex-shrink-0 px-4 pt-3 pb-2">
        <div className="flex items-center gap-3">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => {
              if (step === 'plans') {
                setCurrentView('profile')
              } else if (step === 'how-to-pay') {
                setStep('plans')
              } else if (step === 'verify') {
                setStep('how-to-pay')
              } else {
                setCurrentView('profile')
              }
            }}
            className="w-9 h-9 rounded-xl flex items-center justify-center bg-secondary/60 hover:bg-secondary transition-colors"
          >
            <ArrowLeft className="w-4.5 h-4.5 text-foreground" strokeWidth={2.2} />
          </motion.button>
          <div className="flex-1">
            <h1 className="text-lg font-bold text-foreground tracking-tight">
              {step === 'plans' && 'Choose Your Plan'}
              {step === 'how-to-pay' && 'How to Pay'}
              {step === 'verify' && 'Verify Payment'}
              {step === 'success' && 'Premium Activated!'}
              {step === 'error' && 'Verification Failed'}
            </h1>
            {/* Step indicator */}
            {step !== 'success' && step !== 'error' && (
              <div className="flex items-center gap-1.5 mt-1">
                {['plans', 'how-to-pay', 'verify'].map((s, i) => {
                  const stepOrder = ['plans', 'how-to-pay', 'verify']
                  const isActive = step === s
                  const isCompleted = stepOrder.indexOf(step) > i
                  return (
                    <div key={s} className="flex items-center gap-1.5">
                      <div
                        className={`w-2 h-2 rounded-full transition-all duration-300 ${
                          isActive
                            ? 'bg-coral w-6'
                            : isCompleted
                            ? 'bg-emerald-500'
                            : 'bg-border'
                        }`}
                        style={isActive ? { borderRadius: '4px' } : {}}
                      />
                      {i < 2 && (
                        <div
                          className={`w-4 h-0.5 ${
                            isCompleted ? 'bg-emerald-500' : 'bg-border'
                          }`}
                        />
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
          <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
            <Shield className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" strokeWidth={2.2} />
            <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Secure</span>
          </div>
        </div>
      </div>

      {/* ── Content ── */}
      <div className="flex-1 overflow-y-auto custom-scrollbar px-4 pb-6">
        <AnimatePresence mode="wait">
          {/* ─── Step 1: Plan Selection ─── */}
          {step === 'plans' && (
            <motion.div
              key="plans"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            >
              <div className="space-y-3 mt-2">
                {SUBSCRIPTION_PLANS.map((plan, index) => {
                  const PlanIcon = PLAN_ICON_MAP[plan.id]
                  const isCurrent = plan.id === currentPlan
                  const gradient = PLAN_GRADIENT_MAP[plan.id]
                  const glow = PLAN_GLOW_MAP[plan.id]
                  const isFree = plan.id === 'free'

                  return (
                    <motion.div
                      key={plan.id}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 22, delay: index * 0.08 }}
                      className={`relative rounded-2xl overflow-hidden border transition-all duration-200 ${
                        isCurrent
                          ? 'border-emerald-500/40 ring-1 ring-emerald-500/20'
                          : 'border-border/40 hover:border-border/70'
                      }`}
                      style={{
                        background: 'oklch(1 0 0 / 90%)',
                        boxShadow: isCurrent
                          ? `0 4px 20px rgba(16,185,129,0.15)`
                          : '0 2px 12px rgba(0,0,0,0.04)',
                      }}
                    >
                      {/* Current plan badge */}
                      {isCurrent && (
                        <div className="absolute top-0 right-0">
                          <div className="bg-emerald-500 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl">
                            CURRENT
                          </div>
                        </div>
                      )}

                      <div className="p-4">
                        <div className="flex items-start gap-3">
                          {/* Plan icon */}
                          <div
                            className={`flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg`}
                            style={{ boxShadow: `0 4px 16px ${glow}` }}
                          >
                            <PlanIcon className="w-6 h-6 text-white" strokeWidth={1.8} />
                          </div>

                          {/* Plan details */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <h3 className="text-base font-bold text-foreground">{plan.name}</h3>
                              {isCurrent && (
                                <CheckCircle2 className="w-4 h-4 text-emerald-500" strokeWidth={2.2} />
                              )}
                            </div>
                            <div className="flex items-baseline gap-1 mt-0.5">
                              <span className="text-xl font-extrabold text-foreground">
                                ${plan.price}
                              </span>
                              {plan.period && (
                                <span className="text-sm text-muted-foreground/60 font-medium">
                                  /{plan.period}
                                </span>
                              )}
                              {!plan.period && plan.price === 0 && (
                                <span className="text-sm text-muted-foreground/60 font-medium">
                                  forever
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Select button */}
                          {!isFree && !isCurrent && (
                            <motion.button
                              whileTap={{ scale: 0.95 }}
                              onClick={() => handleSelectPlan(plan.id)}
                              className="flex-shrink-0 px-4 py-2 rounded-xl text-sm font-bold text-white"
                              style={{
                                background: `linear-gradient(135deg, ${glow.includes('amber') ? '#F59E0B' : glow.includes('cyan') ? '#06B6D4' : '#9CA3AF'}, ${glow.includes('amber') ? '#D97706' : glow.includes('cyan') ? '#0284C7' : '#6B7280'})`,
                                boxShadow: `0 4px 12px ${glow}`,
                              }}
                            >
                              Select
                            </motion.button>
                          )}
                          {isCurrent && (
                            <div className="flex-shrink-0 px-4 py-2 rounded-xl text-sm font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10">
                              Active
                            </div>
                          )}
                          {isFree && !isCurrent && (
                            <div className="flex-shrink-0 px-4 py-2 rounded-xl text-sm font-bold text-muted-foreground/40 bg-secondary/40">
                              Free
                            </div>
                          )}
                        </div>

                        {/* Features */}
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {plan.features.map((feature) => (
                            <span
                              key={feature}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border"
                              style={{
                                background: 'oklch(0.97 0.005 80)',
                                borderColor: 'oklch(0.92 0.008 80)',
                                color: 'oklch(0.4 0.02 280)',
                              }}
                            >
                              <Check className="w-2.5 h-2.5 text-emerald-500" strokeWidth={3} />
                              {feature}
                            </span>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )
                })}
              </div>

              {/* Security notice */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="mt-4 flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-border/30"
                style={{ background: 'oklch(0.98 0.005 80)' }}
              >
                <Lock className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" strokeWidth={2} />
                <p className="text-xs text-muted-foreground/70 leading-relaxed">
                  Payments are verified on-chain. Your transaction is secure and transparent on the blockchain.
                </p>
              </motion.div>
            </motion.div>
          )}

          {/* ─── Step 2: How to Pay ─── */}
          {step === 'how-to-pay' && (
            <motion.div
              key="how-to-pay"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ type: 'spring', stiffness: 260, damping: 26 }}
              className="mt-2"
            >
              {/* Selected plan summary */}
              {selectedPlanDetails && (
                <div
                  className="rounded-2xl p-4 border border-border/30 mb-4"
                  style={{
                    background: 'oklch(1 0 0 / 90%)',
                    boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl bg-gradient-to-br ${PLAN_GRADIENT_MAP[selectedPlanDetails.id]} flex items-center justify-center shadow-md`}
                      style={{ boxShadow: `0 4px 12px ${PLAN_GLOW_MAP[selectedPlanDetails.id]}` }}
                    >
                      <SelectedPlanIcon className="w-5 h-5 text-white" strokeWidth={1.8} />
                    </div>
                    <div>
                      <h3 className="font-bold text-foreground">{selectedPlanDetails.name} Plan</h3>
                      <p className="text-sm text-muted-foreground">
                        ${selectedPlanDetails.price}/{selectedPlanDetails.period || 'forever'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Instructions */}
              <div
                className="rounded-2xl p-5 border border-border/30 mb-4"
                style={{
                  background: 'oklch(1 0 0 / 90%)',
                  boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
                }}
              >
                <div className="flex items-center gap-2 mb-4">
                  <Shield className="w-5 h-5 text-emerald-600 dark:text-emerald-400" strokeWidth={2.2} />
                  <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Payment Instructions</h3>
                </div>

                <p className="text-sm text-muted-foreground/80 leading-relaxed mb-5">
                  To upgrade your account, follow these steps carefully. Payment is made via cryptocurrency and verified on-chain for your security.
                </p>

                {/* Steps */}
                <div className="space-y-4">
                  {[
                    {
                      num: 1,
                      title: 'Open our Support Channel',
                      desc: 'Get the latest wallet address and payment details',
                      action: true,
                    },
                    {
                      num: 2,
                      title: 'Get wallet address & payment instructions',
                      desc: 'Copy the wallet address for your preferred chain',
                    },
                    {
                      num: 3,
                      title: 'Send payment via crypto wallet',
                      desc: 'Use MiniPay (USDT Celo) or any Solana wallet',
                    },
                    {
                      num: 4,
                      title: 'Copy your Transaction ID',
                      desc: 'You\'ll need the TXID to verify your payment below',
                    },
                  ].map((s) => (
                    <div key={s.num} className="flex gap-3">
                      <div
                        className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
                        style={{
                          background: 'linear-gradient(135deg, #FF6B6B 0%, #FFD93D 100%)',
                          color: 'white',
                        }}
                      >
                        {s.num}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-bold text-foreground">{s.title}</h4>
                        <p className="text-xs text-muted-foreground/60 mt-0.5">{s.desc}</p>
                        {s.action && (
                          <motion.a
                            href="https://t.me/+QAQB2vigDAlhOGFk"
                            target="_blank"
                            rel="noopener noreferrer"
                            whileTap={{ scale: 0.97 }}
                            className="inline-flex items-center gap-1.5 mt-2 px-4 py-2 rounded-xl text-sm font-bold text-white"
                            style={{
                              background: 'linear-gradient(135deg, #229ED9 0%, #1A8BC4 100%)',
                              boxShadow: '0 4px 12px rgba(34,158,217,0.3)',
                            }}
                          >
                            <ExternalLink className="w-3.5 h-3.5" strokeWidth={2.2} />
                            Open Support Channel
                          </motion.a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Supported chains */}
              <div
                className="rounded-2xl p-4 border border-border/30 mb-4"
                style={{
                  background: 'oklch(1 0 0 / 90%)',
                  boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
                }}
              >
                <h4 className="text-xs font-bold text-muted-foreground/60 uppercase tracking-wider mb-3">Supported Chains</h4>
                <div className="flex gap-3">
                  <div className="flex-1 flex items-center gap-2 px-3 py-2.5 rounded-xl border border-border/40">
                    <div className="w-6 h-6 rounded-full bg-amber-100 flex items-center justify-center">
                      <span className="text-xs font-bold text-amber-700">C</span>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-foreground">Celo</p>
                      <p className="text-[10px] text-muted-foreground/50">USDT via MiniPay</p>
                    </div>
                  </div>
                  <div className="flex-1 flex items-center gap-2 px-3 py-2.5 rounded-xl border border-border/40">
                    <div className="w-6 h-6 rounded-full bg-purple-100 flex items-center justify-center">
                      <span className="text-xs font-bold text-purple-700">S</span>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-foreground">Solana</p>
                      <p className="text-[10px] text-muted-foreground/50">Any SPL wallet</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Continue button */}
              <button
                onClick={() => setStep('verify')}
                className="w-full py-3.5 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2"
                style={{
                  background: 'linear-gradient(135deg, #FF6B6B 0%, #EE5A5A 100%)',
                  boxShadow: '0 4px 16px rgba(255,107,107,0.3)',
                }}
              >
                I&apos;ve Sent Payment
                <ChevronRight className="w-4 h-4" strokeWidth={2.5} />
              </button>
            </motion.div>
          )}

          {/* ─── Step 3: Verify Payment ─── */}
          {step === 'verify' && (
            <motion.div
              key="verify"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ type: 'spring', stiffness: 260, damping: 26 }}
              className="mt-2"
            >
              {/* Security badge */}
              <div className="flex items-center justify-center gap-2 mb-4">
                <Lock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" strokeWidth={2.2} />
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                  Secure Verification
                </span>
              </div>

              {/* Chain selector */}
              <div
                className="rounded-2xl p-4 border border-border/30 mb-4"
                style={{
                  background: 'oklch(1 0 0 / 90%)',
                  boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
                }}
              >
                <h4 className="text-xs font-bold text-muted-foreground/60 uppercase tracking-wider mb-3">
                  Select Chain
                </h4>
                <div className="flex gap-2">
                  {(['celo', 'solana'] as ChatChain[]).map((c) => {
                    const isActive = chain === c
                    return (
                      <motion.button
                        key={c}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => setChain(c)}
                        className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border-2 transition-all duration-200 ${
                          isActive
                            ? 'border-coral bg-coral/5'
                            : 'border-border/40 bg-secondary/30 hover:border-border/70'
                        }`}
                      >
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center ${
                            c === 'celo' ? 'bg-amber-100' : 'bg-purple-100'
                          }`}
                        >
                          <span
                            className={`text-xs font-bold ${
                              c === 'celo' ? 'text-amber-700' : 'text-purple-700'
                            }`}
                          >
                            {c === 'celo' ? 'C' : 'S'}
                          </span>
                        </div>
                        <span
                          className={`text-sm font-bold ${
                            isActive ? 'text-coral' : 'text-muted-foreground'
                          }`}
                        >
                          {c === 'celo' ? 'Celo' : 'Solana'}
                        </span>
                      </motion.button>
                    )
                  })}
                </div>
              </div>

              {/* TXID input */}
              <div
                className="rounded-2xl p-4 border border-border/30 mb-4"
                style={{
                  background: 'oklch(1 0 0 / 90%)',
                  boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
                }}
              >
                <h4 className="text-xs font-bold text-muted-foreground/60 uppercase tracking-wider mb-3">
                  Transaction Hash
                </h4>
                <div className="relative">
                  <input
                    type="text"
                    value={txid}
                    onChange={(e) => setTxid(e.target.value)}
                    placeholder={chain === 'celo' ? '0x...' : 'Enter Solana TXID...'}
                    className="w-full px-4 py-3 rounded-xl border border-border/50 bg-secondary/30 text-sm font-mono text-foreground placeholder:text-muted-foreground/30 focus:outline-none focus:ring-2 focus:ring-coral/30 focus:border-coral/50 transition-all pr-10"
                    disabled={isVerifying}
                  />
                  {txid && (
                    <motion.button
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={handleCopyTxid}
                      className="absolute right-3 top-1/2 -translate-y-1/2"
                    >
                      {copied ? (
                        <Check className="w-4 h-4 text-emerald-500" strokeWidth={2.5} />
                      ) : (
                        <Copy className="w-4 h-4 text-muted-foreground/40" strokeWidth={2} />
                      )}
                    </motion.button>
                  )}
                </div>
                <p className="text-[11px] text-muted-foreground/40 mt-2">
                  Paste the full transaction hash from your wallet
                </p>
              </div>

              {/* Verify button */}
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={handleVerify}
                disabled={!txid.trim() || isVerifying}
                className={`w-full py-3.5 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2 transition-all ${
                  !txid.trim() || isVerifying
                    ? 'opacity-50 cursor-not-allowed'
                    : ''
                }`}
                style={{
                  background: txid.trim()
                    ? 'linear-gradient(135deg, #FF6B6B 0%, #EE5A5A 100%)'
                    : 'oklch(0.8 0.02 280)',
                  boxShadow: txid.trim() ? '0 4px 16px rgba(255,107,107,0.3)' : 'none',
                }}
              >
                {isVerifying ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2.5} />
                    Verifying on {chain === 'celo' ? 'Celo' : 'Solana'}...
                  </>
                ) : (
                  <>
                    <Shield className="w-4 h-4" strokeWidth={2.2} />
                    Verify Payment
                  </>
                )}
              </motion.button>

              {/* Loading overlay */}
              <AnimatePresence>
                {isVerifying && (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    className="mt-4 rounded-xl p-3 border border-coral/20 bg-coral/5"
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <div className="w-8 h-8 rounded-full border-2 border-coral/30 border-t-coral animate-spin" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-foreground">
                          Checking blockchain...
                        </p>
                        <p className="text-[11px] text-muted-foreground/50">
                          Verifying transaction on {chain === 'celo' ? 'Celo' : 'Solana'} network
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {/* ─── Success ─── */}
          {step === 'success' && (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              className="mt-8 flex flex-col items-center text-center px-4"
            >
              <ConfettiAnimation />
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 15, delay: 0.2 }}
                className="w-24 h-24 rounded-3xl flex items-center justify-center mb-6"
                style={{
                  background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                  boxShadow: '0 8px 32px rgba(16,185,129,0.35)',
                }}
              >
                <CheckCircle2 className="w-12 h-12 text-white" strokeWidth={1.8} />
              </motion.div>
              <motion.h2
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-2xl font-extrabold text-foreground tracking-tight"
              >
                Premium Activated!
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="text-sm text-muted-foreground/70 mt-2 leading-relaxed max-w-[260px]"
              >
                Your {selectedPlanDetails?.name} plan is now active. Enjoy all the premium features!
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="mt-6 flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20"
              >
                <Zap className="w-4 h-4 text-emerald-600 dark:text-emerald-400" strokeWidth={2.2} />
                <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                  Redirecting to Discover...
                </span>
              </motion.div>
            </motion.div>
          )}

          {/* ─── Error ─── */}
          {step === 'error' && (
            <motion.div
              key="error"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              className="mt-8 flex flex-col items-center text-center px-4"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                className="w-20 h-20 rounded-3xl flex items-center justify-center mb-5"
                style={{
                  background: 'oklch(0.96 0.04 25)',
                }}
              >
                <AlertCircle className="w-10 h-10 text-red-500" strokeWidth={1.8} />
              </motion.div>
              <h2 className="text-xl font-extrabold text-foreground tracking-tight">
                Verification Failed
              </h2>
              <p className="text-sm text-muted-foreground/70 mt-2 leading-relaxed max-w-[280px]">
                We couldn&apos;t verify your payment on the blockchain. This might be due to an incorrect transaction hash or network delay.
              </p>
              <div className="mt-6 flex gap-3">
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setStep('verify')}
                  className="px-6 py-2.5 rounded-xl text-sm font-bold text-white"
                  style={{
                    background: 'linear-gradient(135deg, #FF6B6B 0%, #EE5A5A 100%)',
                    boxShadow: '0 4px 12px rgba(255,107,107,0.3)',
                  }}
                >
                  Try Again
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setStep('how-to-pay')}
                  className="px-6 py-2.5 rounded-xl text-sm font-bold text-foreground border border-border/60 bg-secondary/40"
                >
                  Back to Instructions
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
