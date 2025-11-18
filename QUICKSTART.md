# ArgumentsSake - Quick Start (5 Minutes)

Get ArgumentsSake running locally in 5 minutes.

## Prerequisites

- Node.js 18+ installed
- OpenAI API key with Realtime API access
- Clerk account (free)
- PostgreSQL (or skip for now, use Vercel Postgres later)

---

## 1. Install Dependencies

```bash
npm install
```

---

## 2. Set Up Environment

```bash
# Copy example
cp .env.example .env

# Edit .env and add:
# - OPENAI_API_KEY (from platform.openai.com)
# - NEXT_PUBLIC_OPENAI_API_KEY (same as above)
# - NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY (from dashboard.clerk.com)
# - CLERK_SECRET_KEY (from dashboard.clerk.com)
# - Database URLs (use local PostgreSQL or skip for now)
```

**Minimal .env for testing** (without database):
```bash
OPENAI_API_KEY=sk-proj-your-key-here
NEXT_PUBLIC_OPENAI_API_KEY=sk-proj-your-key-here
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your-key-here
CLERK_SECRET_KEY=sk_test_your-key-here

NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard

NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## 3. Set Up Database

### Option A: Skip for Now
Deploy to Vercel first, use Vercel Postgres (easiest).

### Option B: Local PostgreSQL
```bash
createdb argumentsake
echo "POSTGRES_URL=postgresql://localhost:5432/argumentsake" >> .env
echo "POSTGRES_PRISMA_URL=postgresql://localhost:5432/argumentsake" >> .env
echo "POSTGRES_URL_NON_POOLING=postgresql://localhost:5432/argumentsake" >> .env

npx prisma generate
npx prisma migrate dev --name init
```

---

## 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 5. Test

1. **Sign up** for an account
2. **Dashboard** → Click "Start New Session"
3. **Grant microphone** permission when prompted
4. **Speak** some arguments
5. **Watch** counter-arguments appear in <1 second!

---

## Troubleshooting

### "Prisma Client not generated"
```bash
npx prisma generate
```

### "OpenAI API error"
- Check your API key is correct
- Verify you have Realtime API access
- Check OpenAI account has credits

### "Microphone permission denied"
- Must use HTTPS (or localhost)
- Click browser address bar → allow microphone
- Refresh page

### "Wake Lock not supported"
- iOS: Use Safari (not Chrome)
- Android: Use Chrome
- Desktop: Not needed (screen doesn't sleep)

---

## Next Steps

- Read **SETUP.md** for detailed production deployment
- Read **ARCHITECTURE.md** to understand how it works
- Deploy to Vercel for mobile testing (PWA features need HTTPS)

---

**That's it! You're ready to counter-argue in real-time!** 🎯
