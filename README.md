# Know Me — Personal AI Chatbot

A beautiful, deploy-anywhere chatbot that lets anyone get to know **you** — your skills, projects, experience, achievements, and journey. Powered by **Google Gemini** (free tier) and built with **Next.js 15** + **Tailwind CSS**.

> Drop it on your portfolio, share the link in your LinkedIn bio, or embed it as a floating bubble on any website.

---

## Features

- **Conversational AI** that knows everything about you (Google Gemini under the hood)
- **3-layer bullet-proof fallback** — Gemini → Groq → local in-process responder; the bot **never** fails to answer
- **Beautiful modern UI** — gradient hero, glass card, animated typing indicator, markdown answers, suggested prompts
- **Single source of truth** — edit `data/profile.ts` and the bot instantly knows the new info
- **Embeddable widget** — paste one `<script>` tag on any site to add a floating chat bubble
- **Dark mode** out of the box (follows OS preference)
- **No database needed** — fully serverless, deploys to Vercel in one click
- **Mobile-responsive** — looks great on every screen

## How the chatbot stays online 24/7

Behind one `/api/chat` endpoint there are **three layers** that try in order:

1. **Google Gemini** — primary brain. Auto-fallback through 7 models if one is rate-limited:
   `gemini-2.5-flash → gemini-2.5-flash-lite → gemini-flash-latest → gemini-flash-lite-latest → gemini-2.0-flash → gemini-2.0-flash-lite → gemma-3-27b-it`
2. **Groq (optional)** — kicks in if every Gemini model fails. Free tier ~14,400 req/day with totally separate quota. Tries 4 Llama/Gemma models in sequence.
3. **Local in-process responder** (`lib/localBot.ts`) — pure TypeScript, no API calls, no Python, no model weights. It detects question intent from keywords and answers directly from your `profile.ts` data. Runs in <1 ms and works completely offline. **This is the safety net that guarantees the chatbot always responds.**

The visitor never knows which layer answered — they just get a useful answer every time.

---

## 1. Setup (local dev)

### Prerequisites
- Node.js 18.18+ (you have v22 — perfect)
- A free Google Gemini API key

### Get your Gemini API key (free, 60 seconds)
1. Go to **https://aistudio.google.com/apikey**
2. Click **Create API key** (sign in with any Google account)
3. Copy the key

### Install & run

```bash
npm install
```

Create a file called **`.env.local`** in the project root (copy from `.env.example`):

```env
GOOGLE_GEMINI_API_KEY=paste_your_key_here
```

Then start the dev server:

```bash
npm run dev
```

Open **http://localhost:3000** — you should see the chat working.

---

## 2. Personalize it (most important step)

Open **`data/profile.ts`** and replace the placeholder values with your real info:

- Identity (name, tagline, location, avatar emoji)
- Contact links (email, LinkedIn, GitHub, portfolio)
- Education & experience
- Skills (languages, frameworks, databases, tools, GenAI, cloud)
- Projects (add your 3–5 best ones)
- Achievements (hackathons, certifications, etc.)
- What you're currently learning
- Tone of voice for the bot (`professional` / `friendly` / `casual` / `balanced`)

That's it — no other file changes needed. Save → the bot answers with your new data.

---

## 3. Deploy "everywhere"

### Option A — Vercel (one click, free)
1. Push this project to a GitHub repo.
2. Go to **https://vercel.com/new** and import the repo.
3. Add your `GOOGLE_GEMINI_API_KEY` as an environment variable.
4. Click Deploy.

You'll get a URL like `https://know-me-yourname.vercel.app` — share it in your LinkedIn bio, resume, email signature, anywhere.

### Option B — Embed on any website (floating bubble)
After deploying, paste this snippet into any HTML page (portfolio, blog, Webflow, WordPress, etc.):

```html
<script
  src="https://YOUR_DEPLOYMENT_URL/embed.js"
  data-host="https://YOUR_DEPLOYMENT_URL"
  data-name="YourShortName"
  defer
></script>
```

A floating chat bubble appears in the bottom-right of every page — visitors click it and chat with your AI.

### Option C — Other hosts
Standard Next.js app — works on Netlify, Render, Railway, Fly.io, your own VPS, etc. Just set `GOOGLE_GEMINI_API_KEY` in the host's env vars.

---

## 4. Customization

### Change the AI model
Set in `.env.local`:
```env
GEMINI_MODEL=gemini-1.5-pro   # for higher-quality answers (still free tier)
```
Other options: `gemini-2.0-flash` (default, fastest), `gemini-1.5-flash`.

### Change colors / branding
- Brand colors: `tailwind.config.ts` → `colors.brand`
- Hero gradient: `app/globals.css` → `.gradient-hero`

### Change suggested questions
`components/Chat.tsx` → `SUGGESTED_PROMPTS` array.

### Change the personality / rules
`lib/systemPrompt.ts` — full system prompt. Tone is also controlled via `profile.tone`.

---

## Project structure

```
know_me_chatbot/
├─ app/
│  ├─ api/chat/route.ts      # Gemini-powered chat endpoint
│  ├─ globals.css            # Tailwind + custom styles
│  ├─ layout.tsx
│  └─ page.tsx               # Landing page (hero + chat)
├─ components/
│  └─ Chat.tsx               # Main chat UI
├─ data/
│  └─ profile.ts             # ✏️ YOUR INFO LIVES HERE
├─ lib/
│  └─ systemPrompt.ts        # Builds the Gemini system prompt from profile
├─ public/
│  ├─ embed.js               # Floating-bubble widget script
│  └─ favicon.svg
├─ .env.example
├─ next.config.mjs
├─ tailwind.config.ts
├─ tsconfig.json
└─ package.json
```

---

## Cost

**Free** for typical personal use. Google Gemini's free tier gives you ~1,500 requests/day on `gemini-2.0-flash` — plenty for portfolio traffic. Vercel hobby tier is also free.

---

## License

MIT — do whatever you want with it. Make it yours.
