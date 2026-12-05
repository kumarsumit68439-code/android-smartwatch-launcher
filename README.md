# Android Smartwatch Launcher

Samsung / boAt / Fire-Boltt style smartwatch simulator with SIM setup, apps, **Siri** and **Gemini**.

## Features

- SIM insert: Jio, Airtel, Vi, BSNL, MTNL + eSIM
- **Siri** — replies as Siri only (backend: Groq free models; never shown in UI)
- **Gemini** — Google Gemini API
- Play Store, Chrome, YouTube, WhatsApp, Phone dialer
- Health, Weather, Music, Notifications, Settings, Round/Square

## Vercel environment variables

Add these in **Project → Settings → Environment Variables**:

| Variable | Purpose |
|----------|--------|
| `GROQ_API_KEY` | Siri backend (https://console.groq.com/keys) |
| `GROQ_MODEL` | Optional, default `llama-3.3-70b-versatile` |
| `GEMINI_API_KEY` | Gemini (https://aistudio.google.com/apikey) |
| `GEMINI_MODEL` | Optional, default `gemini-2.0-flash` |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |

Siri responses never mention Groq/OpenAI — only Siri persona. Gemini responses only as Gemini.

## Local run

```bash
git clone https://github.com/kumarsumit68439-code/android-smartwatch-launcher.git
cd android-smartwatch-launcher
npm install
cp .env.example .env.local
# paste GROQ_API_KEY and GEMINI_API_KEY
npm run dev
```

## Deploy

1. Import repo on [vercel.com/new](https://vercel.com/new)
2. Add env vars above
3. Deploy

https://github.com/kumarsumit68439-code/android-smartwatch-launcher
