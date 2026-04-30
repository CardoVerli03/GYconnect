# GYconnect — Deployment Guide

Complete step-by-step guide to deploy GYconnect to production.

---

## Table of Contents
1. [Prerequisites](#1-prerequisites)
2. [Step 1: Set Up Supabase Database](#2-step-1-set-up-supabase-database)
3. [Step 2: Create Telegram Bot](#3-step-2-create-telegram-bot)
4. [Step 3: Configure Environment Variables](#4-step-3-configure-environment-variables)
5. [Step 4: Deploy to Vercel](#5-step-4-deploy-to-vercel)
6. [Step 5: Connect Telegram Bot](#6-step-5-connect-telegram-bot)
7. [Step 6: Verify Everything Works](#7-step-6-verify-everything-works)
8. [Post-Launch: Freemium → Paid Tiers](#8-post-launch-freemium--paid-tiers)
9. [Troubleshooting](#9-troubleshooting)

---

## 1. Prerequisites

You need:
- **A Supabase account** (free tier works) → [supabase.com](https://supabase.com)
- **A Vercel account** (free tier works) → [vercel.com](https://vercel.com)
- **A Telegram account** → [telegram.org](https://telegram.org)
- **Your Telegram User ID** → Message [@userinfobot](https://t.me/userinfobot) on Telegram to get it
- **A GitHub account** → [github.com](https://github.com)

---

## 2. Step 1: Set Up Supabase Database

### 2a. Create a Supabase Project

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard)
2. Click **"New Project"**
3. Fill in:
   - **Name**: `gyconnect`
   - **Database Password**: Choose a strong password (save it!)
   - **Region**: Pick the closest to your target users (e.g., Africa → Cape Town)
4. Click **"Create new project"** — wait ~2 minutes for setup

### 2b. Run the Database Schema

1. In your Supabase dashboard, go to **SQL Editor** (left sidebar)
2. Click **"New Query"**
3. **Copy the ENTIRE contents of `supabase-schema.sql`** from this project
4. Paste it into the SQL editor
5. Click **"Run"** (or press Ctrl+Enter)
6. You should see "Success" — this creates all 16 tables, indexes, RLS policies, and seed data

### 2c. Get Your API Keys

1. In Supabase dashboard, go to **Settings** → **API**
2. Copy these 3 values (you'll need them later):
   - **Project URL** → looks like `https://abcdefgh.supabase.co`
   - **anon public key** → starts with `eyJhbG...` (long string)
   - **service_role key** → starts with `eyJhbG...` (⚠️ KEEP SECRET! This bypasses RLS)

### 2d. Enable Realtime (for live chat)

1. In Supabase dashboard, go to **Database** → **Replication**
2. Under "Supabase Realtime", click **"Source"**
3. Enable realtime for these tables:
   - ✅ `messages`
   - ✅ `chats`
   - ✅ `chat_members`
   - ✅ `group_messages`
   - ✅ `group_members`
4. Click **"Save"**

---

## 3. Step 2: Create Telegram Bot

### 3a. Create the Bot

1. Open Telegram, search for [@BotFather](https://t.me/BotFather)
2. Send `/newbot`
3. BotFather asks for a name → type: `GYconnect`
4. BotFather asks for a username → type: `GYconnectBot` (must end in "bot")
5. BotFather gives you a **Bot Token** → looks like `123456789:ABCdefGHI...`
   - **SAVE THIS TOKEN!** You'll need it.

### 3b. Configure the Bot as a Mini App

1. Send this to BotFather:
   ```
   /setmenubutton
   ```
2. Select your bot (`@GYconnectBot`)
3. Type the URL of your deployed app:
   ```
   https://your-app-name.vercel.app
   ```

### 3c. Set Bot Description (optional)

1. Send `/setdescription` to BotFather
2. Select your bot
3. Type: `GYconnect - Your Safe Space to Connect`

### 3d. Set Bot Short Description (optional)

1. Send `/setshortdescription` to BotFather
2. Select your bot
3. Type: `Find genuine connections in your area`

---

## 4. Step 3: Configure Environment Variables

### Local Development

1. Copy the example env file:
   ```bash
   cp .env.example .env.local
   ```

2. Fill in your values in `.env.local`:
   ```env
   # Supabase
   NEXT_PUBLIC_SUPABASE_URL=https://abcdefgh.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIs...
   SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIs...

   # Admin
   ADMIN_TELEGRAM_ID=123456789
   NEXT_PUBLIC_ADMIN_TELEGRAM_ID=123456789

   # Database (only for local dev with Prisma)
   DATABASE_URL=file:./dev.db
   ```

3. Test locally:
   ```bash
   npm install
   npm run dev
   ```
   Open http://localhost:3000

### For Vercel (Step 5 will cover this)

---

## 5. Step 4: Deploy to Vercel

### 4a. Push to GitHub

1. Create a new repository on GitHub:
   - Go to [github.com/new](https://github.com/new)
   - Name: `gyconnect`
   - **Private** (recommended)
   - Don't initialize with README
   - Click "Create repository"

2. Push the code:
   ```bash
   cd gyconnect
   git init
   git add .
   git commit -m "Initial commit - GYconnect"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/gyconnect.git
   git push -u origin main
   ```

### 4b. Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) and sign in with GitHub
2. Click **"Add New..."** → **"Project"**
3. Select your `gyconnect` repository from the list
4. Configure the project:
   - **Framework Preset**: Next.js (auto-detected)
   - **Root Directory**: `.` (default)
   - **Build Command**: `npm run build` (default)
   - **Output Directory**: Leave default
5. **IMPORTANT: Add Environment Variables** before clicking Deploy!

   Click **"Environment Variables"** and add each one:

   | Key | Value |
   |-----|-------|
   | `NEXT_PUBLIC_SUPABASE_URL` | `https://abcdefgh.supabase.co` |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJhbGciOiJIUzI1NiIs...` |
   | `SUPABASE_SERVICE_ROLE_KEY` | `eyJhbGciOiJIUzI1NiIs...` |
   | `ADMIN_TELEGRAM_ID` | `123456789` |
   | `NEXT_PUBLIC_ADMIN_TELEGRAM_ID` | `123456789` |

6. Click **"Deploy"** — wait 2-3 minutes
7. Vercel gives you a URL like: `https://gyconnect-xxx.vercel.app`

### 4c. Add Custom Domain (optional)

1. In Vercel dashboard → your project → **Settings** → **Domains**
2. Add your custom domain (e.g., `gyconnect.app`)
3. Update DNS records as instructed
4. Update the Telegram Bot URL (Step 3b) to use your custom domain

---

## 6. Step 5: Connect Telegram Bot

### 5a. Set the Mini App URL

1. Go back to BotFather
2. Send `/setmenubutton`
3. Select your bot
4. Enter your Vercel URL: `https://your-app-name.vercel.app`

### 5b. Test the Mini App

1. Open Telegram
2. Find your bot (`@GYconnectBot`)
3. You should see a **"Open"** or **"Launch"** button at the bottom
4. Click it — the Mini App should open inside Telegram!
5. Complete profile setup
6. Check Supabase dashboard → **Table Editor** → `profiles` — your profile should appear!

---

## 7. Step 6: Verify Everything Works

### Checklist:

- [ ] **Database**: Go to Supabase → Table Editor → You should see 6 countries, 60 cities, 6 groups
- [ ] **New User**: Open the Mini App → Profile setup should appear → Complete it → Check `profiles` table in Supabase
- [ ] **Discover**: After setup → Discover tab should show other complete profiles
- [ ] **Like/Match**: Like a profile → Check `matches` table in Supabase
- [ ] **Chat**: If matched → Chat should work → Check `messages` table
- [ ] **Groups**: Groups tab should show 6 default community groups
- [ ] **Admin**: If you set your Telegram ID as admin → Profile tab → Admin Panel should appear
- [ ] **Freemium**: All features should be unlocked (FREEMIUM_MODE = true)

---

## 8. Post-Launch: Freemium → Paid Tiers

When you're ready to introduce payments:

1. In `src/lib/types.ts`, change:
   ```typescript
   export const FREEMIUM_MODE = false  // was true
   ```

2. This will:
   - Show the Upgrade button
   - Apply subscription limits (chats/day, likes/day, photos/day)
   - Show the payment flow (crypto: Celo USDT + Solana)
   - Display tier badges

3. Commit and push → Vercel auto-deploys

---

## 9. Troubleshooting

### App shows blank / loading forever
- Check that all 3 Supabase env vars are set in Vercel
- Check Vercel deployment logs for errors
- Check browser console (F12) for errors

### "Failed to create profile" error
- Make sure you ran the full `supabase-schema.sql` in Supabase SQL Editor
- Check that RLS policies are set (the SQL creates them automatically)

### No profiles showing in Discover
- Profiles only show if `is_profile_complete = true`
- Complete your own profile first, then it'll show for others
- Check Supabase → Table Editor → `profiles` → look at `is_profile_complete` column

### Admin Panel not showing
- Make sure `NEXT_PUBLIC_ADMIN_TELEGRAM_ID` matches your Telegram user ID
- Open the app inside Telegram (not browser) for real auth
- Check Supabase → `profiles` → your `telegram_id` matches the env var

### Messages not appearing in real-time
- Make sure Realtime is enabled in Supabase (Step 2d)
- Messages use polling fallback if Realtime isn't configured

### Telegram Mini App not opening
- Make sure the URL in BotFather matches your Vercel deployment URL exactly
- The URL must be HTTPS (Vercel provides this automatically)
- Make sure you set the menu button URL correctly

---

## Project Structure

```
gyconnect/
├── src/
│   ├── app/
│   │   ├── page.tsx              # Main entry point
│   │   ├── layout.tsx            # Root layout
│   │   ├── globals.css           # Global styles
│   │   └── api/                  # Backend API routes
│   │       ├── auth/route.ts     # Telegram auth
│   │       ├── discover/route.ts # Discover profiles
│   │       ├── chat/route.ts     # Chat list
│   │       ├── chat/messages/route.ts # Messages
│   │       ├── match/route.ts    # Like/Match
│   │       ├── groups/route.ts   # Groups
│   │       ├── profile/route.ts  # Profile CRUD
│   │       ├── countries/route.ts # Countries list
│   │       ├── cities/route.ts   # Cities list
│   │       ├── report/route.ts   # Report user
│   │       ├── block/route.ts    # Block user
│   │       ├── daily-vibe/route.ts # Daily question
│   │       ├── payment/verify/route.ts # Payment
│   │       └── admin/            # Admin APIs
│   ├── components/
│   │   ├── gyconnect/            # App components
│   │   │   ├── MainApp.tsx       # Main app shell
│   │   │   ├── WelcomeScreen.tsx # Landing page
│   │   │   ├── ProfileSetup.tsx  # 5-step setup
│   │   │   ├── DiscoverView.tsx  # Swipe cards
│   │   │   ├── ChatsView.tsx     # Chat list
│   │   │   ├── ChatDetail.tsx    # Chat messages
│   │   │   ├── MatchesView.tsx   # Matches
│   │   │   ├── GroupsView.tsx    # Groups
│   │   │   ├── ProfileView.tsx   # Profile & settings
│   │   │   ├── BottomNav.tsx     # Navigation
│   │   │   ├── AdminPanel.tsx    # Admin dashboard
│   │   │   └── PaymentFlow.tsx   # Payment UI
│   │   └── ui/                   # shadcn/ui components
│   └── lib/
│       ├── supabase.ts           # Supabase client
│       ├── store.ts              # Zustand state
│       ├── types.ts              # Types & constants
│       └── utils.ts              # Utilities
├── supabase-schema.sql           # ⭐ DATABASE SCHEMA (run this in Supabase!)
├── .env.example                  # Environment variables template
├── DEPLOY.md                     # This file
├── package.json
└── next.config.ts
```

---

## Quick Reference

| What | Where |
|------|-------|
| Supabase Dashboard | https://supabase.com/dashboard |
| Vercel Dashboard | https://vercel.com/dashboard |
| Get Telegram User ID | Message @userinfobot |
| Create Telegram Bot | Message @BotFather |
| Support Channel | https://t.me/+QAQB2vigDAlhOGFk |
