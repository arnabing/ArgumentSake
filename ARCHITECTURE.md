# ArgumentsSake - Architecture Documentation

## System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Client (Mobile/Desktop)               │
│  ┌─────────────────────────────────────────────────┐   │
│  │   Next.js App Router (React 19)                 │   │
│  │   - Server Components (Dashboard, Review)       │   │
│  │   - Client Components (Live Session, Audio)     │   │
│  └─────────────────────────────────────────────────┘   │
│           │                              │               │
│           │ HTTP/Server Actions          │ WebSocket     │
│           ▼                              ▼               │
└───────────────────────────────────────────────────────┬─┘
            │                                          │
            │                                          │
┌───────────▼──────────────┐              ┌───────────▼────────┐
│   Vercel Edge Functions   │              │  OpenAI Realtime   │
│   - Server Actions        │              │      API           │
│   - API Routes            │              │                    │
│   - Clerk Auth            │              │  - Voice Activity  │
└───────────┬───────────────┘              │    Detection       │
            │                              │  - Audio → Text    │
            │                              │  - GPT-4o Model    │
┌───────────▼───────────────┐              └────────────────────┘
│   Vercel Postgres         │
│   - User data             │
│   - Sessions              │
│   - Counter-arguments     │
│   - Cases & Documents     │
└───────────────────────────┘
```

---

## Audio Pipeline (Critical Path)

```
[Phone Microphone]
       │
       │ getUserMedia({ audio: true })
       ▼
[MediaStream → AudioContext]
       │
       │ ScriptProcessorNode (4096 samples)
       │ Float32 → PCM16 conversion
       ▼
[WebSocket Connection]
       │
       │ wss://api.openai.com/v1/realtime
       │ Binary audio chunks (base64)
       ▼
[OpenAI Realtime API]
       │
       │ Server-side VAD (Voice Activity Detection)
       │ Transcription + GPT-4o inference
       ▼
[Text Response Stream]
       │
       │ response.text.delta events
       │ Parsed for [URGENT], [NOTE], [QUESTION]
       ▼
[React State Update]
       │
       │ Counter-argument added to array
       ▼
[UI Re-render]
       │
       │ Large, color-coded card appears
       │ Auto-scroll to top
       ▼
[Database Write (async)]
       │
       │ Server Action saves to Postgres
       ▼
[Saved ✓]
```

**Latency Breakdown**:
- Audio capture: ~0ms (continuous stream)
- WebSocket send: ~20-50ms
- OpenAI processing: ~200-500ms
- Response received: ~10ms
- React render: ~50ms
- **Total: ~300-600ms** ✅ Under 1 second target

---

## Data Flow

### Session Start

```
User clicks "Start Session"
  → Server Action: createSession()
  → Prisma: INSERT INTO sessions
  → Redirect to /session/[id]
  → Client mounts AudioHandler
  → Request microphone permission
  → Create AudioContext
  → Connect to OpenAI WebSocket
  → Request Wake Lock
  → Status: LISTENING
```

### Real-Time Processing

```
User speaks
  → Audio chunks → WebSocket → OpenAI
  → OpenAI detects speech (VAD)
  → Event: input_audio_buffer.speech_started
  → UI: Speaking indicator ON

  → OpenAI processes + transcribes
  → Event: response.text.delta
  → Parse: "[URGENT]: Check contract clause 4.2"

  → Server Action: saveCounterArgument()
  → Prisma: INSERT INTO counter_arguments
  → UI State: Add to counterArguments[]
  → React: Render <CounterArgumentCard />
  → Auto-scroll to top
```

### Session End

```
User clicks "End Session"
  → Confirm dialog
  → Calculate duration
  → Server Action: endSession()
  → Prisma: UPDATE sessions SET status='COMPLETED'
  → Disconnect WebSocket
  → Release Wake Lock
  → Stop audio tracks
  → Redirect to /session/[id]/review
```

---

## Component Hierarchy

```
app/layout.tsx (ClerkProvider)
│
├── app/page.tsx (Landing - Marketing)
│
├── app/dashboard/page.tsx (Server Component)
│   └── getUserSessions() Server Action
│
├── app/session/new/page.tsx (Pre-session Setup)
│   └── createSession() / createCase() Server Actions
│
└── app/session/[id]/page.tsx (Live Session - Client Component)
    ├── <AudioHandler /> (Headless)
    │   ├── RealtimeClient (WebSocket)
    │   ├── AudioContext (Web Audio API)
    │   ├── WakeLockManager
    │   └── saveCounterArgument() Server Action
    │
    ├── <ListeningIndicator />
    │   └── Animation: Wave bars
    │
    ├── <SessionControls />
    │   ├── Timer
    │   └── endSession() Server Action
    │
    └── <CounterArgumentCard />
        ├── Priority badge (URGENT/NOTE/QUESTION)
        ├── Content (large text)
        ├── Timestamp
        └── Save button (toggleSavedCounterArgument)
```

---

## Database Schema

```sql
-- Users (synced from Clerk)
User {
  id: cuid
  clerkId: string (unique, indexed)
  email: string
  name: string?
}

-- Cases (optional context)
Case {
  id: cuid
  userId: fk → User
  title: string
  description: text?
  context: text? (injected into AI prompt)
}

-- Sessions (recording instances)
Session {
  id: cuid
  userId: fk → User
  caseId: fk → Case? (nullable)
  status: ACTIVE | COMPLETED | CANCELLED
  startedAt: datetime
  endedAt: datetime?
  duration: int? (seconds)
  transcript: text?
}

-- Counter-arguments (AI responses)
CounterArgument {
  id: cuid
  sessionId: fk → Session (cascade delete)
  priority: URGENT | NOTE | QUESTION
  content: text
  timestamp: datetime
  isSaved: boolean
  orderIndex: int (for sorting)
}
```

**Indexes**:
- `User.clerkId` (fast auth lookups)
- `Session.userId` (user's sessions)
- `Session.status` (filter active sessions)
- `CounterArgument.sessionId` (fetch session args)

---

## Security Model

### Authentication
- **Clerk** handles all user auth
- Middleware protects all routes except `/`, `/sign-in`, `/sign-up`
- `auth()` helper validates requests server-side

### Authorization
- **Row-level security** via Prisma filters:
  ```typescript
  await db.session.findFirst({
    where: {
      id: sessionId,
      userId: currentUser.id, // ← Ensures ownership
    },
  });
  ```

### API Keys
- **OpenAI key exposed client-side** (required for WebSocket)
  - Mitigate: Use Vercel env vars (not committed)
  - Future: Proxy through backend API route

### Data Privacy
- Audio is **never stored** (streamed only)
- Transcripts stored in database (optional)
- Counter-arguments saved for review

---

## Mobile Optimizations

### Wake Lock
```typescript
// lib/wake-lock.ts
navigator.wakeLock.request('screen')
  → Screen stays on during session
  → Auto-releases on session end
  → Supported: iOS 16.4+, Chrome Android
```

### Audio Quality
```typescript
getUserMedia({
  audio: {
    channelCount: 1,        // Mono (saves bandwidth)
    sampleRate: 24000,      // OpenAI requirement
    echoCancellation: true, // Remove echo
    noiseSuppression: true, // Clean audio
  }
})
```

### PWA Manifest
```json
{
  "display": "standalone",     // Hide browser chrome
  "orientation": "portrait",   // Lock to portrait
  "theme_color": "#000000",    // Status bar color
}
```

### Font Sizes
```css
/* Prevent iOS auto-zoom on input focus */
input, textarea {
  font-size: 16px; /* Minimum to prevent zoom */
}

/* Large, readable counter-arguments */
.counter-arg-content {
  font-size: 1.125rem; /* 18px */
  line-height: 1.5;    /* Breathing room */
}
```

---

## Performance Optimizations

### Server Components (Default)
- Dashboard, review pages = Server Components
- Fetch data server-side (no client waterfalls)
- Automatic code splitting

### Client Components (When Needed)
- Live session = Client Component (WebSocket, audio)
- Marked with `'use client'`

### Database Queries
```typescript
// Include related data in single query
const session = await db.session.findFirst({
  where: { id },
  include: {
    counterArguments: {
      orderBy: { orderIndex: 'asc' },
    },
    case: true, // Join case if exists
  },
});
```

### Streaming Responses
- OpenAI Realtime API streams text deltas
- UI updates incrementally (no waiting for full response)

---

## Error Handling

### Audio Initialization Errors
```typescript
try {
  await getUserMedia()
} catch (err) {
  if (err.name === 'NotAllowedError') {
    → "Microphone permission denied"
  } else if (err.name === 'NotFoundError') {
    → "No microphone found"
  } else {
    → "Failed to initialize audio"
  }
}
```

### WebSocket Errors
```typescript
client.on('error', (data) => {
  → Display error to user
  → Log to console
  → Option to retry connection
})
```

### Database Errors
```typescript
try {
  await db.session.create(...)
} catch (err) {
  → Show user-friendly error
  → Log error details
  → Retry with exponential backoff
}
```

---

## Deployment Architecture

```
[User's Phone]
      │
      │ HTTPS
      ▼
[Vercel Edge Network]
      │
      ├─→ [Static Assets] (CDN cached)
      │
      ├─→ [Server Components] (Edge functions)
      │   └─→ [Vercel Postgres] (Connection pooling)
      │
      └─→ [Client Components] (Hydrated in browser)
          └─→ [OpenAI Realtime] (Direct WebSocket)
```

**Why Vercel**:
- Edge functions = low latency globally
- Automatic HTTPS
- Postgres integration
- Zero-config deployment

---

## Testing Strategy

### Manual Testing Checklist
- ✅ Sign up / Sign in
- ✅ Start session (microphone permission)
- ✅ Speak → counter-argument appears
- ✅ Priority colors correct (red/amber/blue)
- ✅ Save button works
- ✅ End session → redirect to review
- ✅ Review shows all arguments
- ✅ Mobile: Screen stays on
- ✅ Mobile: Text is readable

### Browser Testing
- ✅ Chrome Desktop
- ✅ Safari Desktop
- ✅ Chrome Android
- ✅ Safari iOS 16.4+

### Load Testing
- OpenAI Realtime API has rate limits
- Clerk has free tier limits
- Vercel Postgres has connection limits

---

## Future Enhancements

1. **PDF Export**
   - Generate PDF of session review
   - Use `jspdf` or server-side PDF generation

2. **Document Upload**
   - Vercel Blob Storage
   - Parse PDFs → extract text
   - Inject into AI context

3. **Speaker Diarization**
   - Separate you vs opposing counsel
   - More complex, adds latency
   - Consider if user feedback demands it

4. **Offline Mode**
   - Cache recent sessions
   - Service worker for PWA

5. **Analytics**
   - Track session duration
   - Counter-argument effectiveness
   - User engagement metrics

---

## Monitoring & Observability

### Key Metrics to Track

1. **Latency**
   - Audio → counter-argument time
   - Target: <1 second

2. **Error Rates**
   - WebSocket disconnections
   - Audio initialization failures
   - Database query errors

3. **Usage**
   - Sessions per user
   - Session duration
   - Counter-arguments generated

### Tools
- Vercel Analytics (built-in)
- OpenAI Dashboard (API usage)
- Prisma Studio (database inspection)

---

## Cost Estimation

### OpenAI Realtime API
- ~$0.06 per audio minute (input)
- ~$0.24 per audio minute (output)
- **Estimate**: $0.30 per session (assuming 10 min avg)

### Vercel
- Free tier: 100GB bandwidth, 100K edge function calls
- Pro: $20/mo for more capacity

### Clerk
- Free tier: 10,000 MAU
- Pro: $25/mo for more users

**Total for MVP**: $0-45/month + per-session OpenAI costs

---

This architecture is designed for:
- ✅ Sub-second latency
- ✅ Mobile-first experience
- ✅ Production-ready deployment
- ✅ Cost-effective scaling
