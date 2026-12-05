# Android Smartwatch Launcher

Realistic web-based Android Smartwatch simulator featuring **Samsung**, **boAt**, and **Fire-Boltt** styles.

## Features

- Brand launcher (Samsung / boAt / Fire-Boltt)
- Live watch face with real-time clock
- Health dashboard (HR, Steps, SpO2, Sleep, Calories, Stress)
- Notifications panel
- Weather screen
- Music player controls
- Settings (Round / Square shape toggle)
- Full app drawer with 12+ apps
- Interactive side button & navigation

## Tech Stack

- Frontend: Next.js 16 + React 19 + Tailwind CSS 4
- Backend: Supabase (project already created)
- Deploy: Vercel ready

## Supabase

Project: `smartwatch-launcher`  
URL: `https://zcvzzwnwwzetuofkrcht.supabase.co`  
Region: `ap-south-1`

## Getting Started

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000

## Deploy on Vercel

1. Import this repository on [vercel.com/new](https://vercel.com/new)
2. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL` = `https://zcvzzwnwwzetuofkrcht.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = (from Supabase dashboard)
3. Deploy

## GitHub

https://github.com/kumarsumit68439-code/android-smartwatch-launcher
