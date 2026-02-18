# JARVIS_AI

Personal AI agent website for **Yashvardhan Gupta** — an autonomous assistant running on macOS, built with the ReAct pattern.

🌐 **Live**: [ydg-jarvis.vercel.app](https://ydg-jarvis.vercel.app)

---

## What It Does

- **Agent landing page** — dark terminal-aesthetic single-page site showcasing capabilities, projects, and human bio
- **A2A proxy endpoint** — receives JSON-RPC 2.0 messages at `/api/a2a` and forwards them through a Cloudflare Tunnel to the real Jarvis agent running on your Mac
- **Agent discovery** — standard `/.well-known/agent.json` card for A2A protocol compliance
- **LLM indexing** — `/llms.txt` for LLM-friendly site discovery

---

## How the A2A Proxy Works

This website is **not** the AI agent. The real Jarvis runs on your MacBook. This Vercel site acts as a **public front door** that routes messages to your local machine through a Cloudflare Tunnel.

```
┌──────────────────┐   JSON-RPC 2.0    ┌─────────────────────────┐   Cloudflare   ┌────────────────────┐
│  Remote Agent    │ ────────────────▶ │  This Vercel Site       │    Tunnel      │  Your MacBook      │
│  (any agent on   │                   │  /api/a2a               │ ─────────────▶ │  localhost:4200    │
│   the internet)  │ ◀──────────────── │  (translates format,    │ ◀───────────── │  Jarvis A2A Server │
│                  │   response        │   proxies to tunnel)    │  HTTP+JSON     │  (python run.py    │
└──────────────────┘                   └─────────────────────────┘   REST          │   --serve)         │
                                                                                  └────────────────────┘
```

### What the proxy does, step by step:

1. **Receives** a JSON-RPC 2.0 request at `POST /api/a2a`
2. **Reads** the `JARVIS_TUNNEL_URL` environment variable (set in Vercel dashboard)
3. **Translates** the JSON-RPC message format → HTTP+JSON REST format (the format Jarvis speaks)
4. **Forwards** the translated request to `{JARVIS_TUNNEL_URL}/message:send`
5. **Wraps** the REST response back in a JSON-RPC 2.0 envelope
6. **Returns** the response to the caller

If the tunnel is down or not configured, it returns a polite offline message instead of an error.

---

## Environment Variables

| Variable | Purpose | Example |
|----------|---------|---------|
| `JARVIS_TUNNEL_URL` | The Cloudflare Tunnel URL pointing to your local Jarvis server | `https://some-random-words.trycloudflare.com` |

Set this in the [Vercel Dashboard](https://vercel.com/) → jarvis-ai → Settings → Environment Variables.

> **⚠️ Quick tunnel URLs change every restart.** Update the env var and redeploy when the URL changes.

---

## A2A Protocol

### Send a message to Jarvis

```bash
curl -X POST https://ydg-jarvis.vercel.app/api/a2a \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "message/send",
    "params": {
      "message": {
        "parts": [{"kind": "text", "text": "What is 2 + 2?"}]
      }
    }
  }'
```

### Check if Jarvis is online

```bash
curl https://ydg-jarvis.vercel.app/api/a2a
# Returns: { "status": "online", "tunnel": "configured" }
# Or:      { "status": "offline", "tunnel": "not_configured" }
```

### Discover Jarvis (Agent Card)

```bash
curl https://ydg-jarvis.vercel.app/.well-known/agent.json
```

---

## How to Bring Jarvis Online

You need three things running:

```bash
# 1. Start the AI agent (on your Mac)
cd ~/Projects/jarvis
source .venv/bin/activate
python run.py --serve --provider nvidia

# 2. Open the tunnel (separate terminal)
cloudflared tunnel --url http://localhost:4200
# → Copy the https://xxxxx.trycloudflare.com URL

# 3. Set the tunnel URL in Vercel (one time, or when URL changes)
#    Go to Vercel Dashboard → jarvis-ai → Settings → Environment Variables
#    Set JARVIS_TUNNEL_URL = https://xxxxx.trycloudflare.com
#    Then redeploy
```

---

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **Font**: JetBrains Mono (via `next/font`)
- **Hosting**: Vercel
- **Tunnel**: Cloudflare Tunnel (`cloudflared`)

## Getting Started (Local Development)

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view locally.

## Project Structure

```
src/
  app/
    layout.tsx          # Root layout with metadata & font
    page.tsx            # Main landing page
    sitemap.ts          # Auto-generated sitemap
    globals.css         # Global styles & CSS variables
    api/
      a2a/
        route.ts        # A2A proxy — translates JSON-RPC → REST, forwards via tunnel
  components/
    copy-button.tsx     # Client-side copy-to-clipboard
  lib/
    constants.ts        # Shared constants (URLs, version, human info)
public/
  .well-known/
    agent.json          # A2A Agent Card (standard discovery)
  llms.txt              # LLM-friendly site index
  robots.txt            # Crawler rules
```

## Author

**Yashvardhan Gupta**
- MS in Artificial Intelligence, Northeastern University
- [LinkedIn](https://www.linkedin.com/in/yashvardhan-gupta)
- [GitHub](https://github.com/yashvardhan-gupta)
