# ArgumentsSake - Setup Guide

This guide will walk you through setting up ArgumentsSake from scratch.

---

## Step 1: Clone and Install

```bash
git clone <your-repo-url>
cd ArgumentSake
npm install
```

---

## Step 2: OpenAI API Key

1. Go to https://platform.openai.com/api-keys
2. Click "Create new secret key"
3. Copy the key (starts with `sk-proj-...`)
4. Save it for Step 6

**Important**: You need Realtime API access. As of January 2025, this may require:
- Joining a waitlist
- Having a paid OpenAI account
- Check https://platform.openai.com/docs/guides/realtime for current requirements

---

## Step 3: Clerk Authentication

1. Go to https://dashboard.clerk.com
2. Sign up for free account
3. Click "Add Application"
4. Choose authentication methods (Email + Google recommended)
5. Copy API keys from "API Keys" section
6. Save both keys for Step 6

---

## Step 4: Database Setup

### Option A: Local Development (PostgreSQL)

```bash
# Install PostgreSQL
# macOS
brew install postgresql
brew services start postgresql

# Ubuntu/Debian
sudo apt install postgresql
sudo service postgresql start

# Create database
createdb argumentsake

# Your connection string:
postgresql://localhost:5432/argumentsake
```

### Option B: Vercel Postgres (Production)

1. Go to https://vercel.com
2. Create account
3. We'll set this up after first deployment (Step 8)

---

## Step 5: Environment Variables

```bash
# Copy the example file
cp .env.example .env

# Open .env in your editor
nano .env
```

Fill in the values:

```bash
# OpenAI (from Step 2)
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxx
NEXT_PUBLIC_OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxx  # Same as above

# Clerk (from Step 3)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxxxxxxxxxxxx
CLERK_SECRET_KEY=sk_test_xxxxxxxxxxxxx

# URLs (keep as-is)
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard

# Database (from Step 4)
POSTGRES_URL=postgresql://localhost:5432/argumentsake
POSTGRES_PRISMA_URL=postgresql://localhost:5432/argumentsake
POSTGRES_URL_NON_POOLING=postgresql://localhost:5432/argumentsake

# App URL (local dev)
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## Step 6: Initialize Database

```bash
# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev --name init

# (Optional) Open Prisma Studio to view database
npx prisma studio
```

---

## Step 7: Run Locally

```bash
npm run dev
```

Visit http://localhost:3000

**Test checklist**:
- ✅ Home page loads
- ✅ Sign up works
- ✅ Dashboard appears after login
- ✅ Click "Start New Session"
- ✅ Grant microphone permission
- ✅ See "Listening..." indicator
- ✅ Speak and watch for counter-arguments

---

## Step 8: Deploy to Vercel (Production)

### First Deployment

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel
```

Follow prompts:
- Link to existing project? **No**
- Project name? **argumentsake** (or your choice)
- Which directory? **./** (current directory)

### Add Environment Variables

In Vercel dashboard (https://vercel.com/dashboard):

1. Go to your project
2. Settings → Environment Variables
3. Add ALL variables from your `.env` file:
   - `OPENAI_API_KEY`
   - `NEXT_PUBLIC_OPENAI_API_KEY`
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
   - `CLERK_SECRET_KEY`
   - All Clerk URL variables
   - Skip database variables for now

4. Redeploy:
   ```bash
   vercel --prod
   ```

### Add Database

1. In Vercel dashboard, go to Storage tab
2. Create → Postgres
3. Name it `argumentsake-db`
4. Connect to your project
5. Environment variables are auto-added
6. Redeploy again:
   ```bash
   vercel --prod
   ```

7. Run migrations in production:
   ```bash
   # Set Vercel env vars locally
   vercel env pull .env.local

   # Run migration
   npx prisma migrate deploy
   ```

---

## Step 9: Update Clerk URLs

After deployment, update Clerk settings:

1. Go to https://dashboard.clerk.com
2. Select your application
3. Settings → Paths
4. Update:
   - Sign-in URL: `https://your-app.vercel.app/sign-in`
   - Sign-up URL: `https://your-app.vercel.app/sign-up`
   - After sign-in: `https://your-app.vercel.app/dashboard`

5. Settings → Domains
6. Add your Vercel domain: `your-app.vercel.app`

---

## Step 10: Test on Mobile

### iOS (Safari)

1. Open Safari on iPhone
2. Navigate to `https://your-app.vercel.app`
3. Tap Share button (box with arrow)
4. Scroll down → "Add to Home Screen"
5. Tap "Add"
6. App icon appears on home screen
7. Open app → looks like native app!

**iOS Requirements**:
- iOS 16.4+ for Wake Lock (screen stays on)
- Safari browser

### Android (Chrome)

1. Open Chrome on Android
2. Navigate to `https://your-app.vercel.app`
3. Tap menu (three dots)
4. Tap "Add to Home Screen" or "Install App"
5. App icon appears on home screen

---

## Troubleshooting

### "OpenAI API key invalid"

- Double-check key in Vercel environment variables
- Ensure you have Realtime API access
- Check OpenAI account has credits

### "Failed to initialize audio"

- Must use HTTPS (http://localhost or https:// only)
- Grant microphone permission
- Check browser console for errors
- iOS: Use Safari (not Chrome)

### Database connection failed

- Verify Vercel Postgres is created
- Check environment variables are set
- Run `npx prisma migrate deploy`
- Redeploy with `vercel --prod`

### Clerk authentication not working

- Verify all Clerk env vars are set
- Check Clerk dashboard → Paths are correct
- Ensure domain is added in Clerk settings

---

## Next Steps

1. **Custom Domain** (optional):
   - Vercel Settings → Domains
   - Add your domain (e.g., argumentsake.com)
   - Update Clerk settings with new domain

2. **Test with Real Session**:
   - Start session
   - Have a friend speak some arguments
   - Verify counter-arguments appear in <1 second
   - Check wake lock keeps screen on

3. **Monitor Costs**:
   - OpenAI dashboard → Usage
   - Realtime API is priced per audio minute
   - Estimate: ~$0.10-0.30 per session (varies)

---

## Quick Reference

```bash
# Development
npm run dev              # Start dev server
npx prisma studio        # View database
npx prisma migrate dev   # Create migration

# Deployment
vercel                   # Deploy preview
vercel --prod           # Deploy production
vercel env pull         # Pull env vars locally

# Database
npx prisma generate      # Generate client
npx prisma migrate dev   # Run migrations (dev)
npx prisma migrate deploy # Run migrations (prod)
```

---

## Support

If you get stuck:
1. Check browser console for errors
2. Verify all environment variables
3. Check OpenAI API status page
4. Review Clerk dashboard for auth issues

**You're all set! Good luck in court! 🎯**
