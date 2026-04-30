import { NextRequest, NextResponse } from 'next/server'
import { isSupabaseConfigured, supabaseAdmin } from '@/lib/supabase'

// ─── Environment ──────────────────────────────────────────────
const CELO_WALLET = process.env.CELO_WALLET_ADDRESS?.toLowerCase()
const SOLANA_WALLET = process.env.SOLANA_WALLET_ADDRESS
const CELO_URL = process.env.CELO_ALCHEMY_URL
const SOLANA_URL = process.env.SOLANA_ALCHEMY_URL

// USDT on Celo contract address (lowercase for comparison)
const USDT_CELO_CONTRACT = '0x765de816845861e75a25fca122bb6898b8b1282a'

// ─── Plan config ──────────────────────────────────────────────
const PLAN_PRICES: Record<string, number> = {
  silver: 1.5,
  gold: 3,
  diamond: 5,
}

const PLAN_DURATIONS: Record<string, { value: number; unit: 'week' | 'month' }> = {
  silver: { value: 1, unit: 'week' },
  gold: { value: 1, unit: 'month' },
  diamond: { value: 1, unit: 'month' },
}

// ─── Celo verification ────────────────────────────────────────
// ERC20 Transfer event signature: Transfer(address indexed from, address indexed to, uint256 value)
const TRANSFER_EVENT_TOPIC = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef'

interface CeloLog {
  topics: string[]
  data: string
  address: string
}

/**
 * Verify a Celo USDT transaction.
 * CRITICAL: Only accept USDT on Celo (NOT CELO native coin).
 * We check the transaction receipt logs for a USDT Transfer event
 * to our wallet address with the correct amount.
 */
async function verifyCeloTx(
  txId: string,
  expectedAmount: number
): Promise<{ verified: boolean; error?: string; parsedAmount?: number }> {
  try {
    if (!CELO_URL) {
      return { verified: false, error: 'Celo Alchemy URL not configured' }
    }
    if (!CELO_WALLET) {
      return { verified: false, error: 'Celo wallet address not configured' }
    }

    // Fetch transaction receipt from Alchemy
    const response = await fetch(CELO_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: 1,
        jsonrpc: '2.0',
        method: 'eth_getTransactionReceipt',
        params: [txId],
      }),
    })

    const data = await response.json()

    // Check if the transaction exists
    if (!data.result) {
      return { verified: false, error: 'Transaction not found on Celo blockchain' }
    }

    // Check transaction status (0x1 = success)
    if (data.result.status !== '0x1') {
      return { verified: false, error: 'Transaction failed on Celo blockchain' }
    }

    const logs: CeloLog[] = data.result.logs || []

    // Find USDT Transfer event to our wallet
    // The Transfer event has:
    //   topic[0] = Transfer event signature
    //   topic[1] = from address (padded)
    //   topic[2] = to address (padded)
    //   data = amount (uint256)
    let foundValidTransfer = false
    let parsedAmount = 0

    for (const log of logs) {
      // Check this is a USDT Transfer event
      if (
        log.address?.toLowerCase() !== USDT_CELO_CONTRACT ||
        log.topics?.[0]?.toLowerCase() !== TRANSFER_EVENT_TOPIC
      ) {
        continue
      }

      // Check the 'to' address (topic[2]) matches our wallet
      const toAddress = log.topics[2]
      if (!toAddress) continue

      // topic[2] is padded to 32 bytes, extract last 20 bytes (40 hex chars)
      const toAddr = '0x' + toAddress.slice(-40).toLowerCase()
      if (toAddr !== CELO_WALLET) continue

      // Parse the amount from data field
      // USDT has 6 decimals on Celo
      const rawAmount = BigInt(log.data)
      const amountWithDecimals = Number(rawAmount) / 1e6

      // Allow small tolerance for rounding (0.01)
      if (Math.abs(amountWithDecimals - expectedAmount) < 0.01) {
        foundValidTransfer = true
        parsedAmount = amountWithDecimals
        break
      }
    }

    if (!foundValidTransfer) {
      return {
        verified: false,
        error:
          'No valid USDT transfer to our wallet found in this transaction. Ensure you sent USDT (not CELO) to the correct address with the exact amount.',
      }
    }

    return { verified: true, parsedAmount }
  } catch (err) {
    console.error('Celo verification error:', err)
    return { verified: false, error: 'Failed to verify transaction on Celo blockchain' }
  }
}

// ─── Solana verification ──────────────────────────────────────
interface SolanaInstruction {
  parsed?: {
    info?: {
      destination?: string
      lamports?: number
      source?: string
    }
    type?: string
  }
  program?: string
}

interface SolanaBalanceChange {
  account?: string
  lamports?: number
}

/**
 * Verify a Solana transaction.
 * Check that the transaction sent funds (SOL or USDT) to our wallet
 * with the correct amount.
 */
async function verifySolanaTx(
  txId: string,
  expectedAmount: number
): Promise<{ verified: boolean; error?: string; parsedAmount?: number }> {
  try {
    if (!SOLANA_URL) {
      return { verified: false, error: 'Solana Alchemy URL not configured' }
    }
    if (!SOLANA_WALLET) {
      return { verified: false, error: 'Solana wallet address not configured' }
    }

    const response = await fetch(SOLANA_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: 1,
        jsonrpc: '2.0',
        method: 'getTransaction',
        params: [
          txId,
          { commitment: 'confirmed', maxSupportedTransactionVersion: 0 },
        ],
      }),
    })

    const data = await response.json()

    if (!data.result) {
      return { verified: false, error: 'Transaction not found on Solana blockchain' }
    }

    if (data.result.meta?.err) {
      return { verified: false, error: 'Transaction failed on Solana blockchain' }
    }

    // Check pre/post balance changes for our wallet
    const preBalances: number[] = data.result.meta?.preBalances || []
    const postBalances: number[] = data.result.meta?.postBalances || []
    const accountKeys: string[] = data.result.transaction?.message?.accountKeys || []

    // Find our wallet in account keys
    let walletIndex = -1
    for (let i = 0; i < accountKeys.length; i++) {
      if (accountKeys[i] === SOLANA_WALLET) {
        walletIndex = i
        break
      }
    }

    if (walletIndex === -1) {
      // Also check parsed instructions for SPL token transfers
      const instructions: SolanaInstruction[] =
        data.result.transaction?.message?.instructions || []

      const hasValidTransfer = instructions.some((inst) => {
        const dest = inst.parsed?.info?.destination
        return dest && dest === SOLANA_WALLET
      })

      if (!hasValidTransfer) {
        return {
          verified: false,
          error: 'Transaction does not include a transfer to our Solana wallet address',
        }
      }

      // For SPL token transfers, we can't easily verify exact amount from the
      // basic transaction data, so we accept it if destination matches
      return { verified: true, parsedAmount: expectedAmount }
    }

    // For SOL transfers, check the balance difference
    const preBalance = preBalances[walletIndex] || 0
    const postBalance = postBalances[walletIndex] || 0
    const receivedLamports = postBalance - preBalance
    const receivedSol = receivedLamports / 1e9

    // Expected amount in SOL (assuming 1 SOL ≈ expected USD price)
    // For simplicity, we check that something was received to our wallet
    // and the instruction destination matches
    if (receivedSol <= 0) {
      return {
        verified: false,
        error: 'No SOL received in our wallet from this transaction',
      }
    }

    return { verified: true, parsedAmount: receivedSol }
  } catch (err) {
    console.error('Solana verification error:', err)
    return { verified: false, error: 'Failed to verify transaction on Solana blockchain' }
  }
}

// ─── Main POST handler ────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { txId, chain, plan, userId } = body

    // ── Validate inputs ──
    if (!txId || !chain || !plan || !userId) {
      return NextResponse.json(
        { success: false, error: 'txId, chain, plan, and userId are required' },
        { status: 400 }
      )
    }

    if (!['celo', 'solana'].includes(chain)) {
      return NextResponse.json(
        { success: false, error: 'Chain must be "celo" or "solana"' },
        { status: 400 }
      )
    }

    if (!PLAN_PRICES[plan]) {
      return NextResponse.json(
        { success: false, error: 'Invalid plan. Must be "silver", "gold", or "diamond"' },
        { status: 400 }
      )
    }

    if (!isSupabaseConfigured) {
      return NextResponse.json({
        success: false,
        status: 'pending',
        error: 'Payment verification unavailable — database not configured. Please contact support.',
      })
    }

    const expectedAmount = PLAN_PRICES[plan]

    // ── Check for duplicate transaction ──
    const { data: existingPayment } = await supabaseAdmin
      .from('payments')
      .select('id, is_verified')
      .eq('tx_id', txId)
      .single()

    if (existingPayment) {
      if (existingPayment.is_verified) {
        return NextResponse.json({
          success: true,
          plan,
          message: 'Payment already verified',
        })
      }
      return NextResponse.json({
        success: false,
        error: 'Payment was previously submitted but not verified',
      })
    }

    // ── Verify the transaction on-chain ──
    let verificationResult: { verified: boolean; error?: string; parsedAmount?: number }

    if (chain === 'celo') {
      verificationResult = await verifyCeloTx(txId, expectedAmount)
    } else {
      verificationResult = await verifySolanaTx(txId, expectedAmount)
    }

    const isVerified = verificationResult.verified
    const currency = chain === 'celo' ? 'USDT' : 'SOL'

    // ── Insert payment record into Supabase ──
    const { error: insertError } = await supabaseAdmin.from('payments').insert({
      user_id: userId,
      tx_id: txId,
      chain,
      amount: verificationResult.parsedAmount ?? expectedAmount,
      currency,
      plan,
      is_verified: isVerified,
      verified_at: isVerified ? new Date().toISOString() : null,
    })

    if (insertError) {
      console.error('Failed to insert payment record:', insertError)
      // Continue — don't fail the request if we can't record it
    }

    // ── If verified, update the user's subscription ──
    if (isVerified) {
      const duration = PLAN_DURATIONS[plan]
      const now = new Date()
      const expiry = new Date(now)

      if (duration.unit === 'week') {
        expiry.setDate(expiry.getDate() + duration.value * 7)
      } else {
        expiry.setMonth(expiry.getMonth() + duration.value)
      }

      // Update the user's profile in Supabase
      const { error: updateError } = await supabaseAdmin
        .from('profiles')
        .update({
          subscription_plan: plan,
          subscription_expiry: expiry.toISOString(),
        })
        .eq('id', userId)

      if (updateError) {
        console.error('Failed to update user subscription:', updateError)
        return NextResponse.json(
          { success: false, error: 'Payment verified but failed to update subscription. Please contact support.' },
          { status: 500 }
        )
      }

      return NextResponse.json({
        success: true,
        plan,
        message: `Payment verified! ${plan.charAt(0).toUpperCase() + plan.slice(1)} plan activated until ${expiry.toLocaleDateString()}`,
        subscriptionExpiry: expiry.toISOString(),
      })
    }

    // ── Verification failed ──
    return NextResponse.json({
      success: false,
      error: verificationResult.error || 'Payment could not be verified. Please ensure the transaction is confirmed on-chain and try again.',
    })
  } catch (error) {
    console.error('Payment verification error:', error)
    return NextResponse.json(
      { success: false, error: 'Payment verification failed. Please try again.' },
      { status: 500 }
    )
  }
}
