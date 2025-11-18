# Deployment Instructions for ArgumentsSake

## ✅ Code Status

✅ Code is committed and pushed to: `claude/build-argumentssake-app-01R6PMq1eXgTXPgjrnUoQVVN`

---

## 🚀 Deploy to Vercel (5 Steps)

### Step 1: Get Your API Keys Ready

Before deploying, gather these API keys:

#### A) OpenAI API Key
1. Go to https://platform.openai.com/api-keys
2. Click "Create new secret key"
3. Copy the key (starts with `sk-proj-...` or `sk-...`)
4. **Important**: Verify you have Realtime API access

#### B) Clerk Keys
1. Go to https://dashboard.clerk.com
2. Sign up (free) if you haven't
3. Create new application: "ArgumentsSake"
4. Go to API Keys section
5. Copy both:
   - Publishable Key (starts with `pk_test_...`)
   - Secret Key (starts with `sk_test_...`)

---

### Step 2: Deploy to Vercel

You have **two options**:

#### Option A: Deploy via Vercel Dashboard (Easiest)

1. Go to https://vercel.com/new
2. Sign in with GitHub
3. Import repository: `arnabing/ArgumentSake`
4. Select branch: `claude/build-argumentssake-app-01R6PMq1eXgTXPgjrnUoQVVN`
5. Configure:
   - Framework Preset: **Next.js**
   - Root Directory: `./`
   - Build Command: `prisma generate && next build`
   - Output Directory: `.next`

6. **Add Environment Variables** (click "Environment Variables"):
   ```
   OPENAI_API_KEY=sk-proj-your-key-here
   NEXT_PUBLIC_OPENAI_API_KEY=sk-proj-your-key-here
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your-key-here
   CLERK_SECRET_KEY=sk_test_your-key-here
   NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
   NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
   NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
   NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard
   ```

7. Click **Deploy**

#### Option B: Deploy via CLI

```bash
# In your local terminal (not this session):

# Clone the repository
git clone https://github.com/arnabing/ArgumentSake.git
cd ArgumentSake

# Checkout the branch
git checkout claude/build-argumentssake-app-01R6PMq1eXgTXPgjrnUoQVVN

# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy
vercel

# Follow the prompts:
# - Set up and deploy? Yes
# - Which scope? [Your account]
# - Link to existing project? No
# - What's your project's name? argumentsake
# - In which directory is your code? ./
# - Want to override settings? No

# After deployment, it will give you a preview URL
```

Then add environment variables:

```bash
# Add each environment variable
vercel env add OPENAI_API_KEY
# Paste your key when prompted
# Select Production, Preview, Development

vercel env add NEXT_PUBLIC_OPENAI_API_KEY
vercel env add NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
vercel env add CLERK_SECRET_KEY

# Plain text values (these are URLs)
vercel env add NEXT_PUBLIC_CLERK_SIGN_IN_URL
# Enter: /sign-in

vercel env add NEXT_PUBLIC_CLERK_SIGN_UP_URL
# Enter: /sign-up

vercel env add NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL
# Enter: /dashboard

vercel env add NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL
# Enter: /dashboard

# Deploy to production with env vars
vercel --prod
```

---

### Step 3: Add Database (Vercel Postgres)

1. Go to your Vercel dashboard: https://vercel.com/dashboard
2. Select your `argumentsake` project
3. Go to **Storage** tab
4. Click **Create Database**
5. Select **Postgres**
6. Name it: `argumentsake-db`
7. Select region: **Washington, D.C., USA (iad1)** (or closest to you)
8. Click **Create**
9. Click **Connect** → Select your project
10. Environment variables are **automatically added**

---

### Step 4: Run Database Migration

After database is connected:

#### Option A: Via Vercel Dashboard
1. Go to your project → **Settings** → **Environment Variables**
2. Verify these are present (auto-added):
   - `POSTGRES_URL`
   - `POSTGRES_PRISMA_URL`
   - `POSTGRES_URL_NON_POOLING`

3. Go to **Deployments** → Click latest deployment → **Redeploy**

#### Option B: Via CLI (Local)
```bash
# Pull environment variables locally
vercel env pull .env.local

# Run migration
npx prisma migrate deploy

# Or use Vercel CLI to run it remotely
vercel env pull .env.production
npx prisma migrate deploy
```

---

### Step 5: Update Clerk Settings

After your app is deployed, update Clerk with your production URL:

1. Go to https://dashboard.clerk.com
2. Select your application
3. Go to **Settings** → **Paths**
4. Update URLs (replace `your-app-name.vercel.app` with your actual URL):
   - Sign-in URL: `https://your-app-name.vercel.app/sign-in`
   - Sign-up URL: `https://your-app-name.vercel.app/sign-up`
   - After sign-in: `https://your-app-name.vercel.app/dashboard`
   - After sign-up: `https://your-app-name.vercel.app/dashboard`

5. Go to **Settings** → **Domains**
6. Add domain: `your-app-name.vercel.app`
7. Click **Add domain**

---

## ✅ Verify Deployment

1. Visit your deployment URL: `https://your-app-name.vercel.app`
2. You should see the landing page
3. Click **Sign Up** → Create account
4. After sign-in, you should see Dashboard
5. Click **Start New Session**
6. Grant microphone permission
7. Speak some test arguments
8. Counter-arguments should appear in <1 second!

---

## 📱 Test on Mobile

### iOS
1. Open Safari on iPhone
2. Navigate to `https://your-app-name.vercel.app`
3. Tap Share → "Add to Home Screen"
4. Open the app from home screen
5. Start a session and test

### Android
1. Open Chrome on Android
2. Navigate to `https://your-app-name.vercel.app`
3. Tap menu → "Add to Home Screen"
4. Open the app from home screen
5. Start a session and test

---

## 🐛 Troubleshooting

### Deployment fails
- Check build logs in Vercel dashboard
- Verify all environment variables are set
- Ensure `prisma generate` runs before build

### "Database connection failed"
- Verify Postgres database is created
- Check environment variables are present
- Redeploy after adding database

### "Clerk authentication error"
- Verify Clerk keys are correct
- Check Clerk domain is added
- Update Clerk paths with correct URLs

### "OpenAI API error"
- Verify API key is correct
- Check you have Realtime API access
- Ensure account has credits

---

## 📊 Monitor Your Deployment

### Vercel Dashboard
- View deployments: https://vercel.com/dashboard
- Check logs for errors
- Monitor bandwidth usage

### OpenAI Dashboard
- Track API usage: https://platform.openai.com/usage
- Monitor costs
- Set spending limits

### Clerk Dashboard
- View user signups: https://dashboard.clerk.com
- Monitor active users
- Check authentication logs

---

## 🎯 You're Done!

Your ArgumentsSake app is now live and ready to use!

**Share your deployment URL and start getting real-time counter-arguments!**

---

## 💡 Quick Commands Reference

```bash
# Redeploy
vercel --prod

# View logs
vercel logs

# Pull env vars locally
vercel env pull

# Open project in browser
vercel open

# Check deployment status
vercel ls
```

---

Need help? Check:
- README.md for full documentation
- SETUP.md for detailed setup guide
- ARCHITECTURE.md for technical details

**Good luck in court!** 🎯⚖️
