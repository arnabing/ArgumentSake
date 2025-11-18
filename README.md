# ArgumentsSake

**Real-time AI assistant that provides instant counter-arguments during conversations.**

Perfect for legal proceedings, virtual interviews, negotiations, and any high-stakes conversation where you need tactical talking points in under 1 second.

---

## 🎯 Features

- **Sub-Second Response Time**: Get counter-arguments in <1 second via OpenAI Realtime API
- **Mobile-First**: Designed for courtrooms and interviews - large, readable text on your phone
- **Voice-Activated**: No typing required - just speak naturally
- **Smart Wake Lock**: Keeps your phone screen on during sessions (iOS 16.4+, Android Chrome)
- **Context-Aware**: Upload case background for more strategic responses
- **Priority System**: Arguments color-coded as URGENT (red), NOTE (amber), or QUESTION (blue)
- **PWA Ready**: Install as an app on your phone

---

## 🚀 Quick Start

### Prerequisites

1. **OpenAI API Key** with Realtime API access
2. **Clerk Account** (free tier works) - [https://clerk.com](https://clerk.com)
3. **Vercel Account** (free tier works) - [https://vercel.com](https://vercel.com)

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd ArgumentSake

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Fill in your API keys in .env
# - OPENAI_API_KEY
# - NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
# - CLERK_SECRET_KEY
# - Database URLs (see below)

# Run database migrations
npx prisma migrate dev --name init

# Start development server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

---

## 🔧 Environment Setup

### 1. OpenAI API Key

1. Go to [https://platform.openai.com/api-keys](https://platform.openai.com/api-keys)
2. Create a new API key
3. Add to `.env`:
   ```
   OPENAI_API_KEY=sk-proj-...
   ```

**Note**: Realtime API requires separate access. Check [OpenAI's documentation](https://platform.openai.com/docs/guides/realtime) for availability.

### 2. Clerk Authentication

1. Create account at [https://dashboard.clerk.com](https://dashboard.clerk.com)
2. Create new application
3. Copy API keys to `.env`:
   ```
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
   CLERK_SECRET_KEY=sk_test_...
   NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
   NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
   NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
   NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard
   ```

### 3. Database (Vercel Postgres)

#### Local Development

For local development, you can use a local PostgreSQL instance:

```bash
# Install PostgreSQL locally, then:
POSTGRES_URL=postgresql://user:password@localhost:5432/argumentsake
POSTGRES_PRISMA_URL=postgresql://user:password@localhost:5432/argumentsake
POSTGRES_URL_NON_POOLING=postgresql://user:password@localhost:5432/argumentsake
```

#### Production (Vercel)

1. Go to your Vercel project
2. Navigate to Storage tab
3. Create Postgres database
4. Environment variables are auto-injected in production

### 4. Vercel Blob Storage (Optional)

Used for document uploads. Auto-configured in Vercel. For local development:

```bash
# Create storage at vercel.com/dashboard/stores
# Copy token to .env
BLOB_READ_WRITE_TOKEN=vercel_blob_...
```

---

## 📱 Mobile Setup

### iOS

1. Open Safari
2. Navigate to your deployed app
3. Tap Share button → "Add to Home Screen"
4. App will run in standalone mode with Wake Lock support (iOS 16.4+)

### Android

1. Open Chrome
2. Navigate to your deployed app
3. Tap menu → "Add to Home Screen" or "Install App"
4. Wake Lock works natively in Chrome

---

## 🏗️ Project Structure

```
app/
├── (auth)/              # Clerk authentication pages
│   ├── sign-in/
│   └── sign-up/
├── dashboard/           # User dashboard
├── session/
│   ├── new/            # Pre-session setup
│   ├── [id]/           # Live session (CORE FEATURE)
│   │   └── review/     # Post-session review
│   └── actions.ts      # Server actions
├── globals.css
└── layout.tsx

components/
├── ui/                 # Base UI components
└── session/            # Session-specific components
    ├── AudioHandler.tsx         # OpenAI Realtime WebSocket
    ├── ListeningIndicator.tsx   # Visual feedback
    ├── CounterArgumentCard.tsx  # Large, readable cards
    └── SessionControls.tsx      # Timer + end button

lib/
├── db.ts              # Prisma client
├── utils.ts           # Helpers
├── wake-lock.ts       # Screen wake lock manager
└── openai-realtime.ts # Realtime API client

prisma/
└── schema.prisma      # Database schema
```

---

## 🎨 Key Design Decisions

### Mobile-First

- **16px+ font sizes** (prevents iOS auto-zoom)
- **Large touch targets** (min 44x44px)
- **Color-coded priorities** (works in bright courtrooms)
- **Wake Lock API** (no screen sleep during sessions)

### Audio Pipeline

```
Phone Mic → WebSocket → OpenAI Realtime API → Text Response → UI
          (PCM16, 24kHz)                      (<1 second)
```

**Why not separate transcription?**
- Single API call = faster
- Built-in Voice Activity Detection
- No transcription errors compounding with LLM errors

### Data Model

```
User → Session → CounterArguments
       ↓
     Case (optional context)
```

Sessions can be standalone or linked to a Case with context/documents.

---

## 🧪 Testing

### Test Realtime API Connection

```javascript
// In browser console on /session/[id]
console.log('Check network tab for WebSocket connection to api.openai.com')
```

### Test Wake Lock

```javascript
// In browser console
const wakeLock = await navigator.wakeLock.request('screen');
console.log('Wake Lock acquired:', !wakeLock.released);
```

---

## 🚀 Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Add environment variables in Vercel dashboard
# Database is auto-configured via Vercel Storage
```

### Environment Variables Checklist

- ✅ OPENAI_API_KEY
- ✅ NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
- ✅ CLERK_SECRET_KEY
- ✅ POSTGRES_URL (auto in Vercel)
- ✅ POSTGRES_PRISMA_URL (auto in Vercel)
- ✅ POSTGRES_URL_NON_POOLING (auto in Vercel)
- ⬜ BLOB_READ_WRITE_TOKEN (optional, auto in Vercel)

---

## 📊 Performance Targets

| Metric | Target | Actual |
|--------|--------|--------|
| Audio → AI Response | <1s | ~300-500ms (OpenAI's avg) |
| Session Start | <2s | Depends on mic permission |
| UI Update | <100ms | React re-render |
| Page Load | <1s | Next.js optimization |

---

## 🔐 Security Notes

- **API Keys**: NEVER commit `.env` file
- **Clerk**: Handles all auth, user management
- **Database**: Row-level security via Prisma (userId checks)
- **WebSocket**: Authenticated via OpenAI API key (client-side for real-time)

**Note**: OpenAI API key is exposed client-side for WebSocket connection. For production, consider proxying through your backend if this is a concern.

---

## 🐛 Troubleshooting

### "Wake Lock not supported"
- **iOS**: Requires iOS 16.4+ and Safari
- **Android**: Use Chrome browser

### No audio detected
- Check microphone permissions in browser
- Try HTTPS (required for getUserMedia)
- Check browser console for errors

### Slow responses
- Check OpenAI API status
- Verify network connection
- Try shorter context descriptions

### WebSocket errors
- Verify OPENAI_API_KEY is correct
- Check Realtime API access (may need waitlist approval)
- Inspect Network tab for connection errors

---

## 📄 License

ISC

---

## 🙏 Credits

Built with:
- [Next.js 15](https://nextjs.org)
- [OpenAI Realtime API](https://platform.openai.com/docs/guides/realtime)
- [Clerk](https://clerk.com)
- [Prisma](https://prisma.io)
- [Tailwind CSS](https://tailwindcss.com)
- [shadcn/ui](https://ui.shadcn.com)

---

## 📞 Support

For issues or questions, please open an issue on GitHub.

**Good luck in court! 🎯**
