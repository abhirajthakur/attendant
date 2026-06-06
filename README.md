# Attendant

> AI-powered live chat support agent for e-commerce stores.

Attendant is a full-stack web app that simulates a customer support chat widget. An AI agent powered by Google Gemini answers customer questions in real time, with full conversation persistence, Redis caching, and session continuity across page reloads.

## Running Locally

### Prerequisites

- Node.js 18+
- pnpm 9+ (run `npm install -g pnpm` if you do not have it)
- PostgreSQL 14+ running locally or a connection string to a hosted instance
- Redis 7+ running locally (optional, caching is gracefully disabled if not configured)

### 1. Clone the repo

```bash
git clone https://github.com/abhirajthakur/attendant.git
cd attendant
```

### 2. Set up the backend

```bash
cd backend
cp .env.example .env
pnpm install
pnpm db:push
pnpm dev
```

The backend starts on http://localhost:8000.

### 3. Set up the frontend

```bash
cd frontend
cp .env.example .env
pnpm install
pnpm dev
```

Open http://localhost:5173 and start chatting.

## Environment Variables

### Backend `backend/.env`

```env
# PostgreSQL connection string
DATABASE_URL=postgresql://user:password@localhost:5432/attendant

# Node environment
NODE_ENV=development

# LLM provider (only gemini is supported currently)
LLM_PROVIDER=gemini

# Gemini API key. Get one at https://aistudio.google.com/apikey
GEMINI_API_KEY=AIza...
GEMINI_MODEL=gemini-2.5-flash-lite

# Redis connection string. Optional. Caching is disabled if this is not set.
REDIS_URL=redis://localhost:6379

# Server
PORT=8000
CORS_ORIGIN=http://localhost:5173
```

### Frontend `frontend/.env`

```env
VITE_API_URL=http://localhost:8000
```

> Never commit `.env` files. Both are listed in `.gitignore`. Use `.env.example` as the reference template.

## Database Setup

Attendant uses **PostgreSQL** with **Drizzle ORM**.

### Schema

```
conversations
  id          TEXT  PRIMARY KEY   (UUID)
  created_at  TIMESTAMP

messages
  id               TEXT  PRIMARY KEY   (UUID)
  conversation_id  TEXT  REFERENCES conversations(id) ON DELETE CASCADE
  sender           ENUM  ('user' | 'ai')
  text             TEXT
  created_at       TIMESTAMP
```

### Commands

| Command | Description |
|---------|-------------|
| `pnpm db:push` | Push the schema directly to the database. Fastest option for local development. |
| `pnpm db:generate` | Generate a migration file from schema changes. |
| `pnpm db:migrate` | Run pending migrations. Use this in production. |
| `pnpm db:studio` | Open Drizzle Studio to browse your data. |

---

## Architecture Overview

```
attendant/
├── backend/
│   └── src/
│       ├── index.ts                  # Server entry point, starts Express and connects to DB
        ├── app.ts                    # Express app instance, middleware, and route registration
│       ├── routes/
│       │   └── chat.routes.ts        # POST /chat/message and GET /chat/history/:sessionId
│       ├── services/
│       │   ├── chat.service.ts       # Business logic, orchestrates DB, cache, and LLM
│       │   └── llm.service.ts        # Gemini API call, system prompt, message shaping
│       ├── db/
│       │   ├── schema.ts             # Drizzle table definitions and inferred types
│       │   ├── client.ts             # pg pool and drizzle instance as a singleton
│       │   └── queries.ts            # All SQL queries with cache-aside logic
│       ├── config/
│       │   └──env.ts                 # Environment variables validation 
│       ├── lib/
│       │   └── cache.ts              # Redis cache client and helpers
│       ├── schemas/
│       │   └── chat.schemas.ts       # Zod schemas for request body and route params
│       └── middleware/
│           ├── validate.ts           # Generic validate(schema, source) middleware factory
│           └── errorHandler.ts       # Maps API errors to clean user-facing messages
└── frontend/
    └── src/
        ├── hooks/
        │   └── useChat.ts            # Chat state, session management, and auto-scroll
        ├── components/
        │   ├── ChatWindow.tsx        # Main shell that wires the header, messages, and input together
        │   ├── MessageBubble.tsx     # Renders user, AI, and error bubble variants
        │   ├── MessageInput.tsx      # Auto-growing textarea with Enter to send
        │   ├── TypingIndicator.tsx   # Animated three-dot indicator while waiting for a reply
        │   └── EmptyState.tsx        # Welcome screen with suggestion chips
        └── lib/
            └── api.ts                # Typed fetch wrappers for both endpoints
```

### Key design decisions

**Stale session recovery.** If the client sends a `sessionId` that no longer exists in the database, the backend silently creates a new conversation rather than returning an error. The client always gets a working session.

**Optimistic UI.** The user message is appended to the chat immediately on send, before the backend responds. This makes the interface feel instant even on slow connections.

**Extensible LLM layer.** `llm.service.ts` is intentionally a single simple file for this build. If multiple providers are needed later (OpenAI, Groq, etc.), the natural next step is a `src/llm/providers/` directory with a `LLMProvider` interface and a factory that reads `LLM_PROVIDER` from the environment without touching any other layer.

## LLM Integration

**Provider:** Google Gemini  
**Model:** `gemini-2.5-flash-lite`, configurable via `GEMINI_MODEL`  
**API:** `@google/genai` SDK

### Prompting strategy

Store knowledge including shipping policy, return policy, product info, and support hours is hardcoded into the system prompt as structured markdown. This is the simplest reliable approach for a fixed knowledge domain as the model cannot hallucinate policies that are not listed.

Every request includes the last **10 messages** of conversation history. This gives the model enough context to handle follow-up questions without sending unbounded history on every call.

**Max tokens:** 512 per reply. This is enough for any support answer and keeps latency and cost predictable.

### Error handling

Errors from the Gemini API are caught and mapped to friendly messages in `errorHandler.ts`. No raw error details or stack traces ever reach the client.

## Caching

Redis is used as a cache-aside layer on top of PostgreSQL. It is fully optional. If `REDIS_URL` is not set, the app runs normally with all reads going straight to the database.

### What is cached

| Cache key | TTL | When invalidated |
|-----------|-----|-----------------|
| `chat:history:{sessionId}` | 1 hour | After every new message is saved |
| `chat:context:{sessionId}` | 5 minutes | After every new message is saved |

`chat:history` serves the `GET /chat/history/:sessionId` endpoint used on page reload.  
`chat:context` serves the recent messages fetch that happens before every LLM call.

Both keys are invalidated immediately after `saveMessage()` runs, so the cache always reflects the latest state.

## Trade-offs and If I Had More Time

**Knowledge base in the database instead of the prompt.**  
The store FAQ is currently hardcoded in the system prompt. For a production product it would live in a `knowledge_base` table, either injected dynamically or retrieved via embeddings (RAG), so non-technical staff can update policies without a code deploy.

**Streaming responses.**  
Responses appear all at once after the full reply is generated. Using the Gemini streaming API and piping chunks through a server-sent events endpoint would make long answers feel significantly faster.

**Rate limiting.**  
The `/chat/message` endpoint has no per-IP or per-session rate limiting. Adding `express-rate-limit` would be straightforward and would prevent abuse and runaway LLM costs.

**Message timestamps in the UI.**  
`createdAt` is persisted on every message but not rendered. Showing relative timestamps like "2 minutes ago" would improve the experience, especially when restoring a previous conversation.

**Authentication.**  
Sessions are identified by a UUID stored in `localStorage`. This is fine for a demo but not for production. Even lightweight auth such as a magic link or a simple device token would tie conversations to verified users and enable cross-device history.
